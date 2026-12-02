// F10 の殻：同じ「わんこカフェ」で、構成と見せ方の違う案を、F5 と同じ土台に載せる。
//   案（f10/<id>.mjs）が書くのは 4 場面（オープニング＝#intro の中身／店先＝#top／こてつについて＝#profile／お仕事のご依頼＝#contact）の HTML と、
//   .p-<id> から始まる CSS、必要なら小さな JS だけ。共通部分（PICK UP・作品アーカイブ・フッター・メニューの札と品書き・カーソル・検索・拡大表示・動く絵と表情の動き）は
//   f5-wanko.mjs の f5Build が入れる。F5 の共通部分を直して build.mjs を回せば、全案に届く。
//
// 案の形（f10/<id>.mjs）
//   export const plan = {
//     id: 'madobe',                 // ファイル名と同じ。英小文字と数字
//     name: '窓ぎわの一日',          // <title> に入る
//     scenes: { intro(D), top(D), profile(D), contact(D) },   // 節の「中身」の HTML を返す（<section id=…> と <div id="intro"> は殻が付ける）
//     css: `.p-madobe …`,           // すべての規則を .p-<id> から始める。@keyframes の名前は <id>- で始める
//     js: `…`,                      // なくてもよい。即時関数で囲む
//   };   外へ出るリンクは全案共通で 6 つ（店先の X・イラル様・SNS の 3 つ・ご依頼の DM）。増減すると f5Build が throw する
//
// D（f5Read が F4 の出力から 1 回だけ抜き出したデータと部品。文言・リンクは打ち直さず、ここから使う）
//   部品   D.img(key,{sizes,alt,eager})／D.deco(cls,key,sizes)＝飾りの絵／D.anim(cls,key,sizes)＝動く絵（5 秒以内で止まる）／D.faceBtn([key…])＝表情のボタン
//          D.ext(cls,href,inner)＝外へ出るリンク（inner の中に D.seal(href) を 1 つ）／D.phrase(html)＝文節で折る／D.pawGlyph＝肉球の SVG
//   店先   D.top.h1（ロゴ。h1 はこれ 1 つ）／catchP／ribbon（Xでフォローする）／follow（その行き先）／rows[{entry,href,icon,label}]（黒板の 6 行）／boardLabel／board／win／sign／head（ひさしとレール）／tail（床）
//   紹介   D.profile.h2／rows[{dt,dd}]／caps[{html,when,what}]（あゆみ）／tags[{html}]／goalT／goalN／fan／sns[{href,label}]／frame／bg
//   依頼   D.contact.h2／items[…]／how／dm／dmLabel／career{href,label}
//   開店   D.intro.awn／rail（F5 のひさしとレールの写し。使わなくてよい）
import { f5Build } from '../f5-wanko.mjs';

const KEYS = ['intro', 'top', 'profile', 'contact'];

/** .p-<id> から始まっていない規則と、<id>- で始まっていない @keyframes を探す（共通部分やほかの案へのにじみを止める） */
function cssLeaks(css, id) {
  const bad = [];
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of src.matchAll(/@keyframes\s+([\w-]+)/g)) if (!m[1].startsWith(id + '-')) bad.push('@keyframes ' + m[1]);
  // @keyframes の中身（from・to・%）と @規則の頭は見ない
  const noKf = src.replace(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  for (const m of noKf.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) {
    const sel = m[1].trim();
    if (!sel || /^(from|to|\d+%)/.test(sel)) continue;
    // .p-<id> は <body> に付くので、それだけでは共通部分（ヘッダー・メニュー・アーカイブ・フッター）にも届いてしまう。
    // 案のクラス（.<id>-…）を含むか、4 場面の入れ物（#intro・#top・#profile・#contact）の中に限っていることも求める
    const own = new RegExp(`\\.${id}-[\\w-]|#(?:intro|top|profile|contact)(?![\\w-])`);
    for (const part of sel.split(/,(?![^()]*\))/)) { const t = part.trim(); if (!t.startsWith('.p-' + id) || !own.test(t)) bad.push(t.slice(0, 60)); }
  }
  return bad;
}

export function planBuild(f4html, H, plan) {
  const id = plan.id;
  if (!/^[a-z][a-z0-9]{2,11}$/.test(id)) throw new Error('f10: 案の id は英小文字と数字で 3〜12 字: ' + id);
  for (const k of KEYS) if (typeof plan.scenes?.[k] !== 'function') throw new Error(`f10 ${id}: scenes.${k} がない`);
  if (plan.scenes.footer) throw new Error(`f10 ${id}: フッターは共通（F5）のまま。案では書かない`);
  if (typeof plan.css !== 'string' || !plan.css.trim()) throw new Error(`f10 ${id}: css がない`);
  const leaks = cssLeaks(plan.css, id);
  if (leaks.length) throw new Error(`f10 ${id}: 規則は .p-${id} から始め、案のクラス（.${id}-…）か 4 場面の id（#intro・#top・#profile・#contact）を含める。@keyframes は ${id}- で始める：${leaks.slice(0, 6).join(' ｜ ')}`);
  if (plan.links) throw new Error(`f10 ${id}: 外へ出るリンクの内訳は全案共通（X 3・イラル様 1・チャンネル 1・リンク集 1）。plan.links は受け付けない（tools/f4-check.mjs も 82 本で見ている）`);
  // F5 の場面のクラス（o5-・s5-・p5-・c5-）は F5 の場面の CSS と一緒に外れている。使うと素の見た目になるので止める
  const scenes = Object.fromEntries(KEYS.map((k) => [k, (D) => {
    const html = plan.scenes[k](D);
    const old = [...(html || '').matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).find((c) => /^(?:o5|s5b?|p5|c5)(?:-[\w-]+)?$/.test(c));
    if (old) throw new Error(`f10 ${id}: ${k} に F5 の場面のクラス ${old} がある（案のクラスは ${id}- で始める）`);
    return html;
  }]));
  const html = f5Build(f4html, H, { scenes, css: plan.css, js: plan.js, opReduce: plan.opReduce, menuFold: plan.menuFold });
  for (const k of ['top', 'profile', 'contact']) if (!new RegExp(`<section id="${k}" tabindex="-1">`).test(html)) throw new Error(`f10 ${id}: #${k} がない`);
  return html;
}
