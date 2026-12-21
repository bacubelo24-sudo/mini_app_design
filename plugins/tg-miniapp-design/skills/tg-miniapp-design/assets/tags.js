const USERS = ['@m_d', '@support_2', '@support_3'];

/* Демо: суммы по всем пометкам сходятся с дашбордом (домены 382, ссылки 24 310, за сутки 1 352 и 395) */
const share = Object.values(TAG_SHARE), bend = k => share.map((s, i) => Math.sqrt(s) * (1 + .4 * Math.sin(i * k)));
const domains = split(382, bend(1.3)), links = split(24310, bend(2.1)), visits = split(1352, share), clicks = split(395, share);
/* Комментарии к пометкам, демо */
const NOTES = { покупка_тур: 'Основной поток, проверять каждый день', NEW: 'Новые клиенты, отвечать первыми', partner_de: 'Партнёр из Германии, отчёт по пятницам', vip: 'Отвечать в течение 5 минут', отмена: 'Уточнять причину отмены', возврат: 'Согласовать возврат с бухгалтерией', no_show: 'Перезвонить клиенту', fraser_syd: 'Ранний заезд без доплаты', hotel_berlin: 'Ремонт на 3 этаже до марта', corp: 'Нужны закрывающие документы', family: 'Предлагать детскую кровать', last_minute: 'Перезвонить сразу' };
const ROWS = TAGS.map((name, i) => {
  const ok = Math.round(clicks[i] * (.46 + .08 * Math.sin(i))), no = Math.round(clicks[i] * .21);
  return { name, id: String(1040 + i * 37), user: USERS[i % 3], note: NOTES[name] || '', theme: tagTheme(name), order: (i * 7 + 3) % 20, domains: domains[i], links: links[i], visits: visits[i], clicks: clicks[i], ok, no };
});

const SORT = {
  new: ['Сначала новые', (a, b) => b.order - a.order], old: ['Сначала старые', (a, b) => a.order - b.order],
  visits: ['Больше переходов', (a, b) => b.visits - a.visits], clicks: ['Больше нажатий', (a, b) => b.clicks - a.clicks], name: ['По названию', (a, b) => a.name.localeCompare(b.name, 'ru')],
};
const blank = () => ({ sort: 'new', theme: [], note: '' });
let state = { ...blank(), ...store.get('tags-v3') }, draft = blank();
$('#q').value = state.q || '';
delete state.q;
const num = (icon, name, v, cls = '') => `<span>${ico(icon, 'i-s' + (cls ? ' ' + cls : ''))}${name}<b>${fmt(v)}</b></span>`;
const card = r => `<a class="tag-card" href="clicks.html?tag=${encodeURIComponent(r.name)}">
  <div class="tag-head">${ico('tag', 'tag-ico')}<h2 class="id">${r.name}</h2></div>
  <span class="theme-pill">${themeDot(r.theme)}${THEMES[r.theme][0]}</span>
  <div class="metrics">${num('globe', 'Домены', r.domains)}${num('link', 'Ссылки', r.links)}${num('eye', 'Переходы', r.visits)}${num('tap', 'Нажатия', r.clicks)}${num('okc', 'Успешных', r.ok, 'ok')}${num('noc', 'Отклонённых', r.no, 'bad')}</div>${state.note && r.note ? `<p class="said">Комментарий: ${esc(r.note)}</p>` : ''}</a>`;

const select = s => {
  const q = $('#q').value.trim().toLowerCase().replace('#', '');
  return ROWS.filter(r => (!q || [r.name, r.id, r.user, nick(r.user)].some(v => v.toLowerCase().includes(q))) && (!s.theme.length || s.theme.includes(r.theme)) && `${r.name}\n${r.note}`.toLowerCase().includes(s.note.toLowerCase().replace('#', ''))).sort(SORT[s.sort][1]);
};
function render() {
  const res = select(state), b = $('#open');
  const on = [...state.theme.map(k => [k, THEMES[k][0]]), ...(state.note ? [['note', 'Поиск: ' + esc(state.note)]] : [])];
  $('#n').textContent = res.length;
  b.toggleAttribute('data-on', !!on.length);
  b.setAttribute('aria-label', on.length ? `Фильтры, условий: ${on.length}` : 'Фильтры');
  $('.badge', b).hidden = !on.length; $('.badge', b).textContent = on.length;
  $('#applied').hidden = !on.length;
  $('#applied').innerHTML = on.map(([k, t]) => `<span class="chip chip-on chip-x"><button data-open>${t}</button><button class="x" data-drop="${k}" aria-label="Убрать: ${t}">${ico('x', 'i-s')}</button></span>`).join('');
  $('#list').innerHTML = res.map(card).join('') || '<div class="empty"><p>Таких пометок нет.</p><button class="btn" data-all>Сбросить условия</button></div>';
  store.set('tags-v3', { ...state, q: $('#q').value });
}
function sync() {
  for (const b of $$('#sheet [data-k]')) { const f = b.parentElement.dataset.f, k = b.dataset.k; b.setAttribute('aria-pressed', f === 'theme' ? draft.theme.includes(k) : draft[f] === k); }
  const n = select(draft).length;
  $('#apply').disabled = !n; $('#apply').textContent = `Показать ${n}`;
  $('#reset').disabled = JSON.stringify(draft) === JSON.stringify(blank());
}
$('[data-f=sort]').innerHTML = Object.entries(SORT).map(([k, [t]]) => `<button class="chip" data-k="${k}">${t}</button>`).join('');
$('[data-f=theme]').innerHTML = Object.entries(THEMES).map(([k, [t]]) => `<button class="chip" data-k="${k}">${themeDot(k)}${t}</button>`).join('');
$('#note').oninput = e => { draft.note = e.target.value.trim(); sync(); };
$('#note').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#apply').click(); } };

const openSheet = () => { draft = { ...state, theme: [...state.theme] }; $('#note').value = draft.note; sync(); $('#sheet').showModal(); };
$('#open').onclick = openSheet;
$('#sheet').onclick = e => {
  const b = e.target.closest('button');
  if (e.target === e.currentTarget || b?.id === 'close') return $('#sheet').close();
  if (!b) return;
  if (b.id === 'apply') { state = draft; $('#sheet').close(); return render(); }
  if (b.id === 'reset') { draft = blank(); $('#note').value = ''; }
  else if (b.parentElement.dataset.f === 'theme') draft.theme = draft.theme.includes(b.dataset.k) ? draft.theme.filter(k => k !== b.dataset.k) : [...draft.theme, b.dataset.k];
  else draft[b.parentElement.dataset.f] = b.dataset.k;
  sync();
};
$('#applied').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('open' in b.dataset) return openSheet();
  if (b.dataset.drop === 'note') state.note = ''; else state.theme = state.theme.filter(k => k !== b.dataset.drop);
  render();
};
$('#q').oninput = render;
$('#list').onclick = e => { if (e.target.closest('[data-all]')) { state = blank(); $('#q').value = ''; render(); } };
render();

/* Переключатель темы в шапке */
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');
