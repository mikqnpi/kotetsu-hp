// v22 作品の再生枠とリンク行（A / B / C 共通）。
//   thumbArt(work)               代表 1 本の絵 = YouTube の実サムネイル（i.ytimg.com）。リンク行の小さな絵も同じ（moreRows）。切り取らず、文字を重ねない。読めなければ下地 + 作品名
//   playFrame(artHtml, work)     .yt = 絵の枠（.yt-stage：絵 + JS なしのリンク + iframe）と、枠の外に置く再生ボタン（.yt-play）。ボタンは絵に重ねない・塗りの操作はこの 1 つだけ。
//                                押したときだけ youtube-nocookie の iframe を同じ枠（.yt-stage）に読み込む。JS なし：枠全体が YouTube へのリンク（.yt-open）で、ボタンは出ない。
//                                外部リンクは各案が文字のリンクで置く（data-hero-cta）。
//   moreRows({ groups, label, channel })   リンク行（最大 2 本）と「もっと見る」（チャンネル）。行は <a> 全体が YouTube へのリンクで、ボタンは繰り返さない（右端に矢印だけ）。
//   toneVars(id)                 作品のサムネイルの色から作った案内色（--tone-a 文字に使える濃い色／--tone-l 暗い地に使える明るい色／--tone-t 紙に使える薄い色）。
//   playerCSS / playerJS         共通の部品（色は --yt-bg / --yt-fg / --yt-ring で案ごとに変える）。JS は同時に 1 本だけ再生する
// 読み込みの重い埋め込みは、押す前には一切つくらない（iframe も youtube-nocookie への通信もなし。押す前の通信はサムネイルの i.ytimg.com だけ）。直接のリンクは、各案の文字のリンクと各行に常にある。
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = 'target="_blank" rel="noopener noreferrer"';
const tri = '<svg class="yt-tri" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 3L17 10L5 17Z" fill="currentColor"/></svg>';
export const arrow = '<svg class="yl-ar" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M7 4h9v9M16 4 5 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ---- YouTube の実サムネイル（i.ytimg.com。作品の動画 ID から）。代表の横長 = maxresdefault（1280×720）／縦のショート = oar2（1080×1920）／リンク行 = mqdefault（320×180）。
//   どれも切り取らず、文字を重ねない。読み込めなかったときは onerror で .is-failed を付け、代替の下地（+ 代表は作品名）を見せる。
export const THUMB = {
  wide: { kind: 'maxresdefault', w: 1280, h: 720 },
  tall: { kind: 'oar2', w: 1080, h: 1920 },
  row: { kind: 'mqdefault', w: 320, h: 180 },
};
export const thumbSrc = (id, t) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${t.kind}.jpg`;
const thumbImg = (w, t) => `<img class="yt-img" src="${thumbSrc(w.id, t)}" alt="" width="${t.w}" height="${t.h}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('[data-thumb]').classList.add('is-failed')">`;

// ---- サムネイルの色。8 枚それぞれの主な色（画像から測った色）を、文字に使える濃さにした 1 色。ここから明るい色・薄い色を作る（ビルド時に計算。コントラストは 4.5 以上）。
//   歌 おじゃま虫＝ピンクの薔薇色／ボイス 雨の日＝くすんだ煉瓦色／朗読 にっこにこ＝赤／行：恋愛サーキュ＝焦げ茶／5周年＝水色の青緑／ずっと好き＝青／眠れない＝煉瓦／コンビニ＝赤
const TONE = {
  '15UT1wTy__Q': '#a63a58', 'q3-bh1oWbyo': '#903537', 'EkOoxb5VEbg': '#ad3946',
  '_ehBbdIn1Do': '#6e4425', '4WzLOrAnNIY': '#1b6f77', 'CQho_A5NoDc': '#0a5590', 'MeOgcqHAfFM': '#914e48', '88C3k9yqYLU': '#b24f4c',
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, p) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v * (1 - p) + y[i] * p)); };
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const CHALK_GROUND = '#2f3a33'; // トップの黒板の緑（B）。明るい色はこの上で 5 以上
/** 作品の案内色（CSS 変数の宣言）。サムネイルの色から：--tone-a（紙の上の文字・塗り）／--tone-l（黒板の上のチョーク）／--tone-t（紙のごく薄い色）。 */
export function toneVars(id) {
  const a = TONE[id];
  if (!a) return '';
  let l = a;
  for (let p = 0.3; contrast(l, CHALK_GROUND) < 5 && p <= 1; p += 0.05) l = mix(a, '#ffffff', p);
  return `--tone-a:${a};--tone-l:${l};--tone-t:${mix(a, '#fffdf7', 0.9)}`;
}

/** 代表の絵（実サムネイル）。ratio '9:16' は縦、それ以外は横長。.yt-fb（下地 + 作品名）は絵の下の層に常に置く：読み込み前・失敗時は見え、読めた絵が覆うので絵の上に文字は出ない。JS なしでも同じ（失敗時の .is-failed は絵を畳むだけ）。 */
export function thumbArt(w, ratio = w.ratio) {
  const tall = ratio === '9:16';
  return `<figure class="yt-art" data-art data-thumb data-ratio="${tall ? '9x16' : '16x9'}" aria-label="${esc(w.title)}">${thumbImg(w, tall ? THUMB.tall : THUMB.wide)}<span class="yt-fb" aria-hidden="true"><span class="yt-fb-t">${esc(w.title)}</span></span></figure>`;
}

export function playFrame(artHtml, w, { cls = '' } = {}) {
  return `<div class="yt${cls ? ' ' + cls : ''}" data-yt data-yt-id="${esc(w.id)}" data-yt-title="${esc(`YouTube動画：${w.title}`)}">
<div class="yt-stage">
${artHtml}
<a class="yt-open" href="${esc(w.href)}" ${ext} aria-label="${esc(w.title)}をYouTubeで開く"></a>
</div>
<button class="yt-play" type="button" aria-label="${esc(w.title)}をここで再生"><span class="yt-badge">${tri}<span>ここで再生</span></span></button>
</div>`;
}

export function moreRows({ groups, label, channel }) {
  const row = (w) => `<li><a class="yl-row" id="work-${esc(w.id)}" href="${esc(w.href)}" ${ext} data-mood="${w.mood}" style="${toneVars(w.id)}" aria-label="${esc(`${w.title}（${w.action}）`)}"><span class="yl-th" data-thumb aria-hidden="true">${thumbImg(w, THUMB.row)}</span><span class="yl-ti" data-work-title>${esc(w.title)}</span>${w.sub ? `<span class="yl-by">${esc(w.sub)}</span>` : ''}<span class="yl-go" aria-hidden="true">${arrow}</span></a></li>`;
  return `<div class="yl" data-more>
${groups.map((g) => `<div class="yl-grp">
${g.title ? `<h3 class="yl-gh">${esc(g.title)}</h3>\n` : ''}<ul class="yl-list" aria-label="${esc(g.title || label)}">
${g.works.map(row).join('\n')}
</ul>
</div>`).join('\n')}
<p class="yl-more"><a class="yl-chan" href="${esc(channel.href)}" ${ext}><span>${esc(channel.label)}</span>${arrow}</a></p>
</div>`;
}

export const playerCSS = String.raw`
.yt{position:relative;display:block}
.yt-stage{position:relative}
/* 実サムネイル：切り取らない（枠の比率 = 画像の比率。object-fit:contain）。画像の上には何も重ねない（再生ボタンも枠の外）。YouTube の埋め込みは 200×200 より小さくしない（再生中だけ枠の高さを 200 以上にする） */
.yt-art{position:relative;display:block;margin:0;width:100%;aspect-ratio:16/9;overflow:hidden;background:var(--yt-fb-bg,#2a1a1f)}
.yt.is-playing .yt-stage{min-height:200px}
.yt-art[data-ratio="9x16"]{aspect-ratio:9/16}
/* 大きさは width/height:100% ではなく min-width:100% + 自動の高さ：読めなかった img（alt=""）は、サイズを CSS で決め打ちしていないとブラウザが壊れた画像のアイコンを描かない。JS なしでも壊れた画像が見えない */
.yt-img{display:block;width:auto;height:auto;min-width:100%;max-width:100%;max-height:100%;object-fit:contain}
.yt-art>.yt-img{position:relative;z-index:1}
.js .yt-art{cursor:pointer}
/* 代替の下地と作品名は常に絵の「下」の層にある（JS なしでも同じ）。読み込み前・読めなかったときは見え、読めた絵（不透明・枠いっぱい）が上から覆い隠す。絵の上には出ない */
.yt-fb{display:flex;position:absolute;inset:0;z-index:0;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;text-align:center;background:var(--yt-fb-bg,#2a1a1f);color:var(--yt-fb-fg,#fff6ea);box-shadow:inset 0 0 0 2px var(--yt-fb-line,rgba(255,255,255,.22))}
.yt-fb-t{font:700 clamp(18px,3.2vw,28px)/1.5 var(--f-body,sans-serif);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yt-art.is-failed .yt-img,.yl-th.is-failed .yt-img{display:none}
.yl-th{position:relative;display:block;flex:none;width:96px;aspect-ratio:16/9;overflow:hidden;background:var(--yl-th-bg,#2a1a1f)}
.yl-th.is-failed::after{content:"";position:absolute;inset:0;margin:auto;width:0;height:0;border-left:14px solid var(--yl-th-fg,#fff6ea);border-top:9px solid transparent;border-bottom:9px solid transparent}
@media (min-width:768px){.yl-th{width:128px}}
/* JS なし：枠全体が YouTube へのリンク。JS あり：絵の外の再生ボタン（絵そのものを押しても再生） */
.yt-stage>.yt-open{position:absolute;inset:0;z-index:5;display:block}
.js .yt-stage>.yt-open{display:none}
.yt-play{display:none;margin:var(--yt-gap,16px) 0 0;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;border-radius:var(--yt-radius,999px)}
.js .yt-play{display:inline-flex}
.yt-badge{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 24px 0 20px;border-radius:var(--yt-radius,999px);background:var(--yt-bg,#fff6ea);color:var(--yt-fg,#2a1a1f);
  font:700 17px/1 var(--f-body,sans-serif);letter-spacing:.04em;box-shadow:var(--yt-shadow,none);transition:transform 160ms ease}
.yt-play:hover .yt-badge{transform:translateY(-2px)}
.yt-play:active .yt-badge{transform:scale(.97)}
.yt-play:focus-visible,.yt-open:focus-visible{outline:3px solid var(--yt-ring,#d8445b);outline-offset:3px}
.yt-open:focus-visible{outline-offset:-6px}
.yt-tri{width:16px;height:16px;flex:none}
.yt-stage>iframe{position:absolute;inset:0;z-index:6;width:100%;height:100%;border:0;background:#000}
.yt.is-playing>.yt-play{visibility:hidden}
@media (max-width:767px){.js .yt-play{display:flex;width:100%}.yt-badge{width:100%}}
.yl-ar{width:16px;height:16px;flex:none}
@media (prefers-reduced-motion:reduce){.yt-badge{transition:none}}
`;

export const playerJS = String.raw`(()=>{
let cur=null;
const stop=f=>{const i=f.querySelector('iframe');if(i)i.remove();f.classList.remove('is-playing');if(cur===f)cur=null};
function play(f){
  if(f.classList.contains('is-playing'))return;
  if(cur)stop(cur);
  const i=document.createElement('iframe');
  i.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(f.dataset.ytId)+'?autoplay=1&rel=0&playsinline=1';
  i.title=f.dataset.ytTitle;
  i.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  i.allowFullscreen=true;
  i.referrerPolicy='strict-origin-when-cross-origin';
  f.querySelector('.yt-stage').appendChild(i);f.classList.add('is-playing');cur=f;
}
document.querySelectorAll('[data-yt]').forEach(f=>{
  f.querySelector('.yt-play').addEventListener('click',()=>play(f));
  f.querySelector('.yt-art').addEventListener('click',()=>play(f));
});
})();`;
