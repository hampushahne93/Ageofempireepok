// Liten server som skickar ut spelet och kopplar ihop spelare (online.js)
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000, ROOT = __dirname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
// Bara startsidan och spelets egna mappar går att hämta
const OK = /^\/(index\.html|(js|img|ljud)\/[\w\-/]+\.\w+)$/;

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  let url = req.url.split('?')[0]; if (url === '/') url = '/index.html';
  if (url === '/halsa') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  const type = TYPES[path.extname(url)];
  if (!OK.test(url) || !type) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Hittades inte'); }
  const file = path.join(ROOT, url);
  fs.stat(file, (err, s) => {
    if (err || !s.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Hittades inte'); }
    const tag = `"${s.size}-${Math.floor(s.mtimeMs)}"`, head = { 'Content-Type': type, 'Cache-Control': 'no-cache', ETag: tag };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
    res.writeHead(200, { ...head, 'Content-Length': s.size }); if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
});
require('./online.js')(server);
server.listen(PORT, '0.0.0.0', () => console.log('Epoker är igång på port ' + PORT));
