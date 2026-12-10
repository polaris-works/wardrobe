// Static server of the app. A path with no file, such as a section path, gets index.html (NAV-10).
// Usage: npm run serve   (node scripts/serve.mjs [port], default 4890).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

const isFile = async (file) => {
  try { return (await stat(file)).isFile(); } catch { return false; }
};

// The file of a pathname under root; a directory gives its index.html, anything else index.html of root.
export const fileOf = async (root, pathname) => {
  const base = join(root, sep);
  const file = join(base, pathname);
  if (file.startsWith(base)) {
    for (const candidate of [file, join(file, 'index.html')]) if (await isFile(candidate)) return candidate;
  }
  return join(base, 'index.html');
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const port = Number(process.argv[2] ?? 4890);
  createServer(async (req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return res.writeHead(400).end('bad request'); }
    const file = await fileOf(root, pathname);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(await readFile(file));
  }).listen(port, () => console.log(`attire on http://localhost:${port}/`));
}
