/* Обновляет скилл после правок дизайна: node .claude/build-skill.js */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), skill = path.join(__dirname, 'skills', 'tg-miniapp-design');
for (const f of fs.readdirSync(root)) if (/\.(html|css|js|svg)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(skill, 'assets', f));
console.log(String(execFileSync(process.execPath, [path.join(skill, 'scripts', 'check.js'), path.join(skill, 'assets')])).trim());
const out = path.join(root, 'tg-miniapp-design.skill'), zip = out + '.zip';
execFileSync(path.join(process.env.SystemRoot || '', 'System32', 'tar.exe'), ['-a', '-cf', zip, '-C', path.dirname(skill), 'tg-miniapp-design']);
fs.rmSync(out, { force: true }); fs.renameSync(zip, out);
console.log('Готово: ' + path.basename(out));
