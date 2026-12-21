#!/usr/bin/env node
/* Проверка экрана на соответствие системе: node check.js <папка с html, css, js> */
const fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2] || '.');
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
const files = fs.readdirSync(dir).filter(f => /\.(html|css|js)$/.test(f)), bad = [];
const need = ['tokens.css', 'components.css', 'ui.js', 'theme.js'].filter(f => !files.includes(f));
if (need.length) { console.error('Нет файлов системы: ' + need.join(', ')); process.exit(1); }

const ui = read('ui.js'), tokens = read('tokens.css');
const icons = new Set([...ui.slice(ui.indexOf('const ICONS'), ui.indexOf('\n};')).matchAll(/^ {2}(\w+): '/gm)].map(m => m[1]));
const line = (s, i) => s.slice(0, i).split('\n').length;
const say = (f, s, i, t) => bad.push(`${f}:${line(s, i)}  ${t}`);

/* Обе темы описывают одни и те же цвета */
const [dark, light = ''] = tokens.split(':root[data-theme=light]');
const names = s => new Set([...s.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
for (const n of names(light)) if (!names(dark).has(n)) bad.push(`tokens.css  ${n} есть только в светлой теме`);

for (const f of files) {
  const s = read(f);
  if (f.endsWith('.html')) {
    const at = x => s.indexOf(x);
    if (at('theme.js') < 0 || at('theme.js') > at('tokens.css')) say(f, s, 0, 'theme.js должен стоять до tokens.css');
    if (at('tokens.css') < 0 || at('tokens.css') > at('components.css')) say(f, s, 0, 'tokens.css должен стоять до components.css');
    if (!s.includes('rel="icon"')) say(f, s, 0, 'нет значка вкладки favicon.svg');
    if (!s.includes('viewport-fit=cover')) say(f, s, 0, 'в viewport нет viewport-fit=cover');
    if (!/<html[^>]*\blang=/.test(s)) say(f, s, 0, 'у <html> нет атрибута lang');
    /* Кнопка-иконка (внутри только svg, без текста) должна иметь aria-label.
       Пустую кнопку без иконки пропускаем: её текст подставляет JS */
    for (const m of s.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
      const text = m[2].replace(/<[^>]+>/g, '').replace(/&[^;]+;/g, '').trim();
      if (/<svg/.test(m[2]) && !text && !/aria-label=/.test(m[1])) say(f, s, m.index, 'кнопка-иконка без aria-label');
    }
  }
  if (f.endsWith('.js') && f !== 'ui.js') for (const m of s.matchAll(/toLocaleTimeString|\.get(Hours|Minutes|Day|Date)\(/g)) say(f, s, m.index, 'местное время: нужен msk() или mskClock()');
  for (const m of s.matchAll(/\sid="([\w-]+)"/g)) if (icons.has(m[1])) say(f, s, m.index, `id="${m[1]}" совпадает с именем иконки`);
  for (const m of s.matchAll(/<use href="#([\w-]+)"|\bico\('([\w-]+)'/g)) if (!icons.has(m[1] || m[2])) say(f, s, m.index, `нет иконки «${m[1] || m[2]}» в ui.js`);
  if (!['tokens.css', 'theme.js'].includes(f)) {
    const css = f.endsWith('.html') ? (s.match(/<style>[\s\S]*?<\/style>/) || [''])[0] : f.endsWith('.css') ? s : '';
    css.split('\n').forEach(l => {
      if (/^\s*\.[A-Z]{2} \{/.test(l)) return; /* флаги */
      const m = l.match(/#[0-9a-f]{3,8}\b(?![^{]*\{)|\brgba?\(/i);
      if (m) say(f, s, s.indexOf(l), `цвет мимо токенов: ${l.trim().slice(0, 70)}`);
    });
    const local = names(s), all = names(tokens);
    for (const m of css.matchAll(/var\((--[\w-]+)/g)) if (!all.has(m[1]) && !local.has(m[1]) && !m[1].startsWith('--tg-')) say(f, s, s.indexOf(m[0]), `нет переменной ${m[1]}`);
  }
}
if (bad.length) { console.log(bad.join('\n') + `\n\nНайдено: ${bad.length}`); process.exit(1); }
console.log(`Порядок: проверено файлов ${files.length}, иконок ${icons.size}`);
