// Servidor local simples: node server.js  →  http://localhost:5173
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname, port = +process.env.PORT || 5173;
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.wav':'audio/wav', '.mp3':'audio/mpeg', '.m4a':'audio/mp4' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end('404'); }
    const type = types[path.extname(f)] || 'application/octet-stream';
    // pedaços do arquivo (Range): o navegador precisa disso pra pular pra frente/trás no áudio
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m) {
      const a = m[1] ? +m[1] : d.length - +m[2], b = m[1] && m[2] ? Math.min(+m[2], d.length - 1) : d.length - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${a}-${b}/${d.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 });
      return res.end(d.subarray(a, b + 1));
    }
    res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': d.length }); res.end(d);
  });
}).listen(port, () => console.log('VERBO rodando em http://localhost:' + port));
