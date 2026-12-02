// v24 イラスト差し替え案（デザインの見本）。v23 C「オーダー票」の完成 HTML に、本物の素材を差し込んで 3 案を作る。
//   node artifacts/v24-illust/build.mjs   （先に tools/make-images.py で img/ を作る）
//   A 看板娘   … 見本の人物・ロゴ・額縁・イラスト一覧を本物にするだけ（最小）
//   B SD店員   … A ＋ ベクターの小物の一部を SD・スタンプに替え、SD が店員として各節に立つ
//   C ギャラリー … A ＋ イラストギャラリーを縦横比そのままの石垣並べ＋拡大表示（yejji.net の works と同じ考え方）
//   D TOP 2 案 … C の上で #top（ファーストビュー）だけを作り替える。d-hero1 看板娘／d-hero2 本日のスペシャル
// 見本なので v23 のコードは変えない。置き換え先が見つからなければ止める。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fBuild } from './f-wanko.mjs';
import { f2Build } from './f2-wanko.mjs';
import { f3Build } from './f3-wanko.mjs';
import { f4Build } from './f4-wanko.mjs';
import { f5Build, f5bPlan } from './f5-wanko.mjs';
import { planBuild } from './f10/shell.mjs';
import { f6Plan, f6bPlan, f6bFinish } from './f6-wanko.mjs';
import { f7Plan, f7bPlan, f7Finish, f7bFinish } from './f7-wanko.mjs';
import { illustTags } from './illust-tags.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = fs.readFileSync(path.join(here, '../v23/order-c/index.html'), 'utf8');
const dims = JSON.parse(fs.readFileSync(path.join(here, 'img/dims.json'), 'utf8'));
// f10 の各案の絵は img/dims-<案の id>.json に分けてある（案ごとに別のファイルへ書くので、並行で作ってもぶつからない）。キーが重なったら止める
// node build.mjs --only f10-madobe,f5-wanko … 指定した出力だけを書く。f10 の案を指定したときは、その案の dims と mjs だけを読む（ほかの案が作業の途中でも巻きこまれない）
const onlyAt = process.argv.indexOf('--only');
if (onlyAt >= 0 && !process.argv[onlyAt + 1]) throw new Error('--only の後に、出力の名前をカンマ区切りで渡す（例：--only f10-madobe）');
const only = onlyAt >= 0 ? process.argv[onlyAt + 1].split(',') : null;
const wantPlan = (id) => !only || only.includes('f10-' + id);
// 絵を借りる案：お出迎え2（omukae2）は、お出迎えの絵（omukae-kote）をそのまま使う（自分の絵は持たない）
const dimsFrom = { omukae: ['omukae2'] };
const wantDims = (id) => wantPlan(id) || (dimsFrom[id] || []).some(wantPlan);
for (const f of fs.readdirSync(path.join(here, 'img')).filter((n) => /^dims-[a-z0-9]+\.json$/.test(n) && wantDims(n.slice(5, -5))).sort()) {
  for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(path.join(here, 'img', f), 'utf8')))) { if (dims[k]) throw new Error(`絵のキーが重なっている: ${k}（${f}）`); dims[k] = v; }
}
const IMG = '../img/';

function swap(html, re, to, what) {
  if (!re.test(html)) throw new Error('not found: ' + what);
  re.lastIndex = 0; // g 付きの正規表現でも先頭から置き換える
  return html.replace(re, typeof to === 'function' ? to : () => to);
}

/** srcset 付きの <img>。表示幅(sizes)に合う縮小版をブラウザが選ぶ。width/height で場所を先に取る */
function img(key, { sizes, alt = '', eager = false, cls = '', max } = {}) {
  const d = dims[key];
  if (!d) throw new Error('no image: ' + key);
  const files = d.files.filter((f, i, a) => a.findIndex((g) => g.w === f.w) === i && (!max || f.w <= max));
  const big = files[files.length - 1];
  const mid = files[Math.min(1, files.length - 1)];
  const load = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<img${cls ? ` class="${cls}"` : ''} src="${IMG}${mid.file}" srcset="${files.map((f) => `${IMG}${f.file} ${f.w}w`).join(', ')}" sizes="${sizes}" width="${big.w}" height="${big.h}" alt="${alt}" ${load} decoding="async">`;
}
const full = (key) => IMG + dims[key].files[dims[key].files.length - 1].file;

// ------------------------------------------------------------ イラスト（題はファイル名から分かることだけ。制作者は確認待ち）
const CREDIT = '制作者名（確認中）';
const works = [ // 題はすべて仮題（ファイル名から分かることだけ）。本番は制作者・依頼主に確かめて付ける
  { key: 'g-cafe', sub: 'single', title: 'カフェ' },
  { key: 'g-autumn', sub: 'single', title: '秋服' },
  { key: 'g-park', sub: 'single', title: '一枚絵' },
  { key: 'g-hoodie', sub: 'single', title: 'パーカー' },
  { key: 'g-ferris', sub: 'single', title: '観覧車' },
  { key: 'g-dusk', sub: 'single', title: '夕暮れ' },
  { key: 'g-fluffy', sub: 'single', title: 'ふわもこ' },
  { key: 'g-sofa', sub: 'single', title: 'ソファ' },
  { key: 'g-sd-stand', sub: 'sd', title: 'SDこてつ' },
  { key: 'g-coaster', sub: 'sd', title: 'コースター' },
  { key: 'g-sd-cake', sub: 'sd', title: 'SDこてつ ケーキ' },
  { key: 'g-sd-coffee', sub: 'sd', title: 'SDこてつ コーヒー' },
  { key: 'g-sd-book', sub: 'sd', title: 'SDこてつ 読書' },
  { key: 'g-sd-tea', sub: 'sd', title: 'SDこてつ 紅茶' },
  { key: 'g-sd-rest', sub: 'sd', title: 'SDこてつ ひと休み' },
  { key: 'g-sd-choco', sub: 'sd', title: 'SDこてつ 板チョコ' },
  { key: 'g-xmas', sub: 'season', title: 'クリスマス' },
  { key: 'g-newyear', sub: 'season', title: '新年 着物' },
  { key: 'g-valentine', sub: 'season', title: 'バレンタイン' },
  { key: 'g-easter', sub: 'season', title: 'イースター' },
  { key: 'g-yukata', sub: 'season', title: '浴衣' },
  { key: 'g-5th', sub: 'season', title: '5周年' },
  // 2026-12-02：素材（一枚絵まとめ・SDまとめ・透過まとめ）のこてつの絵をすべて足す（同じ絵の差分・縮小・透かし版は 1 枚。別キャラ・下着のような衣装や胸元が主役の絵は入れない）
  { key: 'gal-001', sub: 'single', title: 'パステル' },
  { key: 'gal-002', sub: 'single', title: 'スマホ' },
  { key: 'gal-003', sub: 'single', title: 'おやつ' },
  { key: 'gal-004', sub: 'single', title: 'マグカップ' },
  { key: 'gal-005', sub: 'single', title: 'お引っ越し' },
  { key: 'gal-006', sub: 'single', title: 'おべんきょう' },
  { key: 'gal-007', sub: 'single', title: '大剣' },
  { key: 'gal-008', sub: 'single', title: 'のびー' },
  { key: 'gal-009', sub: 'single', title: 'ピンクのパーカー' },
  { key: 'gal-010', sub: 'single', title: 'グラフィティ' },
  { key: 'gal-011', sub: 'single', title: '軍服' },
  { key: 'gal-012', sub: 'single', title: 'ハートの椅子' },
  { key: 'gal-013', sub: 'single', title: '白T' },
  { key: 'gal-014', sub: 'single', title: 'くまと窓辺' },
  { key: 'gal-015', sub: 'single', title: '頬づえ' },
  { key: 'gal-016', sub: 'single', title: '赤い部屋' },
  { key: 'gal-017', sub: 'single', title: 'みかん' },
  { key: 'gal-018', sub: 'single', title: 'うたたね' },
  { key: 'gal-019', sub: 'single', title: 'ごろごろ' },
  { key: 'gal-020', sub: 'single', title: '朝' },
  { key: 'gal-021', sub: 'single', title: 'おはよう' },
  { key: 'gal-022', sub: 'single', title: 'ノイズ' },
  { key: 'gal-023', sub: 'single', title: '黒の衣装' },
  { key: 'gal-024', sub: 'single', title: '和柄' },
  { key: 'gal-025', sub: 'single', title: 'マイク' },
  { key: 'gal-026', sub: 'single', title: 'ねそべり' },
  { key: 'gal-027', sub: 'single', title: 'くまのぬいぐるみ' },
  { key: 'gal-028', sub: 'single', title: 'ささやき' },
  { key: 'gal-029', sub: 'single', title: 'おやすみ' },
  { key: 'gal-030', sub: 'single', title: 'マフラー' },
  { key: 'gal-031', sub: 'single', title: '甘やかし' },
  { key: 'gal-032', sub: 'single', title: 'ハート' },
  { key: 'gal-033', sub: 'single', title: 'パーカーでごろん' },
  { key: 'gal-034', sub: 'single', title: 'しっぽ' },
  { key: 'gal-035', sub: 'sd', title: 'いただきます' },
  { key: 'gal-036', sub: 'sd', title: 'ばぶっ' },
  { key: 'gal-037', sub: 'sd', title: 'セーラー' },
  { key: 'gal-038', sub: 'sd', title: 'メイド' },
  { key: 'gal-039', sub: 'sd', title: 'すわりこみ' },
  { key: 'gal-040', sub: 'sd', title: 'やっほー' },
  { key: 'gal-041', sub: 'sd', title: '白い札' },
  { key: 'gal-042', sub: 'sd', title: 'くまのフード' },
  { key: 'gal-043', sub: 'sd', title: 'またね' },
  { key: 'gal-044', sub: 'sd', title: 'コーヒーを淹れる' },
  { key: 'gal-045', sub: 'sd', title: 'かぼちゃ' },
  { key: 'gal-046', sub: 'sd', title: 'ごろん' },
  { key: 'gal-047', sub: 'sd', title: 'おかえりなさいませ' },
  { key: 'gal-048', sub: 'sd', title: '歌う' },
  { key: 'gal-049', sub: 'sd', title: 'まったり' },
  { key: 'gal-050', sub: 'sd', title: '癒し' },
  { key: 'gal-051', sub: 'sd', title: 'こんにちは' },
  { key: 'gal-052', sub: 'sd', title: 'きをつけ' },
  { key: 'gal-053', sub: 'sd', title: 'ばんざい' },
  { key: 'gal-054', sub: 'sd', title: 'ぎゅっ' },
  { key: 'gal-055', sub: 'sd', title: 'せんせい' },
  { key: 'gal-056', sub: 'sd', title: 'あつあつコーヒー' },
  { key: 'gal-057', sub: 'sd', title: 'ドリンク' },
  { key: 'gal-058', sub: 'sd', title: 'ケーキとドレス' },
  { key: 'gal-059', sub: 'sd', title: 'トースト' },
  { key: 'gal-060', sub: 'sd', title: 'カレー' },
  { key: 'gal-061', sub: 'sd', title: 'グッズ①' },
  { key: 'gal-062', sub: 'sd', title: 'グッズ②' },
  { key: 'gal-063', sub: 'sd', title: 'スツール' },
  { key: 'gal-064', sub: 'sd', title: 'コースターB' },
  { key: 'gal-065', sub: 'sd', title: '王さま' },
  { key: 'gal-066', sub: 'sd', title: 'メイドのお茶会' },
  { key: 'gal-067', sub: 'sd', title: 'コーヒー豆' },
  { key: 'gal-068', sub: 'sd', title: 'ホラー' },
  { key: 'gal-069', sub: 'sd', title: 'ふりむき' },
  { key: 'gal-070', sub: 'sd', title: 'ゴシック' },
  { key: 'gal-071', sub: 'sd', title: 'ソーダ' },
  { key: 'gal-072', sub: 'sd', title: 'フォーク' },
  { key: 'gal-073', sub: 'sd', title: 'ロールケーキ' },
  { key: 'gal-074', sub: 'sd', title: 'ちびこてつ' },
  { key: 'gal-075', sub: 'sd', title: 'マスコット' },
  { key: 'gal-076', sub: 'season', title: '雪の日' },
  { key: 'gal-077', sub: 'season', title: '2周年ライブ' },
  { key: 'gal-078', sub: 'season', title: 'ハロウィン 吸血鬼' },
  { key: 'gal-079', sub: 'season', title: 'クリスマス2' },
  { key: 'gal-080', sub: 'season', title: '水着' },
  { key: 'gal-081', sub: 'season', title: '海' },
  { key: 'gal-082', sub: 'season', title: '魔女' },
  { key: 'gal-083', sub: 'season', title: 'おみくじ' },
  { key: 'gal-084', sub: 'season', title: 'イースターのかご' },
  { key: 'gal-085', sub: 'season', title: '絵馬' },
  { key: 'gal-086', sub: 'season', title: '夏の日' },
  { key: 'gal-087', sub: 'season', title: '小悪魔' },
  { key: 'gal-088', sub: 'stand', title: 'おいでー' },
  { key: 'gal-089', sub: 'stand', title: '2周年衣装' },
  { key: 'gal-090', sub: 'stand', title: 'オフショルダー' },
  { key: 'gal-091', sub: 'stand', title: 'FPS' },
  { key: 'gal-092', sub: 'stand', title: 'ナース' },
  { key: 'gal-093', sub: 'stand', title: 'ジャケット' },
  { key: 'gal-094', sub: 'stand', title: 'Tシャツ' },
  { key: 'gal-095', sub: 'stand', title: 'パーカーとワンピース' },
  { key: 'gal-096', sub: 'stand', title: 'メイド服' },
  { key: 'gal-097', sub: 'stand', title: '普段着' },
  { key: 'gal-098', sub: 'stand', title: 'クロップトップ' },
  { key: 'gal-099', sub: 'stand', title: 'ジャンプ' },
  { key: 'gal-100', sub: 'stand', title: '冒険者' },
  { key: 'gal-101', sub: 'stand', title: '配達' },
  { key: 'gal-102', sub: 'stand', title: 'パーカー' },
  { key: 'gal-103', sub: 'stand', title: 'ヴァンパイア' },
  { key: 'gal-104', sub: 'stand', title: 'ビルダー' },
  { key: 'gal-105', sub: 'stand', title: 'トレーナー' },
  { key: 'gal-106', sub: 'stand', title: 'ハンター' },
  { key: 'gal-107', sub: 'stand', title: 'ハンター2' },
  { key: 'gal-108', sub: 'stand', title: '錬金術師' },
  { key: 'gal-109', sub: 'stand', title: '魔法少女' },
  { key: 'gal-110', sub: 'stand', title: 'フリル' },
  { key: 'gal-111', sub: 'stand', title: 'ハートの風船' },
  { key: 'gal-112', sub: 'stand', title: 'スーツ' },
  { key: 'gal-113', sub: 'stand', title: 'うさみみフード' },
  { key: 'gal-114', sub: 'stand', title: '牧場' },
  { key: 'gal-115', sub: 'stand', title: 'サンタ' },
  { key: 'gal-116', sub: 'stand', title: '振袖' },
  { key: 'gal-117', sub: 'stand', title: '赤ずきん' },
  { key: 'gal-118', sub: 'stand', title: '剣士' },
];
const subs = [
  { key: 'single', label: '一枚絵' },
  { key: 'sd', label: 'SDイラスト' },
  { key: 'season', label: '季節・イベントイラスト' },
  { key: 'stand', label: '立ち絵' },
];
const q = (w, s) => [w.title, s.label, 'イラストギャラリー', CREDIT].join(' ').normalize('NFKC').toLowerCase();
const credit = `<p class="acr"><span class="acr-k">イラスト</span><span>${CREDIT}</span></p>`;
const panelHead = `<div class="oc-panel" id="illust" data-panel="illust" data-label="イラストギャラリー" data-flavor="blueberry">
  <h3 class="oc-ph"><svg class="arc-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 4.8l4.7 4.7-8.6 8.6-4.7-4.7z"/><path d="M5.9 13.4l-1.6 6.3 6.3-1.6"/><path d="M13 6.3l4.7 4.7"/></svg><span>イラストギャラリー</span></h3>
  <nav class="oc-mchips" aria-label="イラストギャラリーの小カテゴリー"><a class="oc-mc" href="#illust" data-go="illust">すべて</a>${subs.map((s) => `<a class="oc-mc" href="#illust-${s.key}" data-go="illust-${s.key}">${s.label}</a>`).join('')}</nav>`;

// A・B：v23 C と同じ伝票の行。左の正方形に本物の絵（96px の枠 → 200w を選ばせる）
function illustRows() {
  const groups = subs.map((s) => `<section class="oc-group" id="illust-${s.key}" data-group="illust-${s.key}" data-label="${s.label}">
  <h4 class="oc-gh"><span>${s.label}</span></h4>
  <ol class="oc-list">
${works.filter((w) => w.sub === s.key).map((w) => `<li class="oc-row oc-il" data-item data-q="${q(w, s)}" data-flavor="blueberry"><div class="oc-a">
  <span class="oc-th"><span class="aill" role="img" aria-label="${w.title}">${img(w.key, { sizes: '(max-width:767px) 172px, 200px', max: 640 })}</span></span>
  <span class="oc-tx"><span class="oc-chips"><span class="oc-chip">イラスト</span><span class="oc-sub">${s.label}</span></span><span class="oc-t clamp2" data-work-title>${w.title}</span>${credit}</span>
</div></li>`).join('\n')}
  </ol>
</section>`).join('\n');
  return `${panelHead}\n${groups}\n</div>\n`;
}

// C：縦横比をそのまま保つ石垣並べ。押すと大きい絵（1600w）をその時だけ読む
function illustWall() {
  const groups = subs.map((s) => `<section class="oc-group" id="illust-${s.key}" data-group="illust-${s.key}" data-label="${s.label}">
  <h4 class="oc-gh"><span>${s.label}</span></h4>
  <ul class="gw">
${works.filter((w) => w.sub === s.key).map((w) => `<li class="gw-it" data-item data-q="${q(w, s)}">
  <button type="button" class="gw-b" data-full="${full(w.key)}" data-title="${w.title}" style="aspect-ratio:${dims[w.key].ratio}"${dims[w.key].alpha ? ' data-alpha' : ''}>${img(w.key, { sizes: '(max-width:767px) 45vw, 240px', max: 640 })}<span class="gw-z" aria-hidden="true">＋</span><span class="sr">${w.title}を大きく見る</span></button>
  <p class="gw-t">${w.title}</p>${credit}
</li>`).join('\n')}
  </ul>
</section>`).join('\n');
  return `${panelHead}\n${groups}\n</div>\n`;
}

const wallCSS = `
.gw{list-style:none;margin:0;padding:0;columns:3 200px;column-gap:16px}
.gw-it{break-inside:avoid;margin:0 0 20px;padding:10px 10px 8px;background:#fffdf8;border:2px solid rgba(90,58,44,.25);border-radius:6px;box-shadow:0 4px 0 rgba(90,58,44,.1)}
.gw-it:nth-child(3n+1){transform:rotate(-.6deg)}.gw-it:nth-child(3n+2){transform:rotate(.5deg)}
.gw-b{position:relative;display:block;width:100%;padding:0;border:0;border-radius:3px;overflow:hidden;cursor:zoom-in;background:var(--paper-2)}
.gw-b[data-alpha]{background:radial-gradient(circle,rgba(255,255,255,.8) 2px,transparent 2.5px) 0 0/16px 16px,#ece5f7}
.gw-b img{display:block;width:100%;height:100%;object-fit:contain;transition:opacity .4s}
.js .gw-b img{opacity:0}
.gw-b img.is-in{opacity:1}
.gw-z{position:absolute;right:8px;bottom:8px;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:rgba(255,253,248,.92);color:var(--cocoa);font-weight:700;box-shadow:0 2px 0 rgba(90,58,44,.2)}
.gw-b:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
.gw-t{margin:8px 2px 0;font:500 15px/1.5 var(--f-body);color:var(--cocoa)}
.gw-it .acr{margin:2px 2px 0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.lb{max-width:min(92vw,1100px);max-height:92vh;padding:0;border:0;background:transparent;overflow:visible}
.lb::backdrop{background:rgba(43,28,33,.82)}
.lb img{display:block;max-width:100%;max-height:calc(86vh - 56px);width:auto;height:auto;margin:auto;border-radius:6px;background:#fffdf8}
.lb p{margin:10px 0 0;text-align:center;color:#fff4ec;font:500 16px/1.5 var(--f-body)}
.lb button{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;border-radius:50%;background:#fffdf8;color:var(--cocoa);font-size:22px;cursor:pointer}
@media (max-width:767px){.gw{columns:2 140px;column-gap:12px}.gw-it{padding:6px 6px 6px}.gw-t{font-size:14px}}
@media (prefers-reduced-motion:reduce){.gw-b img{transition:none}.gw-it{transform:none!important}}`;
const wallJS = `(()=>{const d=document.createElement('dialog');d.className='lb';d.setAttribute('aria-label','イラストを大きく見る');d.innerHTML='<button type="button" aria-label="閉じる">×</button><img alt=""><p></p>';document.body.append(d);
const im=d.querySelector('img'),p=d.querySelector('p');d.querySelector('button').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
document.querySelectorAll('.gw-b').forEach(b=>{const i=b.querySelector('img');const on=()=>i.classList.add('is-in');i.complete?on():(i.addEventListener('load',on),i.addEventListener('error',on));
b.addEventListener('click',()=>{im.removeAttribute('src');im.src=b.dataset.full;im.alt=b.dataset.title;p.textContent=b.dataset.title;d.showModal()})});})();`;

// ------------------------------------------------------------ 共通（A・B・C）
// 窓の立ち絵：窓いっぱいに立たせ、下は窓の内枠で切る（腿の切り口が窓台にはみ出していた）
const figWin = (alt) => `<div class="wp fig" style="--x:246;--y:66;--w:302;--h:370"><figure class="kv-slot fig-slot real-fig in-win">${img('hero', { sizes: '(max-width:620px) 52vw, 302px', alt, eager: true })}</figure></div>`;
const figWindow = figWin('こてつ');
function common(html, { profileKey = 'profile', fig = figWindow, tag = true, profAlt = 'こてつ' } = {}) {
  // 店先の窓：見本の人物 → 立ち絵。最初に見える絵なので先に読む
  html = swap(html, /<div class="wp fig"[^>]*><figure class="kv-slot fig-slot"[\s\S]*?<\/figure><\/div>/, fig, 'hero figure');
  // 看板の名前：手書き風の文字 → ロゴ（読み上げは「こてつ」のまま）
  html = swap(html, /<h1 data-overlap-ok>こてつ<\/h1>/, `<h1 data-overlap-ok class="h1-logo">${img('logo', { sizes: '(max-width:767px) 70vw, 360px', alt: 'こてつ', eager: true })}${tag ? '<span class="logo-tag" aria-hidden="true">ロゴは仮</span>' : ''}</h1>`, 'h1');
  // こてつについて：額縁の中
  html = swap(html, /(<div class="fr-slot">)<figure class="kv-slot "[\s\S]*?<\/figure>/, (m, open) => `${open}<figure class="kv-slot real-fr${profileKey === 'sd-stand' ? ' is-sd' : ''}">${img(profileKey, { sizes: '(max-width:767px) 60vw, 260px', alt: profAlt })}</figure>`, 'profile frame');
  return html;
}
const commonCSS = `
.real-fig,.real-fr{display:flex;align-items:flex-end;justify-content:center}
.real-fig img{width:100%;height:100%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 6px 0 rgba(90,58,44,.18))}
.real-fig.in-win{clip-path:inset(-60px -60px 0 -60px)}
.real-fr{background:#fffdf8}
.real-fr img{width:100%;height:100%;object-fit:contain;object-position:50% 100%;padding:12px 8px 0}
.real-fr{background:radial-gradient(circle,rgba(232,93,117,.12) 2px,transparent 2.5px) 0 0/18px 18px,#fff8f1}
.real-fr.is-sd{background:radial-gradient(circle,rgba(232,93,117,.14) 2px,transparent 2.5px) 0 0/18px 18px,#fff8f1}
.real-fr.is-sd img{object-fit:contain;object-position:50% 100%;padding:10px 6px 0}
.h1-logo{margin:0;line-height:0}
.h1-logo img{display:block;width:86%;height:auto;margin:0 auto;filter:drop-shadow(0 4px 0 rgba(90,58,44,.15))}
.h1wrap:has(.h1-logo) .scrib{display:none}
.h1-logo{position:relative}.logo-tag{position:absolute;right:2%;top:-6px;padding:2px 8px;border-radius:4px;background:#5a3a2c;color:#fff;font:500 11px/1.4 system-ui;letter-spacing:.04em}
.aill>img{object-fit:cover}`;

// ------------------------------------------------------------ B：SD とスタンプを店員として立たせる
function staff(html) {
  // テーブルのラテ → コーヒーのパッケージ絵（SD つき）
  html = swap(html, /<svg class="d tp" viewBox="2 21 160 97" data-decor data-name="latte-cup"[\s\S]*?<\/svg>/, `<span class="tp st-coffee" style="--x:24;--y:4;--w:190">${img('s-coffee', { sizes: '180px' })}</span>`, 'latte');
  html = swap(html, /<svg class="d steam tp"[\s\S]*?<\/svg>/, '', 'steam');
  html = swap(html, /<svg class="d tp"[^>]*data-name="cookie-jar"[\s\S]*?<\/svg>/, '', 'cookie jar');
  // 足元の水のお皿 → いらっしゃいのスタンプ
  html = swap(html, /<svg class="d fl f-bowl"[\s\S]*?<\/svg>/, `<span class="fl f-bowl st-welcome">${img('s-welcome', { sizes: '140px', alt: '' })}</span>`, 'water bowl');
  // PICK UP の見出しの右に、ケーキの SD
  html = swap(html, /(<h2 class="op-h">[\s\S]*?<\/h2>)/, (m, h2) => `<div class="op-hw">${h2}<span class="st-cake">${img('s-cake', { sizes: '120px' })}</span></div>`, 'pick heading');
  // おしながきの黒板の右下に、紅茶の SD（黒板は追従して中がスクロールするので、枠の外には出さない）
  html = swap(html, /(<div class="oc-board">)/, (m, open) => `${open}<span class="st-tea">${img('s-tea', { sizes: '110px' })}</span>`, 'oc-board');
  // お仕事のご依頼：呼び鈴 → スーツの SD
  html = swap(html, /<svg class="d bl-bell"[\s\S]*?<\/svg>/, `<span class="st-work">${img('s-work', { sizes: '140px' })}</span>`, 'service bell');
  // レシートの外：骨 → おつこてのスタンプ
  html = swap(html, /<svg class="d fp fp1"[\s\S]*?<\/svg>/, `<span class="fp fp1 st-otsu">${img('s-otsu', { sizes: '120px' })}</span>`, 'footer bone');
  return html;
}
const staffCSS = `
.st-coffee img,.st-welcome img,.st-cake img,.st-tea img,.st-work img,.st-otsu img{display:block;width:100%;height:auto}
.st-coffee{position:absolute;filter:drop-shadow(0 5px 0 rgba(90,58,44,.14))}
.st-welcome{display:block;width:clamp(96px,9vw,140px);border-radius:50%;overflow:hidden;background:#fffdf8;border:4px solid #fffdf8;box-shadow:0 0 0 2.5px #5a3a2c,0 5px 0 rgba(90,58,44,.2);transform:rotate(-4deg)}
.op-hw{position:relative}
.st-cake{position:absolute;right:max(0px,calc(50% - 330px));top:-58px;width:110px;filter:drop-shadow(0 4px 0 rgba(0,0,0,.25))}
.st-tea{position:absolute;right:6px;bottom:4px;width:60px;pointer-events:none;filter:drop-shadow(0 3px 0 rgba(0,0,0,.25))}
.st-work{position:absolute;left:44px;bottom:8px;width:128px;filter:drop-shadow(0 5px 0 rgba(90,58,44,.18))}
.st-otsu{display:block;position:absolute;width:110px;height:auto;border-radius:14px;overflow:hidden;transform:rotate(-8deg);box-shadow:0 0 0 4px #fff,0 6px 0 rgba(0,0,0,.25)}
@media (max-width:1023px){.st-tea{display:none}}
@media (max-width:767px){.st-cake{width:60px;top:-26px;right:0}.st-work{width:100px;left:56px}.st-otsu{width:80px}}`;

// ------------------------------------------------------------ D：TOP（#top のファーストビュー）2 案。どちらも C の上に載せる
function topClass(html, cls) { return swap(html, /<section id="top">/, `<section id="top" class="${cls}">`, 'top section'); }

// H1 看板娘：等身の立ち絵（アクスタ用等身）が窓から大きくはみ出し、手が日よけに掛かる。箱の位置は CSS（.tv1 .fig）で幅ごとに決める
const figHero1 = `<div class="wp fig"><figure class="kv-slot fig-slot real-fig">${img('hero1', { sizes: '(max-width:620px) 78vw, (max-width:999px) 492px, 400px', alt: 'こてつ', eager: true })}</figure></div>`;
const hero1CSS = `
.tv1 .stage{z-index:4}
.tv1 .win{z-index:2}
.tv1 .fig{--x:176;--y:-116;--w:400;--h:748}
.tv1 .greet,.tv1 .sp-only,.tv1 .pl-plant{display:none}
@media (min-width:1000px){.tv1 .props{display:none}.tv1 .nook{margin-top:20px}.tv1 .board{max-width:330px}}
@media (max-width:999px){
.tv1{--ww:min(100vw - 32px,588px)}
.tv1 .fig{--x:84;--y:-36;--w:492;--h:920}
.tv1 .win{order:1;margin:8px 0 calc(var(--ww)*.71)}
.tv1 .pots{display:none}
.tv1 .sign{position:absolute;z-index:3;left:4px;top:-52px;width:92px;margin:0}.tv1 .sign-art{width:92px}
.tv1 .h1wrap{order:2;z-index:3;align-self:flex-start;width:calc(var(--ww)*.88);max-width:none;margin-top:calc(var(--ww)*-.36);padding:0}
.tv1 .logo-tag{right:auto;left:0;top:14%}
.tv1 .ribbon{order:3;margin-top:10px}
.tv1 .catch{order:4;margin-top:18px}
}`;

// H2 本日のスペシャル：カフェの一枚絵を木枠の大窓にして真ん中に置き、左に看板とロゴの札、右に黒板メニューを重ねる
function hero2(html) {
  const part = (re, what) => { const m = html.match(re); if (!m) throw new Error('not found: ' + what); return m[0]; };
  const sign = part(/<div class="sign" data-sway>[\s\S]*?<\/div>(?=<p class="catch">)/, 'sign');
  const catchP = part(/<p class="catch">[\s\S]*?<\/p>(?=<a class="ribbon)/, 'catch');
  const ribbon = part(/<a class="ribbon onsvg"[\s\S]*?<\/a>(?=<div class="props">)/, 'ribbon');
  const h1 = part(/<div class="h1wrap">[\s\S]*?<\/div>(?=<div class="board">)/, 'h1wrap');
  const board = part(/<div class="board">[\s\S]*?<\/div>(?=<\/div>\s*<\/div>\s*<div class="floor">)/, 'board');
  const pc = dims['g-cafe'].files.filter((f) => f.w >= 640), sp = dims['hero2-sp'].files;
  const set = (a) => a.map((f) => `${IMG}${f.file} ${f.w}w`).join(', ');
  // スマホは人物を中心に縦に切った別の絵（PC の縮小版にしない）。<picture> なので読むのはどちらか 1 枚
  const kv = `<picture><source media="(max-width:999px)" srcset="${set(sp)}" sizes="(max-width:552px) calc(100vw - 44px), 508px" width="${sp[sp.length - 1].w}" height="${sp[sp.length - 1].h}"><img src="${IMG}${pc[0].file}" srcset="${set(pc)}" sizes="(max-width:1376px) calc(100vw - 356px), 1020px" width="${pc[pc.length - 1].w}" height="${pc[pc.length - 1].h}" alt="カフェの制服で迎えるこてつ" loading="eager" fetchpriority="high" decoding="async"></picture>`;
  return swap(html, /<div class="stage">[\s\S]*?<\/div>\s*(?=<div class="floor">)/, `<div class="stage">
<div class="kv2w"><figure class="kv2">${kv}</figure>${sign}</div>
<div class="kv2c">${h1}${catchP}${ribbon}</div>
${board}
</div>
`, 'stage');
}
const hero2CSS = `
.kv2w{position:relative}
.kv2{margin:0;border:10px solid #9a6a45;border-radius:14px;overflow:hidden;background:#3a2a26;box-shadow:inset 0 0 0 2px var(--cocoa),0 0 0 2.5px var(--cocoa),0 8px 0 rgba(90,58,44,.2)}
.kv2 img{display:block;width:100%;height:auto}
.kv2c{position:relative;z-index:2;padding:12px 16px 20px;background:#fffdf8;border:2.5px solid var(--cocoa);border-radius:10px;box-shadow:0 6px 0 rgba(90,58,44,.2);text-align:center}
.tv2 .sp-only{display:none}
.tv2 .sign{position:absolute;z-index:2;margin:0}
.tv2 .h1wrap{padding:4px 0 2px}
.tv2 .catch{margin:6px 0 14px}
@media (min-width:1000px){
.tv2 .stage{display:block;max-width:1376px}
.kv2w{width:min(1040px,100% - 300px);margin:56px auto 0}
.tv2 .sign{left:-150px;top:-116px}
.kv2c{position:absolute;left:28px;bottom:-18px;width:336px;transform:rotate(-1.5deg)}
.tv2 .board{position:absolute;right:28px;top:84px;z-index:2;width:300px;margin:0}
.tv2 .floor{margin-top:30px}
}
@media (min-width:1000px) and (max-width:1279px){.tv2 .sign{left:-120px;width:130px}.tv2 .sign-art{width:130px}}
@media (max-width:999px){
.kv2w{order:1;width:100%;max-width:520px;margin-top:10px}
.tv2 .sign{left:-6px;top:-52px;width:92px}.tv2 .sign-art{width:92px}
.kv2c{order:2;width:min(340px,100% - 24px);margin-top:-84px}
.tv2 .catch{font-size:16px}.tv2 .catch>.nw:first-child{font-size:18px}
}`;

// ------------------------------------------------------------ 組み立て（E は下の E_BLOCK で定義）
const ILLUST = /<div class="oc-panel" id="illust"[\s\S]*?(?=<div class="oc-panel" id="career")/;
function addCSS(html, css) { return swap(html, /<\/style><\/head>/, `${css}</style></head>`, 'style end'); }
function addJS(html, js) { return swap(html, /<\/body><\/html>\s*$/, `<script>${js}</script>\n</body></html>`, 'body end'); }
function retitle(html, t) { return swap(html, /<title>[^<]*<\/title>/, `<title>こてつ｜${t}</title>`, 'title'); }

// ------------------------------------------------------------ E：A の配置のまま、リブランディング＋背景の散らし＋動き（3 方向）
//   e1-fuwari ふんわり喫茶 … 線を細く・影をやわらかく。散らしは少なめ。カーソルは肉球、押すと肉球が 1 つ
//   e2-wanko  わんこのおみせ … 太い線とシール。SD・スタンプ多め。足あとが付いてくる、押すと肉球と骨がはじける
//   e3-yoru   夜カフェ … 地を深いココアと夜空に。紙と窓だけ明るい。カーソルに灯り、押すと星
// 散らしの絵は飾り：alt=""・aria-hidden・pointer-events:none・lazy。動きは (hover:hover) and (pointer:fine) かつ reduced-motion でないときだけ。
// max：いちばん小さい版だけを使う（開いた直後に見える小さな絵。DPR2 でも 160w で足りる）
const sc = (key, cls, px, style = '', max) => `<span class="sc ${cls}" aria-hidden="true"${style ? ` style="${style}"` : ''}>${img(key, { sizes: px + 'px', max })}</span>`;
const rmSvg = (html, name) => swap(html, new RegExp(`<svg class="d[^"]*"[^>]*data-name="${name}"[\\s\\S]*?</svg>`), '', name);
const svgUrl = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const PAWP = '<ellipse cx="12" cy="16.2" rx="6.2" ry="5.2"/><ellipse cx="5.2" cy="10.6" rx="2.3" ry="3.1" transform="rotate(-18 5.2 10.6)"/><ellipse cx="9.6" cy="6.4" rx="2.5" ry="3.3" transform="rotate(-6 9.6 6.4)"/><ellipse cx="14.4" cy="6.4" rx="2.5" ry="3.3" transform="rotate(6 14.4 6.4)"/><ellipse cx="18.8" cy="10.6" rx="2.3" ry="3.1" transform="rotate(18 18.8 10.6)"/>';
const pawTile = (fill, op) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180"><g fill="${fill}" opacity="${op}"><g transform="translate(20 22) rotate(-18 12 12) scale(1.5)">${PAWP}</g><g transform="translate(112 104) rotate(22 12 12) scale(1.1)">${PAWP}</g></g></svg>`);
const pawOne = (fill) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="${fill}">${PAWP}</g></svg>`);
const wave = (stroke) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="8" viewBox="0 0 24 8"><path d="M0 4c3-4 9-4 12 0s9 4 12 0" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/></svg>`);

const E = {
  'e1-fuwari': {
    cls: 'e1', title: 'v24 E1 ふんわり喫茶', font: 'Zen+Maru+Gothic:wght@500;700',
    thin: 0.78, ink: '#7b5546',
    table: [['o-tea', 30, 0, 236], ['o-cake', 300, 74, 150]],
    sill: ['p-cushion', 64, 322, 112], pick: ['o-cake', ''], peek: 'p-fufu', prow: 'p-sleep', work: ['s-work', ''], foot: 'p-kimono', rpeek: 'p-fufu', extra: [],
    fx: { burst: 1, kinds: ['fx-paw'], life: 800 },
  },
  'e2-wanko': {
    cls: 'e2', title: 'v24 E2 わんこのおみせ', font: 'Mochiy+Pop+One',
    table: [['s-coffee', 10, -30, 226], ['o-cake', 256, 80, 144], ['o-bowl2', 416, 102, 150]],
    sill: ['p-lie', 66, 312, 150], pick: ['s-cake', 'st-kiss'], peek: 'p-nishi', prow: 'p-jump', work: ['p-sign', 'is-sign'], foot: 's-otsu', rpeek: 'p-wink',
    extra: [['archive', 'p-fork', 'e-x1', 92], ['profile', 'st-okaeri', 'e-x2 e-stk', 96], ['profile', 'p-wave', 'e-x3', 120], ['contact', 'st-itte', 'e-x4 e-stk', 96], ['contact', 'o-bones', 'e-x5', 70]],
    fx: { burst: 6, kinds: ['fx-paw', 'fx-bone'], life: 760, trail: true, step: 84 },
  },
  'e3-yoru': {
    cls: 'e3', title: 'v24 E3 夜カフェ', font: 'Kaisei+Decol:wght@500',
    table: [['o-coffee', 16, 8, 250], ['o-cake', 304, 74, 150]],
    sill: ['p-sleep', 62, 316, 104], pick: ['s-cake', ''], peek: 'p-wink', prow: 'p-cushion', work: ['s-work', ''], foot: 'p-sleep', rpeek: 'p-fufu', extra: [],
    fx: { burst: 5, kinds: ['fx-star'], life: 820, glow: true },
  },
};

function eBuild(html, v) {
  html = common(html, { tag: false, fig: figWin('窓から笑顔で迎える立ち絵'), profAlt: '立ち絵の胸から上' });
  html = swap(html, ILLUST, illustWall(), 'illust panel');
  html = swap(html, /<body>/, `<body class="e ${v.cls}" data-fx='${JSON.stringify(v.fx)}'>`, 'body');
  html = swap(html, /<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/, (m) => `${m}\n<link href="https://fonts.googleapis.com/css2?family=${v.font}&display=swap" rel="stylesheet">`, 'font link');
  // 線の太さ・色：SVG の線は属性で書かれているので、ここで書き換える（CSS 変数では届かない）
  if (v.thin) html = swap(html, /stroke-width="([\d.]+)"/g, (m, n) => `stroke-width="${+(n * v.thin).toFixed(2)}"`, 'stroke-width');
  if (v.ink) html = swap(html, /stroke="#5a3a2c"/g, () => `stroke="${v.ink}"`, 'stroke color');
  // テーブルの上：ベクターの小物 → 素材のカップ・ケーキ
  for (const n of ['cookie-jar', 'latte-cup', 'donut', 'strawberry-cake', 'bone-cookie']) html = rmSvg(html, n);
  html = swap(html, /<svg class="d steam tp"[\s\S]*?<\/svg>/, v.table.map(([k, x, y, w]) => sc(k, 'e-tp', Math.round(w * 0.55), `--x:${x};--y:${y};--w:${w}`, 200)).join(''), 'steam');
  // 窓台に SD
  if (v.sill) html = swap(html, /<p class="greet onsvg"[\s\S]*?<\/p>/, (m) => m + sc(v.sill[0], 'e-sill', Math.round(v.sill[3] * 0.9), `--x:${v.sill[1]};--y:${v.sill[2]};--w:${v.sill[3]}`, 200), 'greet');
  // 看板の下の小物：骨 → 素材の骨（位置は元の style をそのまま使う）
  html = swap(html, /<svg class="d pr"[^>]*data-name="bone"[^>]*style="([^"]*)"[\s\S]*?<\/svg>/, (m, st) => `<span class="d pr e-pr" aria-hidden="true" style="${st}">${img('o-bone', { sizes: '84px' })}</span>`, 'props bone');
  // 足元：水のお皿 → 素材のごはん皿
  html = swap(html, /<svg class="d fl f-bowl"[\s\S]*?<\/svg>/, `<span class="fl f-bowl e-bowl" aria-hidden="true">${img('o-bowl', { sizes: '120px', max: 120 })}</span>`, 'water bowl');
  // PICK UP の見出しの脇
  html = swap(html, /<h2 class="op-h">[\s\S]*?<\/h2>/, (m) => `<div class="op-hw">${m}${sc(v.pick[0], 'e-pick', 110, '', 160)}${v.pick[1] ? sc(v.pick[1], 'e-pick2 e-stk', 84) : ''}</div>`, 'pick heading');
  // おしながきの黒板の上からのぞく顔（黒板の後ろ）
  html = swap(html, /<aside class="oc-side">/, (m) => m + sc(v.peek, 'e-peek', 84), 'oc-side');
  // こてつについて：下の小物の列の骨 → SD
  html = swap(html, /<svg class="d "[^>]*data-name="bone-a"[\s\S]*?<\/svg>/, `<span class="e-prow" aria-hidden="true">${img(v.prow, { sizes: '104px' })}</span>`, 'prow bone');
  // お仕事のご依頼：呼び鈴 → SD
  html = swap(html, /<svg class="d bl-bell"[\s\S]*?<\/svg>/, sc(v.work[0], 'e-work ' + v.work[1], 128), 'service bell');
  // フッター：骨 → SD／スタンプ。レシートの上からのぞく顔
  html = swap(html, /<svg class="d fp fp1"[\s\S]*?<\/svg>/, `<span class="d fp fp1 sc e-ft${v.foot.startsWith('s-otsu') ? ' e-stk' : ''}" aria-hidden="true">${img(v.foot, { sizes: '120px' })}</span>`, 'footer bone');
  html = swap(html, /<div class="receipt">/, (m) => m + sc(v.rpeek, 'e-rpeek', 80), 'receipt');
  // 節ごとの追加の散らし（節の先頭に置き、位置は CSS）
  for (const [id, k, cls, px] of v.extra) html = swap(html, new RegExp(`<section id="${id}"[^>]*>`), (m) => m + sc(k, cls, px), 'section ' + id);
  // 右下の「上へもどる」（すみっこにキャラがいる）。JS が無いときは出ない
  html = swap(html, /<div id="menu-overlay" hidden>/, (m) => `<a class="e-top" href="#top" aria-label="ページの上へもどる">${img('p-fufu', { sizes: '48px', max: 120 })}</a>\n${m}`, 'menu overlay');
  html = retitle(html, v.title);
  html = addCSS(html, commonCSS + wallCSS + eCSS + eSkin[v.cls.split(" ")[0]]);
  return addJS(addJS(html, wallJS), fxJS);
}

const eCSS = `
.sc{position:absolute;display:block;z-index:1;pointer-events:none;user-select:none}
.sc img,.e-pr img,.e-bowl img,.e-prow img,.e-top img{display:block;width:100%;height:auto;transition:transform .45s var(--ease),filter .45s}
.e #archive,.e #contact{position:relative}
.e #archive,.e #pick,.e #contact,.e footer{overflow-x:clip}
.e-tp,.e-sill{left:calc(var(--x)*var(--u));top:calc(var(--y)*var(--u));width:calc(var(--w)*var(--u))}
.e-sill{z-index:3}
.e-pr,.e-bowl,.e-prow{display:block;pointer-events:none;user-select:none}
.e .e-pr{top:6px!important;width:66px!important}
.e #profile>.sc{position:absolute}
.op-hw{position:relative}
.e-pick{right:max(0px,calc(50% - 330px));top:-58px;width:110px}
.e-pick2{left:max(0px,calc(50% - 320px));top:-34px;width:76px;transform:rotate(-9deg)}
.e .oc-side{isolation:isolate}
.e-peek{right:30px;top:-51px;width:84px;z-index:-1}
.e-prow{display:block;flex:none;width:104px;margin:-18px 0 -6px}
.e-work{left:44px;bottom:8px;width:128px}
.e-work.is-sign{left:52px;bottom:4px;width:116px}
.e .ft-in{padding-top:72px}
.e .receipt{isolation:isolate}
.e-rpeek{left:50%;top:-41px;width:80px;margin-left:-40px;z-index:-1}
.e .fp1.e-ft{display:none;z-index:1}
.e-stk{border-radius:16px;overflow:hidden;background:#fffdf8;box-shadow:0 0 0 4px #fff,0 0 0 6.5px var(--cocoa),4px 9px 0 4px rgba(90,58,44,.25)}
.e-top{position:fixed;right:14px;bottom:14px;z-index:40;display:grid;place-items:center;width:60px;height:60px;padding:4px 4px 0;border-radius:50%;background:#fffdf8;border:var(--line);box-shadow:0 5px 0 rgba(90,58,44,.2);overflow:hidden;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}
.e-top.is-on{opacity:1;visibility:visible}
.e-top:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
@media (min-width:1240px){.e .fp1.e-ft{display:block;left:calc(50% - 420px);top:96px;width:124px}.e .fp1.e-stk{width:104px;transform:rotate(-8deg)}}
@media (max-width:1023px){.e-peek{display:none}}
@media (max-width:767px){.e-pick{width:56px;top:-30px;right:-6px}.e-pick2{display:none}.e-work{width:100px;left:56px}.e-prow{width:84px}.e-top{width:52px;height:52px;right:10px;bottom:10px}}
.fx{position:fixed;inset:0;z-index:90;overflow:hidden;pointer-events:none}
.fx-i{position:absolute;width:var(--s,26px);height:var(--s,26px);margin:calc(var(--s,26px)/-2) 0 0 calc(var(--s,26px)/-2);background:center/contain no-repeat;pointer-events:none;opacity:0;animation:fx-pop var(--t,700ms) ease-out forwards}
.fx-bone{background-image:url(${IMG}${dims['o-bone'].files[0].file})}
.fx-star{background:#ffd98a;clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%)}
.fx-step{animation-name:fx-step}
@keyframes fx-pop{0%{opacity:0;transform:translate(0,0) rotate(var(--r,0deg)) scale(.4)}18%{opacity:1}100%{opacity:0;transform:translate(var(--dx,0),var(--dy,0)) rotate(var(--r,0deg)) scale(1)}}
@keyframes fx-step{0%{opacity:0;transform:rotate(var(--r,0deg)) scale(.7)}15%{opacity:.5;transform:rotate(var(--r,0deg)) scale(1)}100%{opacity:0;transform:rotate(var(--r,0deg)) scale(1)}}
.fx-glow{position:fixed;left:0;top:0;z-index:89;width:380px;height:380px;margin:-190px 0 0 -190px;border-radius:50%;background:radial-gradient(circle,rgba(255,217,138,.17),rgba(255,217,138,0) 66%);mix-blend-mode:screen;pointer-events:none;transform:translate(var(--gx,-999px),var(--gy,-999px))}
@media (prefers-reduced-motion:reduce){.fx,.fx-glow{display:none}.sc img,.e-top{transition:none}}
`;

// 案ごとの見た目（色・文字・線・影・角丸は変数でまとめ、v23 の CSS を上書きする）
const cur = (file, x, y, fb) => `url(${IMG}${file}.png) ${x} ${y},${fb}`;
const cursorCSS = (cls, base, link) => `@media (hover:hover) and (pointer:fine){.${cls}{cursor:${cur(base, 13, 5, 'auto')}}.${cls} :is(a,button,summary,[role="button"]):not(.gw-b){cursor:${cur(link[0], link[1], link[2], 'pointer')}}}`;
const cards = (p) => ['.kraft', '.cboard', '.lk-card', '.ct-card', '.oc-search', '.oc-list', '.gw-it'].map((s) => `${p} ${s}`).join(',');
const eSkin = {
  e1: `
.e1{--cream:#fff9f3;--latte:#f4dfca;--ink:#7b5546;--line:1.5px solid var(--ink);--f-body:'Zen Maru Gothic','Zen Kaku Gothic New',sans-serif;--e-sh:0 14px 24px -16px rgba(122,70,58,.5);--e-r:18px;--e-paw:#e2566c}
.e1 #site-header{border-bottom:1.5px solid rgba(123,85,70,.45)}
.e1 #top{background:${pawTile('#e98a9a', 0.11)},radial-gradient(ellipse 70% 50% at 18% 8%,#ffeceb,rgba(255,236,235,0) 70%),radial-gradient(ellipse 60% 50% at 88% 60%,#fff1dc,rgba(255,241,220,0) 70%),repeating-linear-gradient(90deg,rgba(244,196,200,.16) 0 44px,rgba(255,249,243,0) 44px 88px),var(--cream)}
.e1 .oc{background:radial-gradient(circle,rgba(233,138,154,.16) 2px,transparent 2.5px) 0 0/26px 26px,#fff9f3}
.e1 #profile{background:repeating-linear-gradient(90deg,rgba(244,196,200,.22) 0 56px,rgba(255,249,243,0) 56px 112px)}
.e1 #contact{background:${pawTile('#e98a9a', 0.1)},#fdf0e4}
${cards('.e1')}{box-shadow:var(--e-sh)}
.e1 .ct-card,.e1 .lk-card,.e1 .oc-list,.e1 .oc-search,.e1 .gw-it{border-radius:var(--e-r)}
.e1 .oc-list,.e1 .gw-it{border:1.5px solid rgba(123,85,70,.35)}
.e1 .oc-list{overflow:hidden}
.e1 .oc-mc{border:1.5px solid var(--ink)}
.e1 .oc-ph{border-bottom:1.5px solid var(--ink)}
.e1 .op-card{box-shadow:0 16px 26px -16px rgba(0,0,0,.6)}
.e1 .btn-dm{box-shadow:0 8px 16px -8px rgba(160,40,62,.75)}
.e1 .btn-dm:active{box-shadow:0 2px 6px -2px rgba(160,40,62,.75)}
.e1 .frame{filter:drop-shadow(0 12px 14px rgba(122,70,58,.22))}
.e1 .oc-h>span,.e1 .hdt{padding:0 4px 12px;background:${wave('#e98a9a')} repeat-x 0 100%/24px 8px;letter-spacing:.06em}
.e1 .real-fig img{filter:drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 10px 10px rgba(122,70,58,.25))}
.e1 .h1-logo img{filter:drop-shadow(0 8px 10px rgba(122,70,58,.2))}
.e1 .sc img,.e1 .e-prow img,.e1 .e-bowl img,.e1 .e-pr img{filter:drop-shadow(0 6px 6px rgba(122,70,58,.22))}
.e1 .e-pick img{filter:drop-shadow(0 6px 8px rgba(0,0,0,.4))}
.e1 .e-top{border:1.5px solid var(--ink);box-shadow:var(--e-sh)}
.e1 .sc.is-near img{transform:translateY(-6px)}
.e1 .fx-paw{background-image:${pawOne('#e2566c')}}
${cursorCSS('e1', 'cur-paw-berry', ['cur-paw-cocoa', 13, 5])}`,
  e2: `
.e2{--cream:#fff3e2;--line:3px solid var(--cocoa);--e-sh:4px 5px 0 var(--cocoa);--e-r:20px;--f-pop:'Mochiy Pop One',var(--f-head)}
.e2 #top{background:${pawTile('#e2566c', 0.13)},repeating-linear-gradient(0deg,rgba(226,86,108,.09) 0 30px,transparent 30px 60px),repeating-linear-gradient(90deg,rgba(226,86,108,.09) 0 30px,transparent 30px 60px),var(--cream)}
.e2 .oc{background:radial-gradient(circle,rgba(226,86,108,.2) 7px,transparent 7.5px) 0 0/56px 56px,radial-gradient(circle,rgba(201,161,90,.26) 4px,transparent 4.5px) 28px 28px/56px 56px,#fff3e2}
.e2 #contact{background:${pawTile('#e2566c', 0.14)},repeating-linear-gradient(0deg,rgba(185,211,154,.2) 0 30px,transparent 30px 60px),repeating-linear-gradient(90deg,rgba(185,211,154,.2) 0 30px,transparent 30px 60px),#fbeedd}
${cards('.e2')}{box-shadow:var(--e-sh)}
.e2 .ct-card,.e2 .lk-card,.e2 .oc-list,.e2 .oc-search,.e2 .gw-it{border:3px solid var(--cocoa);border-radius:var(--e-r)}
.e2 .oc-list{overflow:hidden}
.e2 .gw-it{background:#fff;padding:10px 10px 10px}
.e2 .gw-b{border-radius:12px}
.e2 .oc-mc{border-width:2.5px;box-shadow:2px 3px 0 var(--cocoa)}
.e2 .op-card{box-shadow:5px 7px 0 rgba(0,0,0,.45)}
.e2 .btn-dm{box-shadow:4px 5px 0 var(--cocoa)}
.e2 .btn-dm:active{box-shadow:1px 1px 0 var(--cocoa)}
.e2 .oc-h>span,.e2 .hdt{display:inline-block;padding:6px 24px 8px;font:400 clamp(21px,2.5vw,31px)/1.4 var(--f-pop);background:#fff;border:3px solid var(--cocoa);border-radius:999px;box-shadow:4px 5px 0 var(--strawberry);transform:rotate(-1.5deg)}
.e2 .catch>.nw:first-child{font-family:var(--f-pop);font-weight:400}
.e2 .oc-ph span,.e2 .gl-t{font-family:var(--f-pop);font-weight:400}
.e2 .real-fig img{filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(4px 7px 0 rgba(90,58,44,.3))}
.e2 .h1-logo img{filter:drop-shadow(4px 6px 0 rgba(90,58,44,.2))}
.e2 .sc:not(.e-stk) img,.e2 .e-prow img,.e2 .e-bowl img,.e2 .e-pr img{filter:drop-shadow(2.5px 0 0 #fff) drop-shadow(-2.5px 0 0 #fff) drop-shadow(0 2.5px 0 #fff) drop-shadow(0 -2.5px 0 #fff) drop-shadow(3px 5px 0 rgba(90,58,44,.28))}
.e2 .e-peek img,.e2 .e-rpeek img{filter:none}
.e2 .e-tp:nth-of-type(2){transform:rotate(-4deg)}.e2 .e-sill{transform:rotate(-3deg)}.e2 .e-pick{transform:rotate(5deg)}.e2 .e-work{transform:rotate(-4deg)}
.e2 .e-top{border-width:3px;box-shadow:3px 4px 0 var(--cocoa)}
.e2 .sc.is-near img,.e2 .sc.e-stk.is-near img{transform:rotate(-7deg) scale(1.08)}
.e-x1{top:26px;right:max(12px,calc(50% - 590px));width:92px;transform:rotate(8deg)}
.e-x2{top:64px;left:calc(50% - 400px);width:92px;transform:rotate(-8deg)}
.e-x3{top:430px;left:calc(50% + 500px);width:120px;transform:rotate(5deg)}
.e-x4{top:150px;left:calc(50% - 560px);width:96px;transform:rotate(-7deg)}
.e-x5{bottom:36px;right:calc(50% - 500px);width:70px;transform:rotate(18deg)}
@media (max-width:1279px){.e-x3,.e-x4{display:none}}
@media (max-width:1023px){.e-x1,.e-x2,.e-x5{display:none}}
.e2 .fx-paw{background-image:${pawOne('#e2566c')}}
.e2 .fx-step{background-image:${pawOne('#b98558')}}
${cursorCSS('e2', 'cur-paw-cocoa', ['cur-cake', 16, 6])}`,
  e3: `
.e3{--night:#221a2e;--ground:#2a1b1e;--ground-2:#33211f;--moon:#fff4e6;--gold:#e6c383;--berry-lt:#ff94a6;--line:1.5px solid #6d4a35;--f-deco:'Kaisei Decol',var(--f-head);--e-sh:0 0 0 1px rgba(230,195,131,.35),0 18px 30px -14px rgba(0,0,0,.75);background-color:var(--ground)}
.e3 #site-header{background-color:var(--night);border-bottom:1.5px solid rgba(230,195,131,.5)}
.e3 .logo{color:var(--moon)}
.e3 #top{background-color:var(--night);background-image:radial-gradient(ellipse 46% 40% at 21% 44%,rgba(255,200,120,.3),rgba(255,200,120,0) 70%),radial-gradient(ellipse 30% 34% at 82% 56%,rgba(255,200,120,.14),rgba(255,200,120,0) 70%),linear-gradient(rgba(34,26,46,0) 40%,#2a1b1e 96%),url(${IMG}bg-stars-1600.webp);background-size:auto,auto,auto,cover;background-position:0 0,0 0,0 0,50% 0}
.e3 #top::before,.e3 #contact::before,.e3 footer .ft-in::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle,#fff4e6 1px,transparent 1.6px) 14px 22px/170px 150px,radial-gradient(circle,#ffd98a 1.3px,transparent 2px) 96px 80px/230px 190px,radial-gradient(circle,#fff 0.8px,transparent 1.4px) 60px 120px/120px 210px;opacity:.75}
.e3 #contact,.e3 .ft-in{isolation:isolate}
.e3 .catch,.e3 .catch>.nw:first-child{color:var(--moon)}
.e3 .catch>.nw:first-child{font-family:var(--f-deco)}
.e3 .props [data-name^="coffee-bean"]{display:none}
.e3 .op{background:radial-gradient(ellipse at 50% 0,rgba(255,200,120,.12),transparent 60%),var(--ground-2)}
.e3 .oc{background-color:var(--ground);background-image:radial-gradient(circle,rgba(230,195,131,.12) 1.5px,transparent 2px);background-size:28px 28px}
.e3 .oc-h,.e3 .hd{color:var(--moon);font-family:var(--f-deco)}
.e3 .oc-h>span,.e3 .hdt{padding:0 6px 12px;background:${wave('#e6c383')} repeat-x 0 100%/24px 8px;letter-spacing:.08em}
.e3 .oc-cur,.e3 .oc-ph,.e3 .oc-gh,.e3 .gw-t{color:var(--moon)}
.e3 .oc-ph{border-bottom:1.5px solid var(--gold)}
.e3 .oc-gh::after{border-bottom-color:rgba(230,195,131,.5)}
.e3 .gw-it .gw-t{color:var(--cocoa)}
.e3 .oc-mc:not([aria-current="true"]){background-color:#fff9f1;border:1.5px solid var(--gold)}
.e3 .amore,.e3 .oc-more,.e3 .oc :not(.oc-empty-b)>.asm{color:var(--moon)}
.e3 .amore:hover,.e3 .oc-more:hover,.e3 .oc :not(.oc-empty-b)>.asm:hover{color:var(--gold)}
.e3 .oc :not(.oc-empty-b)>.asm .arc-ic{color:var(--berry-lt)}.e3 .oc :not(.oc-empty-b)>.asm .asm-n{color:#ecd6b8}
.e3 #profile{background:repeating-linear-gradient(90deg,rgba(230,195,131,.07) 0 56px,rgba(0,0,0,0) 56px 112px);background-color:var(--ground-2)}
.e3 #profile>.wain{display:none}
.e3 #contact{background:none;background-color:var(--night)}
.e3 footer{background-color:#1c1216}
${cards('.e3')}{box-shadow:var(--e-sh)}
.e3 .oc-list,.e3 .gw-it{border:1.5px solid rgba(230,195,131,.6)}
.e3 .ct-card,.e3 .lk-card,.e3 .oc-list,.e3 .oc-search,.e3 .gw-it{border-radius:14px}
.e3 .oc-list{overflow:hidden}
.e3 .op-card{box-shadow:0 0 0 1px rgba(230,195,131,.3),0 18px 28px -14px rgba(0,0,0,.8)}
.e3 .btn-dm{box-shadow:0 0 0 1.5px var(--gold),0 10px 20px -8px rgba(0,0,0,.7)}
.e3 .btn-dm:active{box-shadow:0 0 0 1.5px var(--gold)}
.e3 .frame{filter:drop-shadow(0 0 26px rgba(255,200,120,.22))}
.e3 .win{filter:drop-shadow(0 0 34px rgba(255,200,120,.28))}
.e3 .real-fig img{filter:drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 8px 12px rgba(60,30,20,.35))}
.e3 .h1-logo img{filter:drop-shadow(0 0 18px rgba(255,200,120,.35))}
.e3 .sc img,.e3 .e-prow img,.e3 .e-bowl img,.e3 .e-pr img{filter:drop-shadow(0 0 12px rgba(255,200,120,.3))}
.e3 .e-top{border:1.5px solid var(--gold);box-shadow:var(--e-sh)}
.e3 .sc.is-near img{transform:translateY(-5px);filter:drop-shadow(0 0 16px rgba(255,217,138,.75))}
@media (max-width:700px){.e3 #top{background-image:radial-gradient(ellipse 80% 22% at 50% 62%,rgba(255,200,120,.26),rgba(255,200,120,0) 70%),linear-gradient(rgba(34,26,46,0) 40%,#2a1b1e 96%),url(${IMG}bg-stars-800.webp);background-size:auto,auto,cover;background-position:0 0,0 0,50% 0}}
@media (prefers-reduced-motion:no-preference){.e3 #top::before,.e3 #contact::before,.e3 footer .ft-in::before{animation:e3-tw 5s ease-in-out infinite alternate}}
@keyframes e3-tw{from{opacity:.35}to{opacity:.9}}
${cursorCSS('e3', 'cur-paw-cream', ['cur-paw-gold', 13, 5])}`,
};

// 動き：押すと模様、（E2）足あと、（E3）灯り、近づくと散らしの絵が反応。マウスのときだけ。足した要素は時間で消す
const fxJS = `(()=>{var fine=matchMedia('(hover:hover) and (pointer:fine)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
var cfg=JSON.parse(document.body.dataset.fx||'{}'),layer=null,glow=null;
var ok=function(e){return fine.matches&&!calm.matches&&e.pointerType==='mouse'};
function put(cls,x,y,life,vars){if(!layer){layer=document.createElement('div');layer.className='fx';layer.setAttribute('aria-hidden','true');document.body.append(layer)}
if(layer.childElementCount>=48)return;var i=document.createElement('i');i.className='fx-i '+cls;i.style.left=x+'px';i.style.top=y+'px';i.style.setProperty('--t',life+'ms');for(var k in vars)i.style.setProperty(k,vars[k]);layer.append(i);setTimeout(function(){i.remove()},life+80)}
addEventListener('pointerdown',function(e){if(!ok(e)||e.button!==0)return;var n=cfg.burst||1,kinds=cfg.kinds||['fx-paw'];
for(var j=0;j<n;j++){var a=Math.PI*2*j/n+Math.random()*.8,d=n>1?34+Math.random()*26:0;
put(kinds[j%kinds.length],e.clientX,e.clientY,cfg.life||700,{'--dx':Math.round(Math.cos(a)*d)+'px','--dy':Math.round(Math.sin(a)*d-(n>1?0:14))+'px','--r':Math.round(Math.random()*50-25)+'deg','--s':Math.round(n>1?17+Math.random()*10:30)+'px'})}});
var px=0,py=0,lx=null,ly=0,side=1,raf=0,scs=[].slice.call(document.querySelectorAll('.sc'));
addEventListener('pointermove',function(e){if(!ok(e))return;px=e.clientX;py=e.clientY;
if(cfg.trail&&!(cfg.ground&&e.target.closest&&e.target.closest('a,button,input,label,img,svg,p,h1,h2,h3,h4,li,figure,dialog,.kraft,.board,.receipt'))){if(lx===null){lx=px;ly=py}var dx=px-lx,dy=py-ly;if(Math.hypot(dx,dy)>=(cfg.step||90)){var g=Math.atan2(dy,dx);side=-side;
put('fx-step',px-Math.sin(g)*9*side,py+Math.cos(g)*9*side,900,{'--r':Math.round(g*180/Math.PI+90)+'deg','--s':'20px'});lx=px;ly=py}}
if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
function tick(){raf=0;
if(cfg.glow){if(!glow){glow=document.createElement('div');glow.className='fx-glow';glow.setAttribute('aria-hidden','true');document.body.append(glow)}glow.style.setProperty('--gx',px+'px');glow.style.setProperty('--gy',py+'px')}
for(var i=0;i<scs.length;i++){var r=scs[i].getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;scs[i].classList.toggle('is-near',px>r.left-60&&px<r.right+60&&py>r.top-60&&py<r.bottom+60)}}
var tt=document.querySelector('.e-top');if(tt){var on=function(){tt.classList.toggle('is-on',scrollY>700)};addEventListener('scroll',on,{passive:true});on()}
})();`;

const eOut = Object.fromEntries(Object.entries(E).map(([dir, v]) => [dir, (h) => eBuild(h, v)]));

const out = {
  ...eOut,
  // F：E2 の配置と世界観のまま、ベクターの小物を素材の絵のタッチに描き直す（f-wanko.mjs）
  'f-wanko': (h) => fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f', title: 'v24 F わんこのおみせ（タッチ統一）' }), { swap, addCSS, addJS, img }),
  // F2：F のまま、余白を間隔の段に乗せ、カード類に同じ「紙と箔」の文法を通す（f2-wanko.mjs）。F は比べるために残す
  'f2-wanko': (h) => f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2', title: 'v24 F2 わんこのおみせ（余白とカード）' }), { swap, addCSS, addJS, img }), { swap, addCSS }),
  // F3：F2 のまま、副ラベルを外してレイアウトで伝える。文言を自然な日本語に直す（f3-wanko.mjs）。F2 は比べるために残す
  'f3-wanko': (h) => f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3', title: 'v24 F3 わんこのおみせ（副ラベルなし）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }),
  // F4：F3 のまま、↗ を「おでかけシール」に替え、文を文節で折り、場面ごとの飾りを間引く（f4-wanko.mjs）。F3 は比べるために残す
  'f4-wanko': (h) => f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3 f4', title: 'v24 F4 わんこのおみせ（リンクの合図・改行・間引き）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS }),
  // F5：F4 のまま、ページ全体を「わんこカフェへの来店」の 1 本の流れに組み直す（f5-wanko.mjs）。オープニング・こてつについて・お仕事のご依頼・フッターは節ごと出し直す。F4 は比べるために残す
  'f5-wanko': (h) => f5Build(f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3 f4 f5', title: 'v24 F5 わんこのおみせ（来店の 1 本の流れ）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS, addJS, img, dims, IMG }),
  // F5b：F5 の別案。店先だけ、窓の立ち絵の代わりに横長の一枚絵を主役にする（f5Build に f5bPlan を渡す）。店先より下は F5 と同じ
  'f5b-wanko': (h) => f5Build(f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3 f4 f5 f5b', title: 'v24 F5b わんこのおみせ（店先に一枚絵）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS, addJS, img, dims, IMG }, f5bPlan),
  // F6：F5 の磨き直し（f6-wanko.mjs）。F5 の案に、店先・こてつについて・お仕事のご依頼の差し替えと CSS の上書きを重ねる。F5 の出力は変わらない
  'f6-wanko': (h) => f5Build(f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3 f4 f5 f6', title: 'v24 F6 わんこのおみせ（F5 の磨き直し）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS, addJS, img, dims, IMG }, f6Plan),
  // F6b：F6 の試作。窓の中を素材の台所の絵に、丸い看板のカップを素材のコーヒーの絵に替える（f6-wanko.mjs の f6bPlan）。F6 の出力は変わらない
  'f6b-wanko': (h) => f6bFinish(f5Build(f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3 f4 f5 f6 f6b', title: 'v24 F6b わんこのおみせ（窓の中を素材の台所の絵に）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS, addJS, img, dims, IMG }, f6bPlan)),
  // F7・F7b：F6・F6b の店先に、光と壁（light.mjs）を重ねる（f7-wanko.mjs）。F6・F6b の出力は変わらない
  'f7-wanko': (h) => f7Finish(f5Build(f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3 f4 f5 f6 f7', title: 'v24 F7 わんこのおみせ（光と壁）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS, addJS, img, dims, IMG }, f7Plan)),
  'f7b-wanko': (h) => f7bFinish(f5Build(f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls: 'e2 f f2 f3 f4 f5 f6 f6b f7 f7b', title: 'v24 F7b わんこのおみせ（光と壁・窓の中を素材の台所の絵に）' }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS, addJS, img, dims, IMG }, f7bPlan)),
  'a-kanban': (h) => addCSS(retitle(swap(common(h), ILLUST, illustRows(), 'illust panel'), 'v24 A 看板娘'), commonCSS),
  'b-staff': (h) => addCSS(retitle(staff(swap(common(h), ILLUST, illustRows(), 'illust panel')), 'v24 B SD店員'), commonCSS + staffCSS),
  'c-gallery': (h) => addJS(addCSS(retitle(swap(common(h), ILLUST, illustWall(), 'illust panel'), 'v24 C ギャラリー'), commonCSS + wallCSS), wallJS),
  'd-hero1': (h) => addJS(addCSS(retitle(topClass(swap(common(h, { fig: figHero1 }), ILLUST, illustWall(), 'illust panel'), 'tv1'), 'v24 D TOP1 看板娘'), commonCSS + wallCSS + hero1CSS), wallJS),
  'd-hero2': (h) => addJS(addCSS(retitle(topClass(hero2(swap(common(h), ILLUST, illustWall(), 'illust panel')), 'tv2'), 'v24 D TOP2 本日のスペシャル'), commonCSS + wallCSS + hero2CSS), wallJS),
};
// F10：同じ「わんこカフェ」で、構成と見せ方の違う 10 案（f10/<id>.mjs）。F4 までは F5 と同じ。4 場面は案が描き、共通部分（PICK UP・アーカイブ・フッター・メニュー・遊び）は F5 と同じ物が入る（f10/shell.mjs）
const f4 = (h, cls, title) => f4Build(f3Build(f2Build(fBuild(eBuild(h, { ...E['e2-wanko'], cls, title }), { swap, addCSS, addJS, img }), { swap, addCSS }), { swap, addCSS }), { swap, addCSS });
for (const f of fs.readdirSync(path.join(here, 'f10')).filter((n) => /^[a-z][a-z0-9]*\.mjs$/.test(n) && !['shell.mjs'].includes(n) && wantPlan(n.replace('.mjs', ''))).sort()) {
  const { plan } = await import('./f10/' + f);
  if (!plan || plan.id !== f.replace('.mjs', '')) throw new Error(`f10/${f}: export const plan = { id: '${f.replace('.mjs', '')}', … } が要る`);
  // plan.finish（あれば）：組み上がった HTML への仕上げ。共有のシンボルを、その案の出力の中だけで直すときに使う（お出迎えの看板のカップ）
  out['f10-' + plan.id] = (h) => (plan.finish || ((x) => x))(planBuild(f4(h, `e2 f f2 f3 f4 f5 f10 p-${plan.id}`, `v24 F10 ${plan.name}`), { swap, addCSS, addJS, img, dims, IMG }, plan));
}
// 採用 2 案：イラストをタグで絞り込み、MiqEdit で編集できるようにする（illust-tags.mjs）。前の出力に MiqEdit の宣言があれば、イラストの段はそれを引き継ぐ
//   （MiqEdit は出力の index.html を直接直す。作り直す前に git pull して、その編集を手元に入れておく）
//   --reset-illust：引き継がずに build.mjs の works の一覧から作り直す（MiqEdit でのイラストの編集は消える）
const resetIllust = process.argv.includes('--reset-illust');
for (const id of ['f7b-wanko', 'f10-omukae3']) if (out[id]) {
  const f = out[id], prev = path.join(here, id, 'index.html');
  out[id] = (h) => illustTags(f(h), { swap, addCSS, addJS }, !resetIllust && fs.existsSync(prev) ? fs.readFileSync(prev, 'utf8') : null);
}
if (only) for (const d of only) if (!out[d]) throw new Error('そんな出力はない: ' + d);
for (const [dir, f] of Object.entries(out)) {
  if (only && !only.includes(dir)) continue;
  fs.mkdirSync(path.join(here, dir), { recursive: true });
  const html = f(base);
  fs.writeFileSync(path.join(here, dir, 'index.html'), html);
  console.log('WROTE', dir, Buffer.byteLength(html), 'bytes');
}
