/* Панель управления — главный экран. Отсюда открываются все разделы и настройки */
$('#theme').onclick = () => setTheme(currentTheme() === 'light' ? 'dark' : 'light');

/* Уведомления о новых сообщениях хранятся локально, по умолчанию включены */
const notifyOn = () => { try { return localStorage.getItem('notify') !== '0'; } catch { return true; } };
function setNotify(v) { try { localStorage.setItem('notify', v ? '1' : '0'); } catch {} paintNotify(); }
function paintNotify() {
  const on = notifyOn();
  $('#notif-state').textContent = on ? 'Включены' : 'Выключены';
  $('#notify').setAttribute('aria-pressed', on);
  $('#notify-label').textContent = on ? 'Включены' : 'Выключены';
}

/* Выбор темы: те же значения, что и у кнопки в шапке */
const THEME_NAMES = { dark: 'Тёмная', light: 'Светлая' };
function paintTheme() {
  $('#theme-seg').innerHTML = Object.entries(THEME_NAMES).map(([k, t]) => `<button data-k="${k}" aria-pressed="${currentTheme() === k}">${t}</button>`).join('');
}
$('#theme-seg').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) { setTheme(k); paintTheme(); } };

const openSet = () => { paintTheme(); $('#set-sheet').showModal(); $('#set-sheet .sheet-body').scrollTop = 0; };
$('#open-set').onclick = openSet;
$('#open-notif').onclick = openSet;
$('#notify').onclick = () => setNotify(!notifyOn());
$('#set-sheet').onclick = e => { if (e.target === e.currentTarget || e.target.closest('[data-shut]')) $('#set-sheet').close(); };

paintNotify();
paintTheme();
