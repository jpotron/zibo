// Lance le jeu sur ce PC : node serveur.js puis http://localhost:8770
const http = require('http'), fs = require('fs'), path = require('path');
const T = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.wasm':'application/wasm', '.webmanifest':'application/manifest+json', '.png':'image/png', '.svg':'image/svg+xml' };
http.createServer((q, r) => {
  let f; try { f = path.normalize(path.join(__dirname, decodeURIComponent(q.url.split('?')[0]))); } catch { r.writeHead(400).end(); return; }
  if (f !== __dirname && !f.startsWith(__dirname + path.sep) || /[\\/]\.git/.test(f)) { r.writeHead(403).end(); return; }
  if (f.endsWith(path.sep) || f === __dirname) f = path.join(f, 'index.html');
  fs.stat(f, (e, s) => {
    if (e || !s.isFile()) { r.writeHead(404).end('Introuvable'); return; }
    r.writeHead(200, { 'Content-Type':T[path.extname(f)] || 'application/octet-stream', 'Content-Length':s.size, 'Cross-Origin-Opener-Policy':'same-origin', 'Cross-Origin-Embedder-Policy':'require-corp', 'Cache-Control':'no-cache' });
    fs.createReadStream(f).pipe(r);
  });
}).listen(8770, '127.0.0.1', () => console.log('Zibo : http://localhost:8770'));
