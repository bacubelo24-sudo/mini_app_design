/* Библиотека компонентов: примеры собираются из тех же помощников, что и экраны */
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');

/* Цвета-токены */
const SWATCHES = [['--surface', 'surface'], ['--surface-2', 'surface-2'], ['--surface-3', 'surface-3'], ['--accent', 'accent'], ['--ok', 'ok'], ['--wait', 'wait'], ['--bad', 'bad'], ['--auto', 'auto'], ['--gate-1', 'gate-1'], ['--gate-2', 'gate-2'], ['--read', 'read'], ['--line-strong', 'line-strong']];
$('#swatches').innerHTML = SWATCHES.map(([v, t]) => `<span class="sw"><i style="background:var(${v})"></i>${t}</span>`).join('');

/* Статусы и шлюзы */
$('#pills').innerHTML = Object.keys(STATUS).map(statusPill).join('') + gateTag(0) + gateTag(1);

/* Флаги стран */
$('#flags').innerHTML = Object.entries(COUNTRY).map(([k, t]) => `<i class="flag ${k}" role="img" aria-label="${t}"></i>`).join('');

/* Карточка клика */
$('#card-click').innerHTML = `<article class="card">
  <div><span class="flag DE" role="img" aria-label="Германия"></span><a class="id" href="#lib">7485360942</a><a class="ext" href="#lib" aria-label="Открыть на внешнем сайте">${ico('out')}</a><span class="dot ok" role="img" aria-label="онлайн"></span></div><div>${ico('phone')}3 сек назад</div>
  <div><span class="tag">#покупка_тур</span></div><div class="sum">${money(544.03)}</div>
  <div class="foot"><span>${statusPill('confirmed')}${gateTag(0)}</span><span class="msg fresh">${ico('chat')}Новое сообщение<b>1</b></span></div></article>`;

/* Карточка ордера */
$('#card-order').innerHTML = `<article class="card order">
  <div><span><a class="id" href="#lib">6450929746</a><a class="ext" href="#lib" aria-label="Открыть на внешнем сайте">${ico('out')}</a></span><span class="cut place">Zurich Lake Spa</span></div>
  <div><span class="tag">#NEW</span><span><i class="flag DE" role="img" aria-label="Германия"></i><b class="sum">${money(152)}</b></span></div>
  <div><span>${statusPill('confirmed')}${gateTag(0)}</span><small>13 мин назад</small></div></article>`;

/* Список строк */
$('#rows').innerHTML = [['globe', 'Домены', '382'], ['cloud', 'Cloudflare', '19'], ['headset', 'Поддержка', '6']]
  .map(([i, t, v]) => `<div class="row">${ico(i)}<span>${t}</span><b>${v}</b></div>`).join('');

/* Иконки системы */
$('#icons').innerHTML = Object.keys(ICONS).map(n => `<span class="ic">${ico(n)}${n}</span>`).join('');

/* Демонстрация поведения */
$('#seg1').onclick = e => { const b = e.target.closest('button'); if (b) for (const x of $$('#seg1 button')) x.setAttribute('aria-pressed', x === b); };
for (const t of $$('.toggle')) t.onclick = () => t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true');
$('#open-sheet').onclick = () => $('#demo-sheet').showModal();
$('#demo-sheet').onclick = e => { if (e.target === e.currentTarget || e.target.closest('[data-shut]')) $('#demo-sheet').close(); };
