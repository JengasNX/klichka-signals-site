/* KLICHKA SIGNALS — AI demo trading terminal (virtual money, no broker connection) */
(function () {
  "use strict";

  var STORE = "ks_term_v1";
  var START_BALANCE = 10000;

  var ASSETS = [
    { key: "EUR/USD OTC", base: 1.0842, dec: 4, vol: 0.00022 },
    { key: "GBP/USD OTC", base: 1.2715, dec: 4, vol: 0.00028 },
    { key: "USD/JPY OTC", base: 157.18, dec: 2, vol: 0.028 },
    { key: "AUD/CAD OTC", base: 0.9124, dec: 4, vol: 0.0002 },
    { key: "EUR/JPY OTC", base: 170.32, dec: 2, vol: 0.03 },
    { key: "BTC/USD", base: 68420, dec: 0, vol: 26 },
    { key: "ETH/USD", base: 3712, dec: 1, vol: 2.4 },
    { key: "GOLD", base: 2341.5, dec: 1, vol: 0.9 }
  ];

  var PRESETS = {
    conservative: {
      name: { ru: "Консервативный", en: "Conservative" },
      desc: { ru: "Флэт-ставка, минимальный риск, для маленьких депозитов.", en: "Flat stake, minimal risk, for small deposits." },
      win: 0.64, payout: 0.8, mult: 1, steps: 1, cycles: 5, stake: 10, tp: 40, sl: 80, badge: "LOW"
    },
    balanced: {
      name: { ru: "Сбалансированный", en: "Balanced" },
      desc: { ru: "Мартингейл до 3 шагов, баланс риска и частоты входов.", en: "Martingale up to 3 steps, balanced risk and frequency." },
      win: 0.67, payout: 0.82, mult: 2, steps: 3, cycles: 3, stake: 10, tp: 100, sl: 250, badge: "POPULAR"
    },
    aggressive: {
      name: { ru: "Агрессивный", en: "Aggressive" },
      desc: { ru: "До 4 шагов, повышенная выплата и просадка.", en: "Up to 4 steps, higher payout and drawdown." },
      win: 0.61, payout: 0.9, mult: 2, steps: 4, cycles: 2, stake: 10, tp: 220, sl: 500, badge: "HIGH"
    },
    precision: {
      name: { ru: "Точный вход", en: "Precision" },
      desc: { ru: "Меньше сделок, выше точность, короткая лестница.", en: "Fewer trades, higher accuracy, short ladder." },
      win: 0.73, payout: 0.78, mult: 2, steps: 2, cycles: 4, stake: 15, tp: 140, sl: 220, badge: "AI"
    }
  };

  var TX = {
    ru: {
      kicker: "ДЕМО-РЕЖИМ · ВИРТУАЛЬНЫЕ ДЕНЬГИ",
      title: "AI Trading Terminal",
      sub: "Виртуальный счёт $10 000. ИИ сам находит входы и торгует — без регистрации и пополнения Pocket Option.",
      reset: "Сбросить счёт",
      balance: "Баланс",
      equity: "Эквити",
      sessionPnl: "P&L сессии",
      winrate: "Winrate",
      trades: "Сделок",
      asset: "Инструмент",
      live: "LIVE",
      stream: "Демо-поток цен",
      strategy: "Стратегия AI",
      stake: "Базовая ставка, $",
      duration: "Экспирация",
      steps: "Шагов мартингейла",
      cycles: "Циклов за сессию",
      tp: "Тейк-профит, $",
      sl: "Стоп-лосс, $",
      riskLine: "Риск одной серии",
      ofBalance: "от баланса",
      start: "Запустить AI-торговлю",
      stop: "Остановить сессию",
      statusIdle: "Готов к запуску",
      statusAnalyzing: "AI анализирует рынок…",
      statusPending: "Сделка открыта",
      statusResult: "Результат",
      statusProfit: "Цель достигнута",
      statusProtection: "Защита депозита",
      statusCompleted: "Сессия завершена",
      statusStopped: "Остановлено",
      waiting: "Ожидание сигнала",
      direction: "Направление",
      confidence: "Уверенность",
      reasonIdle: "Нажмите «Запустить», и AI начнёт искать точки входа по выбранному инструменту.",
      ladder: "Лестница ставок",
      ladderRisk: "Риск серии",
      session: "Статистика сессии",
      wins: "Прибыльных",
      losses: "Убыточных",
      best: "Лучшая серия",
      dd: "Макс. просадка",
      profit: "Прибыль",
      history: "История сделок",
      clear: "Очистить",
      empty: "Сделок пока нет. Запустите AI-торговлю.",
      thTime: "Время",
      thAsset: "Инструмент",
      thDir: "Направление",
      thStake: "Ставка",
      thDur: "Экспирация",
      thResult: "Результат",
      thPnl: "P&L",
      thBal: "Баланс",
      win: "ПРИБЫЛЬ",
      loss: "УБЫТОК",
      buy: "ПОКУПКА",
      sell: "ПРОДАЖА",
      disclaimer: "Это демонстрационный тренажёр. Все деньги виртуальные, сделки не отправляются брокеру, Pocket Option не подключён. Прошлые результаты симуляции не гарантируют реальную доходность.",
      cycle: "Цикл",
      step: "Шаг",
      notEnough: "Недостаточно виртуальных средств для этой серии. Уменьшите ставку или сбросьте счёт.",
      syncError: "Не удалось синхронизировать счёт. Проверьте соединение и попробуйте снова.",
      sessionExpired: "Сессия истекла. Войдите в аккаунт заново.",
      started: "AI-сессия запущена на виртуальном счёте.",
      stoppedToast: "Сессия остановлена.",
      resetToast: "Демо-счёт сброшен до $10 000.",
      clearedToast: "История сделок очищена.",
      tradeWin: "Прибыль",
      tradeLoss: "Убыток",
      pnl: "P&L",
      maxRisk: "Максимальный риск серии",
      aiSignal: "AI-сигнал",
      analyzing: "Анализ",
      seconds: "с",
      resultWin: "Сделка закрылась в плюс",
      resultLoss: "Сделка закрылась в минус",
      protectionNote: "Стоп-лосс защищает виртуальный депозит: сессия остановится при просадке.",
      speedNote: "Симуляция ускорена: экспирация рассчитывается в реальном времени, но сделки выполняются локально.",
      balanceAfter: "Баланс после сделки",
      presetNames: {}
    },
    en: {
      kicker: "DEMO MODE · VIRTUAL MONEY",
      title: "AI Trading Terminal",
      sub: "A $10,000 virtual account. AI finds entries and trades on its own — no sign-up and no Pocket Option deposit.",
      reset: "Reset account",
      balance: "Balance",
      equity: "Equity",
      sessionPnl: "Session P&L",
      winrate: "Winrate",
      trades: "Trades",
      asset: "Instrument",
      live: "LIVE",
      stream: "Demo price stream",
      strategy: "AI strategy",
      stake: "Base stake, $",
      duration: "Expiry",
      steps: "Martingale steps",
      cycles: "Cycles per session",
      tp: "Take-profit, $",
      sl: "Stop-loss, $",
      riskLine: "Risk per series",
      ofBalance: "of balance",
      start: "Start AI trading",
      stop: "Stop session",
      statusIdle: "Ready to start",
      statusAnalyzing: "AI is analyzing the market…",
      statusPending: "Trade is open",
      statusResult: "Result",
      statusProfit: "Target reached",
      statusProtection: "Deposit protection",
      statusCompleted: "Session complete",
      statusStopped: "Stopped",
      waiting: "Waiting for a signal",
      direction: "Direction",
      confidence: "Confidence",
      reasonIdle: "Press “Start” and AI will begin looking for entries on the selected instrument.",
      ladder: "Stake ladder",
      ladderRisk: "Series risk",
      session: "Session stats",
      wins: "Wins",
      losses: "Losses",
      best: "Best streak",
      dd: "Max drawdown",
      profit: "Profit",
      history: "Trade history",
      clear: "Clear",
      empty: "No trades yet. Start AI trading.",
      thTime: "Time",
      thAsset: "Instrument",
      thDir: "Direction",
      thStake: "Stake",
      thDur: "Expiry",
      thResult: "Result",
      thPnl: "P&L",
      thBal: "Balance",
      win: "WIN",
      loss: "LOSS",
      buy: "BUY",
      sell: "SELL",
      disclaimer: "This is a demonstration simulator. All money is virtual, trades are never sent to a broker, and Pocket Option is not connected. Past simulation results do not guarantee real returns.",
      cycle: "Cycle",
      step: "Step",
      notEnough: "Not enough virtual funds for this series. Lower the stake or reset the account.",
      syncError: "Could not sync the account. Check your connection and try again.",
      sessionExpired: "Session expired. Please sign in again.",
      started: "AI session started on the virtual account.",
      stoppedToast: "Session stopped.",
      resetToast: "Demo account reset to $10,000.",
      clearedToast: "Trade history cleared.",
      tradeWin: "Profit",
      tradeLoss: "Loss",
      pnl: "P&L",
      maxRisk: "Maximum series risk",
      aiSignal: "AI signal",
      analyzing: "Analysis",
      seconds: "s",
      resultWin: "Trade closed in profit",
      resultLoss: "Trade closed at a loss",
      protectionNote: "Stop-loss protects the virtual deposit: the session stops when drawdown is reached.",
      speedNote: "Accelerated simulation: expiry is counted in real time, but trades execute locally.",
      balanceAfter: "Balance after trade",
      presetNames: {}
    }
  };

  var REASONS = {
    ru: [
      "Импульс пробил EMA20, объём подтверждает движение",
      "Отскок от локального уровня поддержки",
      "Свечной паттерн + перепроданность RSI",
      "Смена микротренда на младшем таймфрейме",
      "Кластер объёмов у текущей цены",
      "Ложный пробой и возврат в диапазон",
      "AI видит ускорение волатильности в сторону входа",
      "Цена удержалась выше зоны ликвидности"
    ],
    en: [
      "Momentum broke EMA20, volume confirms the move",
      "Bounce from local support",
      "Candle pattern + oversold RSI",
      "Micro-trend shift on the lower timeframe",
      "Volume cluster around the current price",
      "Fake breakout and return into range",
      "AI detects volatility expansion in the entry direction",
      "Price held above the liquidity zone"
    ]
  };

  var STOP_TEXT = {
    profit: { ru: "Цель по прибыли достигнута", en: "Profit target reached" },
    protection: { ru: "Сработала защита депозита", en: "Deposit protection triggered" },
    completed: { ru: "Все циклы сессии завершены", en: "All session cycles completed" },
    manual: { ru: "Остановлено вручную", en: "Stopped manually" },
    funds: { ru: "Недостаточно виртуальных средств", en: "Not enough virtual funds" }
  };

  var root = null;
  var ctx = null;
  var S = null;
  var account = null;
  var uiLang = "ru";
  var live = null;
  var session = null;
  var timeouts = [];
  var tickTimer = null;
  var cdTimer = null;

  /* ---------- utils ---------- */
  function tx(key) { return (TX[lang()] || TX.ru)[key]; }
  function lang() {
    if (ctx && ctx.state && ctx.state.lang) return ctx.state.lang === "en" ? "en" : "ru";
    return uiLang === "en" ? "en" : "ru";
  }
  function P(key) { return PRESETS[key] || PRESETS.balanced; }
  function currentPreset() { return P(S.settings.preset); }
  function $id(id) { return document.getElementById(id); }
  function money(n) {
    var v = Number(n) || 0;
    var sign = v < 0 ? "-" : "";
    var s = Math.abs(v).toLocaleString(lang() === "ru" ? "ru-RU" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return sign + "$" + s;
  }
  function money0(n) {
    var v = Math.round(Number(n) || 0);
    var sign = v < 0 ? "-" : "";
    return sign + "$" + Math.abs(v).toLocaleString(lang() === "ru" ? "ru-RU" : "en-US");
  }
  function load() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) { raw = null; }
    var def = {
      balance: START_BALANCE,
      history: [],
      settings: { preset: "balanced", asset: "EUR/USD OTC", stake: 10, dur: 15, steps: 3, cycles: 3, tp: 100, sl: 250 }
    };
    if (!raw || typeof raw !== "object") return def;
    return {
      balance: typeof raw.balance === "number" ? raw.balance : START_BALANCE,
      history: Array.isArray(raw.history) ? raw.history.slice(0, 120) : [],
      settings: Object.assign(def.settings, raw.settings || {})
    };
  }
  function persist() {
    if (account) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ balance: S.balance, history: S.history, settings: S.settings }));
    } catch (e) {}
  }
  function clearTimeouts() {
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
  }
  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }
  function da(ms) { return (ms / 1000).toFixed(0) + tx("seconds"); }
  function assetInfo(key) {
    for (var i = 0; i < ASSETS.length; i++) if (ASSETS[i].key === key) return ASSETS[i];
    return ASSETS[0];
  }

  /* ---------- markup ---------- */
  function render(opts) {
    if (opts && opts.lang) uiLang = opts.lang;
    if (!S) S = load();
    var presets = Object.keys(PRESETS).map(function (key) {
      var p = PRESETS[key];
      return '<button class="tpreset' + (key === S.settings.preset ? " is-active" : "") + '" type="button" data-preset="' + key + '">' +
        '<span class="tpreset__badge">' + p.badge + "</span>" +
        "<strong>" + p.name[lang()] + "</strong>" +
        "<span>" + p.desc[lang()] + "</span>" +
        '<em>' + p.steps + " " + (lang() === "ru" ? "шаг(ов)" : "step(s)") + " · payout " + Math.round(p.payout * 100) + "%</em>" +
        "</button>";
    }).join("");

    var assets = ASSETS.map(function (a) {
      return '<button class="tasset' + (a.key === S.settings.asset ? " is-active" : "") + '" type="button" data-asset="' + a.key + '">' + a.key.replace(" OTC", "") + "</button>";
    }).join("");

    var durs = [5, 10, 15, 30, 60].map(function (d) {
      return '<option value="' + d + '"' + (S.settings.dur === d ? " selected" : "") + ">" + d + " " + tx("seconds") + "</option>";
    }).join("");

    var stepOpts = [1, 2, 3, 4, 5].map(function (n) {
      return '<option value="' + n + '"' + (S.settings.steps === n ? " selected" : "") + ">" + n + "</option>";
    }).join("");

    var cycleOpts = [1, 2, 3, 4, 5, 6].map(function (n) {
      return '<option value="' + n + '"' + (S.settings.cycles === n ? " selected" : "") + ">" + n + "</option>";
    }).join("");

    return '<section class="term"><div class="container">' +
      '<div class="term__top">' +
        '<div><span class="eyebrow"><span class="pulse-dot"></span>' + tx("kicker") + "</span>" +
        "<h1>" + tx("title") + "</h1><p class=\"term__sub\">" + tx("sub") + "</p></div>" +
        '<div class="term__topActions"><button class="btn btn--ghost btn--sm" type="button" id="termReset">' + tx("reset") + "</button></div>" +
      "</div>" +

      '<div class="term__kpis">' +
        '<div class="tkpi tkpi--accent"><span>' + tx("balance") + '</span><strong id="termBalance">—</strong><em id="termEquity">—</em></div>' +
        '<div class="tkpi"><span>' + tx("sessionPnl") + '</span><strong id="termSessionPnl">$0.00</strong><em id="termSessionMeta">—</em></div>' +
        '<div class="tkpi"><span>' + tx("winrate") + '</span><strong id="termWinrate">—</strong><em id="termTrades">—</em></div>' +
        '<div class="tkpi"><span>' + tx("riskLine") + '</span><strong id="termKpiRisk">—</strong><em id="termKpiRiskPct">—</em></div>' +
      "</div>" +

      '<div class="term__grid">' +
        '<div class="term__main">' +
          '<div class="panel term-chartPanel">' +
            '<div class="panel__head term-chartHead">' +
              '<div><h3 id="termAssetName">' + S.settings.asset + '</h3><p>' + tx("stream") + " · " + tx("live") + '</p></div>' +
              '<div class="term-quote"><strong id="termPrice">—</strong><span id="termChg">—</span></div>' +
            "</div>" +
            '<div class="term-assets" id="termAssets">' + assets + "</div>" +
            '<canvas id="termChart" class="term-chartCanvas" height="260"></canvas>' +
            '<div class="term-chartFoot"><span class="live-badge"><span class="pulse-dot"></span>' + tx("live") + "</span>" +
              "<span>" + assetInfo(S.settings.asset).key + " · " + tx("stream") + "</span>" +
              '<span id="termClock">—</span></div>' +
          "</div>" +

          '<div class="panel term-controls">' +
            "<h3>" + tx("strategy") + "</h3>" +
            '<div class="term-presets" id="termPresets">' + presets + "</div>" +
            '<div class="term-form">' +
              field("termStake", tx("stake"), '<input id="termStake" type="number" min="1" step="1" value="' + S.settings.stake + '" />') +
              field("termDur", tx("duration"), '<select id="termDur">' + durs + "</select>") +
              field("termSteps", tx("steps"), '<select id="termSteps">' + stepOpts + "</select>") +
              field("termCycles", tx("cycles"), '<select id="termCycles">' + cycleOpts + "</select>") +
              field("termTp", tx("tp"), '<input id="termTp" type="number" min="1" step="10" value="' + S.settings.tp + '" />') +
              field("termSl", tx("sl"), '<input id="termSl" type="number" min="1" step="10" value="' + S.settings.sl + '" />') +
            "</div>" +
            '<div class="term-riskline"><span>' + tx("riskLine") + ': <b id="termRisk">—</b></span><span id="termRiskWarn"></span></div>' +
            '<button class="btn btn--primary btn--lg btn--block" type="button" id="termStart">' + tx("start") + "</button>" +
            '<p class="form-note">' + tx("speedNote") + "</p>" +
          "</div>" +
        "</div>" +

        '<aside class="term__side">' +
          '<div class="panel term-ai">' +
            '<div class="term-ai__head"><span class="live-badge">' + tx("aiSignal") + '</span><span class="term-ai__status" id="termStatus">' + tx("statusIdle") + "</span></div>" +
            '<div class="term-ai__pair" id="termSignalPair">' + S.settings.asset + "</div>" +
            '<div class="term-ai__row"><span class="term-ai__dir" id="termSignalDir">' + tx("waiting") + '</span><span class="term-ai__conf" id="termSignalConf">—</span></div>' +
            '<p class="term-ai__reason" id="termReason">' + tx("reasonIdle") + "</p>" +
            '<div class="term-cd" id="termCountdown" hidden><div class="term-cd__track"><i id="termCdBar"></i></div><span id="termCdText">—</span></div>' +
          "</div>" +

          '<div class="panel term-ladderPanel">' +
            "<h3>" + tx("ladder") + '</h3><div id="termLadder"></div>' +
            '<div class="term-ladderFoot"><span>' + tx("ladderRisk") + '</span><b id="termLadderRisk">—</b></div>' +
          "</div>" +

          '<div class="panel term-session">' +
            "<h3>" + tx("session") + "</h3>" +
            '<div class="term-sgrid">' +
              mini("termStTrades", tx("trades")) + mini("termStWins", tx("wins")) +
              mini("termStLosses", tx("losses")) + mini("termStWinrate", tx("winrate")) +
              mini("termStProfit", tx("profit")) + mini("termStDD", tx("dd")) +
            "</div>" +
            '<div class="term-sessionFoot"><span>' + tx("best") + '</span><b id="termStStreak">0</b></div>' +
          "</div>" +
        "</aside>" +
      "</div>" +

      '<div class="panel term-history">' +
        '<div class="panel__head"><h3>' + tx("history") + '</h3><button class="btn btn--ghost btn--sm" type="button" id="termClear">' + tx("clear") + "</button></div>" +
        '<div class="table-wrap"><table class="table term-table"><thead><tr>' +
          "<th>" + tx("thTime") + "</th><th>" + tx("thAsset") + "</th><th>" + tx("thDir") + "</th><th>" + tx("thStake") + "</th><th>" + tx("thDur") + "</th><th>" + tx("thResult") + "</th><th>" + tx("thPnl") + "</th><th>" + tx("thBal") + "</th>" +
        '</tr></thead><tbody id="termHistory"></tbody></table></div>' +
        '<p class="empty" id="termEmpty">' + tx("empty") + "</p>" +
      "</div>" +

      '<div class="term-disclaimer"><span>⚠️</span><p>' + tx("disclaimer") + "</p></div>" +
    "</div></section>";
  }

  function field(id, label, input) {
    return '<label class="term-field" for="' + id + '"><span>' + label + "</span>" + input + "</label>";
  }
  function mini(id, label) {
    return '<div class="tsmini"><span>' + label + '</span><b id="' + id + '">0</b></div>';
  }

  /* ---------- chart ---------- */
  function resetSeries() {
    var a = assetInfo(S.settings.asset);
    var data = [];
    var p = a.base;
    for (var i = 0; i < 130; i++) {
      p += (Math.random() - 0.5) * a.vol * 1.4;
      data.push(p);
    }
    live = { asset: a.key, dec: a.dec, vol: a.vol, price: data[data.length - 1], series: data, open: data[0] };
  }
  function tick() {
    if (!live) return;
    var drift = (Math.random() - 0.5) * live.vol * 1.6;
    live.price = Math.max(0.0001, live.price + drift);
    live.series.push(live.price);
    if (live.series.length > 130) live.series.shift();
    paintPrice();
    drawChart();
  }
  function paintPrice() {
    var el = $id("termPrice");
    if (!el || !live) return;
    el.textContent = live.price.toFixed(live.dec);
    var chg = ((live.price - live.open) / live.open) * 100;
    var ch = $id("termChg");
    if (ch) {
      ch.textContent = (chg >= 0 ? "+" : "") + chg.toFixed(2) + "%";
      ch.className = "term-quote__chg " + (chg >= 0 ? "is-up" : "is-down");
    }
    var clock = $id("termClock");
    if (clock) clock.textContent = new Date().toLocaleTimeString(lang() === "ru" ? "ru-RU" : "en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }
  function drawChart() {
    var canvas = $id("termChart");
    if (!canvas || !live) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 600;
    var h = canvas.clientHeight || 260;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    var padL = 8, padR = 62, padT = 14, padB = 16;
    var data = live.series;
    var min = Math.min.apply(null, data), max = Math.max.apply(null, data);
    var range = max - min || 1;
    var x = function (i) { return padL + (i / (data.length - 1)) * (w - padL - padR); };
    var y = function (v) { return padT + (1 - (v - min) / range) * (h - padT - padB); };

    g.font = "10px Inter, sans-serif";
    g.textBaseline = "middle";
    for (var i = 0; i <= 4; i++) {
      var gy = padT + (i / 4) * (h - padT - padB);
      g.strokeStyle = "rgba(34,197,94,0.08)";
      g.beginPath(); g.moveTo(padL, gy); g.lineTo(w - padR, gy); g.stroke();
      var pv = max - (i / 4) * range;
      g.fillStyle = "rgba(143,174,158,0.7)";
      g.fillText(pv.toFixed(live.dec), w - padR + 8, gy);
    }

    var up = data[data.length - 1] >= data[0];
    var color = up ? "#22c55e" : "#ef4444";
    var grad = g.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, up ? "rgba(34,197,94,0.26)" : "rgba(239,68,68,0.2)");
    grad.addColorStop(1, "rgba(4,18,10,0)");
    g.beginPath();
    g.moveTo(x(0), y(data[0]));
    for (var j = 1; j < data.length; j++) g.lineTo(x(j), y(data[j]));
    g.lineTo(x(data.length - 1), h - padB);
    g.lineTo(x(0), h - padB);
    g.closePath();
    g.fillStyle = grad;
    g.fill();

    g.beginPath();
    g.moveTo(x(0), y(data[0]));
    for (var k = 1; k < data.length; k++) g.lineTo(x(k), y(data[k]));
    g.strokeStyle = color;
    g.lineWidth = 2.2;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.shadowColor = color;
    g.shadowBlur = 12;
    g.stroke();
    g.shadowBlur = 0;

    var lx = x(data.length - 1), ly = y(data[data.length - 1]);
    g.beginPath(); g.arc(lx, ly, 3.2, 0, Math.PI * 2); g.fillStyle = color; g.fill();
    g.beginPath(); g.arc(lx, ly, 7, 0, Math.PI * 2); g.strokeStyle = up ? "rgba(34,197,94,0.4)" : "rgba(239,68,68,0.4)"; g.lineWidth = 2; g.stroke();

    // current price pill
    var txt = live.price.toFixed(live.dec);
    g.font = "bold 10.5px Inter, sans-serif";
    var tw = g.measureText(txt).width + 12;
    g.fillStyle = color;
    roundRect(g, w - tw - 4, ly - 10, tw, 20, 5);
    g.fill();
    g.fillStyle = "#03130a";
    g.fillText(txt, w - tw + 2, ly + 0.5);
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  /* ---------- ladder & stats ---------- */
  function stakeForStep(step) {
    var p = currentPreset();
    var base = Math.max(1, Number(S.settings.stake) || p.stake);
    var mult = p.mult === 1 ? 1 : 2;
    return Math.round(base * Math.pow(mult, step) * 100) / 100;
  }
  function ladderStakes() {
    var out = [];
    var n = Math.max(1, Number(S.settings.steps) || 1);
    for (var i = 0; i < n; i++) out.push(stakeForStep(i));
    return out;
  }
  function cycleRisk() {
    return ladderStakes().reduce(function (a, b) { return a + b; }, 0);
  }
  function renderLadder() {
    var el = $id("termLadder");
    if (!el) return;
    var stakes = ladderStakes();
    var active = session && session.running ? session.step : -1;
    var html = stakes.map(function (v, i) {
      return '<div class="tladder' + (i === active ? " is-active" : "") + (i < active ? " is-past" : "") + '">' +
        '<span class="tladder__dot"></span>' +
        "<span>" + tx("step") + " " + (i + 1) + "</span>" +
        "<b>" + money(v) + "</b>" +
        "</div>";
    }).join("");
    el.innerHTML = html;
    var risk = cycleRisk();
    var riskEl = $id("termLadderRisk");
    if (riskEl) riskEl.textContent = money(risk);
    var kpiRisk = $id("termKpiRisk");
    if (kpiRisk) kpiRisk.textContent = money(risk);
  }
  function overallWinrate() {
    if (!S.history.length) return null;
    var wins = S.history.filter(function (t) { return t.win; }).length;
    return Math.round((wins / S.history.length) * 100);
  }
  function renderKpis() {
    var bal = $id("termBalance");
    if (bal) bal.textContent = money(S.balance);
    var eq = $id("termEquity");
    if (eq) eq.textContent = tx("equity") + " " + money(S.balance);
    var sp = $id("termSessionPnl");
    if (sp) {
      var val = session ? session.profit : 0;
      sp.textContent = (val >= 0 ? "+" : "") + money(val).replace("$", "$");
      sp.className = val > 0 ? "is-up" : val < 0 ? "is-down" : "";
    }
    var sm = $id("termSessionMeta");
    if (sm) sm.textContent = session && session.running ? tx("cycle") + " " + Math.min(session.cyclesDone + 1, S.settings.cycles) + "/" + S.settings.cycles : tx("statusIdle");
    var wr = $id("termWinrate");
    var ow = overallWinrate();
    if (wr) wr.textContent = ow === null ? "—" : ow + "%";
    var tr = $id("termTrades");
    if (tr) tr.textContent = S.history.length + " " + tx("trades");
    var kp = $id("termKpiRiskPct");
    if (kp) {
      var pct = S.balance > 0 ? (cycleRisk() / S.balance) * 100 : 0;
      kp.textContent = pct.toFixed(1) + "% " + tx("ofBalance");
    }
  }
  function renderStats() {
    var s = session || { trades: 0, wins: 0, losses: 0, profit: 0, drawdown: 0, bestStreak: 0 };
    set("termStTrades", s.trades);
    set("termStWins", s.wins);
    set("termStLosses", s.losses);
    set("termStWinrate", s.trades ? Math.round((s.wins / s.trades) * 100) + "%" : "0%");
    var pf = $id("termStProfit");
    if (pf) {
      pf.textContent = (s.profit >= 0 ? "+" : "") + money(s.profit);
      pf.className = s.profit > 0 ? "is-up" : s.profit < 0 ? "is-down" : "";
    }
    set("termStDD", money(s.drawdown));
    set("termStStreak", s.bestStreak || 0);
  }
  function set(id, v) { var el = $id(id); if (el) el.textContent = v; }

  function renderHistory() {
    var tbody = $id("termHistory");
    if (!tbody) return;
    var rows = S.history.slice(0, 14).map(function (t) {
      return "<tr>" +
        "<td>" + t.time + "</td>" +
        "<td><strong>" + t.asset + "</strong></td>" +
        '<td><span class="tag tag--' + (t.dir === "buy" ? "buy" : "sell") + '">' + (t.dir === "buy" ? tx("buy") : tx("sell")) + "</span></td>" +
        "<td>" + money(t.stake) + "</td>" +
        "<td>" + t.dur + tx("seconds") + "</td>" +
        '<td><span class="tresult tresult--' + (t.win ? "win" : "loss") + '">' + (t.win ? tx("win") : tx("loss")) + "</span></td>" +
        '<td class="' + (t.win ? "is-up" : "is-down") + '">' + (t.pnl >= 0 ? "+" : "") + money(t.pnl) + "</td>" +
        "<td>" + money(t.balance) + "</td>" +
        "</tr>";
    }).join("");
    tbody.innerHTML = rows;
    var empty = $id("termEmpty");
    if (empty) empty.hidden = S.history.length > 0;
  }

  function setStatus(text, tone) {
    var el = $id("termStatus");
    if (!el) return;
    el.textContent = text;
    el.className = "term-ai__status" + (tone ? " is-" + tone : "");
  }
  function setSignal(dir, conf, reason) {
    var pair = $id("termSignalPair");
    var d = $id("termSignalDir");
    var c = $id("termSignalConf");
    var r = $id("termReason");
    if (pair) pair.textContent = S.settings.asset;
    if (d) {
      d.textContent = dir === "buy" ? tx("buy") : tx("sell");
      d.className = "term-ai__dir " + (dir === "buy" ? "is-buy" : "is-sell");
    }
    if (c) c.textContent = conf + "%";
    if (r) r.textContent = reason || "";
  }
  function setIdleSignal() {
    var pair = $id("termSignalPair");
    var d = $id("termSignalDir");
    var c = $id("termSignalConf");
    var r = $id("termReason");
    if (pair) pair.textContent = S.settings.asset;
    if (d) { d.textContent = tx("waiting"); d.className = "term-ai__dir"; }
    if (c) c.textContent = "—";
    if (r) r.textContent = tx("reasonIdle");
    var cd = $id("termCountdown");
    if (cd) cd.hidden = true;
  }

  /* ---------- engine ---------- */
  function startSession() {
    var risk = cycleRisk();
    if (S.balance < risk) {
      ctx.toast(tx("notEnough"));
      return;
    }
    clearTimeouts();
    session = {
      running: true,
      startedBalance: S.balance,
      peak: S.balance,
      trades: 0, wins: 0, losses: 0,
      profit: 0, drawdown: 0,
      step: 0, cyclesDone: 0,
      streak: 0, bestStreak: 0,
      pending: null, stopReason: null
    };
    ctx.toast(tx("started"));
    updateStartButton();
    renderStats();
    renderLadder();
    renderKpis();
    setStatus(tx("statusAnalyzing"), "live");
    later(analyze, 1200);
  }

  function analyze() {
    if (!session || !session.running) return;
    setStatus(tx("analyzing"), "live");
    setSignalShell();
    later(openTrade, 1000);
  }

  function setSignalShell() {
    var d = $id("termSignalDir");
    if (d) { d.textContent = "…"; d.className = "term-ai__dir"; }
    var c = $id("termSignalConf");
    if (c) c.textContent = "—";
  }

  function openTrade() {
    if (!session || !session.running) return;
    var p = currentPreset();
    var stake = stakeForStep(session.step);
    if (S.balance < stake) return stopSession("protection");
    var dir = Math.random() < 0.5 ? "buy" : "sell";
    var conf = Math.round(78 + Math.random() * 18);
    var reason = REASONS[lang()][Math.floor(Math.random() * REASONS[lang()].length)];
    var dur = Number(S.settings.dur) || 15;
    session.pending = { dir: dir, stake: stake, conf: conf, dur: dur, start: Date.now() };
    setStatus(tx("statusPending"), "live");
    setSignal(dir, conf, reason);
    renderLadder();
    var cd = $id("termCountdown");
    if (cd) cd.hidden = false;
    startCountdown(dur);
    later(resolveTrade, dur * 1000);
  }

  function startCountdown(dur) {
    if (cdTimer) clearInterval(cdTimer);
    var bar = $id("termCdBar");
    var txt = $id("termCdText");
    cdTimer = setInterval(function () {
      if (!session || !session.pending) { clearInterval(cdTimer); cdTimer = null; return; }
      var left = Math.max(0, dur - (Date.now() - session.pending.start) / 1000);
      if (bar) bar.style.width = Math.max(0, Math.min(100, (left / dur) * 100)) + "%";
      if (txt) txt.textContent = tx("statusPending") + " · " + left.toFixed(1) + tx("seconds");
      if (left <= 0) { clearInterval(cdTimer); cdTimer = null; }
    }, 100);
  }

  function resolveTrade() {
    if (!session || !session.running || !session.pending) return;
    var trade = session.pending;
    session.pending = null;

    if (account) {
      account.trade({
        asset: S.settings.asset,
        dir: trade.dir,
        stake: trade.stake,
        dur: trade.dur,
        preset: S.settings.preset
      }).then(function (res) {
        finishTrade(trade, res.trade.win, res.trade.pnl, res.trade.balance, res.trade);
      }).catch(function (err) {
        var msg = err && err.code === "insufficient_funds" ? tx("notEnough") : (err && err.code === "unauthorized" ? tx("sessionExpired") : tx("syncError"));
        ctx.toast(msg);
        stopSession("manual");
      });
      return;
    }

    var p = currentPreset();
    var win = Math.random() < p.win;
    var delta = win ? trade.stake * p.payout : -trade.stake;
    finishTrade(trade, win, Math.round(delta * 100) / 100, Math.round((S.balance + delta) * 100) / 100, null);
  }

  function finishTrade(trade, win, delta, newBalance, serverEntry) {
    if (!session || !session.running) return;
    S.balance = Math.round(Number(newBalance) * 100) / 100;
    session.trades++;
    session.profit = Math.round((session.profit + delta) * 100) / 100;
    if (win) { session.wins++; session.streak++; if (session.streak > session.bestStreak) session.bestStreak = session.streak; session.step = 0; }
    else { session.losses++; session.streak = 0; session.step++; }
    if (S.balance > session.peak) session.peak = S.balance;
    var dd = session.peak - S.balance;
    if (dd > session.drawdown) session.drawdown = dd;

    var completed = false;
    if (win) completed = true;
    else if (session.step >= Math.max(1, Number(S.settings.steps) || 1)) { session.step = 0; completed = true; }
    if (completed) session.cyclesDone++;

    var entry = serverEntry ? {
      time: serverEntry.time,
      asset: serverEntry.asset,
      dir: serverEntry.dir,
      stake: serverEntry.stake,
      dur: serverEntry.dur,
      win: serverEntry.win,
      pnl: serverEntry.pnl,
      balance: serverEntry.balance,
      date: serverEntry.date
    } : {
      time: new Date().toLocaleTimeString(lang() === "ru" ? "ru-RU" : "en-US", { hour: "2-digit", minute: "2-digit" }),
      asset: S.settings.asset,
      dir: trade.dir,
      stake: trade.stake,
      dur: trade.dur,
      win: win,
      pnl: Math.round(delta * 100) / 100,
      balance: S.balance,
      date: new Date().toISOString()
    };
    S.history.unshift(entry);
    if (S.history.length > 120) S.history.length = 120;
    persist();

    setStatus(win ? tx("resultWin") : tx("resultLoss"), win ? "win" : "loss");
    var cd = $id("termCountdown");
    if (cd) cd.hidden = true;
    var r = $id("termReason");
    if (r) r.textContent = (win ? tx("resultWin") : tx("resultLoss")) + " · " + (delta >= 0 ? "+" : "") + money(delta);
    renderKpis();
    renderStats();
    renderLadder();
    renderHistory();

    // stop conditions
    var tp = Number(S.settings.tp) || 0;
    var sl = Number(S.settings.sl) || 0;
    var maxCycles = Math.max(1, Number(S.settings.cycles) || 1);
    if (tp > 0 && session.profit >= tp) return stopSession("profit");
    if (sl > 0 && session.startedBalance - S.balance >= sl) return stopSession("protection");
    if (session.cyclesDone >= maxCycles) return stopSession("completed");
    if (S.balance < stakeForStep(session.step)) return stopSession("funds");
    later(analyze, 1400);
  }

  function stopSession(reason) {
    clearTimeouts();
    if (session) {
      session.running = false;
      session.pending = null;
      session.stopReason = reason || "manual";
    }
    updateStartButton();
    var cd = $id("termCountdown");
    if (cd) cd.hidden = true;
    var label = STOP_TEXT[session && session.stopReason ? session.stopReason : "manual"][lang()];
    setStatus(label, session && session.profit > 0 ? "win" : "loss");
    var r = $id("termReason");
    if (r) r.textContent = label + ". " + tx("profit") + ": " + (session ? (session.profit >= 0 ? "+" : "") + money(session.profit) : money(0));
    if (reason !== "manual") ctx.toast(label);
    else ctx.toast(tx("stoppedToast"));
    renderKpis();
    renderStats();
    renderLadder();
  }

  function updateStartButton() {
    var btn = $id("termStart");
    if (!btn) return;
    var running = session && session.running;
    btn.textContent = running ? tx("stop") : tx("start");
    btn.className = "btn btn--lg btn--block " + (running ? "btn--danger" : "btn--primary");
    // inputs disabled while running
    ["termStake", "termDur", "termSteps", "termCycles", "termTp", "termSl"].forEach(function (id) {
      var el = $id(id);
      if (el) el.disabled = !!running;
    });
    document.querySelectorAll("#termPresets .tpreset").forEach(function (b) {
      b.disabled = !!running;
    });
  }

  function applyPreset(key) {
    var p = PRESETS[key];
    if (!p) return;
    S.settings.preset = key;
    S.settings.stake = p.stake;
    S.settings.steps = p.steps;
    S.settings.cycles = p.cycles;
    S.settings.tp = p.tp;
    S.settings.sl = p.sl;
    persist();
    saveSettingsRemote();
    syncInputs();
    document.querySelectorAll("#termPresets .tpreset").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-preset") === key);
    });
    renderLadder();
    renderKpis();
  }

  function syncInputs() {
    var map = { termStake: "stake", termDur: "dur", termSteps: "steps", termCycles: "cycles", termTp: "tp", termSl: "sl" };
    Object.keys(map).forEach(function (id) {
      var el = $id(id);
      if (el) el.value = S.settings[map[id]];
    });
    var name = $id("termAssetName");
    if (name) name.textContent = S.settings.asset;
  }

  function saveSettingsRemote() {
    if (!account) return;
    account.saveSettings(S.settings).catch(function () {});
  }

  function loadAccount() {
    if (!account) return;
    account.getAccount().then(function (p) {
      if (!p) return;
      if (session && session.running) return;
      S.balance = p.account.balance;
      if (p.settings) S.settings = Object.assign(S.settings, p.settings);
      S.history = p.history || [];
      syncInputs();
      document.querySelectorAll("#termPresets .tpreset").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-preset") === S.settings.preset);
      });
      document.querySelectorAll("#termAssets .tasset").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-asset") === S.settings.asset);
      });
      renderKpis();
      renderStats();
      renderHistory();
      renderLadder();
      paintPrice();
      drawChart();
    }).catch(function (err) {
      if (err && err.code === "unauthorized") ctx.toast(tx("sessionExpired"));
    });
  }

  /* ---------- bindings ---------- */
  function bind() {
    root = document.querySelector(".term");
    if (!root) return;

    document.querySelectorAll("#termAssets .tasset").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (session && session.running) return;
        S.settings.asset = btn.getAttribute("data-asset");
        persist();
        saveSettingsRemote();
        document.querySelectorAll("#termAssets .tasset").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        var name = $id("termAssetName");
        if (name) name.textContent = S.settings.asset;
        setIdleSignal();
        resetSeries();
        paintPrice();
        drawChart();
      });
    });

    document.querySelectorAll("#termPresets .tpreset").forEach(function (btn) {
      btn.addEventListener("click", function () { applyPreset(btn.getAttribute("data-preset")); });
    });

    ["termStake", "termDur", "termSteps", "termCycles", "termTp", "termSl"].forEach(function (id) {
      var el = $id(id);
      if (!el) return;
      el.addEventListener("change", function () {
        var map = { termStake: "stake", termDur: "dur", termSteps: "steps", termCycles: "cycles", termTp: "tp", termSl: "sl" };
        var key = map[id];
        S.settings[key] = Number(el.value) || 1;
        persist();
        saveSettingsRemote();
        renderLadder();
        renderKpis();
      });
    });

    var start = $id("termStart");
    if (start) {
      start.addEventListener("click", function () {
        if (session && session.running) stopSession("manual");
        else startSession();
      });
    }

    var reset = $id("termReset");
    if (reset) {
      reset.addEventListener("click", function () {
        stopSession("manual");
        if (account) {
          account.reset().then(function (p) {
            S.balance = p.account.balance;
            S.history = p.history || [];
            renderKpis();
            renderStats();
            renderHistory();
            setIdleSignal();
            setStatus(tx("statusIdle"));
            ctx.toast(tx("resetToast"));
          }).catch(function () { ctx.toast(tx("syncError")); });
          return;
        }
        S.balance = START_BALANCE;
        S.history = [];
        persist();
        renderKpis();
        renderStats();
        renderHistory();
        setIdleSignal();
        setStatus(tx("statusIdle"));
        ctx.toast(tx("resetToast"));
      });
    }

    var clear = $id("termClear");
    if (clear) {
      clear.addEventListener("click", function () {
        if (account && account.clearHistory) {
          account.clearHistory().then(function (p) {
            S.history = [];
            if (p && p.data && p.data.account) S.balance = p.data.account.balance;
            renderHistory();
            renderKpis();
            ctx.toast(tx("clearedToast"));
          }).catch(function () { ctx.toast(tx("syncError")); });
          return;
        }
        S.history = [];
        persist();
        renderHistory();
        renderKpis();
        ctx.toast(tx("clearedToast"));
      });
    }

    window.addEventListener("resize", onResize);
    ctx.onCleanup(function () { window.removeEventListener("resize", onResize); });
    ctx.onCleanup(function () {
      clearTimeouts();
      if (session) session.running = false;
    });
  }
  function onResize() { drawChart(); }

  /* ---------- init ---------- */
  function init(context) {
    ctx = context;
    uiLang = context.state.lang === "en" ? "en" : "ru";
    account = context.account && context.state.user ? context.account : null;
    S = load();
    session = null;
    timeouts = [];
    resetSeries();
    bind();
    syncInputs();
    renderKpis();
    renderStats();
    renderHistory();
    renderLadder();
    setIdleSignal();
    setStatus(tx("statusIdle"));
    updateStartButton();
    paintPrice();
    drawChart();
    loadAccount();
    tickTimer = ctx.addTimer(tick, 800);
    ctx.onCleanup(function () { clearTimeouts(); if (tickTimer) clearInterval(tickTimer); });
  }

  window.KS_TERMINAL = { render: render, init: init };
})();
