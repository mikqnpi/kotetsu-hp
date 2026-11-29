// F10 の案の絵を作り、ページを書き出す。repo の直下から：
//   node artifacts/v24-illust/f10/build-all.mjs            … 全案（f10/<id>.assets.json があるもの全部の絵 → build.mjs で全出力）
//   node artifacts/v24-illust/f10/build-all.mjs madobe     … その案だけ（絵は img/madobe-* と img/dims-madobe.json、ページは f10-madobe/index.html だけを書く）
//   node artifacts/v24-illust/f10/build-all.mjs madobe --no-img … 絵は作り直さず、ページだけ
// 絵の指定は f10/<id>.assets.json（tools/manifest.json と同じ形：images・anims）。キーは必ず「<id>-」で始める。
// 案ごとに別のファイルへ書くので、複数の案を同時に回してもぶつからない（tools/manifest.json・img/dims.json・ほかの案の出力は書かない）。
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const args = process.argv.slice(2);
const noImg = args.includes('--no-img');
const all = fs.readdirSync(here).filter((n) => /^[a-z][a-z0-9]*\.mjs$/.test(n) && !['shell.mjs'].includes(n)).map((n) => n.replace('.mjs', ''));
const ids = args.filter((a) => !a.startsWith('--'));
for (const id of ids) if (!all.includes(id)) { console.error('そんな案はない: ' + id); process.exit(2); }
const run = (cmd, argv, onFail) => { const r = spawnSync(cmd, argv, { stdio: 'inherit', cwd: path.join(root, '..', '..') }); if (r.status !== 0) { if (onFail) onFail(); console.error(`${cmd} が失敗した（${r.status}）`); process.exit(1); } };

for (const id of ids.length ? ids : all) {
  const spec = path.join(here, id + '.assets.json');
  if (noImg || !fs.existsSync(spec)) continue;
  // 作り直す前に、その案の古い絵を消す（キーをやめた絵が img/ に残らないように）
  for (const f of fs.readdirSync(path.join(root, 'img'))) if (f.startsWith(id + '-')) fs.unlinkSync(path.join(root, 'img', f));
  // 途中で失敗したら、消した絵を指す古い dims を残さない
  run('python', ['-X', 'utf8', path.join(root, 'tools', 'make-images.py'), '--manifest', spec, '--dims', `dims-${id}.json`, id + '-'], () => fs.rmSync(path.join(root, 'img', `dims-${id}.json`), { force: true }));
}
run('node', [path.join(root, 'build.mjs'), ...(ids.length ? ['--only', ids.map((i) => 'f10-' + i).join(',')] : [])]);
