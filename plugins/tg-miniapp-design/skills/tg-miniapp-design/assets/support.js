/* Поддержка — отдельный раздел. Период берём тот же, что на дашборде */
const dash = store.get('dash') || {};
let period = PERIODS[dash.period] ? dash.period : 'a';

const lasts = s => (s >= 60 ? Math.floor(s / 60) + ' мин ' : '') + (s % 60 ? s % 60 + ' с' : '');
const hours = m => Math.floor(m / 60) + ' ч' + (m % 60 ? ' ' + m % 60 + ' мин' : '');
const careRow = (icon, t, v) => `<div class="row">${ico(icon)}<span>${t}</span><b>${v}</b></div>`;
const careRows = c => careRow('ticket', 'Обработано тикетов', fmt(c.done)) + careRow('timer', 'Скорость ответа', lasts(c.speed)) + careRow('clock', 'В среднем в сутки', hours(c.day));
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
  $('#staff').textContent = AGENTS.length;
  $('#care').innerHTML = careRows(team());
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
/* Карточка сотрудника на странице открывает окно; крестик и фон закрывают его */
$('.stack').onclick = e => { const b = e.target.closest('[data-id]'); if (b) about(agentBy(b.dataset.id)); };
$('#agent-sheet').onclick = e => { if (e.target === e.currentTarget || e.target.closest('[data-shut]')) e.currentTarget.close(); };
/* Назад — туда, откуда открыли: с дашборда на дашборд, иначе на хаб */
if (new URLSearchParams(location.search).get('from') === 'dash') $('#back-link').href = 'dashboard.html';
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');
applyTheme();
renderCare();
