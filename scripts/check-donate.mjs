import { createHash } from 'node:crypto';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configFile = path.join(root, 'src', 'config', 'donate.json');
const readmeFile = path.join(root, 'README.md');
const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const block = /<!-- solana:start -->[\s\S]*<!-- solana:end -->/;

const sha256 = (data) => createHash('sha256').update(data).digest('hex');

function decodedLength(address) {
  let value = 0n;
  for (const character of address) {
    const digit = alphabet.indexOf(character);
    if (digit < 0) return -1;
    value = value * 58n + BigInt(digit);
  }
  let bytes = 0;
  for (; value > 0n; value >>= 8n) bytes += 1;
  return bytes + address.match(/^1*/)[0].length;
}

function assertAddress(address) {
  if (decodedLength(address) !== 32) throw new Error('This is not a valid Solana address');
}

const load = async () => JSON.parse(await readFile(configFile, 'utf8'));
const store = (config) => writeFile(configFile, `${JSON.stringify(config, null, 2)}\n`);

async function setSolana(address) {
  assertAddress(address);
  await store({ ...(await load()), solanaAddress: address, solanaAddressSha256: sha256(address) });
  const readme = await readFile(readmeFile, 'utf8');
  const text = `<!-- solana:start -->\n\`${address}\`\n<!-- solana:end -->`;
  if (!block.test(readme)) throw new Error('README.md has no solana block');
  await writeFile(readmeFile, readme.replace(block, text));
}

async function setQris(source, receiver) {
  const extension = path.extname(source).toLowerCase().replace('.jpeg', '.jpg');
  if (!['.png', '.jpg', '.webp'].includes(extension)) throw new Error('Use a png, jpg, or webp file');
  if (!receiver) throw new Error('Add the receiver name printed on the QRIS code');
  const image = `donate/qris${extension}`;
  await copyFile(source, path.join(root, 'public', image));
  const hash = sha256(await readFile(source));
  await store({ ...(await load()), qrisImage: image, qrisImageSha256: hash, qrisReceiver: receiver });
}

async function verify() {
  const config = await load();
  if (config.solanaAddress) {
    assertAddress(config.solanaAddress);
    if (sha256(config.solanaAddress) !== config.solanaAddressSha256) {
      throw new Error('The Solana address does not match its checksum');
    }
    const [section] = (await readFile(readmeFile, 'utf8')).match(block) ?? [''];
    if (!section.includes(config.solanaAddress)) {
      throw new Error('The Solana address differs from README.md');
    }
  }
  if (config.qrisImage) {
    const image = await readFile(path.join(root, 'public', config.qrisImage));
    if (sha256(image) !== config.qrisImageSha256) {
      throw new Error('The QRIS image does not match its checksum');
    }
  }
  const active = [config.solanaAddress && 'Solana', config.qrisImage && 'QRIS'].filter(Boolean);
  console.log(`Donation settings verified: ${active.join(', ') || 'nothing configured yet'}`);
}

const [command, ...values] = process.argv.slice(2);
try {
  if (command === 'solana') await setSolana(values[0] ?? '');
  if (command === 'qris') await setQris(values[0] ?? '', values.slice(1).join(' '));
  await verify();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
