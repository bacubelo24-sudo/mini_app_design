/* Общее для всех экранов: иконки, форматирование, уведомление, копирование */
const ICONS = {
  back: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  checks: '<path d="m2 13 4 4 8-10M11 16l1 1 9-10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chat: '<path d="M4 4h16v13H9l-5 4z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  tune: '<path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  desk: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 5 4 13 0 18M12 3c-4 5-4 13 0 18"/>',
  cloud: '<path d="M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.6-1.5A4.8 4.8 0 0 1 17 18z"/>',
  link: '<path d="m9 15 6-6M11 6l1-1a4.2 4.2 0 0 1 6 6l-1 1M13 18l-1 1a4.2 4.2 0 0 1-6-6l1-1"/>',
  tag: '<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r=".8"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  out: '<path d="M14 4h6v6M20 4l-9 9M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M20 18c0 2-2.500 3-6 3"/><rect x="3" y="13" width="4" height="6" rx="1.500"/><rect x="17" y="13" width="4" height="6" rx="1.500"/>',
  timer: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4M9.500 2.500h5M18 6.500l1.200-1.200"/>',
  ticket: '<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM14 10v4"/>',
  team: '<circle cx="9" cy="8" r="4"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.300a4 4 0 0 1 0 7.400M18.500 14.600c2.200.8 3.500 2.600 3.500 5.400"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500.3 1.500 1 2.500 2 3C10 9 10.500 5.500 12 3z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  lang: '<path d="M3 6h10M8 4v2M11 6c-1 4-4 7-7 8M5.500 9c1.500 2.500 3.500 4 6 5M12 20l4.500-10L21 20M13.500 17h6"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13v1M15 13v1"/>',
  reply: '<path d="m9 7-5 5 5 5M4 12h10a6 6 0 0 1 6 6v1"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  lines: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  clip: '<path d="m20 11-8.500 8.500a4.500 4.500 0 0 1-6.400-6.400L13 5a3 3 0 0 1 4.300 4.300l-8.100 8.100a1.500 1.500 0 0 1-2.200-2.100l7.500-7.500"/>',
  bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  eye: '<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="2.800"/>',
  tap: '<path d="m4 3 16 7-7 2-2 7z"/>',
  okc: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  noc: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.500"/><path d="m5 18 5-5 3 3 3-3 4 4"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.800v2.400M12 18.800v2.400M5.600 5.600l1.700 1.700M16.700 16.700l1.700 1.700M2.800 12h2.400M18.800 12h2.400M5.600 18.400l1.700-1.700M16.700 7.300l1.700-1.700"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  gate: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M8 5v5M16 14v5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.800v2.400M12 18.800v2.400M5.600 5.600l1.700 1.700M16.700 16.700l1.700 1.700M2.800 12h2.400M18.800 12h2.400M5.600 18.400l1.700-1.700M16.700 7.300l1.700-1.700"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  gate: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M8 5v5M16 14v5"/>',
};
document.body.insertAdjacentHTML('afterbegin', `<svg hidden>${Object.entries(ICONS).map(([k, v]) => `<symbol id="${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`);

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ico = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const fmt = n => n.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const plural = (n, a, b, c) => `${fmt(n)} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c}`;
/* Время везде московское, где бы ни находился сотрудник. В Москве всегда UTC+3.
   msk() возвращает дату, у которой московские час и день читаются через getUTC…; в toLocale… передавайте timeZone: 'UTC' */
const msk = (t = Date.now()) => new Date(+t + 3 * 36e5);
const mskClock = t => msk(t).toISOString().slice(11, 16);
const money = p => (+p).toLocaleString('ru-RU', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' EUR';
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
/* Раскладывает итог по долям так, чтобы сумма сошлась точно */
function split(total, weights) {
  const sum = weights.reduce((a, b) => a + b), out = [];
  let acc = 0, used = 0;
  for (const w of weights) { acc += w; const v = Math.round(total * acc / sum) - used; out.push(v); used += v; }
  return out;
}
/* 20 пометок: название и доля кликов */
const TAG_SHARE = { покупка_тур: .31, NEW: .21, partner_de: .13, vip: .06, отмена: .05, возврат: .04, no_show: .03, дубликат: .03, fraser_syd: .02, hotel_berlin: .015, zurich_spa: .015, alps_ski: .015, wien_city: .015, amsterdam: .01, long_stay: .01, last_minute: .01, family: .01, corp: .01, repeat: .005, spring_27: .005 };
const TAGS = Object.keys(TAG_SHARE);
/* Темы: название и цвет кружка. У каждой пометки своя тема, клик берёт тему своей пометки */
const THEMES = { classic: ['Классическая', 'var(--theme-classic)'], universal: ['Универсальная', 'var(--theme-universal)'], premium: ['Премиум', 'var(--theme-premium)'] };
const tagTheme = t => Object.keys(THEMES)[TAGS.indexOf(t) % 3];
const themeDot = k => `<span class="dot" style="--c:${THEMES[k][1]}"></span>`;
const STATUS = { confirmed: ['Confirmed', 'ok', 'check'], awaiting: ['Awaiting', 'wait', 'clock'], canceled: ['Canceled', 'bad', 'x'] };
const gateTag = g => `<span class="gate-tag"><i class="gate" style="--c:${GATES[g].color}"></i>${GATES[g].name}</span>`;
const statusPill = k => `<span class="status ${STATUS[k][1]}">${ico(STATUS[k][2], 'i-s')}${STATUS[k][0]}</span>`;
/* Итоги за сегодня (уникальных) из референса: 1352, 395 и 24 310 ссылок. Остальное демонстрационное */
/* care — поддержка: скорость ответа (с), тикетов. Один клиент — один тикет, дальше всё идёт в чате */
const PERIODS = {
  d: { t: 'Сегодня', n: msk().getUTCHours() + 1, links: 24310, uniq: [1352, 395], all: [1904, 512], care: [134, 86] },
  w: { t: 'Неделя', n: 7, links: 52800, uniq: [8150, 2380], all: [10400, 3060], care: [151, 604] },
  a: { t: 'Всё', n: 12, links: 214600, uniq: [96800, 27910], all: [124300, 35874], care: [186, 7930] },
};
/* Шлюзы: название, доля нажатий и цвет. Новый шлюз — новая строка и свой цвет --gate-N в tokens.css */
const GATES = [{ name: 'HR_PR', share: .996, color: 'var(--gate-1)' }, { name: 'WT_PR', share: .004, color: 'var(--gate-2)' }];
const COUNTRY = { DE: 'Германия', NL: 'Нидерланды', CH: 'Швейцария', AT: 'Австрия', FR: 'Франция', IT: 'Италия', BE: 'Бельгия', PL: 'Польша' };
const age = m => m < 1 ? Math.round(m * 60) + ' сек' : m < 60 ? Math.floor(m) + ' мин' : m < 1440 ? Math.floor(m / 60) + ' ч' : Math.floor(m / 1440) + ' дн';
/* Куда ведёт кнопка рядом с ID: подставьте адрес своего ресурса */
const EXT = id => 'https://example.com/clicks/' + id;
/* Поддержка. Демо: на сервере список и «в сети» приходят из вашей системы.
   part — доля тикетов, pace — во сколько раз отвечает медленнее среднего,
   shift — график по Москве, since — с какого числа в команде,
   streak — сколько дней подряд работает без выходных, day — сколько минут в сутки работает в среднем */
const AGENTS = [
  { id: '@m_d', online: true, part: .24, pace: .82, shift: '09:00 – 21:00', since: '2024-02-12', streak: 6, day: 560 },
  { id: '@anna_k', online: true, part: .21, pace: .94, shift: '09:00 – 21:00', since: '2024-09-02', streak: 12, day: 590 },
  { id: '@ivan_s', online: true, part: .18, pace: 1.02, shift: '12:00 – 00:00', since: '2025-05-19', streak: 4, day: 540 },
  { id: '@olga_p', online: true, part: .16, pace: 1.1, shift: '12:00 – 00:00', since: '2025-11-10', streak: 9, day: 610 },
  { id: '@dan_r', online: false, part: .12, pace: 1.17, shift: '00:00 – 09:00', since: '2026-03-23', streak: 0, day: 480 },
  { id: '@lena_v', online: false, part: .09, pace: 1.2, shift: '00:00 – 09:00', since: '2026-08-17', streak: 0, day: 500 },
];
/* Сотрудник на экране подписан только как #username, без имени. Ссылка ведёт на его Telegram */
const PROFILE = id => 'https://t.me/' + id.replace(/^@/, '');
const nick = id => '#' + id.replace(/^[@#]/, '');
/* Кто сейчас отвечает клиентам: выбирается на дашборде, этим именем подписываются ответы в диалоге */
/* Возвращает null, если отвечающего сняли */
function duty() { let id; try { id = localStorage.getItem('duty'); } catch {} return id === '' ? null : AGENTS.find(a => a.id === id) || AGENTS[0]; }
function setDuty(id) { try { localStorage.setItem('duty', id); } catch {} }
const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/* Звук нового сообщения: три короткие ноты вверх, в духе iPhone.
   Браузер разрешает звук только после первого касания страницы */
let audio;
const wake = () => { audio ||= new AudioContext(); if (audio.state === 'suspended') audio.resume(); };
for (const t of ['pointerup', 'keydown']) addEventListener(t, wake, { passive: true });
function chime() {
  try { wake(); } catch { return; }
  const ring = () => [[1174.7, 0], [1480, .11], [1760, .22]].forEach(([f, at]) => [[1, .22], [4, .05]].forEach(([k, v]) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at + .02;
    o.frequency.value = f * k;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + (k > 1 ? .12 : .55));
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .6);
  }));
  if (audio.state === 'running') ring();
}

let toastTimer;
function toast(text) {
  let t = $('.toast');
  if (!t) { t = document.createElement('p'); t.className = 'toast'; t.setAttribute('role', 'status'); }
  /* Открытое окно закрывает собой страницу, поэтому уведомление кладём внутрь него */
  const home = $$('dialog[open]').at(-1) || document.body; if (t.parentNode !== home) home.append(t);
  t.textContent = text; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
/* Подтверждение. Без четвёртого значения действие опасное: красная кнопка «Удалить» */
function ask(title, body, fn, yes) {
  let d = $('#ask');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="sheet sheet-auto" id="ask" aria-labelledby="ask-title" aria-describedby="ask-text">
      <header class="sheet-head"><h2 id="ask-title"></h2><button class="icon-btn" data-shut aria-label="Закрыть">${ico('x')}</button></header>
      <div class="sheet-body"><p id="ask-text"></p></div>
      <footer class="sheet-foot"><div><button class="btn" data-shut>Отмена</button><button id="ask-yes"></button></div></footer></dialog>`);
    d = $('#ask');
    d.onclick = e => { if (e.target === d || e.target.closest('[data-shut]')) d.close(); };
  }
  $('#ask-title').textContent = title; $('#ask-text').textContent = body;
  const b = $('#ask-yes'); b.textContent = yes || 'Удалить'; b.className = 'btn ' + (yes ? 'btn-main' : 'btn-bad');
  b.onclick = () => { d.close(); fn(); };
  d.showModal();
}
const copyText = (text, done) => Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => toast(done), () => toast('Не удалось скопировать'));

/* Навигация. «Назад» показываем, только если на экран пришли с другой страницы приложения:
   открыли раздел напрямую (вшит в контекст) — кнопки нет. Хаб (data-exit) — выход из мини-аппа. */
(function () {
  const back = document.querySelector('.top > .back, .head > .back');
  if (!back) return;
  if (back.dataset.exit != null) {
    back.onclick = e => { e.preventDefault(); const tg = window.Telegram?.WebApp; if (tg?.initData) tg.close(); else history.back(); };
    return;
  }
  let ref = null; try { ref = document.referrer ? new URL(document.referrer) : null; } catch {}
  if (ref && ref.origin === location.origin && ref.pathname !== location.pathname) back.onclick = e => { e.preventDefault(); history.back(); };
  else back.hidden = true;
})();
