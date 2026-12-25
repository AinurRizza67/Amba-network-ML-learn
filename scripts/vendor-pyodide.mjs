import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'node_modules', 'pyodide');
const target = path.join(root, 'public', 'pyodide');
const maxFileBytes = 25 * 1024 * 1024;

const coreFiles = [
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];

const wantedPackages = [
  'numpy',
  'pandas',
  'scipy',
  'scikit-learn',
  'matplotlib',
  'xgboost',
  'lightgbm',
];

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function resolvePackages(lock, names) {
  const resolved = new Set();
  const queue = [...names];
  while (queue.length > 0) {
    const name = queue.pop();
    if (resolved.has(name)) continue;
    const entry = lock.packages[name];
    if (!entry) throw new Error(`Package missing from lock file: ${name}`);
    resolved.add(name);
    queue.push(...entry.depends);
  }
  return [...resolved].sort();
}

async function hasValidCopy(file, expectedHash) {
  if (!existsSync(file)) return false;
  return sha256(await readFile(file)) === expectedHash;
}

async function downloadPackage(version, entry) {
  const file = path.join(target, entry.file_name);
  if (await hasValidCopy(file, entry.sha256)) return false;
  const url = `https://cdn.jsdelivr.net/pyodide/v${version}/full/${entry.file_name}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (sha256(buffer) !== entry.sha256) {
    throw new Error(`Checksum mismatch: ${entry.file_name}`);
  }
  await writeFile(file, buffer);
  return true;
}

async function main() {
  await mkdir(target, { recursive: true });
  const { version } = JSON.parse(await readFile(path.join(source, 'package.json'), 'utf8'));
  for (const file of coreFiles) {
    await copyFile(path.join(source, file), path.join(target, file));
  }
  const lock = JSON.parse(await readFile(path.join(source, 'pyodide-lock.json'), 'utf8'));
  const names = resolvePackages(lock, wantedPackages);
  let total = 0;
  for (const name of names) {
    const entry = lock.packages[name];
    const downloaded = await downloadPackage(version, entry);
    const { size } = await stat(path.join(target, entry.file_name));
    if (size > maxFileBytes) throw new Error(`File exceeds the 25 MiB hosting limit: ${name}`);
    total += size;
    if (downloaded) console.log(`downloaded ${name} (${(size / 1e6).toFixed(1)} MB)`);
  }
  console.log(`Pyodide ${version} ready: ${names.length} packages, ${(total / 1e6).toFixed(1)} MB`);
}

await main();
