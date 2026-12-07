// Static server with live reload for the prototype pages.
// Usage: npm run prototype   (node prototype/serve.mjs [port], default 5340).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
// The design system, the icons and the fonts live once, in the app: a path the prototype lacks is looked up there.
const app = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv[2] ?? 5340);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
const reloadSnippet = `<script>new EventSource('/__reload').onmessage=()=>location.reload()</script>`;
const clients = new Set();

let pending;
watch(root, { recursive: true }, () => {
  clearTimeout(pending);
  pending = setTimeout(() => clients.forEach((res) => res.write('data: reload\n\n')), 80);
});

const find = async (rel) => {
  for (const base of [root, app]) {
    const file = normalize(join(base, rel));
    if (!file.startsWith(base)) continue;
    try { if ((await stat(file)).isFile()) return file; } catch {}
  }
  return null;
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  if (pathname === '/__reload') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write(': ok\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  const file = await find(pathname === '/' ? '/wardrobe.html' : decodeURIComponent(pathname));
  if (!file) return res.writeHead(404).end('not found');
  const body = await readFile(file);
  const type = types[extname(file)] ?? 'application/octet-stream';
  res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(type === 'text/html' ? body.toString().replace('</body>', `${reloadSnippet}</body>`) : body);
}).listen(port, () => console.log(`attire prototype on http://localhost:${port}/`));
