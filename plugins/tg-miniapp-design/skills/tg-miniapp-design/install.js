#!/usr/bin/env node
/* Устанавливает дизайн-систему Telegram Mini App в проект.

   Использование:
     node install.js [target]              установить в target (по умолчанию: текущая папка)
     node install.js [target] --into app   куда класть страницы (по умолчанию app)
     node install.js [target] --check       только показать, чего нет или что отличается
     node install.js [target] --force       перезаписать файлы, отличающиеся от набора

   Что делает:
   - копирует базу системы и эталонные страницы из assets/ в <target>/<into>;
   - копирует линтер scripts/check.js в <target>/tools/tgmini-lint.js;
   - совпадающий файл пропускает; отличающийся НЕ перезаписывает (CONFLICT), пока нет --force;
   - в .gitignore дописывает недостающие строки.
   Сам плагин скилла включается отдельно (см. SKILL.md, «Шаг 0»).
   Код выхода: 0 — ок, 1 — остались конфликты (или --check нашёл отличия). */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const ASSETS = path.join(ROOT, 'assets');
const LINT = path.join(ROOT, 'scripts', 'check.js');

const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const FORCE = args.includes('--force');
const intoAt = args.indexOf('--into');
const INTO = intoAt >= 0 && args[intoAt + 1] ? args[intoAt + 1] : 'app';

const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--into') { i++; continue; }
  if (!args[i].startsWith('--')) positional.push(args[i]);
}
const TARGET = path.resolve(positional[0] || process.cwd());
const GITIGNORE_ADD = ['*.skill', 'node_modules/'];

const files = fs.readdirSync(ASSETS).map((name) => ({ src: path.join(ASSETS, name), rel: path.posix.join(INTO, name) }));
files.push({ src: LINT, rel: 'tools/tgmini-lint.js' });

const done = { copied: [], same: [], conflicts: [], gitignore: false };
for (const f of files) {
  const dst = path.join(TARGET, f.rel);
  const kit = fs.readFileSync(f.src);
  if (!fs.existsSync(dst)) {
    done.copied.push(f.rel);
    if (!CHECK) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, kit); }
    continue;
  }
  const cur = fs.readFileSync(dst);
  if (cur.equals(kit)) { done.same.push(f.rel); continue; }
  if (FORCE) { done.copied.push(f.rel + ' (перезаписан)'); if (!CHECK) fs.writeFileSync(dst, kit); }
  else done.conflicts.push(f.rel);
}

const gi = path.join(TARGET, '.gitignore');
if (fs.existsSync(gi)) {
  const have = new Set(fs.readFileSync(gi, 'utf8').split(/\r?\n/));
  const add = GITIGNORE_ADD.filter((l) => !have.has(l));
  if (add.length) { done.gitignore = true; if (!CHECK) fs.appendFileSync(gi, '\n' + add.join('\n') + '\n'); }
}

const show = (t, a, max = 24) => a.length && console.log(`${t} (${a.length}):\n  ` + a.slice(0, max).join('\n  ') + (a.length > max ? `\n  … +${a.length - max}` : ''));
console.log(`${CHECK ? 'проверка' : 'установка'}: ${TARGET} (страницы → ${INTO}/)`);
show(CHECK ? 'не хватает' : 'скопировано', done.copied);
console.log(`совпадает: ${done.same.length}` + (done.gitignore ? ' · .gitignore дополнен' : ''));
show('CONFLICTS — отличаются от набора, оставлены как есть (сравни, при нужде перезапусти с --force)', done.conflicts, 50);
process.exit(done.conflicts.length || (CHECK && done.copied.length) ? 1 : 0);
