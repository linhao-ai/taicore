import http from 'node:http';
import { spawn } from 'node:child_process';

const PORT = Number(process.env.TUNNEL_PORT || 8898);
const LOCAL = 'http://127.0.0.1:3082';
let proc = null;
let publicUrl = '';
let starting = false;
let lastError = '';
let provider = '';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
}
function json(res, code, obj) {
  cors(res);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function parse(s) {
  const m = /(https:\/\/[a-z0-9.-]+(?:serveousercontent\.com|lhr\.life|trycloudflare\.com))/.exec(s);
  if (m) { publicUrl = m[1]; starting = false; }
}

function startServeo() {
  provider = 'serveo';
  proc = spawn('ssh', ['-o', 'StrictHostKeyChecking=no', '-o', 'ServerAliveInterval=20', '-R', '80:127.0.0.1:3082', 'serveo.net'], { windowsHide: true });
  const onData = (b) => parse(b.toString());
  proc.stdout.on('data', onData);
  proc.stderr.on('data', onData);
  proc.on('exit', () => { proc = null; starting = false; });
}

function startCloudflared() {
  provider = 'cloudflare';
  proc = spawn('D:\\为道 WeDAO\\dsh-desktop\\tools\\cloudflared.exe', ['tunnel', '--url', LOCAL, '--no-autoupdate'], { windowsHide: true });
  const onData = (b) => parse(b.toString());
  proc.stdout.on('data', onData);
  proc.stderr.on('data', onData);
  proc.on('exit', () => { proc = null; starting = false; });
}

function start() {
  if (proc) return;
  starting = true; publicUrl = ''; lastError = '';
  startServeo();
  setTimeout(() => {
    if (starting && !publicUrl) {
      try { if (proc) proc.kill(); } catch (e) {}
      proc = null;
      startCloudflared();
      setTimeout(() => { if (starting && !publicUrl) { try { if (proc) proc.kill(); } catch (e) {} proc = null; starting = false; lastError = 'tunnel unavailable'; } }, 25000);
    }
  }, 20000);
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204).end(); return; }
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname === '/start') { start(); return json(res, 200, { ok: true, starting }); }
  if (u.pathname === '/stop') {
    try { if (proc) proc.kill(); } catch (e) {}
    proc = null; publicUrl = ''; starting = false;
    return json(res, 200, { ok: true });
  }
  if (u.pathname === '/status') {
    return json(res, 200, { ok: true, url: publicUrl, starting, running: !!proc, provider, error: lastError });
  }
  json(res, 404, { ok: false });
});
server.listen(PORT, '127.0.0.1', () => console.log('tunnel service on ' + PORT));
