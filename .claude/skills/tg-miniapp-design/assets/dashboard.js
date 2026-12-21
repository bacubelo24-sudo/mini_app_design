/* Период запоминаем: его берут другие страницы, и он тот же после возврата. «Уникальных» всегда включено при открытии */
const dash = store.get('dash') || {};
let period = PERIODS[dash.period] ? dash.period : 'd', mode = 'uniq', sel = null;

let view = 'cols';
function series() {
  const p = PERIODS[period], [visits, clicks] = p[mode];
  const at = i => { const d = msk(), back = p.n - 1 - i;
    if (period === 'd') d.setUTCHours(d.getUTCHours() - back, 0, 0, 0); else if (period === 'a') d.setUTCMonth(d.getUTCMonth() - back, 1); else d.setUTCDate(d.getUTCDate() - back);
    return d; };
  const w = Array.from({ length: p.n }, (_, i) => {
    const d = at(i), wob = 1 + .22 * Math.sin(i * 2.3) + .12 * Math.sin(i * 5.1);
    return wob * (period === 'd' ? .25 + Math.max(0, Math.sin((d.getUTCHours() - 6) / 18 * Math.PI)) : period === 'a' ? .4 + i / 12 : [.75, 1, 1.05, 1.1, 1.05, 1.15, .85][d.getUTCDay()]);
  });
  const l = split(p.links, w.map((x, i) => x * (1 + .1 * Math.sin(i * 1.3)))), v = split(visits, w), c = split(clicks, w.map((x, i) => x * (1 + .12 * Math.sin(i * 1.7))));
  const name = (d, long) => period === 'd' ? d.getUTCHours() + ':00' + (long ? ' МСК' : '') : period === 'a' ? d.toLocaleDateString('ru-RU', { timeZone: 'UTC', month: long ? 'long' : 'short' }) : d.toLocaleDateString('ru-RU', { timeZone: 'UTC', day: 'numeric', month: long ? 'long' : 'short' });
  return v.map((visits, i) => ({ visits, clicks: c[i], links: l[i], short: name(at(i)), long: name(at(i), true) }));
}
const nice = m => { const p = 10 ** Math.floor(Math.log10(m)); return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].find(k => k * p >= m) * p; };

let data;
function head() {
  const t = PERIODS[period][mode], one = sel == null ? null : data[sel];
  const pct = (a, b) => fmt(Math.round(a / Math.max(1, b) * 1000) / 10) + '%';
  const [v, c, l] = one ? [one.visits, one.clicks, one.links] : [...t, PERIODS[period].links];
  /* Переходов бывает больше, чем ссылок: тогда вместо процента пишем, сколько их на одну ссылку */
  const share = v > l ? `<b>${fmt(Math.round(v / Math.max(1, l) * 10) / 10)}</b> на ссылку` : `<b>${pct(v, l)}</b> от ссылок`;
  const kpi = (name, key, n, s) => `<div class="kpi"><span><i class="k-${key}"></i>${name}</span><strong>${fmt(n)}</strong><p>${s}</p></div>`;
  $('#kpis').innerHTML = kpi('Переходы', 'visit', v, share) + kpi('Нажатия', 'click', c, `<b>${pct(c, v)}</b> от переходов`);
  $$('.col').forEach((c, i) => c.classList.toggle('on', i === sel));
  $('#plot').toggleAttribute('data-sel', sel != null);
  /* Дата выбранного столбца встаёт под ним вместо подписей оси и не выходит за край */
  const day = $('.ticks b'); day.hidden = !one;
  if (one) { day.textContent = one.long; const w = $('.cols').clientWidth, half = day.offsetWidth / 2; day.style.left = 44 + Math.min(w - half, Math.max(half, (sel + .5) / data.length * w)) + 'px'; }
}
function render() {
  store.set('dash', { period });
  $('#period').innerHTML = Object.entries(PERIODS).map(([k, p]) => `<button data-k="${k}" aria-pressed="${k === period}">${p.t}</button>`).join('');
  $('#mode').setAttribute('aria-pressed', mode === 'uniq');
  data = series(); sel = null;
  const top = nice(Math.max(...data.map(d => d.visits))), n = data.length;
  $('#plot').innerHTML = `<div class="grid"><span>${fmt(top)}</span><span>${fmt(top / 2)}</span></div>
    <div class="cols">${data.map(d => `<div class="col"><i class="rest" style="height:${(d.visits - d.clicks) / top * 100}%"></i><i class="part" style="height:${d.clicks / top * 100}%"></i></div>`).join('')}</div>
    <div class="ticks">${[...new Set([0, Math.floor((n - 1) / 2), n - 1])].map(i => `<span>${data[i].short}${period === 'd' && i === n - 1 ? ' МСК' : ''}</span>`).join('')}<b hidden></b></div>`;
  /* Один круг: все ссылки, поверх переходы, поверх них нажатия */
  const [v, c] = PERIODS[period][mode], part = n => Math.min(100, n / PERIODS[period].links * 100);
  const arc = (p, cls) => `<circle cx="100" cy="100" r="84" class="${cls}" pathLength="100" stroke-dasharray="${p} 100"/>`;
  $('#ring').innerHTML = `<svg viewBox="0 0 200 200" role="img" aria-label="Всего ссылок ${fmt(PERIODS[period].links)}, переходов ${fmt(v)}, нажатий ${fmt(c)}">${arc(100, 'track')}${arc(part(v), 'r-visit')}${arc(part(c), 'r-click')}</svg><p><b>${fmt(PERIODS[period].links)}</b>всего ссылок</p>`;
  $('#links').textContent = fmt(PERIODS[period].links);
  $('#taps').textContent = fmt(c); $('#taps-link').href = `taps.html?p=${period}&u=${mode === 'uniq' ? 1 : 0}`;
  renderCare();
  $('#ring').hidden = view !== 'ring'; $('#plot').hidden = view === 'ring';
  $('#view').textContent = view === 'ring' ? { d: 'По часам', a: 'По месяцам' }[period] || 'По дням' : 'Кругом';
  head();
}
/* ---------- Поддержка ---------- */
const lasts = s => (s >= 60 ? Math.floor(s / 60) + ' мин ' : '') + (s % 60 ? s % 60 + ' с' : '');
const careRow = (icon, t, v) => `<div class="row">${ico(icon)}<span>${t}</span><b>${v}</b></div>`;
const careRows = c => careRow('ticket', 'Обработано тикетов', fmt(c.done)) + careRow('timer', 'Скорость ответа', lasts(c.speed)) + careRow('clock', 'В среднем в сутки', hours(c.day));
const hours = m => Math.floor(m / 60) + ' ч' + (m % 60 ? ' ' + m % 60 + ' мин' : '');
/* Сколько в команде: годы и месяцы, у новичка дни */
function tenure(since) {
  const a = new Date(since + 'T00:00Z'), b = msk(); let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth() - (b.getUTCDate() < a.getUTCDate() ? 1 : 0);
  if (m < 1) return plural(Math.max(1, Math.floor((b - a) / 864e5)), 'день', 'дня', 'дней');
  const y = Math.floor(m / 12); m %= 12;
  return [y && plural(y, 'год', 'года', 'лет'), m && m + ' мес'].filter(Boolean).join(' ');
}
const span = () => ({ d: 'сегодня', w: 'за неделю', a: 'за всё время' })[period];
const team = () => { const [speed, done] = PERIODS[period].care; return { speed, done, day: Math.round(AGENTS.reduce((s, a) => s + a.day, 0) / AGENTS.length) }; };
/* Показатели одного сотрудника. Тикеты всех вместе сходятся с итогом команды */
const careOf = a => { const t = team(); return { done: split(t.done, AGENTS.map(a => a.part))[AGENTS.indexOf(a)], speed: Math.round(t.speed * a.pace), day: a.day }; };
function renderCare() {
  const me = duty();
  $('#care').innerHTML = careRows(team());
  $('#staff').textContent = AGENTS.length;
  $('#care-title').textContent = 'Работа поддержки ' + span();
  /* Нажатие открывает окно сотрудника. Назначить можно там и только того, кто в сети */
  const card = a => {
    const note = a === me ? ico('check') + '<span class="sr">Отвечает клиентам</span>' : '';
    return `<button data-id="${a.id}" aria-haspopup="dialog" class="${a === me ? 'on' : a.online ? '' : 'away'}"><i class="dot ${a.online ? 'ok' : 'off'}"></i><b>${esc(nick(a.id))}</b><em>${plural(careOf(a).done, 'тикет', 'тикета', 'тикетов')}</em>${note}${ico('next', 'i-s')}</button>`;
  };
  const list = on => AGENTS.filter(a => a.online === on).map(card).join('') || '<p>Никого</p>';
  $('#agents-on').innerHTML = list(true); $('#agents-off').innerHTML = list(false);
}
const agentBy = id => AGENTS.find(a => a.id === id);
function change(a, title, text, yes, done) {
  ask(title, text, () => { $('#agent-sheet').close(); setDuty(yes === 'Снять' ? '' : a.id); renderCare(); $(`[data-id="${a.id}"]`).focus({ focusVisible: false }); toast(done); }, yes);
}
function assign(a) {
  const me = duty(), tag = nick(a.id);
  if (a === me) change(a, 'Снять отвечающего?', `${tag} перестанет отвечать клиентам. Пока никто не назначен, ответы подписываются «Поддержка».`, 'Снять', tag + ' больше не отвечает');
  else change(a, me ? 'Сменить отвечающего?' : 'Назначить отвечающего?', `Клиентам будет отвечать ${tag}. ${me ? `Сейчас отвечает ${nick(me.id)}.` : 'Сейчас никто не назначен.'}`, 'Назначить', 'Теперь отвечает ' + tag);
}
function about(a) {
  const me = a === duty();
  $('#agent-name').innerHTML = `<button id="agent-link" aria-label="Скопировать ссылку на ${esc(nick(a.id))}">${esc(nick(a.id))}${ico('copy')}</button>`;
  $('#agent-link').onclick = () => copyText(PROFILE(a.id), 'Ссылка скопирована');
  $('#agent-now').innerHTML = careRow('headset', 'Статус', `<i class="dot ${a.online ? 'ok' : 'off'}"></i>${a.online ? 'В сети' : 'Не в сети'}`) + careRow('cal', 'График, МСК', a.shift)
    + careRow('team', 'В команде', tenure(a.since)) + careRow('flame', 'Дней подряд без перерыва', a.streak);
  $('#agent-title').textContent = 'Работа ' + span(); $('#agent-care').innerHTML = careRows(careOf(a));
  const b = $('#agent-pick'); b.disabled = !me && !a.online; b.className = 'btn ' + (me ? 'btn-bad' : 'btn-main'); b.textContent = me ? 'Снять' : a.online ? 'Назначить' : 'Не в сети'; b.onclick = () => assign(a);
  $('#agent-sheet').showModal(); $('#agent-sheet .sheet-body').scrollTop = 0;
}
$('#support').onclick = () => { $('#agents-sheet').showModal(); $('#agents-sheet .sheet-body').scrollTop = 0; };
if (new URLSearchParams(location.search).get('support')) $('#support').click();
for (const d of $$('#agents-sheet, #agent-sheet')) d.onclick = e => {
  if (e.target === d || e.target.closest('[data-shut]')) return d.close();
  const b = e.target.closest('[data-id]');
  if (b) about(agentBy(b.dataset.id));
};
const refocus = (id, k) => $(`${id} [data-k=${k}]`).focus();
$('#period').onclick = e => { const k = e.target.dataset.k; if (k) { period = k; render(); refocus('#period', k); } };
/* Отмечено — считаем уникальных, снято — всего */
$('#mode').onclick = () => { mode = mode === 'uniq' ? 'all' : 'uniq'; render(); };

/* Палец или курсор выбирает столбец, цифры сверху показывают его значения */
const plot = $('#plot');
const pickAt = e => { const r = $('.cols').getBoundingClientRect(), i = Math.min(data.length - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * data.length))); if (i !== sel) { sel = i; head(); } };
plot.onpointermove = plot.onpointerdown = pickAt;
plot.onpointerleave = e => { if (e.pointerType === 'mouse') { sel = null; head(); } };
plot.onblur = () => { sel = null; head(); };
plot.onkeydown = e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); sel = sel == null ? data.length - 1 : Math.min(data.length - 1, Math.max(0, sel + d)); head(); }
  if (e.key === 'Escape') { sel = null; head(); }
};
$('#view').onclick = () => { view = view === 'ring' ? 'cols' : 'ring'; render(); };
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');
applyTheme();
$('#unread').textContent = fmt(917 + (store.get('incoming') ? 1 : 0) - (store.get('read') || []).length);
render();
