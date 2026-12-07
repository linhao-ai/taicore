import { fileURLToPath } from 'node:url';
// 为道 WeDAO 服务管理器（按需启动 + 空闲回收）
// 常驻内存约 25MB，替代 4 个常驻服务（约 1GB）
import http from 'node:http';
import net from 'node:net';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const PORT = Number(process.env.SM_PORT || 8799);
const IDLE_MS = Number(process.env.SM_IDLE_MIN || 60 * 24 * 365) * 60 * 1000;
const PERSIST_SERVICES = new Set(['img','video','team','huoke','account','usage']); // 常驻：账号服务不自动回收（手机端依赖）
const ROOT = process.env.SM_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const NODE = process.execPath;
let mobileTunnel = { proc: null, url: '' };

async function ensureGateway() {
  const base = 'http://127.0.0.1:8766';
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(base + '/api/status', { signal: AbortSignal.timeout(1500) });
      const j = await r.json();
      if (j && j.url) return j;
      if (j && j.status !== 'starting') {
        await fetch(base + '/api/start', { method: 'POST', signal: AbortSignal.timeout(5000) }).catch(() => {});
      }
    } catch (e) {
      try {
        spawn(process.execPath, [path.join(ROOT, 'mobile-gateway', 'server.mjs')], {
          cwd: path.join(ROOT, 'mobile-gateway'), detached: true, stdio: 'ignore', windowsHide: true,
        }).unref();
      } catch (x) {}
    }
    await new Promise((r) => setTimeout(r, 700));
  }
  return null;
}

function lanAddress() {
  try {
    const nets = os.networkInterfaces();
    for (const list of Object.values(nets)) {
      for (const n of list || []) {
        if (n.family === 'IPv4' && !n.internal && n.address.startsWith('192.168.')) return n.address;
      }
    }
  } catch (e) {}
  return '127.0.0.1';
}

function pocketToken() {
  try {
    const dir = path.join(os.homedir(), '.dsh', 'dsh-pocket');
    const p1 = path.join(dir, 'token');
    if (fs.existsSync(p1)) return fs.readFileSync(p1, 'utf8').trim();
    const p = path.join(dir, 'token-lan');
    return fs.readFileSync(p, 'utf8').trim();
  } catch (e) { return ''; }
}
let mobileToken = '';
function publicUrl(url) {
  return url + '/';
}
function withToken(url) {
  const t = pocketToken();
  return t ? (url + (url.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(t)) : url;
}

const SERVICES = {
  img: { port: 8793, dir: 'img-studio', entry: 'server.mjs' },
  video: { port: 8790, dir: 'video-workshop', entry: 'server.mjs' },
  team: { port: 8796, dir: 'team-room', entry: 'server.mjs' },
  huoke: { port: 8792, dir: 'get-clients', entry: 'server.mjs' },
  account: { port: 8800, dir: 'account-service', entry: 'server.mjs' },
  usage: { port: 8791, dir: 'usage-center', entry: 'server.mjs' },
};

const state = {}; // name -> { proc, lastUsed, autoStarted }

function isOpen(port) {
  return new Promise((res) => {
    const s = net.connect({ host: '127.0.0.1', port }, () => { s.destroy(); res(true); });
    s.on('error', () => res(false));
    s.setTimeout(600, () => { s.destroy(); res(false); });
  });
}

async function ensure(name) {
  const svc = SERVICES[name];
  if (!svc) return { ok: false, reason: 'unknown service' };
  const st = state[name] || (state[name] = { proc: null, lastUsed: 0, autoStarted: false });
  st.lastUsed = Date.now();

  if (await isOpen(svc.port)) return { ok: true, started: false, port: svc.port };

  const dir = path.join(ROOT, svc.dir);
  const entry = path.join(dir, svc.entry);
  if (!fs.existsSync(entry)) return { ok: false, reason: 'entry missing: ' + entry };

  const logDir = path.join(os.homedir(), '.wedao-svc');
  fs.mkdirSync(logDir, { recursive: true });
  const out = fs.openSync(path.join(logDir, name + '.log'), 'a');
  const proc = spawn(NODE, [entry], { cwd: dir, stdio: ['ignore', out, out], windowsHide: true, detached: false });
  st.proc = proc; st.autoStarted = true;
  proc.on('exit', () => { st.proc = null; st.autoStarted = false; });

  // 等端口就绪（最多 12 秒）
  for (let i = 0; i < 24; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (await isOpen(svc.port)) return { ok: true, started: true, port: svc.port };
  }
  return { ok: false, reason: 'start timeout', port: svc.port };
}

function stop(name) {
  const st = state[name];
  if (st && st.proc) {
    try { st.proc.kill(); } catch {}
    st.proc = null; st.autoStarted = false;
    return true;
  }
  return false;
}

setInterval(async () => {
  const now = Date.now();
  for (const name of Object.keys(state)) {
    const st = state[name];
    if (!PERSIST_SERVICES.has(name) && st.autoStarted && st.lastUsed && now - st.lastUsed > IDLE_MS) {
      const open = await isOpen(SERVICES[name].port);
      if (open) { stop(name); console.log('[idle stop]', name); }
    }
  }
}, 60 * 1000);

const send = (res, code, obj) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(obj));
};

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': '*' });
    return res.end();
  }
  // WHOAMI：区分发行版（cwd 含 WeDAO）与开发环境
  if (u.pathname === '/whoami') {
    const cwd = String(process.cwd() || '');
    const product = /WeDAO|为道/i.test(cwd) ? 'wedao' : 'dev';
    return send(res, 200, { ok: true, product, cwd });
  }
  if (u.pathname === '/status') {
    const list = {};
    for (const [n, s] of Object.entries(SERVICES)) list[n] = { port: s.port, open: await isOpen(s.port) };
    return send(res, 200, { ok: true, services: list });
  }
  if (u.pathname === '/ensure') {
    const name = u.searchParams.get('name') || '';
    try { return send(res, 200, await ensure(name)); } catch (e) { return send(res, 200, { ok: false, reason: e.message }); }
  }
  // OPEN_URL
  if (u.pathname === '/open-url') {
    const target = u.searchParams.get('url') || '';
    if (!/^https?:\/\//i.test(target)) return send(res, 400, { ok: false, reason: 'bad url' });
    try {
      const { spawn } = await import('node:child_process');
      spawn('cmd.exe', ['/c', 'start', '', target], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      return send(res, 200, { ok: true });
    } catch (e) { return send(res, 500, { ok: false, reason: e.message }); }
  }
  // LOG：客户端自检日志
  if (u.pathname === '/log' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 8192) req.destroy(); });
    req.on('end', () => {
      try {
        const j = JSON.parse(body || '{}');
        const line = new Date().toISOString() + ' [' + (j.tag || '?') + '] ' + String(j.msg || '') + '\n';
        const f = path.join(os.tmpdir(), 'wedao-selfcheck.log');
        fs.appendFileSync(f, line, 'utf8');
        send(res, 200, { ok: true, file: f });
      } catch (e) {
        send(res, 500, { ok: false, reason: e.message });
      }
    });
    return;
  }

  // UPDATE_APPLY：下载最新安装包并启动安装
  if (u.pathname === '/update/apply' && req.method === 'POST') {
    (async () => {
      try {
        const UPDATE_HOSTS = [
  'https://taicore-1453181681.cos.ap-guangzhou.myqcloud.com',
  'https://dl.wedao.org.cn',
];
    let r = null;
    for (const host of UPDATE_HOSTS) {
      try {
        r = await fetch(host + '/assets/app/latest.json?t=' + Date.now());
        if (r && r.ok) break;
      } catch (e) { r = null; }
    }
        const latest = await r.json();
        if (!latest || !latest.url) return send(res, 500, { ok: false, reason: 'no latest.json' });
        const file = path.join(os.tmpdir(), 'WeDAO-Setup-' + latest.version + '.exe');
        send(res, 200, { ok: true, version: latest.version, file });
        const dl = spawn('curl.exe', ['-sSL', '--retry', '5', '-o', file, latest.url], { detached: true, stdio: 'ignore', windowsHide: true });
        dl.on('exit', () => {
          try {
            if (fs.existsSync(file) && fs.statSync(file).size > 50 * 1024 * 1024) {
              spawn(file, ['/S'], { detached: true, stdio: 'ignore' }).unref();
            }
          } catch (e) {}
        });
        dl.unref();
      } catch (e) {
        try { send(res, 500, { ok: false, reason: e.message }); } catch (x) {}
      }
    })();
    return;
  }

  // UPDATE_CHECK：查询最新版本
  if (u.pathname === '/update/check') {
    (async () => {
      try {
        const UPDATE_HOSTS = [
  'https://taicore-1453181681.cos.ap-guangzhou.myqcloud.com',
  'https://dl.wedao.org.cn',
];
    let r = null;
    for (const host of UPDATE_HOSTS) {
      try {
        r = await fetch(host + '/assets/app/latest.json?t=' + Date.now());
        if (r && r.ok) break;
      } catch (e) { r = null; }
    }
        const latest = await r.json();
        let current = '';
        try { current = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).version || ''; } catch (e) {}
        const cmp = (a, b) => {
          const pa = String(a || '').split('.').map((n) => parseInt(n, 10) || 0);
          const pb = String(b || '').split('.').map((n) => parseInt(n, 10) || 0);
          for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
            const x = pa[i] || 0, y = pb[i] || 0;
            if (x !== y) return x > y ? 1 : -1;
          }
          return 0;
        };
        const hasUpdate = !!(latest && latest.version && current && cmp(latest.version, current) > 0);
        send(res, 200, { ok: true, current, hasUpdate, latest });
      } catch (e) {
        send(res, 500, { ok: false, reason: e.message });
      }
    })();
    return;
  }

  // MOBILE_TUNNEL：跨网络手机访问（cloudflared 快速隧道）
  if (u.pathname === '/mobile/tunnel/status') {
    return send(res, 200, { ok: true, url: mobileTunnel.url || '', full: mobileTunnel.url ? publicUrl(mobileTunnel.url) : '', running: !!mobileTunnel.proc });
  }
  if (u.pathname === '/mobile/tunnel/stop' && req.method === 'POST') {
    try { if (mobileTunnel.proc) mobileTunnel.proc.kill(); } catch (e) {}
    mobileTunnel = { proc: null, url: '' };
    return send(res, 200, { ok: true });
  }
  if (u.pathname === '/mobile/tunnel/start' && req.method === 'POST') {
    if (mobileTunnel.url && mobileTunnel.proc) return send(res, 200, { ok: true, url: mobileTunnel.url, full: publicUrl(mobileTunnel.url) });
    const proxyFile = path.join(ROOT, 'tools', 'pocket-proxy.mjs');
    if (fs.existsSync(proxyFile)) {
      try {
        const probe = await fetch('http://127.0.0.1:3082/', { signal: AbortSignal.timeout(800) });
      } catch (e) {
        try { spawn(process.execPath, [proxyFile], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); } catch (x) {}
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
    const gw = await ensureGateway();
    const gwToken = gw && gw.url ? (/([?&])token=([^&]+)/.exec(gw.url) || [])[2] : '';
    const lanIp = lanAddress();
    if (gw) mobileToken = gwToken;
    const tp = path.join(ROOT, 'tools', 'dsh-token-proxy.mjs');
    if (fs.existsSync(tp)) {
      try { await fetch('http://127.0.0.1:3082/', { signal: AbortSignal.timeout(800) }); }
      catch (e) { try { spawn(process.execPath, [tp], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); } catch (x) {} await new Promise((r) => setTimeout(r, 1500)); }
    }
    const cf = path.join(ROOT, 'tools', 'cloudflared.exe');
    if (!fs.existsSync(cf)) return send(res, 500, { ok: false, reason: 'cloudflared missing' });
    try {
      const child = spawn(cf, ['tunnel', '--url', 'http://127.0.0.1:3082', '--no-autoupdate'], { windowsHide: true });
      mobileTunnel = { proc: child, url: '' };
      let buf = '';
      child.stderr.on('data', (d) => {
        buf += d.toString();
        const m = buf.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
        if (m && !mobileTunnel.url) mobileTunnel.url = m[0];
        if (buf.length > 200000) buf = buf.slice(-40000);
      });
      child.on('exit', () => { mobileTunnel = { proc: null, url: '' }; });
      for (let i = 0; i < 100; i++) {
        if (mobileTunnel.url) return send(res, 200, { ok: true, url: mobileTunnel.url, full: publicUrl(mobileTunnel.url) });
        await new Promise((r) => setTimeout(r, 400));
      }
      return send(res, 500, { ok: false, reason: 'tunnel timeout' });
    } catch (e) {
      return send(res, 500, { ok: false, reason: e.message });
    }
  }

  if (u.pathname === '/mobile/pin') {
    return send(res, 200, { ok: true, pin: pocketToken() });
  }

  if (u.pathname === '/stop') {
    return send(res, 200, { ok: stop(u.searchParams.get('name') || '') });
  }
  send(res, 404, { ok: false, reason: 'not found' });
});

server.listen(PORT, '127.0.0.1', () => console.log('[svc-manager] http://127.0.0.1:' + PORT + ' root=' + ROOT));
