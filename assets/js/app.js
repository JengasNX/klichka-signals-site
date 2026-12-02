/* KLICHKA SIGNALS — app logic (vanilla JS, no dependencies) */
(function () {
  "use strict";

  const D = window.KS_DATA;
  const I18N = window.KS_I18N;
  const ACCOUNT = window.KS_ACCOUNT;
  const BROKER_URL = "https://pocketoption.com/"; // demo partner link — replace with real one
  const LS = {
    lang: "ks_lang",
    user: "ks_user",
    progress: "ks_progress",
    settings: "ks_settings"
  };

  const state = {
    lang: localStorage.getItem(LS.lang) || "ru",
    user: safeParse(localStorage.getItem(LS.user)),
    progress: safeParse(localStorage.getItem(LS.progress)) || {},
    settings: safeParse(localStorage.getItem(LS.settings)) || { notify: true, risk: 1 }
  };

  let timers = [];
  let cleanupFns = [];

  /* ---------- helpers ---------- */
  function safeParse(v) { try { return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.ru;
    let s = dict[key] || I18N.ru[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function L(obj) { return obj && typeof obj === "object" ? (obj[state.lang] || obj.ru) : obj; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function addTimer(fn, ms) { const id = setInterval(fn, ms); timers.push(id); return id; }
  function onCleanup(fn) { cleanupFns.push(fn); }
  function clearTimers() { timers.forEach(clearInterval); timers = []; cleanupFns.forEach(function (f) { try { f(); } catch (e) {} }); cleanupFns = []; }
  function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(el._tid);
    el._tid = setTimeout(function () { el.classList.remove("is-visible"); }, 3200);
  }
  function brokerClick() { window.open(BROKER_URL, "_blank", "noopener"); }

  /* ---------- icons ---------- */
  const ICONS = {
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    arrowDown: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    brain: '<path d="M9 3a3 3 0 0 0-3 3v.5A3.5 3.5 0 0 0 4 10a3 3 0 0 0 1 5.5V17a3 3 0 0 0 3 3h1V3H9ZM15 3a3 3 0 0 1 3 3v.5a3.5 3.5 0 0 1 2 3.5 3 3 0 0 1-1 5.5V17a3 3 0 0 1-3 3h-1V3h2Z"/>',
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-4 3 3 5-6"/>',
    devices: '<rect x="3" y="4" width="13" height="10" rx="2"/><path d="M7 18h5M9 14v4"/><rect x="17" y="9" width="4" height="9" rx="1"/>',
    support: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="4" height="6" rx="2"/><rect x="18" y="13" width="4" height="6" rx="2"/><path d="M20 19a3 3 0 0 1-3 3h-3"/>',
    seed: '<path d="M12 21V9"/><path d="M12 12c-4 0-6-2-6-6 4 0 6 2 6 6Z"/><path d="M12 9c3.5 0 5.5-2 5.5-5.5C14 3.5 12 5.5 12 9Z"/>',
    candle: '<path d="M7 3v18M17 3v18"/><rect x="4" y="7" width="6" height="7" rx="1"/><rect x="14" y="10" width="6" height="6" rx="1"/>',
    risk: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="M12 8v4M12 16h.01"/>',
    robot: '<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M9 16h6"/>',
    mind: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    portfolio: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    star: '<path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2Z" fill="currentColor" stroke="none"/>',
    telegram: '<path d="M21.9 4.3 18.6 20c-.2 1-.9 1.2-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9L17.8 7c.4-.4-.1-.6-.6-.2L6.3 13.6l-4.7-1.5c-1-.3-1-1 .2-1.5L20.6 3c.8-.3 1.5.2 1.3 1.3z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>'
  };
  function icon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.spark) + "</svg>";
  }

  /* ---------- shared components ---------- */
  function sectionHead(title, sub, center) {
    return '<div class="section-head' + (center ? " section-head--center" : "") + '">' +
      '<h2 class="section-title">' + esc(title) + "</h2>" +
      (sub ? '<p class="section-sub">' + esc(sub) + "</p>" : "") +
      "</div>";
  }

  function signalRow(s, compact) {
    const dir = s.dir === "buy" ? "buy" : "sell";
    const cat = /BTC|ETH/.test(s.pair) ? "crypto" : /GOLD|OIL/.test(s.pair) ? "metals" : "forex";
    return '<div class="signal-row signal-row--' + dir + '" data-cat="' + cat + '">' +
      '<div class="signal-row__pair"><span class="signal-row__dot"></span><strong>' + esc(s.pair) + "</strong></div>" +
      '<div class="signal-row__dir"><span class="tag tag--' + dir + '">' + icon(dir === "buy" ? "arrowUp" : "arrowDown", 13) + t("common." + dir) + "</span></div>" +
      '<div class="signal-row__entry">' + esc(s.entry) + "</div>" +
      '<div class="signal-row__tf">' + esc(s.tf) + "</div>" +
      '<div class="signal-row__conf"><span class="conf-bar"><i style="width:' + s.conf + '%"></i></span><b>' + s.conf + "%</b></div>" +
      (compact ? "" : '<div class="signal-row__time">' + s.ago + " " + t("signals.min") + "</div>") +
      "</div>";
  }

  function signalHead(compact) {
    return '<div class="signal-head">' +
      "<span>" + t("signals.pair") + "</span>" +
      "<span>" + t("signals.dir") + "</span>" +
      "<span>" + t("signals.entry") + "</span>" +
      "<span>" + t("signals.tf") + "</span>" +
      "<span>" + t("signals.conf") + "</span>" +
      (compact ? "" : "<span>" + t("signals.time") + "</span>") +
      "</div>";
  }

  function planCard(p) {
    const featured = p.featured;
    const price = L(p.price);
    const period = L(p.period);
    const feats = L(p.features).map(function (f) {
      return '<li><span class="check">' + icon("check", 14) + "</span>" + esc(f) + "</li>";
    }).join("");
    return '<article class="plan' + (featured ? " plan--featured" : "") + '" data-plan="' + p.id + '">' +
      (p.badge ? '<span class="plan__badge">' + esc(L(p.badge)) + "</span>" : "") +
      '<div class="plan__head"><h3>' + p.id.charAt(0).toUpperCase() + p.id.slice(1) + "</h3>" +
      '<div class="plan__price"><strong>' + esc(price) + "</strong><span>" + esc(period) + "</span></div></div>" +
      '<div class="plan__divider"></div>' +
      '<p class="plan__label">' + t("plan.includes") + "</p>" +
      "<ul>" + feats + "</ul>" +
      '<button class="btn ' + (featured ? "btn--primary" : "btn--outline") + ' plan__cta" type="button" data-plan-cta="' + p.id + '">' + esc(L(p.cta)) + "</button>" +
      "</article>";
  }

  function pageHero(kicker, title, sub) {
    return '<section class="page-hero"><div class="container">' +
      (kicker ? '<span class="eyebrow">' + esc(kicker) + "</span>" : "") +
      "<h1>" + esc(title) + "</h1>" +
      (sub ? "<p>" + esc(sub) + "</p>" : "") +
      "</div></section>";
  }

  /* ---------- HOME ---------- */
  function homePage() {
    const stats = D.stats.map(function (s) {
      return '<div class="stat"><div class="stat__value" data-count="' + s.value + '" data-suffix="' + s.suffix + '" data-compact="' + (s.compact ? 1 : 0) + '">0</div><div class="stat__label">' + t(s.key) + "</div></div>";
    }).join("");

    const features = D.features.map(function (f) {
      return '<article class="feature reveal"><span class="feature__icon">' + icon(f.icon) + "</span>" +
        "<h3>" + t(f.key + ".t") + "</h3><p>" + t(f.key + ".d") + "</p></article>";
    }).join("");

    const steps = D.steps.map(function (s) {
      return '<article class="step reveal"><span class="step__num">' + s.n + "</span><h3>" + t(s.key + ".t") + "</h3><p>" + t(s.key + ".d") + "</p></article>";
    }).join("");

    const signals = D.signals.slice(0, 5).map(function (s) { return signalRow(s, true); }).join("");

    const tests = D.testimonials.map(function (ts) {
      return '<article class="testimonial reveal"><div class="testimonial__stars">' + icon("star", 15).repeat(ts.rating) + "</div>" +
        '<p>"' + t(ts.text) + '"</p>' +
        '<div class="testimonial__author"><span class="avatar">' + esc(ts.initials) + "</span><div><strong>" + esc(ts.name) + "</strong><span>" + esc(L(ts.role)) + "</span></div></div></article>";
    }).join("");

    const faq = D.faq.map(function (f, i) {
      return '<div class="acc' + (i === 0 ? " is-open" : "") + '"><button class="acc__q" type="button" aria-expanded="' + (i === 0) + '"><span>' + t(f.q) + '</span><span class="acc__icon"></span></button><div class="acc__a"><div class="acc__aInner">' + t(f.a) + "</div></div></div>";
    }).join("");

    return '<section class="hero"><div class="container hero__grid">' +
      '<div class="hero__copy">' +
        '<span class="eyebrow"><span class="pulse-dot"></span>' + t("home.badge") + "</span>" +
        "<h1>" + t("home.title1") + ' <span class="accent">' + t("home.titleAccent") + "</span> <br>" + t("home.title2") + "</h1>" +
        '<p class="hero__sub">' + t("home.sub") + "</p>" +
        '<div class="hero__actions"><a class="btn btn--primary btn--lg" href="#/demo">' + t("home.cta") + "</a>" +
        '<a class="btn btn--outline btn--lg" href="#/signals">' + t("home.cta2") + "</a></div>" +
        '<ul class="hero__trust"><li>' + icon("check", 15) + t("home.trust1") + "</li><li>" + icon("check", 15) + t("home.trust2") + "</li><li>" + icon("check", 15) + t("home.trust3") + "</li></ul>" +
      "</div>" +
      '<div class="hero__visual">' +
        '<div class="live-card">' +
          '<div class="live-card__top"><span class="live-badge"><span class="pulse-dot"></span>' + t("common.live") + "</span><span class=\"live-card__sub\">" + t("home.liveSub") + "</span></div>" +
          '<div class="live-card__pair"><span class="js-live-pair">EUR/USD</span><span class="tag tag--buy js-live-dir">' + icon("arrowUp", 13) + t("common.buy") + "</span></div>" +
          '<div class="live-card__price"><strong class="js-live-price">1.0842</strong><span class="js-live-chg is-up">+0.42%</span></div>' +
          '<canvas class="live-card__chart js-hero-chart" height="150"></canvas>' +
          '<div class="live-card__meta"><span>' + t("signals.conf") + ': <b class="js-live-conf">87%</b></span><span>' + t("signals.tf") + ': <b>M1</b></span></div>' +
        "</div>" +
        '<div class="floating floating--one">' + icon("bolt", 16) + '<div><b>' + t("home.winrate") + ' 87%</b><span>AI model v4</span></div></div>' +
        '<div class="floating floating--two">' + icon("shield", 16) + '<div><b>' + t("cab.risk") + " " + state.settings.risk + '%</b><span>' + t("home.trust3") + "</span></div></div>" +
      "</div>" +
    "</div></section>" +

    '<section class="stats"><div class="container stats__grid">' + stats + "</div></section>" +

    '<section class="section"><div class="container">' +
      '<div class="panel panel--chart reveal">' +
        '<div class="panel__head"><div><h3>' + t("home.chartTitle") + "</h3><p>" + t("home.chartSub") + "</p></div>" +
        '<span class="chip">' + t("common.demo") + "</span></div>" +
        '<div class="panel__chartwrap"><canvas class="equity-chart js-equity" height="220"></canvas></div>' +
        '<div class="panel__kpis"><div><span>' + t("home.profit") + '</span><b class="is-up">+18.4%</b></div><div><span>' + t("home.drawdown") + '</span><b class="is-down">-3.1%</b></div><div><span>' + t("home.trades") + "</span><b>184</b></div></div>" +
      "</div>" +
    "</div></section>" +

    '<section class="section"><div class="container">' + sectionHead(t("home.featuresTitle"), t("home.featuresSub"), true) +
      '<div class="features">' + features + "</div></div></section>" +

    '<section class="section section--alt"><div class="container">' + sectionHead(t("home.stepsTitle"), t("home.stepsSub"), true) +
      '<div class="steps">' + steps + "</div></div></section>" +

    '<section class="section"><div class="container"><div class="demo-promo reveal">' +
      '<div class="demo-promo__copy">' +
        '<span class="eyebrow"><span class="pulse-dot"></span>' + t("demo.kicker") + "</span>" +
        "<h2>" + t("demo.title") + "</h2>" +
        '<p class="demo-promo__sub">' + t("demo.sub") + "</p>" +
        '<ul class="demo-promo__list"><li>' + icon("check", 15) + t("demo.check1") + "</li><li>" + icon("check", 15) + t("demo.check2") + "</li><li>" + icon("check", 15) + t("demo.check3") + "</li></ul>" +
        '<a class="btn btn--primary btn--lg" href="#/demo">' + t("demo.open") + "</a>" +
      "</div>" +
      '<div class="demo-promo__card">' +
        '<div class="demo-promo__head"><span class="live-badge"><span class="pulse-dot"></span>' + t("common.live") + '</span><span class="chip">' + t("common.demo") + "</span></div>" +
        '<div class="demo-promo__bal"><span>' + t("demo.balance") + "</span><strong>$10 000.00</strong></div>" +
        '<div class="demo-promo__rows">' +
          '<div><span>EUR/USD</span><span class="tag tag--buy">' + t("common.buy") + '</span><b class="is-up">+$8.20</b></div>' +
          '<div><span>BTC/USD</span><span class="tag tag--sell">' + t("common.sell") + '</span><b class="is-down">-$10.00</b></div>' +
          '<div><span>GOLD</span><span class="tag tag--buy">' + t("common.buy") + '</span><b class="is-up">+$13.12</b></div>' +
        "</div>" +
        '<div class="demo-promo__foot"><span>' + t("demo.foot") + '</span><b>87%</b></div>' +
      "</div>" +
    "</div></div></section>" +

    '<section class="section"><div class="container">' +
      '<div class="feed-head">' + sectionHead(t("home.signalsTitle"), t("home.signalsSub")) +
      '<a class="btn btn--ghost" href="#/signals">' + t("home.allSignals") + " &rarr;</a></div>" +
      '<div class="signal-table signal-table--compact">' + signalHead(true) + signals + "</div>" +
      '<p class="feed-note">' + t("signals.disclaimer") + "</p>" +
    "</div></section>" +

    '<section class="section section--alt"><div class="container">' + sectionHead(t("home.testTitle"), t("home.testSub"), true) +
      '<div class="testimonials">' + tests + "</div></div></section>" +

    '<section class="section"><div class="container">' + sectionHead(t("home.faqTitle"), t("home.faqSub"), true) +
      '<div class="faq">' + faq + "</div></div></section>" +

    '<section class="section"><div class="container"><div class="cta-band reveal">' +
      "<h2>" + t("home.ctaTitle") + "</h2><p>" + t("home.ctaSub") + "</p>" +
      '<div class="cta-band__actions"><a class="btn btn--primary btn--lg" href="#/demo">' + t("home.ctaBtn") + "</a></div>" +
      '<span class="cta-band__note">' + t("home.ctaNote") + "</span>" +
    "</div></div></section>";
  }

  /* ---------- SIGNALS ---------- */
  function signalsPage() {
    const rows = D.signals.map(function (s) { return signalRow(s, false); }).join("");
    return pageHero("LIVE", t("signals.title"), t("signals.sub")) +
      '<section class="section section--tight"><div class="container">' +
        '<div class="feed-bar reveal"><span class="live-badge"><span class="pulse-dot"></span>' + t("signals.live") + "</span>" +
          '<div class="feed-filters"><button class="chip is-active" type="button" data-cat="all">' + t("signals.all") + "</button>" +
          '<button class="chip" type="button" data-cat="forex">' + t("signals.forex") + "</button>" +
          '<button class="chip" type="button" data-cat="crypto">' + t("signals.crypto") + "</button>" +
          '<button class="chip" type="button" data-cat="metals">' + t("signals.metals") + "</button></div></div>" +
        '<div class="signal-table signal-table--full reveal">' + signalHead(false) + rows + "</div>" +
        '<div class="signal-cta reveal"><div><strong>' + t("home.ctaTitle") + "</strong><span>" + t("home.ctaSub") + "</span></div>" +
        '<a class="btn btn--primary" href="#/demo">' + t("home.ctaBtn") + "</a></div>" +
        '<p class="feed-note">' + t("signals.disclaimer") + "</p>" +
      "</div></section>";
  }

  /* ---------- PRICING ---------- */
  function pricingPage() {
    return pageHero("PRICING", t("pricing.title"), t("pricing.sub")) +
      '<section class="section section--tight"><div class="container">' +
        '<div class="plans">' + D.plans.map(planCard).join("") + "</div>" +
        '<p class="feed-note">' + t("pricing.note") + "</p>" +
      "</div></section>" +
      '<section class="section section--alt"><div class="container">' +
        sectionHead(t("home.faqTitle"), t("pricing.faq"), true) +
        '<div class="faq">' + D.faq.map(function (f) {
          return '<div class="acc"><button class="acc__q" type="button" aria-expanded="false"><span>' + t(f.q) + '</span><span class="acc__icon"></span></button><div class="acc__a"><div class="acc__aInner">' + t(f.a) + "</div></div></div>";
        }).join("") + "</div>" +
      "</div></section>";
  }

  /* ---------- EDUCATION ---------- */
  function educationPage() {
    const cards = D.education.map(function (m, i) {
      const done = state.progress[m.key] || 0;
      const pct = Math.round((done / m.lessons) * 100);
      return '<article class="edu-card reveal"><span class="edu-card__icon">' + icon(m.icon) + "</span>" +
        '<span class="edu-card__level level--' + m.level + '">' + t("edu.level." + m.level) + "</span>" +
        "<h3>" + t(m.key + ".t") + "</h3><p>" + t(m.key + ".d") + "</p>" +
        '<div class="edu-card__meta"><span>' + m.lessons + " " + t("edu.lessons") + "</span><span>" + pct + "%</span></div>" +
        '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
        '<a class="btn btn--outline" href="#/education/' + m.key + '">' + t("edu.open") + "</a></article>";
    }).join("");
    return pageHero("ACADEMY", t("edu.title"), t("edu.sub")) +
      '<section class="section section--tight"><div class="container"><div class="edu-grid">' + cards + "</div>" +
      '<p class="feed-note">' + t("edu.demoNote") + "</p></div></section>";
  }

  function educationDetail(id) {
    const m = D.education.find(function (x) { return x.key === id; });
    if (!m) return notFound();
    const lessons = D.eduDetails[id][state.lang] || D.eduDetails[id].ru;
    const done = state.progress[id] || 0;
    const list = lessons.map(function (l, i) {
      const isDone = i < done;
      return '<button class="lesson' + (isDone ? " is-done" : "") + '" type="button" data-lesson="' + i + '">' +
        '<span class="lesson__check">' + icon("check", 13) + "</span><span class=\"lesson__num\">" + (i + 1) + "</span><span class=\"lesson__title\">" + esc(l) + "</span></button>";
    }).join("");
    return pageHero(t("edu.level." + m.level), t(m.key + ".t"), t(m.key + ".d")) +
      '<section class="section section--tight"><div class="container edu-detail">' +
        '<div class="edu-detail__side"><div class="edu-summary"><span>' + t("edu.progress") + "</span><strong>" + done + "/" + m.lessons + '</strong><div class="progress"><i style="width:' + Math.round((done / m.lessons) * 100) + '%"></i></div></div>' +
        '<a class="btn btn--ghost" href="#/education">&larr; ' + t("edu.open").split(" ")[0] + " / " + t("nav.education") + "</a></div>" +
        '<div class="edu-detail__main"><div class="lesson-list">' + list + "</div>" +
        '<p class="feed-note">' + t("edu.demoNote") + "</p></div>" +
      "</div></section>";
  }

  /* ---------- BLOG ---------- */
  function blogPage() {
    const cards = D.posts.map(function (p) {
      return '<a class="post-card reveal" href="#/blog/' + p.id + '">' +
        '<div class="post-card__top"><span class="post-card__tag">' + esc(L(p.tag)) + "</span><span class=\"post-card__date\">" + esc(p.date) + "</span></div>" +
        "<h3>" + esc(L(p.title)) + "</h3><p>" + esc(L(p.excerpt)) + "</p>" +
        '<div class="post-card__meta">' + p.read + " " + t("blog.read") + ' <span class="arrow">&rarr;</span></div></a>';
    }).join("");
    return pageHero("BLOG", t("blog.title"), t("blog.sub")) +
      '<section class="section section--tight"><div class="container"><div class="posts">' + cards + "</div></div></section>";
  }

  function blogPost(id) {
    const p = D.posts.find(function (x) { return x.id === id; });
    if (!p) return notFound();
    return '<section class="article-hero"><div class="container">' +
      '<a class="back-link" href="#/blog">&larr; ' + t("blog.back") + "</a>" +
      '<span class="post-card__tag">' + esc(L(p.tag)) + "</span>" +
      "<h1>" + esc(L(p.title)) + "</h1>" +
      '<div class="article-meta"><span>' + esc(p.date) + "</span><span>" + p.read + " " + t("blog.read") + "</span></div>" +
      "</div></section>" +
      '<section class="section section--tight"><div class="container article">' +
        '<p class="article__lead">' + esc(L(p.excerpt)) + "</p>" +
        '<div class="article__placeholder"><span>' + icon("spark", 26) + "</span><p>" + t("blog.coming") + "</p></div>" +
        '<a class="btn btn--outline" href="#/blog">&larr; ' + t("blog.back") + "</a>" +
      "</div></section>";
  }

  /* ---------- CONTACTS ---------- */
  function contactsPage() {
    return pageHero("SUPPORT", t("contacts.title"), t("contacts.sub")) +
      '<section class="section section--tight"><div class="container contact-grid">' +
        '<form class="contact-form" id="contactForm" novalidate>' +
          "<h3>" + t("contacts.form") + "</h3>" +
          '<div class="field"><label for="cName">' + t("common.name") + '</label><input id="cName" name="name" type="text" autocomplete="name" /></div>' +
          '<div class="field"><label for="cEmail">' + t("common.email") + '</label><input id="cEmail" name="email" type="email" autocomplete="email" /></div>' +
          '<div class="field"><label for="cMsg">' + t("common.message") + '</label><textarea id="cMsg" name="message" rows="5"></textarea></div>' +
          '<button class="btn btn--primary" type="submit">' + t("common.send") + "</button>" +
          '<p class="form-note">' + t("contacts.formNote") + "</p>" +
        "</form>" +
        '<div class="contact-cards">' +
          '<a class="contact-card" href="https://t.me/" target="_blank" rel="noopener"><span class="contact-card__icon">' + icon("telegram") + "</span><div><strong>" + t("contacts.telegram") + "</strong><span>" + t("contacts.telegramNote") + "</span></div></a>" +
          '<a class="contact-card" href="mailto:support@klichkasignals.com"><span class="contact-card__icon">' + icon("mail") + "</span><div><strong>" + t("contacts.email") + "</strong><span>support@klichkasignals.com</span></div></a>" +
          '<div class="contact-card"><span class="contact-card__icon">' + icon("clock") + "</span><div><strong>" + t("contacts.hours") + "</strong><span>" + t("contacts.hoursNote") + "</span></div></div>" +
        "</div>" +
      "</div></section>";
  }

  /* ---------- LEGAL ---------- */
  function legalPage() {
    const blocks = ["1", "2", "3", "4"].map(function (n) {
      return '<article class="legal-block"><h3>' + t("legal.t" + n) + "</h3><p>" + t("legal.p" + n) + "</p></article>";
    }).join("");
    return pageHero("LEGAL", t("legal.title"), "") +
      '<section class="section section--tight"><div class="container legal">' + blocks + "</div></section>";
  }

  /* ---------- LOGIN / REGISTER ---------- */
  function authModeBadge() {
    const cloud = window.KS_ACCOUNT && window.KS_ACCOUNT.isCloud();
    return '<span class="chip chip--mode">' + (cloud ? t("login.modeCloud") : t("login.modeLocal")) + "</span>";
  }

  function loginPage() {
    if (state.user) return cabinetPage();
    return '<section class="auth"><div class="container auth__wrap">' +
      '<div class="auth__card">' +
        '<div class="auth__brand"><img src="assets/img/logo.svg" alt="" width="46" height="46" /></div>' +
        "<h1>" + t("login.title") + "</h1><p>" + t("login.sub") + "</p>" +
        authModeBadge() +
        '<form id="loginForm" novalidate>' +
          '<div class="field"><label for="lEmail">' + t("login.email") + '</label><input id="lEmail" type="email" autocomplete="email" placeholder="you@example.com" required /></div>' +
          '<div class="field"><label for="lPass">' + t("login.pass") + '</label><input id="lPass" type="password" autocomplete="current-password" placeholder="password" required /></div>' +
          '<p class="form-error" id="loginError" role="alert"></p>' +
          '<button class="btn btn--primary btn--block" type="submit">' + t("login.submit") + "</button>" +
        "</form>" +
        '<div class="auth__links"><span>' + t("login.noAccount") + '</span> <a href="#/register">' + t("login.create") + "</a></div>" +
        '<p class="auth__note">' + t("login.note") + "</p>" +
      "</div>" +
      '<div class="auth__side"><div class="auth__quote">' + icon("spark", 28) + "<p>" + t("home.badge") + '</p><div class="auth__stats"><div><b>87%</b><span>' + t("home.winrate") + "</span></div><div><b>28</b><span>" + t("home.pairs") + '</span></div><div><b>24/7</b><span>AI</span></div></div></div></div>' +
    "</div></section>";
  }

  function registerPage() {
    if (state.user) return cabinetPage();
    return '<section class="auth"><div class="container auth__wrap">' +
      '<div class="auth__card">' +
        '<div class="auth__brand"><img src="assets/img/logo.svg" alt="" width="46" height="46" /></div>' +
        "<h1>" + t("register.title") + "</h1><p>" + t("register.sub") + "</p>" +
        authModeBadge() +
        '<form id="registerForm" novalidate>' +
          '<div class="field"><label for="rName">' + t("register.name") + '</label><input id="rName" type="text" autocomplete="name" placeholder="Alex" /></div>' +
          '<div class="field"><label for="rEmail">' + t("register.email") + '</label><input id="rEmail" type="email" autocomplete="email" placeholder="you@example.com" required /></div>' +
          '<div class="field"><label for="rPass">' + t("register.pass") + '</label><input id="rPass" type="password" autocomplete="new-password" placeholder="password" required /></div>' +
          '<p class="form-error" id="registerError" role="alert"></p>' +
          '<button class="btn btn--primary btn--block" type="submit">' + t("register.submit") + "</button>" +
        "</form>" +
        '<div class="auth__links"><span>' + t("register.have") + '</span> <a href="#/login">' + t("register.login") + "</a></div>" +
        '<p class="auth__note">' + t("register.note") + "</p>" +
      "</div>" +
      '<div class="auth__side"><div class="auth__quote">' + icon("shield", 28) + "<p>" + t("register.sub") + '</p><div class="auth__stats"><div><b>$10K</b><span>' + t("cab.balance") + "</span></div><div><b>AI</b><span>" + t("cab.demo") + '</span></div><div><b>0$</b><span>' + t("demo.check1") + "</span></div></div></div></div>" +
    "</div></section>";
  }

  /* ---------- CABINET ---------- */
  function cabinetPage() {
    if (!state.user) {
      return '<section class="auth"><div class="container auth__wrap auth__wrap--single"><div class="auth__card auth__card--center">' +
        '<div class="auth__brand">' + icon("lock", 40) + "</div>" +
        "<h1>" + t("cab.noAccess") + "</h1>" +
        '<a class="btn btn--primary" href="#/login">' + t("cab.login") + "</a>" +
      "</div></div></section>";
    }
    const name = esc(state.user.name || state.user.email.split("@")[0]);
    const cloud = window.KS_ACCOUNT && window.KS_ACCOUNT.isCloud();
    return '<section class="dash" id="cabRoot"><div class="container">' +
      '<div class="dash__top"><div><span class="eyebrow"><span class="pulse-dot"></span>' + t("cab.demo") + " · " + (cloud ? t("cab.modeCloud") : t("cab.modeLocal")) + "</span>" +
      "<h1>" + t("cab.welcome") + ", " + name + "</h1></div>" +
      '<div class="dash__actions"><a class="btn btn--primary btn--sm" href="#/demo">' + t("cab.startTrading") + "</a>" +
      '<button class="btn btn--ghost btn--sm" type="button" id="logoutBtn">' + t("cab.logout") + "</button></div></div>" +

      '<div class="dash__kpis">' +
        '<div class="kpi kpi--accent"><span>' + t("cab.balance") + '</span><strong id="cabBalance">—</strong><em id="cabBalanceMeta">—</em></div>' +
        '<div class="kpi"><span>' + t("cab.profit") + '</span><strong id="cabProfit">—</strong><em id="cabProfitMeta">—</em></div>' +
        '<div class="kpi"><span>' + t("cab.winrate") + '</span><strong id="cabWinrate">—</strong><em id="cabTrades">—</em></div>' +
        '<div class="kpi"><span>' + t("cab.drawdown") + '</span><strong id="cabDrawdown">—</strong><em id="cabStreak">—</em></div>' +
      "</div>" +

      '<div class="dash__grid">' +
        '<div class="panel dash__chart"><div class="panel__head"><div><h3>' + t("cab.chart") + "</h3><p>" + t("cab.chartSub") + '</p></div><span class="chip">' + t("common.demo") + "</span></div>" +
          '<canvas class="equity-chart" id="cabChart" height="240"></canvas></div>' +
        '<div class="panel dash__settings"><h3>' + t("cab.settings") + "</h3>" +
          '<div class="cab-mode"><span class="cab-mode__dot"></span><div><span>' + t("cab.accountMode") + "</span><strong>" + (cloud ? t("cab.modeCloud") : t("cab.modeLocal")) + "</strong></div></div>" +
          '<p class="cab-note">' + (cloud ? t("cab.cloudNote") : t("cab.localNote")) + "</p>" +
          '<div class="profile"><span class="avatar">' + (state.user.email[0] || "U").toUpperCase() + '</span><div><span>' + t("cab.profile") + "</span><strong>" + esc(state.user.email) + "</strong></div></div>" +
        "</div>" +
      "</div>" +

      '<div class="panel cab-broker">' +
        '<div class="panel__head"><div><h3>' + t("cab.broker") + '</h3><p>' + t("cab.brokerSub") + '</p></div><span class="chip" id="brokerStatus">—</span></div>' +
        '<div class="cab-broker__body">' +
          '<form class="cab-broker__form" id="brokerForm" novalidate>' +
            '<label class="field" for="brokerId"><span>' + t("cab.brokerId") + '</span><input id="brokerId" type="text" maxlength="32" placeholder="PO-123456" autocomplete="off" /></label>' +
            '<button class="btn btn--primary" type="submit" id="brokerConnectBtn">' + t("cab.brokerConnect") + "</button>" +
            '<button class="btn btn--ghost" type="button" id="brokerDisconnectBtn" hidden>' + t("cab.brokerDisconnect") + "</button>" +
          "</form>" +
          '<a class="btn btn--outline btn--sm" href="' + BROKER_URL + '" target="_blank" rel="noopener">' + t("cab.brokerOpen") + " &rarr;</a>" +
        "</div>" +
        '<p class="cab-broker__note">' + t("cab.brokerNote") + "</p>" +
      "</div>" +

      '<div class="panel cab-history"><div class="panel__head"><h3>' + t("cab.history") + '</h3><span class="chip" id="cabHistoryCount">—</span></div>' +
        '<div class="table-wrap"><table class="table cab-table"><thead><tr><th>' + t("cab.thTime") + "</th><th>" + t("cab.thAsset") + "</th><th>" + t("cab.thDir") + "</th><th>" + t("cab.thStake") + "</th><th>" + t("cab.thResult") + "</th><th>" + t("cab.thPnl") + '</th></tr></thead><tbody id="cabHistoryBody"></tbody></table></div>' +
        '<p class="empty" id="cabEmpty">' + t("cab.emptyTrades") + "</p></div>" +
    "</div></section>";
  }

  function terminalPage() {
    return window.KS_TERMINAL ? window.KS_TERMINAL.render({ lang: state.lang }) : notFound();
  }

  function notFound() {
    return '<section class="auth"><div class="container auth__wrap auth__wrap--single"><div class="auth__card auth__card--center">' +
      '<div class="auth__brand">404</div><h1>' + (state.lang === "ru" ? "Страница не найдена" : "Page not found") + "</h1>" +
      '<a class="btn btn--primary" href="#/">' + t("nav.home") + "</a></div></div></section>";
  }

  /* ---------- router ---------- */
  const routes = {
    "/": homePage,
    "/signals": signalsPage,
    "/pricing": pricingPage,
    "/education": educationPage,
    "/blog": blogPage,
    "/contacts": contactsPage,
    "/legal": legalPage,
    "/faq": function () { return pricingPage(); },
    "/login": loginPage,
    "/register": registerPage,
    "/cabinet": cabinetPage,
    "/demo": terminalPage
  };

  function render() {
    clearTimers();
    const hash = (location.hash || "#/").replace(/^#/, "");
    const parts = hash.split("/").filter(Boolean);
    let page = null;

    if (parts.length === 0) page = homePage();
    else if (parts[0] === "education" && parts[1]) page = educationDetail(parts[1]);
    else if (parts[0] === "blog" && parts[1]) page = blogPost(parts[1]);
    else if (routes["/" + parts[0]]) page = routes["/" + parts[0]]();
    else page = notFound();

    const app = document.getElementById("app");
    app.innerHTML = page;
    app.classList.remove("page-enter");
    void app.offsetWidth;
    app.classList.add("page-enter");

    updateStaticI18n();
    setActiveNav(parts[0] || "");
    window.scrollTo(0, 0);
    initPage(parts);
  }

  function updateStaticI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-lang") === state.lang);
    });
  }

  function updateHeaderAuth() {
    const link = document.getElementById("headerAuth");
    if (!link) return;
    if (state.user) {
      link.href = "#/cabinet";
      link.textContent = t("nav.cabinet");
      link.classList.add("is-authed");
    } else {
      link.href = "#/login";
      link.textContent = t("nav.login");
      link.classList.remove("is-authed");
    }
  }

  function setActiveNav(root) {
    document.querySelectorAll(".nav__link").forEach(function (a) {
      const href = a.getAttribute("href").replace(/^#\/?/, "");
      a.classList.toggle("is-active", href === root || (root === "" && href === ""));
    });
  }

  function initPage(parts) {
    updateHeaderAuth();
    initCounters();
    initReveal();
    initEquityCharts();
    bindAccordions();
    bindPlanButtons();
    bindBrokerButtons();
    bindSignalsPage();
    bindEducation(parts);
    bindContactForm();
    bindAuth();
    bindCabinet();
    if ((parts[0] === "demo" || parts[0] === "login") && window.KS_TERMINAL) {
      window.KS_TERMINAL.init({
        t: t,
        icon: icon,
        toast: toast,
        esc: esc,
        fmt: fmt,
        state: state,
        account: state.user ? ACCOUNT : null,
        save: save,
        addTimer: addTimer,
        onCleanup: onCleanup
      });
    }
    if ((parts[0] || "") === "" || parts.length === 0) initHeroLive();
    drawHeroChart();
  }

  /* ---------- counters ---------- */
  function initCounters() {
    const els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    const animate = function (el) {
      if (el.dataset.done) return;
      el.dataset.done = "1";
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const compact = el.dataset.compact === "1";
      const dur = 1300;
      const start = performance.now();
      function frame(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = (compact && val >= 1000 ? Math.round(val / 100) / 10 + "K" : fmt(val)) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.4 });
      els.forEach(function (el) { io.observe(el); });
      onCleanup(function () { io.disconnect(); });
    } else {
      els.forEach(animate);
    }
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
    onCleanup(function () { io.disconnect(); });
  }

  /* ---------- charts ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      let x = a;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function series(n, seed, drift, vol, start) {
    const r = rng(seed);
    const out = [start];
    for (let i = 1; i < n; i++) {
      out.push(out[i - 1] + drift + (r() - 0.5) * vol);
    }
    return out;
  }
  function drawArea(canvas, data, opts) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 200;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const pad = 10;
    const min = Math.min.apply(null, data);
    const max = Math.max.apply(null, data);
    const range = max - min || 1;
    const x = function (i) { return pad + (i / (data.length - 1)) * (w - pad * 2); };
    const y = function (v) { return h - pad - ((v - min) / range) * (h - pad * 2); };

    // grid
    ctx.strokeStyle = "rgba(34,197,94,0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gy = pad + (i / 4) * (h - pad * 2);
      ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(w - pad, gy); ctx.stroke();
    }

    const up = data[data.length - 1] >= data[0];
    const color = opts && opts.color ? opts.color : (up ? "#22c55e" : "#ef4444");

    // area
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, up ? "rgba(34,197,94,0.28)" : "rgba(239,68,68,0.22)");
    grad.addColorStop(1, "rgba(4,18,10,0)");
    ctx.beginPath();
    ctx.moveTo(x(0), y(data[0]));
    for (let i = 1; i < data.length; i++) ctx.lineTo(x(i), y(data[i]));
    ctx.lineTo(x(data.length - 1), h - pad);
    ctx.lineTo(x(0), h - pad);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // line
    ctx.beginPath();
    ctx.moveTo(x(0), y(data[0]));
    for (let i = 1; i < data.length; i++) ctx.lineTo(x(i), y(data[i]));
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (opts && opts.glow) { ctx.shadowColor = color; ctx.shadowBlur = 14; }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // last dot
    ctx.beginPath();
    ctx.arc(x(data.length - 1), y(data[data.length - 1]), 3.4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x(data.length - 1), y(data[data.length - 1]), 7, 0, Math.PI * 2);
    ctx.strokeStyle = up ? "rgba(34,197,94,0.35)" : "rgba(239,68,68,0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  function initEquityCharts() {
    document.querySelectorAll(".js-equity").forEach(function (c) {
      const data = series(46, 20260612, 1.9, 6.4, 100);
      drawArea(c, data, { glow: true });
    });
    const redraw = function () {
      document.querySelectorAll(".js-equity").forEach(function (c) {
        const data = series(46, 20260612, 1.9, 6.4, 100);
        drawArea(c, data, { glow: true });
      });
      drawHeroChart();
    };
    window.addEventListener("resize", redraw);
    onCleanup(function () { window.removeEventListener("resize", redraw); });
  }
  function drawHeroChart() {
    const c = document.querySelector(".js-hero-chart");
    if (!c) return;
    const data = series(40, Date.now() % 99991, 0.35, 3.2, 50);
    drawArea(c, data, { glow: true });
  }

  /* ---------- hero live ---------- */
  function initHeroLive() {
    const pairs = [
      { p: "EUR/USD", price: "1.0842", dir: "buy", conf: 87 },
      { p: "BTC/USD", price: "68 420", dir: "sell", conf: 91 },
      { p: "GOLD", price: "2 341.50", dir: "buy", conf: 84 },
      { p: "GBP/JPY", price: "198.24", dir: "buy", conf: 79 }
    ];
    let i = 0;
    const pairEl = document.querySelector(".js-live-pair");
    const priceEl = document.querySelector(".js-live-price");
    const dirEl = document.querySelector(".js-live-dir");
    const confEl = document.querySelector(".js-live-conf");
    const chgEl = document.querySelector(".js-live-chg");
    if (!pairEl) return;
    addTimer(function () {
      i = (i + 1) % pairs.length;
      const x = pairs[i];
      pairEl.textContent = x.p;
      priceEl.textContent = x.price;
      confEl.textContent = x.conf + "%";
      dirEl.className = "tag tag--" + x.dir + " js-live-dir";
      dirEl.innerHTML = icon(x.dir === "buy" ? "arrowUp" : "arrowDown", 13) + t("common." + x.dir);
      const up = x.dir === "buy";
      chgEl.className = "js-live-chg " + (up ? "is-up" : "is-down");
      chgEl.textContent = (up ? "+" : "-") + (0.2 + Math.random() * 0.6).toFixed(2) + "%";
      drawHeroChart();
    }, 4200);
  }

  /* ---------- bindings ---------- */
  function bindAccordions() {
    document.querySelectorAll(".acc__q").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const item = btn.parentElement;
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
      });
    });
  }

  function bindPlanButtons() {
    document.querySelectorAll("[data-plan-cta]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        toast(t("toast.plan"));
        setTimeout(function () { location.hash = "#/demo"; }, 500);
      });
    });
  }

  function bindBrokerButtons() {
    document.querySelectorAll("[data-open-broker]").forEach(function (btn) {
      btn.addEventListener("click", brokerClick);
    });
  }

  function bindSignalsPage() {
    const chips = document.querySelectorAll(".feed-filters .chip");
    const rows = document.querySelectorAll(".signal-table--full .signal-row");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("is-active"); });
        chip.classList.add("is-active");
        const cat = chip.getAttribute("data-cat") || "all";
        rows.forEach(function (row) {
          row.style.display = cat === "all" || row.getAttribute("data-cat") === cat ? "" : "none";
        });
      });
    });
  }

  function bindEducation(parts) {
    if (parts[0] !== "education" || !parts[1]) return;
    const id = parts[1];
    document.querySelectorAll("[data-lesson]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.getAttribute("data-lesson"));
        const m = D.education.find(function (x) { return x.key === id; });
        state.progress[id] = state.progress[id] === idx + 1 ? idx : idx + 1;
        save(LS.progress, state.progress);
        render();
        toast(t("toast.saved"));
      });
    });
  }

  function bindContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const msg = form.elements.message.value.trim();
      if (!name || !email || !msg) { toast(t("contacts.required")); return; }
      toast(t("contacts.sent"));
      form.reset();
    });
  }

  function authError(code) {
    if (code === "email_taken") return t("register.taken");
    if (code === "weak_password") return t("login.passwordShort");
    if (code === "rate_limited") return t("login.error");
    if (code === "bad_credentials" || code === "invalid_email") return t("login.error");
    return t("login.error");
  }

  function setFormBusy(form, busy) {
    if (!form) return;
    const btn = form.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = busy; btn.classList.toggle("is-loading", busy); }
  }

  function bindAuth() {
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const email = document.getElementById("lEmail").value.trim();
        const pass = document.getElementById("lPass").value;
        const err = document.getElementById("loginError");
        err.classList.remove("is-visible");
        if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { err.textContent = t("login.error"); err.classList.add("is-visible"); return; }
        if (pass.length < 8) { err.textContent = t("login.passwordShort"); err.classList.add("is-visible"); return; }
        setFormBusy(loginForm, true);
        try {
          await ACCOUNT.login(email, pass);
          state.user = ACCOUNT.user();
          toast(t("login.success"));
          location.hash = "#/cabinet";
        } catch (ex) {
          err.textContent = authError(ex.code);
          err.classList.add("is-visible");
        } finally { setFormBusy(loginForm, false); }
      });
    }

    const regForm = document.getElementById("registerForm");
    if (regForm) {
      regForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const name = document.getElementById("rName").value.trim();
        const email = document.getElementById("rEmail").value.trim();
        const pass = document.getElementById("rPass").value;
        const err = document.getElementById("registerError");
        err.classList.remove("is-visible");
        if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email) || pass.length < 8) {
          err.textContent = t("register.error"); err.classList.add("is-visible"); return;
        }
        setFormBusy(regForm, true);
        try {
          await ACCOUNT.register(name, email, pass);
          state.user = ACCOUNT.user();
          toast(t("register.success"));
          location.hash = "#/cabinet";
        } catch (ex) {
          err.textContent = authError(ex.code);
          err.classList.add("is-visible");
        } finally { setFormBusy(regForm, false); }
      });
    }
  }

  function usd(n) {
    const v = Number(n) || 0;
    const sign = v < 0 ? "-" : "";
    return sign + "$" + Math.abs(v).toLocaleString(state.lang === "ru" ? "ru-RU" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function bindCabinet() {
    const root = document.getElementById("cabRoot");
    if (!root) return;
    const logout = document.getElementById("logoutBtn");
    if (logout) {
      logout.addEventListener("click", async function () {
        await ACCOUNT.logout();
        state.user = null;
        localStorage.removeItem(LS.user);
        toast(t("cab.logout"));
        location.hash = "#/login";
      });
    }

    const form = document.getElementById("brokerForm");
    if (form) {
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const input = document.getElementById("brokerId");
        const id = input.value.trim();
        if (!/^[A-Za-z0-9_-]{3,32}$/.test(id)) { toast(t("cab.brokerBadId")); return; }
        try {
          const data = await ACCOUNT.brokerConnect(id);
          fillCabinet(data);
          toast(t("cab.brokerSaved"));
        } catch (ex) { toast(t("cab.brokerBadId")); }
      });
    }
    const disconnect = document.getElementById("brokerDisconnectBtn");
    if (disconnect) {
      disconnect.addEventListener("click", async function () {
        try {
          const data = await ACCOUNT.brokerDisconnect();
          fillCabinet(data);
          toast(t("cab.brokerRemoved"));
        } catch (ex) { toast(t("cab.syncError")); }
      });
    }

    loadCabinet();
  }

  async function loadCabinet() {
    try {
      const data = await ACCOUNT.getAccount();
      fillCabinet(data);
    } catch (ex) {
      if (ex && ex.code === "unauthorized") {
        state.user = null;
        toast(t("cab.syncError"));
        location.hash = "#/login";
        return;
      }
      toast(t("cab.syncError"));
    }
  }

  function fillCabinet(data) {
    if (!data || !data.account) return;
    const a = data.account;
    const bal = document.getElementById("cabBalance");
    if (bal) bal.textContent = usd(a.balance);
    const bm = document.getElementById("cabBalanceMeta");
    if (bm) bm.textContent = t("cab.startBalance") + ": " + usd(a.startBalance);

    const profit = document.getElementById("cabProfit");
    if (profit) {
      profit.textContent = (a.profit >= 0 ? "+" : "") + usd(a.profit);
      profit.className = a.profit > 0 ? "is-up" : a.profit < 0 ? "is-down" : "";
    }
    const pm = document.getElementById("cabProfitMeta");
    if (pm) pm.textContent = a.startBalance ? ((a.profit / a.startBalance) * 100).toFixed(1) + "%" : "—";

    const wr = document.getElementById("cabWinrate");
    if (wr) wr.textContent = a.winrate === null ? "—" : a.winrate + "%";
    const tr = document.getElementById("cabTrades");
    if (tr) tr.textContent = t("cab.trades") + ": " + a.trades;
    const dd = document.getElementById("cabDrawdown");
    if (dd) dd.textContent = usd(-a.drawdown);
    const st = document.getElementById("cabStreak");
    if (st) st.textContent = t("cab.best") + ": " + a.bestStreak;

    const canvas = document.getElementById("cabChart");
    if (canvas) {
      const curve = a.curve && a.curve.length > 1 ? a.curve : [a.startBalance, a.balance];
      drawArea(canvas, curve, { glow: true });
    }

    const body = document.getElementById("cabHistoryBody");
    if (body) {
      body.innerHTML = data.history.map(function (tr) {
        return "<tr>" +
          "<td>" + esc(tr.time) + "</td>" +
          "<td><strong>" + esc(tr.asset) + "</strong></td>" +
          '<td><span class="tag tag--' + (tr.dir === "buy" ? "buy" : "sell") + '">' + t("common." + (tr.dir === "buy" ? "buy" : "sell")) + "</span></td>" +
          "<td>" + usd(tr.stake) + "</td>" +
          '<td><span class="tresult tresult--' + (tr.win ? "win" : "loss") + '">' + (tr.win ? t("cab.win") : t("cab.loss")) + "</span></td>" +
          '<td class="' + (tr.pnl >= 0 ? "is-up" : "is-down") + '">' + (tr.pnl >= 0 ? "+" : "") + usd(tr.pnl) + "</td>" +
          "</tr>";
      }).join("");
    }
    const empty = document.getElementById("cabEmpty");
    if (empty) empty.hidden = data.history.length > 0;
    const count = document.getElementById("cabHistoryCount");
    if (count) count.textContent = data.history.length;

    const status = document.getElementById("brokerStatus");
    const linked = data.broker && data.broker.status === "demo_linked";
    if (status) {
      status.textContent = linked ? t("cab.brokerLinked") : t("cab.brokerNot");
      status.className = "chip " + (linked ? "chip--ok" : "");
    }
    const input = document.getElementById("brokerId");
    if (input && linked) input.value = data.broker.accountId;
    const disc = document.getElementById("brokerDisconnectBtn");
    if (disc) disc.hidden = !linked;
    const conn = document.getElementById("brokerConnectBtn");
    if (conn) conn.hidden = linked;
  }

  /* ---------- static bindings ---------- */
  function bindGlobal() {
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const lang = btn.getAttribute("data-lang");
        if (lang === state.lang) return;
        state.lang = lang;
        localStorage.setItem(LS.lang, lang);
        render();
        toast(t("toast.lang"));
      });
    });

    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");
    if (burger) {
      burger.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        burger.classList.toggle("is-open", open);
        burger.setAttribute("aria-expanded", String(open));
      });
    }
    window.addEventListener("hashchange", function () {
      if (nav) nav.classList.remove("is-open");
      if (burger) burger.classList.remove("is-open");
      render();
    });

    const y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();

    const header = document.getElementById("header");
    window.addEventListener("scroll", function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }, { passive: true });
  }

  /* ---------- boot ---------- */
  async function boot() {
    bindGlobal();
    document.documentElement.lang = state.lang;
    try {
      if (ACCOUNT) {
        await ACCOUNT.init();
        state.user = ACCOUNT.user();
        if (state.user) save(LS.user, state.user);
        else localStorage.removeItem(LS.user);
      }
    } catch (e) {
      state.user = null;
    }
    render();
    const pre = document.getElementById("preloader");
    if (pre) {
      setTimeout(function () {
        pre.classList.add("is-hidden");
        setTimeout(function () { pre.remove(); }, 450);
      }, 350);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
