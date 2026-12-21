/* Демо: переписка и бронь одни и те же для любого ID */
const CID = /^\d{6,12}$/.test(new URLSearchParams(location.search).get('id')) ? new URLSearchParams(location.search).get('id') : '6706762812';
/* Назад — туда, откуда открыли */
if (new URLSearchParams(location.search).get('from') === 'taps') $('#back-link').href = 'taps.html';
let booking = { name: 'Jennifer Miller', phone: '+61 412 345 113', hotel: 'Fraser Suites Sydney', address: '488 Kent St, Sydney NSW', from: '2027-02-18', to: '2027-02-22', price: '821.95', photo: '' };
const extra = { status: 'awaiting', tag: 'fraser_syd', domain: 'fraser-syd.example.com' };
const msgs = [
  { by: 'client', at: '13:40', text: 'Hi! Could I move the check-in to an earlier time?', ru: 'Здравствуйте! Можно перенести заезд на более раннее время?' },
  { by: 'auto', at: '13:40', state: 'seen', text: 'Dear guest, thank you for reaching out. Our reservations team will reply to you shortly.', ru: 'Здравствуйте! Спасибо за обращение. Команда бронирования скоро ответит вам.' },
  { by: 'auto', at: '13:46', state: 'seen', video: true },
  { by: '@m_d', at: '13:48', state: 'seen', text: 'Hello! Early check-in from 11:00 is available at no extra cost. I\'ve noted it on your booking.', ru: 'Здравствуйте! Ранний заезд с 11:00 доступен без доплаты. Я отметил это в вашей брони.' },
  { by: 'client', at: '13:50', text: 'Perfect, thank you so much! 🙏', ru: 'Отлично, большое спасибо! 🙏' },
];

const date = (d, o) => new Date(d + 'T00:00').toLocaleDateString('ru-RU', o);
const nights = b => Math.round((new Date(b.to) - new Date(b.from)) / 864e5);
/* Страна по коду номера */
const DIAL = { 61: ['AU', 'Австралия'], 49: ['DE', 'Германия'], 31: ['NL', 'Нидерланды'], 41: ['CH', 'Швейцария'], 43: ['AT', 'Австрия'], 33: ['FR', 'Франция'], 39: ['IT', 'Италия'], 32: ['BE', 'Бельгия'], 48: ['PL', 'Польша'] };
const flag = p => { const c = DIAL[p.replace(/\D/g, '').slice(0, 2)]; return c && p.trim().startsWith('+') ? `<span class="flag ${c[0]}" role="img" aria-label="${c[1]}"></span>` : ''; };

/* ---------- Бронь ---------- */
let facts;
function renderBooking() {
  const b = booking, lg = { day: 'numeric', month: 'long', year: 'numeric' };
  /* 18 – 22 февраля 2027; повторяющиеся месяц и год не пишем дважды */
  const year = b.from.slice(0, 4) === b.to.slice(0, 4), month = year && b.from.slice(5, 7) === b.to.slice(5, 7);
  const full = d => date(d, lg).replace(/ г\.$/, ''), dates = (month ? +b.from.slice(8) : year ? date(b.from, { day: 'numeric', month: 'long' }) : full(b.from)) + ' – ' + full(b.to);
  $('#brief').innerHTML = `<span><b>${esc(b.hotel)}</b><b class="sum">${money(b.price)}</b></span><span><small>${dates} • ${plural(nights(b), 'ночь', 'ночи', 'ночей')}</small>${statusPill(extra.status)}</span><svg class="i i-turn" aria-hidden="true"><use href="#down"/></svg>`;
  $('#room').hidden = !b.photo; if (b.photo) $('#room').src = b.photo;
  const num = d => d.split('-').reverse().join('.');
  facts = [['Имя', b.name], ['Телефон', b.phone, flag(b.phone) + esc(b.phone)], ['Отель', b.hotel], ['Адрес', b.address], ['Заезд', num(b.from), date(b.from, lg)], ['Выезд', num(b.to), date(b.to, lg)],
    ['Цена', b.price + ' EUR', money(b.price)], ['Пометка', extra.tag, `<span class="tag">#${extra.tag}</span>`], ['Домен', extra.domain]];
  $('#facts').innerHTML = facts.map(([t, v, html], i) => `<div data-i="${i}"><dt>${t}</dt><dd>${html || esc(v)}</dd><button class="mini" aria-label="Скопировать: ${t.toLowerCase()}">${ico('copy')}</button></div>`).join('');
}
/* Копирует нажатие в любом месте строки. Если текст выделяют вручную, не мешаем */
$('#facts').onclick = e => { const r = e.target.closest('[data-i]'); if (r && !String(getSelection())) copyText(facts[r.dataset.i][1], 'Скопировано: ' + facts[r.dataset.i][1]); };
$('#cid').textContent = CID;
$('#copy-id').onclick = () => copyText(CID, 'ID скопирован');

/* ---------- Доставка ----------
   sent: одна серая галочка, клиент не в сети; got: две серые, доставлено, но не открыто; seen: две зелёные, прочитано */
const TICK = { sent: ['check', 'Отправлено, клиент не в сети'], got: ['checks', 'Доставлено, не прочитано'], seen: ['checks', 'Прочитано'] };
const tick = s => `<span class="tick ${s}" role="img" aria-label="${TICK[s][1]}" title="${TICK[s][1]}">${ico(TICK[s][0], 'i-s')}</span>`;
let online = true;
/* Поднимает состояние всех своих сообщений. На сервере вызывайте mark('got') и mark('seen') из своих событий */
function mark(state) {
  const order = Object.keys(TICK);
  msgs.forEach((m, i) => {
    if (m.by === 'client' || m.deleted || order.indexOf(m.state) >= order.indexOf(state)) return;
    m.state = state; $(`.msg[data-i="${i}"] .tick`).outerHTML = tick(state);
  });
}
function setOnline(v) { online = v; $('#presence').innerHTML = `<span class="dot ${v ? 'ok' : 'off'}"></span>${v ? 'В сети' : 'Офлайн'}`; if (v) mark('got'); }

/* ---------- Переписка ---------- */
const agent = by => by === 'team' ? 'Поддержка' : nick(by); /* team — отвечающий не назначен */
const author = m => m.by === 'client' ? booking.name : m.by === 'auto' ? 'Автосообщение' : agent(m.by);
const brief = m => m.deleted ? 'Сообщение удалено' : m.text || (m.video || m.kind === 'video' ? 'Видео' : 'Фото');
let translate = true;
function renderMsgs() {
  $('#count').textContent = 'Сегодня, ' + plural(msgs.filter(m => !m.deleted).length, 'сообщение', 'сообщения', 'сообщений') + ' • МСК';
  $('#msgs').innerHTML = msgs.map((m, i) => {
    const mine = m.by !== 'client', last = msgs[i + 1]?.by !== m.by;
    if (m.deleted) return `<article class="msg gone ${mine ? 'mine' : ''}" data-i="${i}"><div class="bubble">${ico('trash')}Сообщение удалено</div><footer><time>${m.at}</time></footer></article>`;
    const quote = m.re == null ? '' : `<button class="quote" data-go="${m.re}"><b>${esc(author(msgs[m.re]))}</b><span>${esc(brief(msgs[m.re]))}</span></button>`;
    const media = m.video ? `<div class="media">${ico('play')}<span>Видео-ответ</span></div>` : m.url ? (m.kind === 'video' ? `<video class="media" src="${m.url}" controls></video>` : `<img class="media" src="${m.url}" alt="${esc(m.name)}">`) : '';
    const text = m.text ? `<div class="bubble">${quote}${esc(m.text)}${translate && m.ru ? `<p lang="ru">${esc(m.ru)}</p>` : ''}</div>` : '';
    const who = m.by === 'client' ? esc(booking.name) : m.by === 'auto' ? `<span class="auto">${ico('bot', 'i-s')}Автосообщение</span>` : esc(agent(m.by));
    return `<article class="msg ${mine ? 'mine' : ''} ${m.by === 'auto' ? 'is-auto' : ''}" data-i="${i}" tabindex="0" aria-haspopup="menu">${m.text ? '' : quote}${media}${text}<footer>${mine && m.text ? `<button class="add" data-add aria-label="Сохранить как шаблон" title="Сохранить как шаблон">${ico('plus')}</button>` : ''}${mine ? `<button class="add del" data-rm aria-label="Удалить сообщение" title="Удалить сообщение">${ico('trash')}</button>` : ''}${last || m.by === 'auto' ? who : ''}<time>${m.at}</time>${mine ? `${tick(m.state)}` : ''}</footer></article>`;
  }).join('');
}
const toEnd = () => { const t = $('#thread'); t.scrollTop = t.scrollHeight; };
$('#tr').onclick = () => {
  const t = $('#thread'), end = t.scrollHeight - t.scrollTop - t.clientHeight < 40;
  translate = !translate; $('#tr').setAttribute('aria-pressed', translate); renderMsgs(); if (end) toEnd();
};

/* ---------- Ответ ---------- */
const text = $('#text');
let attached = null;
const fit = () => { text.style.height = 'auto'; text.style.height = Math.min(text.scrollHeight, 132) + 'px'; $('#send-btn').disabled = !text.value.trim() && !attached; };
/* Ответ на конкретное сообщение */
let re = null;
function quoting(i) {
  const t = $('#thread'), end = t.scrollHeight - t.scrollTop - t.clientHeight < 80;
  re = i; $('#quoting').hidden = i == null;
  if (i != null) $('#quoting').innerHTML = `${ico('reply')}<p><b>${esc(author(msgs[i]))}</b><span>${esc(brief(msgs[i]))}</span></p><button type="button" class="mini" aria-label="Не отвечать на это сообщение">${ico('x', 'i-s')}</button>`;
  if (end) toEnd();
}
$('#quoting').onclick = e => { if (e.target.closest('button')) { quoting(null); text.focus(); } };
const showFile = () => { $('#attached').hidden = !attached; $('#attached').innerHTML = attached ? `<span class="chip chip-on chip-x"><span>${esc(attached.name)}</span><button type="button" class="x" aria-label="Убрать файл">${ico('x', 'i-s')}</button></span>` : ''; fit(); };
$('#file').onchange = e => { attached = e.target.files[0] || null; e.target.value = ''; showFile(); };
$('#attached').onclick = e => { if (e.target.closest('button')) { attached = null; showFile(); } };
text.oninput = fit;
/* На компьютере Enter отправляет, Shift+Enter переносит строку. На телефоне Enter всегда перенос */
text.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); $('#form').requestSubmit(); } };
$('#form').onsubmit = e => {
  e.preventDefault();
  const t = text.value.trim(); if (!t && !attached) return;
  msgs.push({ by: duty()?.id || 'team', at: mskClock(), text: t, re, state: online ? 'got' : 'sent', ...(attached && { url: URL.createObjectURL(attached), kind: attached.type.split('/')[0], name: attached.name }) });
  text.value = ''; attached = null; quoting(null); showFile(); renderMsgs(); toEnd(); text.focus();
  /* Демо: клиент читает ответ, пишет сам и выходит из сети. Следующий ваш ответ останется с одной галочкой */
  if (!demo) demo = [setTimeout(() => mark('seen'), 1500), setTimeout(() => receive({ by: 'client', text: 'Great, see you in February!', ru: 'Отлично, увидимся в феврале!' }), 3000), setTimeout(() => { mark('seen'); setOnline(false); }, 8000)];
};
/* Новое сообщение клиента. Демо: один раз приходит после вашего первого ответа. На сервере вызывайте receive из своего события */
let demo;
function receive(m) {
  const t = $('#thread'), end = t.scrollHeight - t.scrollTop - t.clientHeight < 80;
  msgs.push({ at: mskClock(), ...m }); closeMenu(); renderMsgs(); chime();
  if (end) toEnd(); else toast('Новое сообщение');
}

/* ---------- Меню сообщения: правая кнопка, долгое нажатие или Enter ---------- */
const menu = $('#menu');
let target = null, press;
function openMenu(i, x, y) {
  const m = msgs[i]; if (!m || m.deleted) return;
  target = i;
  const item = (k, icon, t, c = '') => `<button role="menuitem" data-do="${k}" class="${c}">${ico(icon)}${t}</button>`;
  menu.innerHTML = item('reply', 'reply', 'Ответить') + (m.text ? item('copy', 'copy', 'Копировать') : '') + (m.by !== 'client' ? item('delete', 'trash', 'Удалить', 'danger') : '');
  menu.hidden = false;
  const r = menu.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + 'px';
  menu.style.top = Math.max(8, y + r.height + 16 > innerHeight ? y - r.height - 8 : y + 8) + 'px';
  $('button', menu).focus({ focusVisible: false });
}
function closeMenu(back) { if (menu.hidden) return; menu.hidden = true; if (back) $(`.msg[data-i="${target}"]`)?.focus(); }
const at = e => e.target.closest('.msg')?.dataset.i;
const log = $('#msgs');
log.oncontextmenu = e => {
  const i = at(e); if (i == null) return;
  e.preventDefault(); clearTimeout(press);
  if (!menu.hidden && target == i) return;
  const r = e.target.closest('.msg').getBoundingClientRect(), key = !e.clientX && !e.clientY;
  openMenu(+i, key ? r.left + 16 : e.clientX, key ? r.top + 16 : e.clientY);
};
/* iPhone не присылает contextmenu, поэтому долгое нажатие считаем сами */
let from;
log.onpointerdown = e => {
  clearTimeout(press); const i = at(e);
  if (e.pointerType === 'mouse' || i == null || e.target.closest('button, video')) return;
  from = [e.clientX, e.clientY]; press = setTimeout(() => openMenu(+i, ...from), 450);
};
log.onpointermove = e => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 10) clearTimeout(press); };
log.onpointerup = log.onpointercancel = () => clearTimeout(press);
log.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('.msg')) { const r = e.target.getBoundingClientRect(); e.preventDefault(); openMenu(+e.target.dataset.i, r.left + 16, r.top + 16); } };
addEventListener('pointerdown', e => { if (!e.target.closest('#menu')) closeMenu(); }, true);
addEventListener('resize', () => closeMenu());
$('#thread').addEventListener('scroll', () => closeMenu());
menu.onkeydown = e => {
  const b = $$('button', menu), i = b.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (d) { e.preventDefault(); b[(i + d + b.length) % b.length].focus(); }
  if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenu(true); }
};
menu.onclick = e => {
  const k = e.target.closest('button')?.dataset.do, i = target; if (!k) return;
  closeMenu(k !== 'reply');
  if (k === 'reply') { quoting(i); text.focus(); }
  if (k === 'copy') copyText(msgs[i].text, 'Сообщение скопировано');
  if (k === 'delete') removeMsg(i);
};
function removeMsg(i) {
  ask('Удалить сообщение?', 'Вместо него в чате останется подпись «Сообщение удалено». Вернуть текст будет нельзя.', () => {
    msgs[i] = { by: msgs[i].by, at: msgs[i].at, deleted: true };
    if (re === i) quoting(null);
    renderMsgs(); toast('Сообщение удалено');
  });
}
log.onclick = e => {
  const go = e.target.closest('[data-go]'), add = e.target.closest('[data-add]'), del = e.target.closest('[data-rm]');
  if (go) { const m = $(`.msg[data-i="${go.dataset.go}"]`); m.scrollIntoView({ block: 'center' }); m.focus({ preventScroll: true }); }
  if (del) removeMsg(+at(e));
  if (add) editTpl(msgs[at(e)].text);
};

for (const d of ['#tpl-sheet', '#tpl-edit']) $(d).addEventListener('click', e => { if (e.target === e.currentTarget || e.target.closest('[data-shut]')) e.currentTarget.close(); });

/* ---------- Шаблоны: хранятся на этом устройстве ---------- */
let TPL = [['Приветствие', 'Здравствуйте! Чем можем помочь?'], ['Ранний заезд', 'Ранний заезд возможен, доплаты нет.'], ['Уточнить даты', 'Подтвердите, пожалуйста, даты заезда и выезда.'], ['Бронь изменена', 'Бронь изменена. Проверьте, всё ли верно.']];
try { TPL = JSON.parse(localStorage.getItem('templates')) || TPL; } catch {}
const saveTpl = () => { try { localStorage.setItem('templates', JSON.stringify(TPL)); } catch {} renderTpl(); };
function renderTpl() {
  $('#tpls').innerHTML = TPL.map(([t, b], i) => `<div><button data-use="${i}">${ico('lines')}<span><b>${esc(t)}</b><small>${esc(b)}</small></span></button><button class="mini" data-del="${i}" aria-label="Удалить шаблон: ${esc(t)}">${ico('trash')}</button></div>`).join('') || '<p>Шаблонов пока нет. Создайте первый или нажмите «+» под своим сообщением.</p>';
}
function editTpl(body = '') {
  if (body && TPL.some(t => t[1] === body)) return toast('Такой шаблон уже есть');
  const f = $('#tpl-form').elements, words = body.split(/\s+/).slice(0, 4).join(' ');
  f.body.value = body; f.title.value = words.slice(0, 40).replace(/[.,!?:;]+$/, '');
  $('#tpl-edit').showModal(); f.title.focus(); f.title.select();
}
$('#tpl-open').onclick = () => { renderTpl(); $('#tpl-sheet').showModal(); };
$('#tpl-new').onclick = () => editTpl();
$('#tpls').onclick = e => {
  const { use, del } = e.target.closest('button')?.dataset || {};
  if (use) { text.value = (text.value.trim() ? text.value.trim() + ' ' : '') + TPL[use][1]; $('#tpl-sheet').close(); fit(); text.focus(); }
  if (del) ask('Удалить шаблон?', `«${TPL[del][0]}» пропадёт из списка.`, () => { TPL.splice(del, 1); saveTpl(); toast('Шаблон удалён'); });
};
$('#tpl-form').onsubmit = e => {
  e.preventDefault();
  const f = e.target.elements, t = f.title.value.trim(), b = f.body.value.trim();
  if (!t || !b) return (t ? f.body : f.title).focus();
  TPL.unshift([t, b]); saveTpl(); $('#tpl-edit').close(); toast('Шаблон сохранён');
};

/* ---------- Правка брони ---------- */
const sheet = $('#edit-sheet'), form = $('#edit-form');
let file = '', broken = '', shotTimer;
const read = () => { const v = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()])); v.photo = file || v.photo; return v; };
/* Фото номера: файл с устройства или ссылка. Последнее выбранное заменяет прежнее */
const isPhoto = s => /^(blob:|https?:\/\/[^\s/]+\.[^\s])/.test(s);
const shot = $('#shot');
function showShot(src) {
  if (!isPhoto(src) || src === broken) src = '';
  $('#shot-off').hidden = !src;
  if (src === (shot.getAttribute('src') || '')) return;
  shot.hidden = true;
  if (src) shot.src = src; else shot.removeAttribute('src');
}
shot.onload = () => { shot.hidden = false; };
shot.onerror = () => {
  if (file) { file = ''; toast('Не удалось открыть этот файл'); } else { broken = shot.getAttribute('src'); touched.add('photo'); }
  check();
};
$('#shot-file').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  if (!f.type.startsWith('image/')) return toast('Выберите изображение');
  file = URL.createObjectURL(f); form.elements.photo.value = ''; check();
};
$('#shot-off').onclick = () => { file = ''; form.elements.photo.value = ''; check(); form.elements.photo.focus(); };
form.elements.photo.addEventListener('input', () => { if (form.elements.photo.value.trim()) file = ''; });
const price = v => parseFloat(v.replace(/\s/g, '').replace(',', '.'));
const dirty = () => { const v = read(); return Object.keys(v).some(k => k === 'price' ? price(v.price) !== price(booking.price) : v[k] !== booking[k]); };
function errors(v) {
  const e = {};
  for (const [k, t] of [['name', 'Укажите имя и фамилию'], ['phone', 'Укажите телефон'], ['hotel', 'Укажите отель'], ['address', 'Укажите адрес']]) if (!v[k]) e[k] = t;
  if (v.phone && v.phone.replace(/\D/g, '').length < 7) e.phone = 'В номере не хватает цифр';
  if (!(price(v.price) > 0) || !/^[\d\s]+([.,]\d{1,2})?$/.test(v.price)) e.price = 'Введите сумму, например 821.95';
  if (v.photo && !isPhoto(v.photo)) e.photo = 'Ссылка должна начинаться с https://'; else if (v.photo && v.photo === broken) e.photo = 'По этой ссылке фото не открывается';
  if (!v.from || !v.to) e.to = 'Укажите обе даты'; else if (nights(v) < 1) e.to = 'Выезд должен быть позже заезда';
  return e;
}
/* Ошибку показываем, когда человек ушёл из поля или нажал «Сохранить» */
const touched = new Set();
function check() {
  const v = read(), err = errors(v);
  for (const label of $$('label', form)) {
    const input = $('input', label), k = input.name; if (!k) continue;
    const em = $('em', label), on = touched.has(k) && err[k];
    input.setAttribute('aria-invalid', !!on);
    if (em) { em.id = 'err-' + k; input.setAttribute('aria-describedby', em.id); em.hidden = !on; em.textContent = on || ''; }
  }
  clearTimeout(shotTimer); shotTimer = setTimeout(showShot, file || !v.photo ? 0 : 350, v.photo);
  $('#phone-flag').innerHTML = flag(v.phone);
  $('#nights').textContent = err.to || plural(nights(v), 'ночь', 'ночи', 'ночей');
  $('#nights').classList.toggle('err', !!err.to);
  form.elements.to.setAttribute('aria-invalid', !!err.to);
  $('#save-btn').disabled = !dirty();
  $('#leave').hidden = true;
  return err;
}
$('#edit-open').onclick = () => { for (const k in booking) form.elements[k].value = booking[k]; broken = ''; file = booking.photo.startsWith('blob:') ? booking.photo : ''; if (file) form.elements.photo.value = ''; touched.clear(); check(); sheet.showModal(); $('.sheet-body', sheet).scrollTop = 0; };
form.oninput = check;
form.addEventListener('focusout', e => { if (e.target.name) { touched.add(e.target.name); const keep = !$('#leave').hidden; check(); $('#leave').hidden = !keep; } });
form.onsubmit = e => {
  e.preventDefault();
  Object.keys(booking).forEach(k => touched.add(k));
  const first = Object.keys(booking).find(k => check()[k]);
  if (first) return form.elements[first].focus();
  const v = read();
  booking = { ...v, price: price(v.price).toFixed(2) };
  renderBooking(); sheet.close(); toast('Изменения сохранены');
};
const leave = () => { if (dirty()) { $('#leave').hidden = false; $('[data-discard]').focus(); } else sheet.close(); };
sheet.addEventListener('cancel', e => { if (dirty() && $('#leave').hidden) { e.preventDefault(); leave(); } });
sheet.onclick = e => {
  if (e.target === sheet || e.target.closest('[data-close]')) leave();
  if (e.target.closest('[data-discard]')) sheet.close();
};

renderBooking(); renderMsgs(); setOnline(true); toEnd();
document.fonts?.ready.then(toEnd);

/* Переключатель темы в шапке */
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');
