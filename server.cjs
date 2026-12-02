/*
 * KLICHKA SIGNALS вЂ” local server + account API
 * Node 22+ (uses built-in node:sqlite). No npm dependencies.
 *
 *   node server.cjs
 *   http://localhost:5173
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { DatabaseSync } = require("node:sqlite");

const root = __dirname;
const port = Number(process.env.PORT) || 5173;
const DATA_DIR = process.env.DATA_DIR || path.join(root, "data");
const DB_FILE = process.env.DB_FILE || path.join(DATA_DIR, "app.db");
const SESSION_COOKIE = "ks_session";
const SESSION_DAYS = 30;
const START_BALANCE = 10000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8"
};

const PRESETS = {
  conservative: { win: 0.64, payout: 0.8 },
  balanced: { win: 0.67, payout: 0.82 },
  aggressive: { win: 0.61, payout: 0.9 },
  precision: { win: 0.73, payout: 0.78 }
};
const ASSETS = ["EUR/USD OTC", "GBP/USD OTC", "USD/JPY OTC", "AUD/CAD OTC", "EUR/JPY OTC", "BTC/USD", "ETH/USD", "GOLD"];
const DURATIONS = [5, 10, 15, 30, 60];

/* ---------- database ---------- */
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT '',
    pass_hash TEXT NOT NULL,
    pass_salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS accounts (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    balance REAL NOT NULL DEFAULT 10000,
    start_balance REAL NOT NULL DEFAULT 10000,
    broker_id TEXT,
    broker_status TEXT NOT NULL DEFAULT 'not_linked',
    broker_linked_at TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    preset TEXT NOT NULL DEFAULT 'balanced',
    asset TEXT NOT NULL DEFAULT 'EUR/USD OTC',
    stake REAL NOT NULL DEFAULT 10,
    dur INTEGER NOT NULL DEFAULT 15,
    steps INTEGER NOT NULL DEFAULT 3,
    cycles INTEGER NOT NULL DEFAULT 3,
    tp REAL NOT NULL DEFAULT 100,
    sl REAL NOT NULL DEFAULT 250,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ts TEXT NOT NULL,
    asset TEXT NOT NULL,
    dir TEXT NOT NULL,
    stake REAL NOT NULL,
    dur INTEGER NOT NULL,
    win INTEGER NOT NULL,
    pnl REAL NOT NULL,
    balance REAL NOT NULL,
    preset TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_trades_user_ts ON trades(user_id, ts DESC);
`);

/* ---------- helpers ---------- */
function now() { return new Date().toISOString(); }
function json(res, code, data, headers) {
  const body = JSON.stringify(data);
  res.writeHead(code, Object.assign({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  }, headers || {}));
  res.end(body);
}
function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || "";
  raw.split(";").forEach(function (p) {
    const i = p.indexOf("=");
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
function setSessionCookie(req, res, token, maxAgeSec) {
  const secure = (req.headers["x-forwarded-proto"] || "").split(",")[0] === "https";
  res.setHeader("Set-Cookie", SESSION_COOKIE + "=" + encodeURIComponent(token) +
    "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + maxAgeSec + (secure ? "; Secure" : ""));
}
function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", SESSION_COOKIE + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
}
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function sessionUser(req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const row = db.prepare(
    "SELECT s.token, s.expires_at, u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?"
  ).get(token);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  return { id: row.id, email: row.email, name: row.name, token: token };
}
function readBody(req) {
  return new Promise(function (resolve, reject) {
    let size = 0;
    const chunks = [];
    req.on("data", function (c) {
      size += c.length;
      if (size > 32 * 1024) { reject(new Error("too_large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", function () {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch (e) { reject(new Error("bad_json")); }
    });
    req.on("error", reject);
  });
}
function validateEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 200;
}
function normalizeEmail(email) { return String(email || "").trim().toLowerCase(); }

/* simple per-IP rate limit for auth endpoints */
const buckets = new Map();
function rateLimit(req, name, max, windowMs) {
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "local";
  const key = name + ":" + ip;
  const t = Date.now();
  let b = buckets.get(key);
  if (!b || b.reset < t) { b = { count: 0, reset: t + windowMs }; buckets.set(key, b); }
  b.count++;
  return b.count <= max;
}

/* ---------- account helpers ---------- */
function ensureAccount(userId) {
  const ts = now();
  db.prepare("INSERT OR IGNORE INTO accounts (user_id, balance, start_balance, broker_status, updated_at) VALUES (?, ?, ?, 'not_linked', ?)")
    .run(userId, START_BALANCE, START_BALANCE, ts);
  db.prepare("INSERT OR IGNORE INTO settings (user_id, updated_at) VALUES (?, ?)").run(userId, ts);
}
function getSettings(userId) {
  const s = db.prepare("SELECT preset, asset, stake, dur, steps, cycles, tp, sl FROM settings WHERE user_id = ?").get(userId);
  return s ? {
    preset: s.preset, asset: s.asset, stake: Number(s.stake), dur: Number(s.dur),
    steps: Number(s.steps), cycles: Number(s.cycles), tp: Number(s.tp), sl: Number(s.sl)
  } : null;
}
function accountPayload(userId) {
  ensureAccount(userId);
  const acc = db.prepare("SELECT balance, start_balance, broker_id, broker_status, broker_linked_at FROM accounts WHERE user_id = ?").get(userId);
  const rows = db.prepare("SELECT id, ts, asset, dir, stake, dur, win, pnl, balance FROM trades WHERE user_id = ? ORDER BY id DESC LIMIT 100").all(userId);
  const history = rows.map(function (r) {
    return {
      id: Number(r.id), time: new Date(r.ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      asset: r.asset, dir: r.dir, stake: Number(r.stake), dur: Number(r.dur),
      win: !!r.win, pnl: Number(r.pnl), balance: Number(r.balance), date: r.ts
    };
  });
  const all = db.prepare("SELECT pnl, win, balance FROM trades WHERE user_id = ? ORDER BY id ASC").all(userId);
  let wins = 0, profit = 0, peak = Number(acc.start_balance), dd = 0, streak = 0, bestStreak = 0;
  const curve = [Number(acc.start_balance)];
  all.forEach(function (r) {
    if (r.win) { wins++; streak++; if (streak > bestStreak) bestStreak = streak; }
    else streak = 0;
    profit += Number(r.pnl);
    const bal = Number(r.balance);
    if (bal > peak) peak = bal;
    if (peak - bal > dd) dd = peak - bal;
    curve.push(bal);
  });
  const balance = Number(acc.balance);
  return {
    user: null,
    account: {
      balance: balance,
      startBalance: Number(acc.start_balance),
      profit: Math.round(profit * 100) / 100,
      winrate: all.length ? Math.round((wins / all.length) * 100) : null,
      trades: all.length,
      wins: wins,
      losses: all.length - wins,
      drawdown: Math.round(dd * 100) / 100,
      bestStreak: bestStreak,
      curve: curve.slice(-60)
    },
    settings: getSettings(userId),
    history: history,
    broker: {
      status: acc.broker_status,
      accountId: acc.broker_id || "",
      linkedAt: acc.broker_linked_at || null
    }
  };
}
function publicUser(u) {
  return u ? { id: u.id, email: u.email, name: u.name } : null;
}
function createSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const created = now();
  const exp = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").run(token, userId, created, exp);
  setSessionCookie(req, res, token, SESSION_DAYS * 86400);
}

/* ---------- API ---------- */
async function handleApi(req, res, pathname) {
  const method = req.method || "GET";

  if (pathname === "/api/health" && method === "GET") {
    return json(res, 200, { ok: true, mode: "cloud", version: 1 });
  }

  if (pathname === "/api/auth/register" && method === "POST") {
    if (!rateLimit(req, "register", 12, 10 * 60 * 1000)) return json(res, 429, { error: "rate_limited" });
    const body = await readBody(req);
    const email = normalizeEmail(body.email);
    const password = String(body.password || "");
    const name = String(body.name || "").trim().slice(0, 60);
    if (!validateEmail(email)) return json(res, 400, { error: "invalid_email" });
    if (password.length < 8 || password.length > 200) return json(res, 400, { error: "weak_password" });
    const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (exists) return json(res, 409, { error: "email_taken" });
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashPassword(password, salt);
    const info = db.prepare("INSERT INTO users (email, name, pass_hash, pass_salt, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(email, name, hash, salt, now());
    const userId = Number(info.lastInsertRowid);
    ensureAccount(userId);
    createSession(req, res, userId);
    return json(res, 201, { ok: true, user: publicUser({ id: userId, email: email, name: name }) });
  }

  if (pathname === "/api/auth/login" && method === "POST") {
    if (!rateLimit(req, "login", 30, 10 * 60 * 1000)) return json(res, 429, { error: "rate_limited" });
    const body = await readBody(req);
    const email = normalizeEmail(body.email);
    const password = String(body.password || "");
    const u = db.prepare("SELECT id, email, name, pass_hash, pass_salt FROM users WHERE email = ?").get(email);
    if (!u || !safeEqual(hashPassword(password, u.pass_salt), u.pass_hash)) {
      return json(res, 401, { error: "bad_credentials" });
    }
    createSession(req, res, u.id);
    ensureAccount(u.id);
    return json(res, 200, { ok: true, user: publicUser(u) });
  }

  if (pathname === "/api/auth/logout" && method === "POST") {
    const token = parseCookies(req)[SESSION_COOKIE];
    if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    clearSessionCookie(res);
    return json(res, 200, { ok: true });
  }

  const u = sessionUser(req);
  if (pathname === "/api/auth/me" && method === "GET") {
    if (!u) return json(res, 200, { ok: true, user: null });
    ensureAccount(u.id);
    return json(res, 200, { ok: true, user: publicUser(u), account: accountPayload(u.id).account });
  }

  /* everything below needs auth */
  if (!u) return json(res, 401, { error: "unauthorized" });

  if (pathname === "/api/account" && method === "GET") {
    const payload = accountPayload(u.id);
    payload.user = publicUser(u);
    return json(res, 200, { ok: true, data: payload });
  }

  if (pathname === "/api/account/settings" && method === "POST") {
    const body = await readBody(req);
    const preset = PRESETS[body.preset] ? body.preset : "balanced";
    const asset = ASSETS.indexOf(body.asset) >= 0 ? body.asset : "EUR/USD OTC";
    const stake = Math.max(1, Math.min(5000, Number(body.stake) || 10));
    const dur = DURATIONS.indexOf(Number(body.dur)) >= 0 ? Number(body.dur) : 15;
    const steps = Math.max(1, Math.min(5, Math.round(Number(body.steps) || 3)));
    const cycles = Math.max(1, Math.min(20, Math.round(Number(body.cycles) || 3)));
    const tp = Math.max(0, Math.min(100000, Number(body.tp) || 0));
    const sl = Math.max(0, Math.min(100000, Number(body.sl) || 0));
    db.prepare(`UPDATE settings SET preset=?, asset=?, stake=?, dur=?, steps=?, cycles=?, tp=?, sl=?, updated_at=? WHERE user_id=?`)
      .run(preset, asset, stake, dur, steps, cycles, tp, sl, now(), u.id);
    return json(res, 200, { ok: true, settings: getSettings(u.id) });
  }

  if (pathname === "/api/account/trade" && method === "POST") {
    const body = await readBody(req);
    ensureAccount(u.id);
    const acc = db.prepare("SELECT balance FROM accounts WHERE user_id = ?").get(u.id);
    const balance = Number(acc.balance);
    const asset = ASSETS.indexOf(body.asset) >= 0 ? body.asset : "EUR/USD OTC";
    const dir = body.dir === "sell" ? "sell" : "buy";
    const presetKey = PRESETS[body.preset] ? body.preset : "balanced";
    const preset = PRESETS[presetKey];
    const stake = Math.round((Number(body.stake) || 0) * 100) / 100;
    const dur = DURATIONS.indexOf(Number(body.dur)) >= 0 ? Number(body.dur) : 15;
    if (stake < 1) return json(res, 400, { error: "bad_stake" });
    if (stake > balance) return json(res, 400, { error: "insufficient_funds", balance: balance });

    const win = Math.random() < preset.win;
    const pnl = Math.round((win ? stake * preset.payout : -stake) * 100) / 100;
    const newBalance = Math.round((balance + pnl) * 100) / 100;
    const ts = now();
    db.prepare("UPDATE accounts SET balance = ?, updated_at = ? WHERE user_id = ?").run(newBalance, ts, u.id);
    const info = db.prepare("INSERT INTO trades (user_id, ts, asset, dir, stake, dur, win, pnl, balance, preset) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .run(u.id, ts, asset, dir, stake, dur, win ? 1 : 0, pnl, newBalance, presetKey);
    const payload = accountPayload(u.id);
    return json(res, 200, {
      ok: true,
      trade: {
        id: Number(info.lastInsertRowid), time: new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
        asset: asset, dir: dir, stake: stake, dur: dur, win: win, pnl: pnl,
        balance: newBalance, date: ts
      },
      data: payload
    });
  }

  if (pathname === "/api/account/history" && method === "DELETE") {
    db.prepare("DELETE FROM trades WHERE user_id = ?").run(u.id);
    return json(res, 200, { ok: true, data: accountPayload(u.id) });
  }

  if (pathname === "/api/account/reset" && method === "POST") {
    ensureAccount(u.id);
    db.prepare("UPDATE accounts SET balance = start_balance, updated_at = ? WHERE user_id = ?").run(now(), u.id);
    db.prepare("DELETE FROM trades WHERE user_id = ?").run(u.id);
    return json(res, 200, { ok: true, data: accountPayload(u.id) });
  }

  if (pathname === "/api/broker/connect" && method === "POST") {
    const body = await readBody(req);
    const id = String(body.accountId || "").trim();
    if (!/^[A-Za-z0-9_-]{3,32}$/.test(id)) return json(res, 400, { error: "bad_account_id" });
    ensureAccount(u.id);
    db.prepare("UPDATE accounts SET broker_id = ?, broker_status = 'demo_linked', broker_linked_at = ?, updated_at = ? WHERE user_id = ?")
      .run(id, now(), now(), u.id);
    return json(res, 200, { ok: true, data: accountPayload(u.id) });
  }

  if (pathname === "/api/broker/disconnect" && method === "POST") {
    ensureAccount(u.id);
    db.prepare("UPDATE accounts SET broker_id = NULL, broker_status = 'not_linked', broker_linked_at = NULL, updated_at = ? WHERE user_id = ?")
      .run(now(), u.id);
    return json(res, 200, { ok: true, data: accountPayload(u.id) });
  }

  return json(res, 404, { error: "not_found" });
}

/* ---------- static ---------- */
function injectCloud(html) {
  return html.toString("utf8").replace("window.KS_CLOUD = false", "window.KS_CLOUD = true");
}

function serveStatic(req, res, pathname) {
  let urlPath = pathname;
  if (urlPath === "/") urlPath = "/index.html";
  let decoded;
  try { decoded = decodeURIComponent(urlPath); } catch (e) { decoded = "/index.html"; }

  if (/^\/(data|\.git)(\/|$)/.test(decoded) || /\.(db|db-wal|db-shm|env)$/i.test(decoded)) {
    res.writeHead(404);
    return res.end("Not found");
  }

  const file = path.join(root, path.normalize(decoded).replace(/^(\.\.[/\\])+/, ""));
  if (!file.startsWith(root)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(file, function (err, data) {
    if (err) {
      // SPA fallback: only for non-file paths
      if (path.extname(decoded)) {
        res.writeHead(404);
        return res.end("Not found");
      }
      return fs.readFile(path.join(root, "index.html"), function (e2, html) {
        if (e2) { res.writeHead(404); return res.end("Not found"); }
        html = injectCloud(html);
        res.writeHead(200, { "Content-Type": MIME[".html"], "Cache-Control": "no-cache" });
        res.end(html);
      });
    }
    if (path.basename(file) === "index.html") data = injectCloud(data);
    const ext = path.extname(file).toLowerCase();
    const headers = {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin"
    };
    if (ext === ".html") headers["Cache-Control"] = "no-cache";
    else if (/\/(assets)\//.test(decoded)) headers["Cache-Control"] = "public, max-age=3600";
    res.writeHead(200, headers);
    res.end(data);
  });
}

/* ---------- server ---------- */
const server = http.createServer(function (req, res) {
  let pathname = "/";
  try { pathname = decodeURIComponent((req.url || "/").split("?")[0]); } catch (e) { pathname = "/"; }

  if (pathname.indexOf("/api/") === 0) {
    handleApi(req, res, pathname).catch(function (e) {
      const code = e && e.message === "too_large" ? 413 : e && e.message === "bad_json" ? 400 : 500;
      json(res, code, { error: code === 500 ? "server_error" : e.message });
      if (code === 500) console.error(e);
    });
    return;
  }
  serveStatic(req, res, pathname);
});

server.listen(port, function () {
  console.log("KLICHKA SIGNALS: http://localhost:" + port);
  console.log("DB: " + DB_FILE);
});
