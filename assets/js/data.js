/* KLICHKA SIGNALS — content data (RU/EN) */
window.KS_DATA = {
  stats: [
    { value: 47, suffix: "", key: "stats.signals" },
    { value: 87, suffix: "%", key: "stats.accuracy" },
    { value: 12800, suffix: "+", key: "stats.traders", compact: true },
    { value: 28, suffix: "", key: "stats.pairs" }
  ],

  signals: [
    { pair: "EUR/USD", dir: "buy", entry: "1.0842", tf: "M1", conf: 87, ago: 12 },
    { pair: "BTC/USD", dir: "sell", entry: "68 420", tf: "M5", conf: 91, ago: 34 },
    { pair: "GOLD", dir: "buy", entry: "2 341.50", tf: "M5", conf: 84, ago: 51 },
    { pair: "GBP/JPY", dir: "buy", entry: "198.24", tf: "M1", conf: 79, ago: 73 },
    { pair: "ETH/USD", dir: "sell", entry: "3 712", tf: "M5", conf: 88, ago: 96 },
    { pair: "USD/JPY", dir: "sell", entry: "157.18", tf: "M1", conf: 82, ago: 118 }
  ],

  features: [
    { icon: "brain", key: "feat.1" },
    { icon: "bolt", key: "feat.2" },
    { icon: "shield", key: "feat.3" },
    { icon: "chart", key: "feat.4" },
    { icon: "devices", key: "feat.5" },
    { icon: "support", key: "feat.6" }
  ],

  steps: [
    { n: "01", key: "step.1" },
    { n: "02", key: "step.2" },
    { n: "03", key: "step.3" },
    { n: "04", key: "step.4" }
  ],

  plans: [
    {
      id: "start",
      featured: false,
      price: { ru: "0 ₽", en: "$0" },
      period: { ru: "навсегда", en: "forever" },
      badge: null,
      cta: { ru: "Открыть счёт", en: "Open account" },
      features: {
        ru: ["5–10 сигналов в день", "Forex и OTC пары", "Базовое обучение", "Поддержка в чате", "Доступ к демо-счёту"],
        en: ["5–10 signals per day", "Forex and OTC pairs", "Basic education", "Chat support", "Demo account access"]
      }
    },
    {
      id: "pro",
      featured: true,
      price: { ru: "4 900 ₽", en: "$49" },
      period: { ru: "в месяц", en: "per month" },
      badge: { ru: "Хит", en: "Popular" },
      cta: { ru: "Подключить Pro", en: "Get Pro" },
      features: {
        ru: ["Безлимитные сигналы 24/7", "Точность от 87%", "AI-аналитика по 28 парам", "Все модули обучения", "Приоритетная поддержка", "Уведомления в Telegram"],
        en: ["Unlimited 24/7 signals", "87%+ accuracy", "AI analytics across 28 pairs", "All education modules", "Priority support", "Telegram notifications"]
      }
    },
    {
      id: "elite",
      featured: false,
      price: { ru: "12 900 ₽", en: "$129" },
      period: { ru: "в месяц", en: "per month" },
      badge: null,
      cta: { ru: "Выбрать Elite", en: "Choose Elite" },
      features: {
        ru: ["Всё из Pro", "Персональный риск-профиль", "Сигналы раннего входа", "Онбординг с аналитиком", "Закрытый чат трейдеров", "Еженедельный разбор рынка"],
        en: ["Everything in Pro", "Personal risk profile", "Early-entry signals", "Analyst onboarding", "Private traders chat", "Weekly market review"]
      }
    }
  ],

  faq: [
    { q: "faq.q1", a: "faq.a1" },
    { q: "faq.q2", a: "faq.a2" },
    { q: "faq.q3", a: "faq.a3" },
    { q: "faq.q4", a: "faq.a4" },
    { q: "faq.q5", a: "faq.a5" },
    { q: "faq.q6", a: "faq.a6" }
  ],

  testimonials: [
    { name: "Артём К.", role: { ru: "Трейдер, 1 год", en: "Trader, 1 year" }, text: "test.1", rating: 5, initials: "АК" },
    { name: "Marina S.", role: { ru: "Начинающий трейдер", en: "Beginner trader" }, text: "test.2", rating: 5, initials: "MS" },
    { name: "Дмитрий В.", role: { ru: "Pro-пользователь", en: "Pro user" }, text: "test.3", rating: 5, initials: "ДВ" }
  ],

  education: [
    { key: "edu.1", lessons: 6, level: "beginner", icon: "seed", progress: 0 },
    { key: "edu.2", lessons: 9, level: "basic", icon: "candle", progress: 0 },
    { key: "edu.3", lessons: 7, level: "intermediate", icon: "risk", progress: 0 },
    { key: "edu.4", lessons: 8, level: "advanced", icon: "robot", progress: 0 },
    { key: "edu.5", lessons: 5, level: "advanced", icon: "mind", progress: 0 },
    { key: "edu.6", lessons: 4, level: "pro", icon: "portfolio", progress: 0 }
  ],

  posts: [
    {
      id: "ai-signals",
      date: "2026-11-24",
      tag: { ru: "AI-аналитика", en: "AI analytics" },
      title: { ru: "Как AI находит точки входа на M1", en: "How AI finds M1 entry points" },
      excerpt: {
        ru: "Разбираем модель, которая анализирует объём, волатильность и микроструктуру цены в реальном времени.",
        en: "Inside the model that reads volume, volatility and price microstructure in real time."
      },
      read: 6
    },
    {
      id: "risk",
      date: "2026-11-12",
      tag: { ru: "Риск-менеджмент", en: "Risk management" },
      title: { ru: "Правило 1%: как не слить депозит", en: "The 1% rule: how not to blow your deposit" },
      excerpt: {
        ru: "Простая математика, которая отличает стабильного трейдера от игрока. Примеры расчёта лота.",
        en: "The simple math that separates a consistent trader from a gambler. Lot-size examples."
      },
      read: 8
    },
    {
      id: "otc",
      date: "2026-10-30",
      tag: { ru: "OTC-рынки", en: "OTC markets" },
      title: { ru: "OTC vs Forex: где новичку проще стартовать", en: "OTC vs Forex: where beginners start easier" },
      excerpt: {
        ru: "Сравниваем ликвидность, волатильность и часы работы, чтобы выбрать первый рынок осознанно.",
        en: "Comparing liquidity, volatility and trading hours so you can pick your first market wisely."
      },
      read: 5
    },
    {
      id: "psychology",
      date: "2026-10-14",
      tag: { ru: "Психология", en: "Psychology" },
      title: { ru: "Тильт: почему после двух минусов хочется отыграться", en: "Tilt: why two losses make you chase them back" },
      excerpt: {
        ru: "Механика эмоциональных сделок и три протокола, которые возвращают дисциплину.",
        en: "The mechanics of emotional trading and three protocols that restore discipline."
      },
      read: 7
    }
  ],

  eduDetails: {
    "edu.1": { ru: ["Что такое трейдинг и как устроен рынок", "Брокер, счёт и платформа", "Типы графиков и таймфреймы", "Первая сделка на демо", "Как читать сигналы", "Типичные ошибки новичка"], en: ["What trading is and how markets work", "Broker, account and platform", "Chart types and timeframes", "Your first demo trade", "How to read signals", "Common beginner mistakes"] },
    "edu.2": { ru: ["Свечи и паттерны", "Поддержка и сопротивление", "Тренды и боковики", "Скользящие средние", "RSI и стохастик", "Объёмы", "Пробои и ложные пробои", "Мультитаймфрейм", "Практика: 20 сделок"], en: ["Candles and patterns", "Support and resistance", "Trends and ranges", "Moving averages", "RSI and stochastic", "Volume", "Breakouts and fakeouts", "Multi-timeframe", "Practice: 20 trades"] },
    "edu.3": { ru: ["Размер позиции", "Стоп-лосс и тейк-профит", "Мартингейл: плюсы и риски", "Диверсификация", "Просадка и восстановление", "Журнал сделок", "Правила сессии"], en: ["Position sizing", "Stop-loss and take-profit", "Martingale: pros and risks", "Diversification", "Drawdown and recovery", "Trading journal", "Session rules"] },
    "edu.4": { ru: ["Как работает AI-модель", "Признаки и фичи", "Вероятность vs гарантия", "Фильтрация сигналов", "Автоторговля и API", "Бэктест стратегии", "Мониторинг модели", "Ограничения AI"], en: ["How the AI model works", "Features and inputs", "Probability vs guarantee", "Signal filtering", "Auto-trading and APIs", "Backtesting a strategy", "Model monitoring", "Limits of AI"] },
    "edu.5": { ru: ["Эмоции и решения", "Тильт и восстановление", "Дисциплина и рутина", "Работа с потерями", "Долгосрочное мышление"], en: ["Emotions and decisions", "Tilt and recovery", "Discipline and routine", "Handling losses", "Long-term thinking"] },
    "edu.6": { ru: ["Портфель и корреляции", "Хеджирование", "Сезонность рынков", "Масштабирование депозита"], en: ["Portfolio and correlations", "Hedging", "Market seasonality", "Scaling your deposit"] }
  }
};
