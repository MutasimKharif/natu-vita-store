/*
 * Natu Vita — tiny local web server (no installs needed, Node.js 14+).
 * Run:  node server.js          → http://localhost:8080
 *       node server.js --open   → also opens your browser
 * Use another port:  PORT=3000 node server.js   (Windows: set PORT=3000 && node server.js)
 * Open from your phone on the same Wi-Fi:  HOST=0.0.0.0 node server.js  (Windows: set HOST=0.0.0.0 && node server.js)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ROOT = __dirname;
const HOST = process.env.HOST || '127.0.0.1'; // set HOST=0.0.0.0 to open the store from your phone on the same Wi-Fi
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.csv': 'text/csv; charset=utf-8'
};

const server = http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) { res.writeHead(400); return res.end('Bad request'); }
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const file = path.normalize(path.join(ROOT, urlPath));
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  // This preview server has no PHP: never send PHP source, the database scripts or dot-files.
  // Accounts, orders and the admin panel need WAMP (Apache + PHP + MySQL) — see README.
  const rel = path.relative(ROOT, file).split(path.sep);
  if (path.extname(file).toLowerCase() === '.php' || rel[0] === 'database' || rel.some((p) => p.startsWith('.'))) {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end('{"ok":false,"error":"no_php"}');
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<p style="font-family:sans-serif">404 — <a href="/">Natu Vita home</a></p>');
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
});

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

let port = parseInt(process.env.PORT, 10) || 8080;
const lastTry = port + 10;
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && port < lastTry) { port += 1; server.listen(port, HOST); }
  else { console.error(e.message); process.exit(1); }
});
server.on('listening', () => {
  const url = `http://localhost:${port}`;
  console.log(`\n  Natu Vita store is running:  ${url}\n  Press Ctrl+C to stop.\n`);
  if (process.argv.includes('--open')) openBrowser(url);
});
server.listen(port, HOST);
