/* ---------- Демо-данные. Число нажатий за каждый период сходится с дашбордом ---------- */
const HOTELS = ['Schiffsherberge Dresden', 'Alpen Lodge', 'Hotel Berlin Mitte', 'Zurich Lake Spa', 'Amsterdam Canal Inn', 'Wien City Rooms', 'Paris Rive Hotel', 'Roma Centro Suites'];
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pickStatus = () => { const r = rnd(); return r < .46 ? 'confirmed' : r < .79 ? 'awaiting' : 'canceled'; };
const CODES = Object.keys(COUNTRY), DAY = 1440, today = msk().getUTCHours() * 60 + msk().getUTCMinutes() + 1;
const ROWS = [];
/* Повторное нажатие — тот же ордер ещё раз. «Уникальных» его не считает */
let was = [0, 0], from = 0, serial = 0;
for (const [k, till] of [['d', today], ['w', today + 6 * DAY], ['a', 365 * DAY]]) {
  const { uniq, all } = PERIODS[k], first = [], n = uniq[1] - was[0], again = all[1] - was[1] - n;
  /* Комментарии распределены так же, как на странице «Пометки» */
  const tags = split(n, Object.values(TAG_SHARE)).flatMap((c, i) => Array(c).fill(TAGS[i]));
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [tags[i], tags[j]] = [tags[j], tags[i]]; }
  for (let i = 0; i < n; i++, serial++) first.push({ id: String(6e9 + Math.floor(rnd() * 2e9)), hotel: HOTELS[Math.floor(rnd() * 8)], country: CODES[Math.floor(rnd() ** 2 * 8)], tag: tags[i],
    sum: Math.round(Math.exp(5.6 + (rnd() + rnd() + rnd() - 1.5) * 1.9)), gate: serial % Math.round(1 / GATES[1].share) === 7 ? 1 : 0, status: pickStatus(), age: from + (till - from) * rnd(), p: k });
  ROWS.push(...first);
  for (let i = 0; i < again; i++) { const r = first[Math.floor(rnd() * n)]; ROWS.push({ ...r, again: true, age: from + (r.age - from) * rnd() }); }
  was = [uniq[1], all[1]]; from = till;
}
ROWS.sort((a, b) => a.age - b.age);

/* ---------- Состояние: state применён, draft правится в шторке ---------- */
const SORT = { new: ['Сначала новые'], old: ['Сначала старые', (a, b) => b.age - a.age], big: ['Сначала дороже', (a, b) => b.sum - a.sum], small: ['Сначала дешевле', (a, b) => a.sum - b.sum] };
const blank = () => ({ sort: 'new', gate: [], tag: '', not: '' }), copy = o => JSON.parse(JSON.stringify(o));
const url = new URLSearchParams(location.search), saved = url.size ? null : store.get('taps-v2');
/* Период и «Уникальных» выбирают на дашборде, здесь они только применяются */
let { state, period, uniq, limit, y } = { state: blank(), period: 'd', uniq: true, ...store.get('dash'), limit: 20, y: 0, ...saved }, draft = blank(), found = [];
if (PERIODS[url.get('p')]) period = url.get('p');
if (url.has('u')) uniq = url.get('u') !== '0';
if (url.size) history.replaceState(null, '', location.pathname);
$('#q').value = saved?.q || '';
const save = y => store.set('taps-v2', { state, period, uniq, limit, y, q: $('#q').value });

const inPeriod = r => period === 'a' || r.p === 'd' || r.p === period;
function base() {
  const q = $('#q').value.trim().toLowerCase().replace('#', '');
  return ROWS.filter(r => inPeriod(r) && !(uniq && r.again) && (!q || r.id.includes(q) || r.hotel.toLowerCase().includes(q) || r.tag.toLowerCase().includes(q)));
}
const byGate = s => r => !s.gate.length || s.gate.includes(r.gate), byTag = s => r => (!s.tag || r.tag === s.tag) && r.tag !== s.not;

/* ---------- Экран ---------- */
const card = r => `<article class="card order">
  <div><span><a class="id" href="dialog.html?id=${r.id}&from=taps">${r.id}</a><a class="ext" href="${EXT(r.id)}" target="_blank" rel="noopener noreferrer" aria-label="Открыть ${r.id} на внешнем сайте">${ico('out')}</a></span><span class="cut place">${esc(r.hotel)}</span></div>
  <div><span class="tag">#${esc(r.tag)}</span><span><i class="flag ${r.country}" role="img" aria-label="${COUNTRY[r.country]}"></i><b class="sum">${money(r.sum)}</b></span></div>
  <div><span>${statusPill(r.status)}${gateTag(r.gate)}</span><small>${age(r.age)} назад</small></div></article>`;
function render() {
  found = base().filter(byTag(state)).filter(byGate(state)); if (SORT[state.sort][1]) found.sort(SORT[state.sort][1]);
  const chips = [...(state.sort !== 'new' ? [['sort', '', SORT[state.sort][0]]] : []), ...state.gate.map(k => ['gate', k, GATES[k].name, `<i class="gate" style="--c:${GATES[k].color}"></i>`]), ...(state.tag ? [['tag', '', '#' + state.tag]] : []), ...(state.not ? [['not', '', 'без #' + state.not]] : [])], b = $('#open');
  b.toggleAttribute('data-on', !!chips.length); b.setAttribute('aria-label', chips.length ? `Фильтры, условий: ${chips.length}` : 'Фильтры');
  $('.badge', b).hidden = !chips.length; $('.badge', b).textContent = chips.length;
  $('#applied').hidden = !chips.length;
  $('#applied').innerHTML = chips.map(([f, k, t, mark = '']) => `<span class="chip chip-on chip-x"><button data-open>${mark}${t}</button><button class="x" data-drop="${f}" data-k="${k}" aria-label="Убрать: ${t}">${ico('x', 'i-s')}</button></span>`).join('');
  $('#n').textContent = fmt(found.length);
  $('#list').innerHTML = found.slice(0, limit).map(card).join('') || '<div class="empty"><p>Таких ордеров нет.</p><button class="btn" data-all>Сбросить условия</button></div>';
  feed.unobserve($('#tail')); feed.observe($('#tail'));
  save();
}
const feed = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting || limit >= found.length) return;
  $('#list').insertAdjacentHTML('beforeend', found.slice(limit, limit + 20).map(card).join(''));
  limit += 20; save();
  feed.unobserve($('#tail')); feed.observe($('#tail'));
}, { rootMargin: '800px' });
const change = fn => { fn(); limit = 20; render(); };
const flip = (a, v) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];

$('#q').oninput = () => change(() => {});
$('#list').onclick = e => {
  if (e.target.closest('a.id')) save(scrollY);
  if (e.target.closest('[data-all]')) change(() => { state = blank(); $('#q').value = ''; });
};
$('#applied').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('open' in b.dataset) return openSheet();
  const { drop, k } = b.dataset;
  change(() => { if (drop === 'gate') state.gate = state.gate.filter(x => x !== +k); else state[drop] = blank()[drop]; });
};

/* ---------- Шторка ---------- */
const chip = (k, html) => `<button class="chip" data-k="${k}">${html}<span class="n"></span></button>`;
$('[data-f=sort]').innerHTML = Object.entries(SORT).map(([k, [t]]) => chip(k, t)).join('');
$('[data-f=gate]').innerHTML = GATES.map((g, i) => chip(i, `<i class="gate" style="--c:${g.color}"></i>${g.name}`)).join('');
$('[data-f=tag]').innerHTML = TAGS.map(t => chip(t, `<span class="t">#${t}</span>`)).join('') + '<button class="chip chip-add" data-all-tags></button>';
let pool = [], allTags = false;
function sync() {
  const G = pool.filter(byTag(draft)), T = pool.filter(byGate(draft)), n = G.filter(byGate(draft)).length;
  for (const b of $$('#sheet [data-k]')) {
    const f = b.parentElement.dataset.f, k = f === 'gate' ? +b.dataset.k : b.dataset.k;
    b.setAttribute('aria-pressed', f === 'gate' ? draft.gate.includes(k) : draft[f] === k);
    if (f === 'sort') continue;
    const c = (f === 'gate' ? G : T).filter(r => r[f] === k).length;
    $('.n', b).textContent = fmt(c); b.toggleAttribute('data-empty', !c);
    if (f === 'tag') {
      const not = draft.not === k;
      if (not) b.dataset.mode = 'not'; else delete b.dataset.mode;
      b.setAttribute('aria-label', (not ? 'Кроме ' : '') + '#' + k + ', ' + fmt(c));
      b.hidden = !allTags && draft.tag !== k && !not && TAGS.indexOf(k) > 7;
    }
  }
  $('[data-all-tags]').textContent = allTags ? 'Свернуть' : `Все ${TAGS.length}`;
  $('#apply').disabled = !n; $('#apply').textContent = `Показать ${fmt(n)}`;
  $('#reset').disabled = JSON.stringify(draft) === JSON.stringify(blank());
}
function openSheet() { draft = copy(state); pool = base(); sync(); $('#sheet').showModal(); $('.sheet-body').scrollTop = 0; }
$('#open').onclick = openSheet;
$('#sheet').onclick = e => {
  const b = e.target.closest('button');
  if (e.target === e.currentTarget || b?.id === 'close') return $('#sheet').close();
  if (!b) return;
  if (b.id === 'apply') { $('#sheet').close(); return change(() => state = draft); }
  if (b.id === 'reset') draft = blank();
  else if ('allTags' in b.dataset) allTags = !allTags;
  else {
    const f = b.parentElement.dataset.f, k = b.dataset.k;
    if (f === 'sort') draft.sort = k;
    else if (f === 'gate') draft.gate = flip(draft.gate, +k);
    else { /* как в кликах: только он → все, кроме него → все */
      const only = draft.tag === k, not = draft.not === k;
      draft.tag = only || not ? '' : k; draft.not = only ? k : '';
    }
  }
  sync();
};
render();
if (y) scrollTo(0, y);

/* Переключатель темы в шапке */
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');
