// イラストギャラリーの絵を、sashimi-hp と同じ置き方にする（利用者の指示 2026-12-02「画像関係のアップロードとかは sashimi の方式と全部一緒にして」）。
//   node artifacts/v24-illust/tools/works-seed.mjs
// 置き場所：artifacts/v24-illust/assets/works/（ページからは ../assets/works/。sashimi-hp の patterns/<案>/ → ../assets/works/ と同じ）。
//   MiqEdit は差し替えた絵を、今の絵と同じフォルダに書く（HP_edit_web core/page-ops.mjs の image）。ここに置けば、アップロードもここに入る。
// 形：カードは <a href="大きい絵" data-zoom><img src="小さい絵"></a>。1 枚を 1 つのファイルで出す sashimi の初めの形は、140 枚では 1 ページ目が 3 倍重くなる（約 1MB → 2.9MB）。
//   そこで、sashimi の絵を MiqEdit で一度差し替えたあとと同じ形にする：表示は hp-<16進10桁>-s.webp、リンク先は hp-<16進10桁>.webp。
//   MiqEdit はこの名前の組だけを「小さい絵と大きい絵」と見なし、次の差し替えでもリンク先を一緒に書き換える（editor.js wholePicOf・page-ops.mjs の image）。
// 中身は img/ の縮小版をそのまま写す（作り直さない）：大きい絵＝いちばん大きい幅、小さい絵＝640 幅以下でいちばん大きいもの。
// 16 進は作品のキーから決める（何度流しても同じ名前）。結果の対応は tools/works-seed.json（build.mjs の作り直し --reset-illust が読む）。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dims = JSON.parse(fs.readFileSync(path.join(HERE, 'img', 'dims.json'), 'utf8'));
const keys = [...fs.readFileSync(path.join(HERE, 'build.mjs'), 'utf8').matchAll(/^  \{ key: '((?:g|gal)-[\w-]+)', sub: /gm)].map((m) => m[1]);
if (!keys.length) throw new Error('build.mjs の works が読めない');
const out = path.join(HERE, '..', '..', 'public', 'assets', 'works'); // v25（2026-12-03）で公式サイトの public/ に移した
fs.mkdirSync(out, { recursive: true });
const seed = {};
for (const key of keys) {
  const d = dims[key];
  if (!d) throw new Error(`img/dims.json に ${key} がない`);
  const big = d.files[d.files.length - 1];
  const small = d.files.filter((f) => f.w <= 640).at(-1);
  if (!small || !big.file.endsWith('.webp') || !small.file.endsWith('.webp')) throw new Error(`${key}：webp の縮小版がそろっていない`);
  const hex = crypto.createHash('sha1').update(`kotetsu-works:${key}`).digest('hex').slice(0, 10);
  fs.copyFileSync(path.join(HERE, 'img', big.file), path.join(out, `hp-${hex}.webp`));
  fs.copyFileSync(path.join(HERE, 'img', small.file), path.join(out, `hp-${hex}-s.webp`));
  seed[key] = { file: `hp-${hex}.webp`, small: `hp-${hex}-s.webp`, w: small.w, h: small.h };
}
if (new Set(Object.values(seed).map((s) => s.file)).size !== keys.length) throw new Error('16 進の名前がぶつかった');
fs.writeFileSync(path.join(HERE, 'tools', 'works-seed.json'), JSON.stringify(seed, null, 1) + '\n');
console.log(`works: ${keys.length} 枚 → assets/works/（${keys.length * 2} ファイル）`);
