/* Тема. Подключается в <head> до стилей, чтобы страница не мигала.
   По умолчанию тёмная, пока человек не выбрал светлую */
const THEME_BG = { dark: '#15171f', light: '#f5f6fb' }; /* совпадает с --bg в tokens.css */
const tgApp = () => { const t = window.Telegram?.WebApp; return t?.initData ? t : null; };
function currentTheme() {
  let saved; try { saved = localStorage.getItem('theme'); } catch {}
  return THEME_BG[saved] ? saved : 'dark';
}
function applyTheme() {
  const t = currentTheme(), tg = tgApp();
  document.documentElement.dataset.theme = t;
  let m = document.querySelector('meta[name=theme-color]');
  if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); }
  m.content = THEME_BG[t];
  if (tg?.isVersionAtLeast('6.9')) { tg.setHeaderColor(THEME_BG[t]); tg.setBackgroundColor(THEME_BG[t]); }
  /* Кнопка показывает, что включится: солнце в тёмной теме, луна в светлой */
  const b = document.querySelector('#theme');
  if (b) { b.querySelector('use').setAttribute('href', t === 'dark' ? '#sun' : '#moon'); b.setAttribute('aria-label', t === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'); }
}
function setTheme(t) { try { localStorage.setItem('theme', t); } catch {} applyTheme(); }
applyTheme();
addEventListener('storage', applyTheme);
addEventListener('pageshow', applyTheme);
