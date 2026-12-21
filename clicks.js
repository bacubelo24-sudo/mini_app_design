/* ---------- Справочники ---------- */
const PERIOD = { '15m': ['15 минут', 15], '1h': ['Час', 60], '24h': ['Сутки', 1440], '7d': ['7 дней', 10080], '30d': ['30 дней', 43200], custom: ['Свои даты'] };
const DEVICE = { '': 'Любое', phone: 'Телефон', desk: 'Компьютер' };
const STEPS = [0, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, Infinity];
const SCOPE = { all: 'Все клики', active: 'Активные', unread: 'Непрочитанные' };
const NAMES = { scope: 'Какие клики', status: 'Статус', theme: 'Тема', tags: 'Пометки', sum: 'Сумма', period: 'Время клика', country: 'Страна', device: 'Устройство' };
const FACETS = Object.keys(NAMES);

/* ---------- Демо-данные: первые пять карточек с макета, остальное сгенерировано ---------- */
const NOW = Date.now(), TOTAL = 35874;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (a, w) => { let r = rnd(); for (let i = 0; i < a.length; i++) if ((r -= w[i]) < 0) return a[i]; return a[0]; };
const DATA = [
  ['7485360942', 'DE', 1, 0, 'покупка_тур', 544.03, 'confirmed', 3, 'phone', .47],
  ['2757265839', 'NL', 1, 0, 'NEW', 669.47, 'awaiting', 0, 'phone', 1],
  ['6254610772', 'DE', 0, 0, 'покупка_тур', 200, 'canceled', 0, 'phone', 2],
  ['7438264715', 'DE', 0, 0, 'partner_de', 200, 'awaiting', 0, 'desk', 4],
  ['6086606561', 'CH', 0, 1, 'vip', 1450, 'confirmed', 5, 'phone', 4]];
/* Активный клик: клиент написал хотя бы одно сообщение. Непрочитанные входят в активные */
let on = 1677, un = 916, wr = 1677;
for (let i = 5; i < TOTAL; i++) {
  const o = rnd() < on / Math.max(on, 2600 - i) ? 1 : 0, w = rnd() < wr / (TOTAL - i) ? 1 : 0, u = w && rnd() < un / wr ? 1 : 0;
  on -= o; un -= u; wr -= w;
  DATA.push([String(6e9 + Math.floor(rnd() * 2e9)), pick(Object.keys(COUNTRY), [.42, .14, .12, .1, .08, .06, .05, .03]), o, u,
    pick(TAGS, Object.values(TAG_SHARE)), Math.round(Math.exp(5.6 + (rnd() + rnd() + rnd() - 1.5) * 1.9) * 100) / 100,
    pick(Object.keys(STATUS), [.46, .33, .21]), w ? 1 + Math.floor(rnd() * 8) : 0, rnd() < .74 ? 'phone' : 'desk', 4 + 130000 * (i / TOTAL) ** 2.2]);
}
/* Данные для поиска: имя, почта, телефон, отель, комментарий */
const PEOPLE = ['Anna Weber', 'Jan de Vries', 'Lukas Meier', 'Sophie Martin', 'Marco Rossi', 'Emma Janssen', 'Paul Gruber', 'Julia Nowak', 'Tom Peeters', 'Clara Schmidt', 'Nina Keller'];
const HOTELS = ['Alpen Lodge', 'Hotel Berlin Mitte', 'Zurich Lake Spa', 'Amsterdam Canal Inn', 'Wien City Rooms', 'Paris Rive Hotel', 'Roma Centro Suites'];
const NOTES = ['Просит ранний заезд', 'Нужна детская кровать', 'Аллергия на пух', 'Поздний выезд', 'Перезвонить вечером'];
const DIAL = { DE: '+49 151', NL: '+31 6', CH: '+41 79', AT: '+43 660', FR: '+33 6', IT: '+39 333', BE: '+32 470', PL: '+48 601' };
const ROWS = DATA.map(([id, country, online, unread, tag, sum, status, msgs, device, age], i) => {
  const name = PEOPLE[i * 5 % 11], phone = DIAL[country] + ' ' + id.slice(3, 6) + ' ' + id.slice(6);
  return { id, country, online, unread, tag, theme: tagTheme(tag), sum, status, gate: i % 251 === 7 ? 1 : 0, msgs, device, age, active: msgs > 0, fresh: unread ? Math.min(msgs, 1 + i % 3) : 0,
    find: [['Имя', name], ['Почта', name.toLowerCase().replace(/ /g, '.') + id.slice(-3) + '@example.com'], ['Телефон', phone], ['Отель', HOTELS[i * 3 % 7]], ['Комментарий', i % 4 ? '' : NOTES[i / 4 % 5]]] };
});
/* Демо входящего: до него у этого клика всё прочитано, поэтому счётчик новых начинается с 1 */
const DEMO_ID = '7485360942';
/* Новое сообщение от клиента: карточка поднимается наверх, счётчик показывает только новые */
function receive(id) {
  const r = ROWS.find(r => r.id === id);
  r.unread = 1; r.active = true; r.fresh++; r.msgs++; r.age = .05;
  ROWS.splice(ROWS.indexOf(r), 1); ROWS.unshift(r);
}
if (store.get('incoming')) receive(DEMO_ID);
/* Открытый клик считается прочитанным */
const read = new Set(store.get('read'));
for (const r of ROWS) if (read.has(r.id)) { r.wasUnread = r.unread; r.unread = r.fresh = 0; }

/* ---------- Состояние: state применён, draft правится в шторке ---------- */
const blank = () => ({ scope: 'all', status: [], theme: [], period: '', d1: '', d2: '', min: null, max: null, tags: [], not: [], country: [], device: '' });
let state = blank(), draft = blank(), query = '', limit = 20;
const copy = o => JSON.parse(JSON.stringify(o));
const key = s => JSON.stringify(Object.keys(blank()).map(k => Array.isArray(s[k]) ? [...s[k]].sort() : s[k]));
const KEYS = { period: ['period', 'd1', 'd2'], sum: ['min', 'max'], tags: ['tags', 'not'] };
const clear = (s, f) => { const b = blank(); (KEYS[f] || [f]).forEach(k => s[k] = b[k]); };
const isOn = {
  scope: s => s.scope !== 'all',
  sum: s => s.min != null || s.max != null,
  tags: s => s.tags.length + s.not.length > 0,
  period: s => !!s.period && (s.period !== 'custom' || !!(s.d1 || s.d2)),
};
const active = s => FACETS.filter(f => isOn[f] ? isOn[f](s) : s[f].length);
const toggle = (a, v) => a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v);

/* Где нашлось: '' если в ID или пометке (они видны на карточке), иначе пара «поле, значение» */
function match(r) {
  const q = query.toLowerCase().replace(/^#/, ''), digits = /^[+\d\s()-]+$/.test(q) && q.replace(/\D/g, '');
  if (!q || r.id.includes(digits || q) || r.tag.toLowerCase().includes(q)) return '';
  return r.find.find(([k, v]) => k === 'Телефон' ? digits && v.replace(/\D/g, '').includes(digits) : v.toLowerCase().includes(q));
}
function tests(s) {
  const from = s.d1 ? (NOW - new Date(s.d1 + 'T00:00+03:00')) / 6e4 : Infinity, to = s.d2 ? (NOW - new Date(s.d2 + 'T23:59:59+03:00')) / 6e4 : -Infinity, lim = PERIOD[s.period]?.[1];
  return {
    scope: r => s.scope === 'all' || r[s.scope],
    status: r => !s.status.length || s.status.includes(r.status),
    theme: r => !s.theme.length || s.theme.includes(r.theme),
    period: r => !s.period || (s.period === 'custom' ? r.age <= from && r.age >= to : r.age <= lim),
    sum: r => (s.min == null || r.sum >= s.min) && (s.max == null || r.sum <= s.max),
    tags: r => !s.not.includes(r.tag) && (!s.tags.length || s.tags.includes(r.tag)),
    country: r => !s.country.length || s.country.includes(r.country),
    device: r => !s.device || r.device === s.device,
  };
}
/* Один проход: итог и счётчики каждой группы с учётом всех остальных условий */
function tally(s) {
  const T = Object.entries(tests(s)), n = {}, without = {};
  let total = 0;
  const add = k => { n[k] = (n[k] || 0) + 1; };
  const put = {
    scope: r => { for (const k in SCOPE) if (k === 'all' || r[k]) add('scope' + k); },
    status: r => add('status' + r.status), theme: r => add('theme' + r.theme), country: r => add('country' + r.country), tags: r => add('tags' + r.tag),
    period: r => { for (const k in PERIOD) if (r.age <= PERIOD[k][1]) add('period' + k); },
    sum: r => { let i = STEPS.length - 2; while (r.sum < STEPS[i]) i--; add('sum' + i); },
    device() {},
  };
  for (const r of ROWS) {
    if (match(r) === undefined) continue;
    let fail = '', many = false;
    for (const [f, t] of T) if (!t(r)) { if (fail) { many = true; break; } fail = f; }
    if (many) continue;
    if (fail) { put[fail](r); without[fail] = (without[fail] || 0) + 1; }
    else { total++; for (const f of FACETS) put[f](r); }
  }
  return { total, n, without };
}

/* ---------- Главный экран ---------- */
function card(r) {
  const hit = match(r);
  return `<article class="card">
  <div><span class="flag ${r.country}" role="img" aria-label="${COUNTRY[r.country]}"></span><a class="id" href="dialog.html?id=${r.id}">${r.id}</a><a class="ext" href="${EXT(r.id)}" target="_blank" rel="noopener noreferrer" aria-label="Открыть ${r.id} на внешнем сайте">${ico('out')}</a>${r.online ? '<span class="dot ok" role="img" aria-label="онлайн"></span>' : ''}</div><div>${ico(r.device)}${age(r.age)} назад</div>
  <div><span class="tag">#${r.tag}</span></div><div class="sum">${money(r.sum)}</div>
  <div class="foot"><span>${statusPill(r.status)}${gateTag(r.gate)}</span><span class="msg${r.fresh ? ' fresh' : ''}">${ico('chat')}${r.fresh ? `Сообщений<b>${r.fresh}</b>` : `Сообщений: ${r.msgs}`}</span></div>${hit ? `<p>${hit[0]}: ${hit[1]}</p>` : ''}</article>`;
}
const day = d => new Date(d + 'T00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
const list = (a, m) => a.length > 2 ? `${m(a[0])} и ещё ${a.length - 1}` : a.map(m).join(', ');
const LABEL = {
  scope: s => SCOPE[s.scope],
  theme: s => list(s.theme, k => THEMES[k][0]),
  status: s => list(s.status, k => STATUS[k][0]),
  period: s => s.period !== 'custom' ? 'За ' + PERIOD[s.period][0].toLowerCase() : [s.d1 && 'с ' + day(s.d1), s.d2 && 'по ' + day(s.d2)].filter(Boolean).join(' '),
  sum: s => [s.min != null && 'от ' + fmt(s.min), s.max != null && 'до ' + fmt(s.max)].filter(Boolean).join(' ') + ' EUR',
  tags: s => [s.tags.length && list(s.tags, t => '#' + t), s.not.length && 'без ' + list(s.not, t => '#' + t)].filter(Boolean).join(', '),
  country: s => list(s.country, c => COUNTRY[c]),
  device: s => DEVICE[s.device],
};
let found = [];
function render() {
  save();
  const act = active(state), b = $('#open');
  b.toggleAttribute('data-on', !!act.length);
  b.setAttribute('aria-label', act.length ? `Фильтры, условий: ${act.length}` : 'Фильтры');
  $('.badge', b).hidden = !act.length;
  $('.badge', b).textContent = act.length;
  $('#applied').hidden = !act.length;
  $('#applied').innerHTML = act.map(f => `<span class="chip chip-on chip-x"><button data-open="${f}">${LABEL[f](state)}</button><button class="x" data-drop="${f}" aria-label="Убрать: ${NAMES[f]}">${ico('x', 'i-s')}</button></span>`).join('')
    + (act.length > 1 ? '<button class="link" data-drop="all">Сбросить</button>' : '');
  const T = Object.values(tests(state));
  found = ROWS.filter(r => match(r) !== undefined && T.every(t => t(r)));
  $('#title').textContent = SCOPE[state.scope]; $('#shown').textContent = fmt(found.length);
  $('#list').innerHTML = found.length
    ? found.slice(0, limit).map(card).join('')
    : '<div class="empty"><p>Под эти условия не подходит ни один клик.</p><button class="btn" data-drop="all">Сбросить всё</button></div>';
  feed.unobserve($('#tail')); feed.observe($('#tail'));
}
/* Лента: следующие карточки подгружаются заранее, до конца списка */
const feed = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting || limit >= found.length) return;
  $('#list').insertAdjacentHTML('beforeend', found.slice(limit, limit + 20).map(card).join(''));
  limit += 20; save();
  feed.unobserve($('#tail')); feed.observe($('#tail'));
}, { rootMargin: '800px' });
const save = y => store.set('clicks-v5', { state, query, limit, back, y });
const change = fn => { fn(); limit = 20; render(); };
$('#q').oninput = e => change(() => query = e.target.value.trim());
$('#applied').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.open) openSheet(b.dataset.open);
  else change(() => b.dataset.drop === 'all' ? state = blank() : clear(state, b.dataset.drop));
};
$('#list').onclick = e => {
  const a = e.target.closest('a.id');
  if (a) { read.add(new URL(a.href).searchParams.get('id')); store.set('read', [...read].filter(id => ROWS.some(r => r.id === id && (r.unread || r.wasUnread)))); save(scrollY); }
  if (e.target.closest('[data-drop]')) change(() => { state = blank(); query = $('#q').value = ''; });
};

/* ---------- Шторка ---------- */
const box = f => $(`[data-f=${f}]`), chip = (k, html) => `<button class="chip" data-k="${k}">${html}<span class="n"></span></button>`;
$('.chips', box('scope')).innerHTML = Object.entries(SCOPE).map(([k, t]) => chip(k, t)).join('');
$('.chips', box('status')).innerHTML = Object.entries(STATUS).map(([k, [t, c]]) => chip(k, `<span class="dot ${c}"></span>${t}`)).join('');
$('.chips', box('theme')).innerHTML = Object.entries(THEMES).map(([k, [t]]) => chip(k, themeDot(k) + t)).join('');
$('.chips', box('period')).innerHTML = Object.entries(PERIOD).map(([k, [t]]) => chip(k, t)).join('');
$('.chips', box('tags')).innerHTML = TAGS.map(t => chip(t, `<span class="t">#${t}</span>`)).join('') + '<button class="chip chip-add" data-all-tags></button>';
let allTags = false;
$('.chips', box('country')).innerHTML = Object.entries(COUNTRY).map(([k, t]) => chip(k, `<span class="flag ${k}"></span>${t}`)).join('');
$('.seg', box('device')).innerHTML = Object.entries(DEVICE).map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('');
$('.bars').innerHTML = '<i></i>'.repeat(STEPS.length - 1);
for (const g of $$('[data-f] .group-head')) g.insertAdjacentHTML('beforeend', '<button class="link" data-clear>Очистить</button>');

const PRE = [{ name: 'Ждут за сутки', f: { status: ['awaiting'], period: '24h' } }, { name: 'Крупные за сутки', f: { period: '24h', min: 1000 } }, { name: 'Без мусора', f: { not: ['отмена', 'возврат', 'дубликат'] } }];
let mine = [], off = [];
try { mine = JSON.parse(localStorage.getItem('clicks-presets')) || []; } catch {}
try { off = JSON.parse(localStorage.getItem('clicks-presets-off')) || []; } catch {}
const keep = () => { try { localStorage.setItem('clicks-presets', JSON.stringify(mine)); localStorage.setItem('clicks-presets-off', JSON.stringify(off)); } catch {} };
/* Видимые наборы: встроенные (кроме удалённых) и свои */
const presetList = () => [...PRE.filter(p => !off.includes(p.name)).map(p => ({ p, builtin: true })), ...mine.map((p, mi) => ({ p, builtin: false, mi }))];
/* Удаление по удержанию или правой кнопке: встроенный прячем, свой убираем совсем */
function delPreset(i) {
  const e = presetList()[i]; if (!e) return;
  ask('Удалить набор?', `«${e.p.name}» уберётся из «Моих наборов».`, () => {
    if (e.builtin) off.push(e.p.name); else mine.splice(e.mi, 1);
    keep(); sync(); toast('Набор удалён');
  });
}
const full = p => ({ ...blank(), ...copy(p.f) });

function sync() {
  const { total, n, without } = tally(draft), act = active(draft);
  for (const f of ['scope', 'status', 'theme', 'period', 'tags', 'country']) for (const b of $$('.chip[data-k]', box(f))) {
    const k = b.dataset.k, c = n[f + k] || 0, sel = f === 'period' || f === 'scope' ? draft[f] === k : draft[f].includes(k);
    b.setAttribute('aria-pressed', sel);
    $('.n', b).textContent = k === 'custom' ? '' : fmt(c);
    b.toggleAttribute('data-empty', !c && k !== 'custom');
    if (f === 'tags') {
      const not = draft.not.includes(k);
      b.hidden = !allTags && !sel && !not && TAGS.indexOf(k) > 7;
      if (not) b.dataset.mode = 'not'; else delete b.dataset.mode;
      b.setAttribute('aria-label', `#${k}, ${c}${not ? ', исключено' : ''}`);
    }
  }
  $('[data-all-tags]').textContent = allTags ? 'Свернуть' : `Все ${TAGS.length}`;
  for (const b of $$('.seg button', box('device'))) b.setAttribute('aria-pressed', draft.device === b.dataset.k);
  for (const f of FACETS) $('[data-clear]', box(f)).hidden = !act.includes(f);
  $('#dates').hidden = draft.period !== 'custom';
  $('#d1').value = draft.d1; $('#d2').value = draft.d2;

  const lo = draft.min == null ? 0 : STEPS.findLastIndex(v => v <= draft.min), hi = draft.max == null ? 12 : Math.max(lo + 1, STEPS.findIndex(v => v >= draft.max));
  $('#r1').value = lo; $('#r2').value = hi;
  $('#r1').style.zIndex = lo > 6 ? 1 : 0; /* у правого края левый бегунок должен остаться доступным */
  $('#r1').setAttribute('aria-valuetext', fmt(draft.min ?? 0) + ' EUR');
  $('#r2').setAttribute('aria-valuetext', draft.max == null ? 'без лимита' : fmt(draft.max) + ' EUR');
  for (const [id, v] of [['s1', draft.min], ['s2', draft.max]]) if (document.activeElement.id !== id) $('#' + id).value = v ?? '';
  const bars = STEPS.slice(0, -1).map((_, i) => n['sum' + i] || 0), top = Math.max(1, ...bars);
  $$('.bars i').forEach((b, i) => { b.style.height = bars[i] / top * 100 + '%'; b.classList.toggle('in', i >= lo && i < hi); });

  const vis = presetList(), hit = vis.findIndex(e => key(full(e.p)) === key(draft)), focused = document.activeElement.dataset?.p;
  $('#presets').innerHTML = vis.map((e, i) => e.builtin
    ? `<button class="chip" data-p="${i}" aria-pressed="${i === hit}">${esc(e.p.name)}</button>`
    : `<span class="chip chip-x ${i === hit ? 'chip-on' : ''}"><button data-p="${i}" aria-pressed="${i === hit}">${esc(e.p.name)}</button><button class="x" data-del="${e.mi}" aria-label="Удалить набор ${esc(e.p.name)}">${ico('x', 'i-s')}</button></span>`).join('')
    + (act.length && hit < 0 && $('#save').hidden ? `<button class="chip chip-add" data-save>${ico('plus')}Сохранить текущий</button>` : '');
  $('#presets').closest('.group').hidden = !$('#presets').children.length;
  if (focused) $(`[data-p="${focused}"]`)?.focus({ preventScroll: true });

  $('#reset').disabled = !act.length;
  $('#apply').disabled = !total;
  $('#apply').textContent = total ? `Показать ${fmt(total)}` : 'Ничего не найдено';
  /* Тупик: предлагаем снять то условие, которое вернёт больше всего кликов */
  const best = total ? null : act.filter(f => without[f]).sort((a, b) => without[b] - without[a])[0];
  $('#hint').hidden = !!total;
  $('#hint').innerHTML = best ? `<span>Мешает условие «${NAMES[best]}». Без него: ${fmt(without[best])}</span><button class="link" data-fix="${best}">Убрать</button>` : 'Уберите часть условий: вместе они ничего не находят.';
}
function openSheet(f) {
  draft = copy(state);
  $('#save').hidden = true;
  $('#sheet').showModal();
  sync();
  $('.sheet-body').scrollTop = 0;
  $('#more').open = !!(draft.country.length || draft.device || f === 'country' || f === 'device');
  if (f) box(f).scrollIntoView({ block: 'center' });
}
$('#open').onclick = () => openSheet();
$('#sheet').onclick = e => {
  if (e.target === e.currentTarget) return $('#sheet').close();
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset, f = b.closest('[data-f]')?.dataset.f;
  if (b.id === 'close') return $('#sheet').close();
  if (b.id === 'apply') {
    change(() => { state = copy(draft); if (!isOn.period(state)) state.period = ''; });
    $('#sheet').close();
    return scrollTo(0, 0);
  }
  if (b.id === 'reset') draft = blank();
  else if (d.p != null) { if (longPressed) { longPressed = false; return; } draft = full(presetList()[d.p].p); }
  else if (d.del != null) { mine.splice(+d.del, 1); keep(); }
  else if ('save' in d) { $('#save').hidden = false; sync(); return $('#save-name').focus(); }
  else if (d.fix) clear(draft, d.fix);
  else if ('allTags' in d) allTags = !allTags;
  else if ('clear' in d) clear(draft, f);
  else if (f === 'tags') { /* только эта → все, кроме неё → все */
    const only = draft.tags.length === 1 && draft.tags[0] === d.k, not = draft.not.includes(d.k);
    draft.tags = only || not ? [] : [d.k]; draft.not = only ? [d.k] : [];
  }
  else if (f === 'period') { draft.period = draft.period === d.k ? '' : d.k; draft.d1 = draft.d2 = ''; }
  else if (f === 'status' || f === 'theme' || f === 'country') toggle(draft[f], d.k);
  else if (f) draft[f] = d.k;
  else return;
  sync();
};
$('#save').onsubmit = e => {
  e.preventDefault();
  const name = $('#save-name').value.trim(); if (!name) return;
  mine.push({ name, f: copy(draft) }); keep();
  $('#save-name').value = ''; $('#save').hidden = true;
  sync();
};
/* Удалить набор: правой кнопкой мыши или долгим нажатием на телефоне */
let longPressed = false, pressTimer;
const presetsBox = $('#presets');
presetsBox.addEventListener('contextmenu', e => { const b = e.target.closest('[data-p]'); if (b) { e.preventDefault(); clearTimeout(pressTimer); delPreset(+b.dataset.p); } });
presetsBox.addEventListener('pointerdown', e => { const b = e.target.closest('[data-p]'); longPressed = false; if (!b || e.button) return; pressTimer = setTimeout(() => { longPressed = true; delPreset(+b.dataset.p); }, 500); });
for (const ev of ['pointerup', 'pointermove', 'pointercancel', 'pointerleave']) presetsBox.addEventListener(ev, () => clearTimeout(pressTimer));
$('#r1').oninput = e => { const v = Math.min(+e.target.value, +$('#r2').value - 1); draft.min = v ? STEPS[v] : null; sync(); };
$('#r2').oninput = e => { const v = Math.max(+e.target.value, +$('#r1').value + 1); draft.max = v === 12 ? null : STEPS[v]; sync(); };
const num = el => { const v = parseFloat(el.value.replace(/\s/g, '').replace(',', '.')); return v >= 0 ? v : null; };
for (const [id, k] of [['s1', 'min'], ['s2', 'max']]) {
  $('#' + id).oninput = e => { draft[k] = num(e.target); sync(); };
  $('#' + id).onchange = () => {
    if (draft.min != null && draft.max != null && draft.min > draft.max) { [draft.min, draft.max] = [draft.max, draft.min]; sync(); }
    $('#s1').value = draft.min ?? ''; $('#s2').value = draft.max ?? '';
  };
}
for (const k of ['d1', 'd2']) $('#' + k).onchange = e => {
  draft[k] = e.target.value;
  if (draft.d1 && draft.d2 && draft.d1 > draft.d2) [draft.d1, draft.d2] = [draft.d2, draft.d1];
  sync();
};

/* Вход: ссылка с дашборда или возврат из диалога на то же место */
const url = new URLSearchParams(location.search), saved = store.get('clicks-v5');
let back = 'dashboard.html';
if (saved && !url.size) ({ state, query, limit, back } = saved);
if (SCOPE[url.get('scope')]) state.scope = url.get('scope');
if (TAGS.includes(url.get('tag'))) { state.tags = [url.get('tag')]; back = 'tags.html'; }
$('#back-link').href = back;
if (url.size) history.replaceState(null, '', location.pathname);
$('#q').value = query;
render();
if (saved?.y && !url.size) scrollTo(0, saved.y);
if (FACETS.includes(url.get('open'))) openSheet(url.get('open'));

/* Демо: через 6 секунд один раз за сеанс приходит сообщение. На сервере вызывайте то же самое из своего события */
if (!store.get('incoming')) setTimeout(() => { store.set('incoming', true); read.delete(DEMO_ID); receive(DEMO_ID); render(); chime(); }, 6000);

/* Переключатель темы в шапке */
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');
