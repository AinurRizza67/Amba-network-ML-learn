import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const manifestFile = path.join(dist, 'integrity.json');
const sha256 = (data) => createHash('sha256').update(data).digest('hex');

async function hashFolder() {
  const entries = await readdir(dist, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name))
    .filter((file) => file !== manifestFile && !/^(_headers|\..*)$/.test(path.basename(file)))
    .sort();
  const pairs = await Promise.all(
    files.map(async (file) => [
      path.relative(dist, file).replaceAll('\\', '/'),
      sha256(await readFile(file)),
    ]),
  );
  return Object.fromEntries(pairs);
}

async function verify(address) {
  const base = new URL(address.endsWith('/') ? address : `${address}/`);
  const expected = JSON.parse(await readFile(manifestFile, 'utf8'));
  const queue = Object.entries(expected);
  const changed = [];
  const work = async () => {
    for (let item = queue.pop(); item; item = queue.pop()) {
      const [file, hash] = item;
      const response = await fetch(new URL(file === 'index.html' ? '' : file, base));
      const body = Buffer.from(await response.arrayBuffer());
      if (!response.ok || sha256(body) !== hash) changed.push(file);
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));
  if (changed.length > 0) {
    console.error(`TAMPERED OR OUTDATED: ${changed.length} files\n${changed.join('\n')}`);
    process.exit(1);
  }
  console.log(`${Object.keys(expected).length} live files match your local build`);
}

const [command, address] = process.argv.slice(2);
if (command === 'write') {
  const files = await hashFolder();
  await writeFile(manifestFile, `${JSON.stringify(files, null, 2)}\n`);
  console.log(`Integrity manifest written for ${Object.keys(files).length} files`);
} else if (command === 'verify' && address) {
  await verify(address);
} else {
  console.error('Usage: npm run verify:live -- https://your-site.example');
  process.exit(1);
}
