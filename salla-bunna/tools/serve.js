// Static server for live-testing on the real store from Chrome: http://127.0.0.1:8765/{dist,assets}/…
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const T = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  const h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Private-Network': 'true', 'Cache-Control': 'no-store' };
  if (q.method === 'OPTIONS') { r.writeHead(204, h); return r.end(); }
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, h); return r.end(); }
  r.writeHead(200, Object.assign({ 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }, h));
  fs.createReadStream(f).pipe(r);
}).listen(8765, '127.0.0.1', () => console.log('serving on http://127.0.0.1:8765'));
