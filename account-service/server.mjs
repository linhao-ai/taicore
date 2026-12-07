import { fileURLToPath } from 'node:url';
// 为道 WeDAO 账号服务（1.3.1 基础版）
// 手机号验证码登录 + 微信扫码（预留）+ 设备限制 + 生图计次
// 数据：%APPDATA%\WeDAO\account\ 下 JSON 存储（后续可换 MySQL）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const PORT = Number(process.env.ACC_PORT || 8800);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(process.env.APPDATA || os.homedir(), 'WeDAO', 'account');
fs.mkdirSync(DATA, { recursive: true });

const DB_FILE = path.join(DATA, 'db.json');
const db = (() => {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return { users: {}, sessions: {}, codes: {}, devices: {}, credits: {}, orders: [] }; }
})();
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');

function lanIp() {
  try {
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const ni of nets[name] || []) {
        if (ni.family === 'IPv4' && !ni.internal) return ni.address;
      }
    }
  } catch (e) {}
  return '127.0.0.1';
}

const send = (res, code, obj) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' });
  res.end(JSON.stringify(obj));
};
const readBody = (req) => new Promise((r) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => r(b)); });
const token = () => crypto.randomBytes(24).toString('hex');
const now = () => new Date().toISOString();

function userByToken(req) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const s = db.sessions[t];
  if (!s) return null;
  const u = db.users[s.userId] || Object.values(db.users).find((x) => x.id === s.userId);
  return u ? { user: u, session: s, token: t } : null;
}

const FREE_CREDITS = 10;       // 新用户赠送
const MAX_DEVICES = 2;         // 单账号最多设备数

// ===== 授权 / 试用（本地离线校验）=====
const LICENSE_FILE = path.join(process.env.APPDATA || os.homedir(), 'WeDAO', 'license.json');
const TRIAL_FILE = path.join(process.env.APPDATA || os.homedir(), 'WeDAO', 'trial.json');
const LICENSE_PUB = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAV9niLspUN6BR5DjfavKarUdxjSE0DadbRMbL1/4XQyY=
-----END PUBLIC KEY-----`;
function deviceId() {
  let mac = '';
  try {
    const nets = os.networkInterfaces();
    for (const k of Object.keys(nets)) {
      for (const ni of nets[k] || []) {
        if (!ni.internal && ni.mac && ni.mac !== '00:00:00:00:00:00') { mac = ni.mac; break; }
      }
      if (mac) break;
    }
  } catch (e) {}
  return crypto.createHash('sha256').update(os.hostname() + '|' + mac + '|' + os.arch()).digest('hex').slice(0, 16).toUpperCase();
}
function readJsonFile(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } }
function writeJsonFile(f, v) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2), 'utf8'); }
function verifyCode(code, dev) {
  try {
    const parts = String(code || '').trim().split('.');
    if (parts.length !== 3 || parts[0] !== 'WD1') return { ok: false, reason: '格式不正确' };
    const payload = Buffer.from(parts[1], 'base64url').toString('utf8');
    const sig = Buffer.from(parts[2], 'base64url');
    const pub = crypto.createPublicKey(LICENSE_PUB);
    if (!crypto.verify(null, Buffer.from(payload), pub, sig)) return { ok: false, reason: '签名无效' };
    const data = JSON.parse(payload);
    if (data.exp < new Date().toISOString().slice(0, 10)) return { ok: false, reason: '已过期', data };
    if (data.device && data.device !== '*' && dev && data.device !== dev) return { ok: false, reason: '设备不匹配', data };
    return { ok: true, data };
  } catch (e) { return { ok: false, reason: '校验异常' }; }
}
function licenseStatus() {
  const dev = deviceId();
  const lic = readJsonFile(LICENSE_FILE, null);
  if (lic && lic.code) {
    const r = verifyCode(lic.code, dev);
    if (r.ok) {
      const days = Math.ceil((new Date(r.data.exp + 'T23:59:59') - Date.now()) / 86400000);
      return { ok: true, state: 'active', tier: r.data.tier, exp: r.data.exp, daysLeft: days, device: dev };
    }
    return { ok: true, state: 'invalid', reason: r.reason, exp: r.data && r.data.exp, device: dev };
  }
  let t = readJsonFile(TRIAL_FILE, null);
  if (!t) { t = { start: new Date().toISOString().slice(0, 10) }; writeJsonFile(TRIAL_FILE, t); }
  const end = new Date(new Date(t.start + 'T00:00:00').getTime() + 7 * 86400000);
  const days = Math.ceil((end - Date.now()) / 86400000);
  return { ok: true, state: days > 0 ? 'trial' : 'expired', daysLeft: Math.max(0, days), exp: end.toISOString().slice(0, 10), device: dev };
}

const routes = {
  'POST /api/auth/sms/send'(body) {
    const mobile = String(body.mobile || '').trim();
    if (!/^1[3-9]\d{9}$/.test(mobile)) return { ok: false, reason: '手机号格式不正确' };
    const code = String(Math.floor(100000 + Math.random() * 900000));
    db.codes[mobile] = { code, expire: Date.now() + 10 * 60 * 1000 };
    save();
    // TODO: 接入短信服务商（阿里云/腾讯云 SMS）
    console.log('[sms]', mobile, 'code=', code);
    return { ok: true, devCode: code, note: '开发模式：验证码直接返回' };
  },

  'POST /api/auth/login'(body) {
    const mobile = String(body.mobile || '').trim();
    const code = String(body.code || '').trim();
    const deviceId = String(body.deviceId || '').trim();
    const c = db.codes[mobile];
    if (!c || c.code !== code || c.expire < Date.now()) return { ok: false, reason: '验证码错误或已过期' };
    delete db.codes[mobile];

    let u = db.users[mobile];
    if (!u) {
      u = { id: crypto.randomBytes(8).toString('hex'), mobile, createdAt: now(), devices: [], credits: FREE_CREDITS, plan: 'free' };
      db.users[mobile] = u;
    }
    // 设备限制
    if (deviceId && !u.devices.includes(deviceId)) {
      if (u.devices.length >= MAX_DEVICES) { u.devices.shift(); }
      u.devices.push(deviceId);
    }
    const t = token();
    db.sessions[t] = { userId: u.id, createdAt: now(), deviceId };
    save();
    return { ok: true, token: t, replaced: false, user: { mobile: u.mobile, credits: u.credits, plan: u.plan, devices: u.devices.length } };
  },

  'GET /api/auth/me'(body, req) {
    const r = userByToken(req);
    if (!r) return { ok: false, reason: '未登录' };
    return { ok: true, user: { mobile: r.user.mobile, credits: r.user.credits, plan: r.user.plan, devices: r.user.devices.length, createdAt: r.user.createdAt } };
  },

  'POST /api/auth/logout'(body, req) {
    const r = userByToken(req);
    if (r) { delete db.sessions[r.token]; save(); }
    return { ok: true };
  },

  // 生图计次：预扣 / 确认 / 退还
  'POST /api/gen/consume'(body, req) {
    const r = userByToken(req);
    if (!r) return { ok: false, reason: '未登录' };
    const n = Math.max(1, Number(body.count || 1));
    if (r.user.credits < n) return { ok: false, reason: '次数不足，请充值' };
    r.user.credits -= n;
    save();
    return { ok: true, credits: r.user.credits };
  },

  'POST /api/gen/refund'(body, req) {
    const r = userByToken(req);
    if (!r) return { ok: false, reason: '未登录' };
    const n = Math.max(1, Number(body.count || 1));
    r.user.credits += n;
    save();
    return { ok: true, credits: r.user.credits };
  },

  // 微信扫码登录（预留：需要微信开放平台 网站应用 appid/secret）
  'POST /api/auth/wx/qrcode'() {
    return { ok: false, reason: '微信扫码登录待接入：需要微信开放平台网站应用 AppID' };
  },

  // 授权 / 试用
  'GET /license/status'() { return licenseStatus(); },
  'GET /license/device'() { return { ok: true, device: deviceId() }; },
  'POST /license/activate'(body) {
    const r = verifyCode(body && body.code, deviceId());
    if (!r.ok) return { ok: false, reason: r.reason };
    writeJsonFile(LICENSE_FILE, { code: String(body.code).trim(), tier: r.data.tier, exp: r.data.exp, activatedAt: new Date().toISOString() });
    return Object.assign({ ok: true }, licenseStatus());
  },
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const __p = new URL(req.url, 'http://127.0.0.1').pathname;
  if (req.method === 'GET' && (__p === '/' || __p === '/login')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(fs.readFileSync(path.join(DIR, 'public', 'login.html')));
  }
  if (req.method === 'GET' && __p === '/welcome') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(fs.readFileSync(path.join(DIR, 'public', 'welcome.html')));
  }
  // MOBILE_QR_ROUTE：扫码打开手机版 + 手机说明页
  const __p0 = new URL(req.url, 'http://127.0.0.1').pathname;
  if (__p0 === '/mobile') {
    const host = lanIp();
    const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>为道 WeDAO · 手机访问</title><style>
body{margin:0;min-height:100vh;background:#05070d;color:#e9f1ff;font-family:"Microsoft YaHei",system-ui;display:flex;align-items:center;justify-content:center}
.card{width:min(92vw,420px);padding:28px 24px;border-radius:20px;background:linear-gradient(165deg,rgba(18,28,46,.92),rgba(10,16,28,.96));border:1px solid rgba(120,200,255,.16);text-align:center}
img{width:220px;height:220px;background:#fff;border-radius:12px;padding:8px}
h1{font-size:18px;margin:0 0 6px}.s{color:#7c8ba6;font-size:12.5px;margin-bottom:16px}
.url{font-family:Consolas,monospace;font-size:13px;color:#7ee7ff;word-break:break-all;margin-top:10px}
.tip{color:#5f6f8a;font-size:11.5px;line-height:1.7;margin-top:14px}
</style></head><body><div class="card">
<button onclick="try{history.length>1?history.back():window.close()}catch(e){window.close()}" style="position:fixed;left:14px;top:14px;z-index:9;background:#1a2940;color:#dbe9f7;border:0;border-radius:8px;padding:7px 14px;cursor:pointer">返回</button>
<h1>为道 WeDAO · 手机访问</h1><div class="s">用手机相机扫码，或直接输入下面的地址</div>
<img src="/qr.png" alt="QR" onerror="this.style.display='none'">
<div class="url">http://${host}:3082</div>
<div class="tip">手机与电脑需在同一 WiFi。<br>扫码后会自动跳转品牌页，可查看账号额度与功能。</div>
</div></body></html>`;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(html);
  }
  if (__p0 === '/qr.png') {
    const host = lanIp();
    try {
      const { toBuffer } = await import('qrcode');
      const qq = new URL(req.url, 'http://127.0.0.1');
      const defUrl = 'http://' + host + ':3082/';
      const target = qq.searchParams.get('u') || defUrl;
      const buf = await toBuffer(target, { type: 'png', width: 440, margin: 1 });
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' });
      return res.end(buf);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      return res.end('qrcode missing: ' + e.message);
    }
  }
  const u = new URL(req.url, 'http://127.0.0.1');
  const key = req.method + ' ' + u.pathname;
  const fn = routes[key];
  if (!fn) return send(res, 404, { ok: false, reason: 'not found' });
  let body = {};
  try { body = JSON.parse((await readBody(req)) || '{}'); } catch {}
  try { return send(res, 200, fn(body, req)); }
  catch (e) { return send(res, 200, { ok: false, reason: e.message }); }
});

server.listen(PORT, '0.0.0.0', () => console.log('[account] http://127.0.0.1:' + PORT + ' data=' + DATA));
