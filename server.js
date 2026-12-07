'use strict';
// Olst kaartquiz — eigen server zonder dependencies (Node 18+). Start met: HOST_PIN=geheim node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const HOST_PIN = process.env.HOST_PIN || crypto.randomBytes(9).toString('base64url');
if (!process.env.HOST_PIN) console.log('Geen HOST_PIN ingesteld. Quizmastercode voor deze start:', HOST_PIN);

const APP = 'olst-kaartquiz';
const MAX_PLAYERS = 150;
const MAX_BODY = 2048;

/* ---------- Spelstaat ---------- */
// players: id -> { id, token, name, joinedAt }
let game = { started: false, players: {} };
try {
  const loaded = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  if (loaded && typeof loaded.players === 'object' && loaded.players) game = { started: loaded.started === true, players: loaded.players };
} catch { /* eerste start of geen bestand */ }

let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = DATA_FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify(game), err => {
      if (err) return console.error('Opslaan mislukt:', err.message);
      fs.rename(tmp, DATA_FILE, e => { if (e) console.error('Opslaan mislukt:', e.message); });
    });
  }, 300);
}

const players = () => Object.values(game.players).sort((a, b) => a.joinedAt - b.joinedAt);

function stateFor(me, isHost) {
  const body = {
    app: APP,
    started: game.started,
    players: players().map(p => ({ id: p.id, name: p.name })),
    host: isHost
  };
  if (me) body.me = { id: me.id, name: me.name };
  return body;
}

/* ---------- Beveiliging ---------- */
function isValidPin(pin) {
  if (typeof pin !== 'string' || !pin) return false;
  const a = crypto.createHash('sha256').update(pin).digest();
  const b = crypto.createHash('sha256').update(HOST_PIN).digest();
  return crypto.timingSafeEqual(a, b);
}
// Laatste waarde van X-Forwarded-For: die voegt de proxy van Render toe, de rest kan de client zelf meesturen.
const clientIp = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',').pop().trim();
const buckets = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) { buckets.set(key, { n: 1, reset: now + windowMs }); return false; }
  b.n++;
  return b.n > max;
}
function blocked(key, max) {
  const b = buckets.get(key);
  return !!b && Date.now() <= b.reset && b.n >= max;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now > b.reset) buckets.delete(k); }, 60000).unref();

function cleanName(raw) {
  if (typeof raw !== 'string') return '';
  return raw.normalize('NFC').replace(/[\p{C}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
}

/* ---------- HTTP ---------- */
const STATIC = { '/': 'index.html', '/index.html': 'index.html' };
const SECURITY = {
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'"
};

function send(res, status, body) {
  res.writeHead(status, { ...SECURITY, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}
function text(res, status, body) {
  res.writeHead(status, { ...SECURITY, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const tooBig = () => Object.assign(new Error('Dat bericht is te groot.'), { status: 413 });
    if (Number(req.headers['content-length']) > MAX_BODY) return reject(tooBig());
    let size = 0; let done = false; const chunks = [];
    req.on('data', c => {
      if (done) return;
      size += c.length;
      if (size > MAX_BODY) { done = true; chunks.length = 0; reject(tooBig()); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (done) return;
      try {
        const v = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
        if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('geen object');
        resolve(v);
      } catch { reject(Object.assign(new Error('Ongeldige JSON.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function findPlayerByToken(token) {
  if (typeof token !== 'string' || !token) return null;
  return players().find(p => p.token === token) || null;
}

async function handleApi(req, res, pathname) {
  const me = findPlayerByToken(req.headers['x-player-token']);
  const pinHeader = req.headers['x-host-pin'];
  let isHost = false;
  if (pinHeader && (pathname === '/api/state' || pathname.startsWith('/api/host/'))) {
    const key = 'pin:' + clientIp(req);
    if (blocked(key, 10)) return send(res, 429, { error: 'Te veel pogingen. Probeer het over een paar minuten opnieuw.' });
    isHost = isValidPin(pinHeader);
    if (!isHost) {
      if (limited(key, 10, 300000)) return send(res, 429, { error: 'Te veel pogingen. Probeer het over een paar minuten opnieuw.' });
      return send(res, 403, { error: 'Deze quizmastercode klopt niet.' });
    }
  }

  if (req.method === 'GET' && pathname === '/api/state') return send(res, 200, stateFor(me, isHost));

  const known = pathname === '/api/join' || pathname === '/api/host/start' || pathname === '/api/host/reset';
  if (!known) return send(res, 404, { error: 'Niet gevonden.' });
  if (req.method !== 'POST') return send(res, 405, { error: 'Methode niet toegestaan.' });
  if (pathname.startsWith('/api/host/') && !isHost) return send(res, 403, { error: 'Alleen de quizmaster kan dit doen.' });
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'Stuur JSON.' });
  const body = await readJson(req);

  if (pathname === '/api/join') {
    if (limited('join:' + clientIp(req), 60, 60000)) return send(res, 429, { error: 'Te veel aanmeldingen tegelijk. Probeer het zo nog eens.' });
    const name = cleanName(body.name);
    if (!name) return send(res, 400, { error: 'Vul je naam in.' });
    if (players().length >= MAX_PLAYERS) return send(res, 409, { error: 'De trein zit vol.' });
    const player = { id: crypto.randomBytes(6).toString('hex'), token: crypto.randomBytes(24).toString('hex'), name, joinedAt: Date.now() };
    game.players[player.id] = player;
    scheduleSave();
    return send(res, 201, { token: player.token });
  }
  if (pathname === '/api/host/start') { game.started = true; scheduleSave(); return send(res, 200, stateFor(me, true)); }
  if (pathname === '/api/host/reset') { game = { started: false, players: {} }; scheduleSave(); return send(res, 200, stateFor(null, true)); }
  return send(res, 404, { error: 'Niet gevonden.' });
}

const server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://x');
    if (pathname === '/healthz') return text(res, 200, 'ok');
    if (pathname === '/robots.txt') return text(res, 200, 'User-agent: *\nDisallow: /\n');
    if (pathname.startsWith('/api/')) return await handleApi(req, res, pathname);
    const file = STATIC[pathname];
    if (req.method !== 'GET' || !file) return text(res, 404, 'Niet gevonden');
    const data = await fs.promises.readFile(path.join(__dirname, file));
    res.writeHead(200, { ...SECURITY, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(data);
  } catch (e) {
    if (res.headersSent) return res.end();
    if (e.status === 413) res.setHeader('Connection', 'close');
    send(res, e.status || 500, { error: e.status ? e.message : 'Er ging iets mis op de server.' });
  }
});

server.listen(PORT, () => console.log('Olst kaartquiz draait op poort ' + PORT));
