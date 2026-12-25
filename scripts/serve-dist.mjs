import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
};

async function readHeaders() {
  const rules = [];
  for (const line of (await readFile(path.join(dist, '_headers'), 'utf8')).split('\n')) {
    if (line.startsWith('/')) rules.push({ prefix: line.replace('*', ''), headers: [] });
    else if (line.trim()) rules.at(-1).headers.push(line.trim().split(/:\s(.*)/s).slice(0, 2));
  }
  return rules;
}

function resolveFile(url) {
  const pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  const file = path.resolve(dist, `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`);
  const hidden = path.basename(file) === '_headers' || path.basename(file).startsWith('.');
  return file.startsWith(dist + path.sep) && !hidden ? file : null;
}

export async function startServer(port = 0) {
  const rules = await readHeaders();
  const server = createServer(async (request, response) => {
    for (const rule of rules.filter((item) => request.url.startsWith(item.prefix))) {
      rule.headers.forEach(([name, value]) => response.setHeader(name, value));
    }
    try {
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405).end();
        return;
      }
      const file = resolveFile(request.url);
      if (!file || !(await stat(file)).isFile()) throw new Error('missing');
      response.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream');
      response.end(request.method === 'HEAD' ? undefined : await readFile(file));
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
    }
  });
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await startServer(Number(process.env.PORT ?? 4173));
  console.log(`Amba Network is running at ${url}`);
}
