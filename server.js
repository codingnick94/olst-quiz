'use strict';
/* Olst kaartquiz — server voor samenspel zonder Claude-artifact. Node 18+, alleen ingebouwde modules, geen npm.
   Render: Web Service, free plan. Build Command leeg (of `true`), Start Command `node server.js`. Render zet PORT zelf.
   De stand staat alleen in het geheugen: na slaap (~15 min stil) of een herstart is alles weg. Dat is bedoeld.
   Lokaal: `node server.js` en open http://localhost:3000 (host: http://localhost:3000/?host). */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const COLS = ['game', 'spelers', 'scores'];
const ID = /^[A-Za-z0-9_-]{1,64}$/;
const MAX_BODY = 4096;      // bytes per write
const MAX_DOCS = 200;       // docs per collectie
const MAX_NAME = 30;        // tekens voor naam/name
const RATE_MAX = 3000;      // verzoeken per IP per minuut; ruim, want achter één wifi of proxy-IP deelt het hele team deze teller
const RATE_MS = 60000;
const PING_MS = 25000;      // keepalive op de stream
const MAX_STREAMS = 300;    // open streams in totaal (bewust niet per IP, om dezelfde reden)

const data = Object.fromEntries(COLS.map(c => [c, new Map()]));
const all = () => Object.fromEntries(COLS.map(c => [c, Object.fromEntries(data[c])]));

/* ---------- Stream (Server-Sent Events) ---------- */
const streams = new Set();
const sse = (res, m) => res.write('data: ' + JSON.stringify(m) + '\n\n');
const push = (c, id, d) => streams.forEach(res => sse(res, {t:'put', c, id, d}));
setInterval(() => streams.forEach(res => sse(res, {t:'ping'})), PING_MS).unref(); // client merkt zo ook een stille stream

/* ---------- Rate limit per IP ---------- */
// Laatste waarde van X-Forwarded-For: die zet de proxy van Render erbij; eerdere waarden kan de client zelf meesturen.
const clientIp = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',').pop().trim();
const hits = new Map();
function limited(ip){
  const now = Date.now(), b = hits.get(ip);
  if (!b || now > b.reset){ hits.set(ip, {n:1, reset:now + RATE_MS}); return false; }
  return ++b.n > RATE_MAX;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of hits) if (now > b.reset) hits.delete(k); }, RATE_MS).unref();

/* ---------- HTTP ---------- */
const BASE = {'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-store'};
function json(res, status, body, extra){
  res.writeHead(status, {...BASE, 'Content-Type':'application/json; charset=utf-8', ...extra});
  res.end(JSON.stringify(body));
}

function readBody(req, res, done){
  if (Number(req.headers['content-length']) > MAX_BODY) return json(res, 413, {error:'te groot'}, {Connection:'close'});
  const chunks = []; let size = 0, stop = false;
  req.on('data', c => {
    if (stop) return;
    size += c.length;
    if (size > MAX_BODY){ stop = true; json(res, 413, {error:'te groot'}, {Connection:'close'}); return; }
    chunks.push(c);
  });
  req.on('end', () => {
    if (stop) return;
    let v;
    try { v = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch(e){ return json(res, 400, {error:'geen json'}); }
    if (!v || typeof v !== 'object' || Array.isArray(v)) return json(res, 400, {error:'geen object'});
    done(v);
  });
}

function clean(d){
  for (const k of ['naam', 'name']) if (typeof d[k] === 'string') d[k] = d[k].slice(0, MAX_NAME);
  return d;
}

function api(req, res, p){
  if (limited(clientIp(req))) return json(res, 429, {error:'te veel verzoeken'});
  if (p === '/api/all' && req.method === 'GET') return json(res, 200, {app:'olst-quiz', data:all()});
  if (p === '/api/stream' && req.method === 'GET'){
    if (streams.size >= MAX_STREAMS) return json(res, 503, {error:'te veel verbindingen'});
    res.writeHead(200, {'Content-Type':'text/event-stream', 'Cache-Control':'no-cache, no-transform', 'Connection':'keep-alive', 'X-Accel-Buffering':'no'});
    res.write('retry: 3000\n\n');
    sse(res, {t:'all', data:all()}); // bij elke (her)verbinding eerst de volledige stand
    streams.add(res);
    req.on('close', () => streams.delete(res));
    return;
  }
  const m = /^\/api\/([^/]+)\/([^/]+)$/.exec(p);
  if (!m || !COLS.includes(m[1])) return json(res, 404, {error:'onbekende collectie'});
  if (!ID.test(m[2])) return json(res, 400, {error:'ongeldig doc-id'});
  const col = data[m[1]], id = m[2];
  if (req.method === 'GET') return json(res, 200, {d:col.get(id) ?? null});
  if (req.method === 'DELETE'){ if (col.delete(id)) push(m[1], id, null); return json(res, 200, {ok:true}); }
  if (req.method !== 'PUT' && req.method !== 'PATCH') return json(res, 405, {error:'methode niet toegestaan'});
  readBody(req, res, body => {
    if (!col.has(id) && col.size >= MAX_DOCS) return json(res, 409, {error:'collectie vol'});
    const d = clean(req.method === 'PATCH' ? {...(col.get(id) || {}), ...body} : body);
    if (Buffer.byteLength(JSON.stringify(d)) > MAX_BODY) return json(res, 413, {error:'te groot'}); // ook na samenvoegen
    col.set(id, d); push(m[1], id, d);
    json(res, 200, {ok:true});
  });
}

const server = http.createServer((req, res) => {
  let p;
  try { p = new URL(req.url, 'http://x').pathname; } catch(e){ return json(res, 400, {error:'ongeldige url'}); }
  if (p.startsWith('/api/')) return api(req, res, p);
  if ((p === '/' || p === '/index.html') && (req.method === 'GET' || req.method === 'HEAD')){
    return fs.readFile(path.join(__dirname, 'index.html'), (err, html) => {
      if (err){ res.writeHead(500, BASE); return res.end(); }
      res.writeHead(200, {...BASE, 'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-cache'});
      res.end(req.method === 'HEAD' ? undefined : html);
    });
  }
  res.writeHead(404, {...BASE, 'Content-Type':'text/plain; charset=utf-8'});
  res.end('Niet gevonden');
});

server.listen(PORT, () => console.log('Olst kaartquiz draait op poort ' + PORT));
