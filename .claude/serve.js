// Простой локальный сервер для предпросмотра
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
http.createServer((q, s) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  const type = types[path.extname(f)];
  if (!f.startsWith(root + path.sep) || !type || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(s);
}).listen(process.env.PORT || 5173, '127.0.0.1');
