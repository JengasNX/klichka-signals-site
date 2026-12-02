/* KLICHKA SIGNALS — account layer.
 * Uses the Node API when available (real server-side accounts, HttpOnly session).
 * Falls back to a browser-local demo account on pure static hosting (GitHub Pages),
 * where no backend can run. The UI marks which mode is active.
 */
(function () {
  "use strict";

  var LS_ACCOUNTS = "ks_accounts_v1";
  var LS_SESSION = "ks_session_v1";
  var LS_DATA = "ks_account_data_v1";
  var START_BALANCE = 10000;
  var PRESETS = {
    conservative: { win: 0.64, payout: 0.8 },
    balanced: { win: 0.67, payout: 0.82 },
    aggressive: { win: 0.61, payout: 0.9 },
    precision: { win: 0.73, payout: 0.78 }
  };
  var ASSETS = ["EUR/USD OTC", "GBP/USD OTC", "USD/JPY OTC", "AUD/CAD OTC", "EUR/JPY OTC", "BTC/USD", "ETH/USD", "GOLD"];
  var DURATIONS = [5, 10, 15, 30, 60];

  var cloud = false;
  var user = null;

  function safeParse(v, d) { try { return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function fail(code) { var e = new Error(code); e.code = code; return e; }

  /* ---------- crypto helpers for local mode ---------- */
  function bytesToHex(bytes) {
    return Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function hexToBytes(hex) {
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  async function derive(password, saltHex) {
    var enc = new TextEncoder();
    if (window.crypto && crypto.subtle) {
      var key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
      var bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: hexToBytes(saltHex), iterations: 150000, hash: "SHA-256" }, key, 256
      );
      return bytesToHex(new Uint8Array(bits));
    }
    // very old browsers: weak fallback, demo only
    var h = 5381;
    var s = saltHex + ":" + password;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return "weak_" + h.toString(16);
  }
  function newSalt() {
    var b = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    return bytesToHex(b);
  }

  /* ---------- local store ---------- */
  function localAccounts() { return safeParse(localStorage.getItem(LS_ACCOUNTS), {}); }
  function saveLocalAccounts(a) { localStorage.setItem(LS_ACCOUNTS, JSON.stringify(a)); }
  function localSession() { return localStorage.getItem(LS_SESSION) || ""; }
  function localUser(email) {
    var a = localAccounts()[email];
    return a ? { id: "local:" + email, email: email, name: a.name } : null;
  }
  function dataKey(email) { return LS_DATA + ":" + email; }
  function blankData() {
    return {
      balance: START_BALANCE, startBalance: START_BALANCE, history: [],
      settings: { preset: "balanced", asset: "EUR/USD OTC", stake: 10, dur: 15, steps: 3, cycles: 3, tp: 100, sl: 250 },
      broker: { status: "not_linked", accountId: "", linkedAt: null }
    };
  }
  function localData(email) {
    var d = safeParse(localStorage.getItem(dataKey(email)), null);
    if (!d) { d = blankData(); localStorage.setItem(dataKey(email), JSON.stringify(d)); }
    if (!d.settings) d.settings = blankData().settings;
    if (!d.broker) d.broker = blankData().broker;
    return d;
  }
  function saveLocalData(email, d) { localStorage.setItem(dataKey(email), JSON.stringify(d)); }

  function computeStats(d) {
    var wins = 0, profit = 0, peak = Number(d.startBalance) || START_BALANCE, dd = 0, streak = 0, best = 0;
    var curve = [Number(d.startBalance) || START_BALANCE];
    d.history.slice().reverse().forEach(function (t) {
      if (t.win) { wins++; streak++; if (streak > best) best = streak; } else streak = 0;
      profit += Number(t.pnl) || 0;
      var bal = Number(t.balance) || 0;
      if (bal > peak) peak = bal;
      if (peak - bal > dd) dd = peak - bal;
      curve.push(bal);
    });
    var n = d.history.length;
    return {
      balance: Math.round((Number(d.balance) || 0) * 100) / 100,
      startBalance: d.startBalance,
      profit: Math.round(profit * 100) / 100,
      winrate: n ? Math.round((wins / n) * 100) : null,
      trades: n, wins: wins, losses: n - wins,
      drawdown: Math.round(dd * 100) / 100,
      bestStreak: best,
      curve: curve.slice(-60)
    };
  }

  function localPayload(email) {
    var d = localData(email);
    return {
      user: localUser(email),
      account: computeStats(d),
      settings: d.settings,
      history: d.history.slice(0, 100),
      broker: d.broker
    };
  }

  /* ---------- HTTP ---------- */
  async function api(path, opts) {
    var res = await fetch(path, Object.assign({
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" }
    }, opts || {}));
    var data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) throw fail((data && data.error) || ("http_" + res.status));
    return data || {};
  }

  /* ---------- public API ---------- */
  async function init() {
    if (location.protocol === "http:" || location.protocol === "https:") {
      try {
        var h = await fetch("/api/health", { credentials: "same-origin" });
        var j = await h.json();
        cloud = !!(j && j.ok && j.mode === "cloud");
      } catch (e) { cloud = false; }
    }
    if (cloud) {
      try {
        var me = await api("/api/auth/me");
        user = me.user || null;
      } catch (e) { user = null; }
    } else {
      var email = localSession();
      user = email ? localUser(email) : null;
    }
    return { cloud: cloud, user: user };
  }

  function currentUser() { return user; }
  function isCloud() { return cloud; }
  function mode() { return cloud ? "cloud" : "local"; }

  async function register(name, email, password) {
    email = String(email || "").trim().toLowerCase();
    name = String(name || "").trim();
    if (cloud) {
      var r = await api("/api/auth/register", { method: "POST", body: JSON.stringify({ name: name, email: email, password: password }) });
      user = r.user;
      return user;
    }
    var accounts = localAccounts();
    if (accounts[email]) throw fail("email_taken");
    var salt = newSalt();
    var hash = await derive(password, salt);
    accounts[email] = { name: name || email.split("@")[0], salt: salt, hash: hash, createdAt: new Date().toISOString() };
    saveLocalAccounts(accounts);
    localStorage.setItem(LS_SESSION, email);
    localData(email);
    user = localUser(email);
    return user;
  }

  async function login(email, password) {
    email = String(email || "").trim().toLowerCase();
    if (cloud) {
      var r = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: email, password: password }) });
      user = r.user;
      return user;
    }
    var accounts = localAccounts();
    var a = accounts[email];
    if (!a) throw fail("bad_credentials");
    var hash = await derive(password, a.salt);
    if (hash !== a.hash) throw fail("bad_credentials");
    localStorage.setItem(LS_SESSION, email);
    user = localUser(email);
    return user;
  }

  async function logout() {
    if (cloud) { try { await api("/api/auth/logout", { method: "POST" }); } catch (e) {} }
    else localStorage.removeItem(LS_SESSION);
    user = null;
  }

  async function getAccount() {
    if (!user) throw fail("unauthorized");
    if (cloud) {
      var r = await api("/api/account");
      return r.data;
    }
    return localPayload(user.email);
  }

  async function saveSettings(settings) {
    if (!user) return null;
    if (cloud) {
      var r = await api("/api/account/settings", { method: "POST", body: JSON.stringify(settings) });
      return r.settings;
    }
    var d = localData(user.email);
    d.settings = Object.assign({}, d.settings, settings);
    saveLocalData(user.email, d);
    return d.settings;
  }

  async function trade(input) {
    if (!user) throw fail("unauthorized");
    if (cloud) {
      var r = await api("/api/account/trade", { method: "POST", body: JSON.stringify(input) });
      return r;
    }
    var d = localData(user.email);
    var balance = Number(d.balance) || 0;
    var stake = Math.round((Number(input.stake) || 0) * 100) / 100;
    if (stake < 1) throw fail("bad_stake");
    if (stake > balance) throw fail("insufficient_funds");
    var presetKey = PRESETS[input.preset] ? input.preset : "balanced";
    var preset = PRESETS[presetKey];
    var win = Math.random() < preset.win;
    var pnl = Math.round((win ? stake * preset.payout : -stake) * 100) / 100;
    var newBalance = Math.round((balance + pnl) * 100) / 100;
    var ts = new Date().toISOString();
    var entry = {
      id: Date.now(), time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      asset: ASSETS.indexOf(input.asset) >= 0 ? input.asset : ASSETS[0],
      dir: input.dir === "sell" ? "sell" : "buy",
      stake: stake,
      dur: DURATIONS.indexOf(Number(input.dur)) >= 0 ? Number(input.dur) : 15,
      win: win, pnl: pnl, balance: newBalance, date: ts
    };
    d.balance = newBalance;
    d.history.unshift(entry);
    if (d.history.length > 100) d.history.length = 100;
    saveLocalData(user.email, d);
    return { ok: true, trade: entry, data: localPayload(user.email) };
  }

  async function reset() {
    if (!user) throw fail("unauthorized");
    if (cloud) {
      var r = await api("/api/account/reset", { method: "POST" });
      return r.data;
    }
    var d = blankData();
    d.settings = localData(user.email).settings;
    saveLocalData(user.email, d);
    return localPayload(user.email);
  }

  async function clearHistory() {
    if (!user) throw fail("unauthorized");
    if (cloud) {
      var r = await api("/api/account/history", { method: "DELETE" });
      return { data: r.data };
    }
    var d = localData(user.email);
    d.history = [];
    saveLocalData(user.email, d);
    return { data: localPayload(user.email) };
  }

  async function brokerConnect(accountId) {
    if (!user) throw fail("unauthorized");
    if (cloud) {
      var r = await api("/api/broker/connect", { method: "POST", body: JSON.stringify({ accountId: accountId }) });
      return r.data;
    }
    var d = localData(user.email);
    d.broker = { status: "demo_linked", accountId: accountId, linkedAt: new Date().toISOString() };
    saveLocalData(user.email, d);
    return localPayload(user.email);
  }

  async function brokerDisconnect() {
    if (!user) throw fail("unauthorized");
    if (cloud) {
      var r = await api("/api/broker/disconnect", { method: "POST" });
      return r.data;
    }
    var d = localData(user.email);
    d.broker = { status: "not_linked", accountId: "", linkedAt: null };
    saveLocalData(user.email, d);
    return localPayload(user.email);
  }

  window.KS_ACCOUNT = {
    init: init,
    user: currentUser,
    isCloud: isCloud,
    mode: mode,
    register: register,
    login: login,
    logout: logout,
    getAccount: getAccount,
    saveSettings: saveSettings,
    trade: trade,
    clearHistory: clearHistory,
    reset: reset,
    brokerConnect: brokerConnect,
    brokerDisconnect: brokerDisconnect,
    START_BALANCE: START_BALANCE
  };
})();
