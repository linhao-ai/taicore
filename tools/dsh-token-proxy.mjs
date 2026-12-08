import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const POCKET_PORT = 3081;
const PRIMARY_PORT = 57548;
const GATEWAY = 'http://127.0.0.1:8766';
const LISTEN_PORT = Number(process.env.POCKET_BRIDGE_PORT || 3082);

function pocketToken() {
  try {
    const dir = path.join(os.homedir(), '.dsh', 'dsh-pocket');
    for (const n of ['token', 'token-lan']) {
      const p = path.join(dir, n);
      if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8').trim();
    }
  } catch (e) {}
  return '';
}

const TOKEN = pocketToken();
let POCKET_COOKIE = '';
let AUTH_COOKIE = '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function raw(opts, body) {
  return new Promise((resolve) => {
    const req = http.request(opts, (res) => {
      res.resume();
      res.on('end', () => resolve({ status: res.statusCode, cookies: res.headers['set-cookie'] || [] }));
    });
    req.on('error', () => resolve({ status: 0, cookies: [] }));
    req.setTimeout(6000, () => { try { req.destroy(); } catch (e) {} resolve({ status: 0, cookies: [] }); });
    if (body) req.end(body); else req.end();
  });
}

async function ensureGateway() {
  for (let i = 0; i < 25; i++) {
    try {
      const r = await fetch(GATEWAY + '/api/status', { signal: AbortSignal.timeout(1500) });
      const j = await r.json();
      if (j && j.status === 'ready') return true;
      if (j && j.status !== 'starting') await fetch(GATEWAY + '/api/start', { method: 'POST', signal: AbortSignal.timeout(5000) }).catch(() => {});
    } catch (e) {}
    await sleep(800);
  }
  return false;
}


function webToken() {
  try {
    const log = path.join(process.env.APPDATA || os.homedir(), 'dsh-desktop', 'logs', 'dsh-web.log');
    const s = fs.readFileSync(log, 'utf8');
    const m = [...s.matchAll(/\?token=([A-Za-z0-9_\-]+)/g)].pop();
    return m ? m[1] : '';
  } catch (e) { return ''; }
}
async function webTokenLogin() {
  const t = webToken();
  if (!t) return false;
  const r = await raw({ hostname: '127.0.0.1', port: PRIMARY_PORT, path: '/?token=' + t, method: 'GET', headers: { Host: '127.0.0.1:' + PRIMARY_PORT } });
  for (const line of r.cookies) {
    const m = /dsh-auth-[^=;\s]+=[^;]+/.exec(line);
    if (m) AUTH_COOKIE = m[0];
  }
  return !!AUTH_COOKIE;
}

async function handshake() {
  if (!TOKEN) return false;
  const body = 'token=' + encodeURIComponent(TOKEN);
  const login = await raw({
    hostname: '127.0.0.1', port: POCKET_PORT, path: '/pocket-login', method: 'POST',
    headers: { Host: 'test.trycloudflare.com', 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body) },
  }, body);
  for (const line of login.cookies) {
    const m = /dsh_pocket_token=[^;]+/.exec(line);
    if (m) POCKET_COOKIE = m[0];
  }
  if (!POCKET_COOKIE) return false;
  const step = await raw({
    hostname: '127.0.0.1', port: POCKET_PORT, path: '/?dsh-pocket-auth=1', method: 'GET',
    headers: { Host: 'test.trycloudflare.com', Cookie: POCKET_COOKIE },
  });
  for (const line of step.cookies) {
    const m = /dsh-auth-[^=;\s]+=[^;]+/.exec(line);
    if (m) AUTH_COOKIE = m[0];
  }
  return !!AUTH_COOKIE;
}

// 不再启动第二个 dsh 实例（避免工作区锁）；握手由 pocket 直接完成
// await ensureGateway();
for (let i = 0; i < 8; i++) {
  if (await handshake()) break;
  await sleep(600);
}
if (!AUTH_COOKIE) { await webTokenLogin(); }
const logLine = 'bridge: token=' + (TOKEN ? 'yes' : 'no') + ' pocket=' + (POCKET_COOKIE ? 'yes' : 'no') + ' auth=' + (AUTH_COOKIE ? 'yes' : 'no') + '\\n';
try { fs.appendFileSync(path.join(os.tmpdir(), 'wedao-bridge.log'), logLine); } catch (e) {}
console.log(logLine.trim());

function headersFor(base, withOrigin) {
  const h = { ...base, host: '127.0.0.1:' + PRIMARY_PORT };
  delete h['accept-encoding'];
  const cookies = [POCKET_COOKIE, AUTH_COOKIE, base.cookie].filter(Boolean).join('; ');
  if (cookies) h.cookie = cookies;
  h.origin = 'http://127.0.0.1:' + PRIMARY_PORT;
  if (h.referer) h.referer = 'http://127.0.0.1:' + PRIMARY_PORT + '/';
  delete h['sec-fetch-site'];
  delete h['sec-fetch-mode'];
  return h;
}

http.createServer((req, res) => {
  const headers = headersFor(req.headers, false);
  const p = http.request({ hostname: '127.0.0.1', port: PRIMARY_PORT, path: req.url, method: req.method, headers }, (pr) => {
    const ct = String(pr.headers['content-type'] || '');
    if (ct.indexOf('text/html') >= 0) {
      let body = '';
      pr.setEncoding('utf8');
      pr.on('data', (chunk) => { body += chunk; });
      pr.on('end', () => {
        body = body.replace('var LIMIT_MS = 45000;', 'var LIMIT_MS = 240000;').replace(/DSH Pack/g, '为道 WeDAO');
        const buf = Buffer.from(body, 'utf8');
        delete pr.headers['content-encoding'];
        delete pr.headers['content-length'];
        pr.headers['content-length'] = String(buf.length);
        res.writeHead(pr.statusCode || 502, pr.headers);
        res.end(buf);
      });
      return;
    }
    res.writeHead(pr.statusCode || 502, pr.headers);
    pr.pipe(res);
  });
  p.on('error', () => {
    try { res.writeHead(502, { 'Content-Type': 'text/plain' }); res.end('bad gateway'); } catch (e) {}
  });
  req.pipe(p);
}).on('upgrade', (req, socket, head) => {
  const headers = headersFor(req.headers, true);
  const lines = [req.method + ' ' + req.url + ' HTTP/1.1'];
  for (const [k, v] of Object.entries(headers)) {
    if (v === undefined) continue;
    lines.push(k + ': ' + v);
  }
  const up = net.connect(PRIMARY_PORT, '127.0.0.1', () => {
    up.write(lines.join('\r\n') + '\r\n\r\n');
    if (head && head.length) up.write(head);
    up.pipe(socket);
    socket.pipe(up);
    up.on('error', () => socket.destroy());
    socket.on('error', () => up.destroy());
  });
  up.on('error', () => socket.destroy());
}).listen(LISTEN_PORT, '0.0.0.0', () => {
  console.log('bridge on ' + LISTEN_PORT + ' -> primary ' + PRIMARY_PORT);
});
