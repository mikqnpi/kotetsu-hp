// v22 作品の再生枠（A / B / C 共通）。各節は代表 1 本だけ。ほかの作品のサムネイルや一覧は出さない。
//   thumbArt(work)               代表 1 本の絵 = YouTube の実サムネイル（i.ytimg.com の maxresdefault、1280×720、16:9）。切り取らず、文字を重ねない。読めなければ下地 + 作品名
//   playFrame(artHtml, work)     .yt = 絵の枠（.yt-stage：絵 + JS なしのリンク + iframe）と、枠の外に置く再生ボタン（.yt-play、いちご色）。ボタンは絵に重ねない。
//                                押したときだけ youtube-nocookie の iframe を同じ枠（.yt-stage）に読み込む。JS なし：枠全体が YouTube へのリンク（.yt-open）で、ボタンは出ない。
//                                外部リンクは各案が文字のリンクで置く（data-hero-cta）。
//   chanLink(channel)            節の最後の「もっと見る」（チャンネルへの文字のリンク。控えめに 1 つ）
//   playerCSS / playerJS         共通の部品（色は --yt-bg / --yt-fg / --yt-ring で案ごとに変えられる。既定はいちご色）。JS は同時に 1 本だけ再生する。
//                                document に 'yt-stop' を送ると、再生中の 1 本を止めて絵に戻す（B のタブの切り替えで使う）。
// 読み込みの重い埋め込みは、押す前には一切つくらない（iframe も youtube-nocookie への通信もなし。押す前の通信はサムネイルの i.ytimg.com だけ）。直接のリンクは、各案の文字のリンクに常にある。
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = 'target="_blank" rel="noopener noreferrer"';
const tri = '<svg class="yt-tri" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 3L17 10L5 17Z" fill="currentColor"/></svg>';
export const arrow = '<svg class="yt-ar" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M7 4h9v9M16 4 5 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ---- YouTube の実サムネイル（i.ytimg.com。作品の動画 ID から）。切り取らず、文字を重ねない。読み込めなかったときは onerror で .is-failed を付け、代替の下地 + 作品名を見せる。
export const THUMB = { kind: 'maxresdefault', w: 1280, h: 720 };
export const thumbSrc = (id) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${THUMB.kind}.jpg`;

/** 代表の絵（実サムネイル）。.yt-fb（下地 + 作品名）は絵の下の層に常に置く：読み込み前・失敗時は見え、読めた絵が覆うので絵の上に文字は出ない。JS なしでも同じ（失敗時の .is-failed は絵を畳むだけ）。 */
export function thumbArt(w) {
  return `<figure class="yt-art" data-art data-thumb aria-label="${esc(w.title)}"><img class="yt-img" src="${thumbSrc(w.id)}" alt="" width="${THUMB.w}" height="${THUMB.h}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('[data-thumb]').classList.add('is-failed')"><span class="yt-fb" aria-hidden="true"><span class="yt-fb-t">${esc(w.title)}</span></span></figure>`;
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

export const chanLink = (channel) => `<p class="yt-more"><a class="yt-chan" href="${esc(channel.href)}" ${ext}><span>${esc(channel.label)}</span>${arrow}</a></p>`;

export const playerCSS = String.raw`
.yt{position:relative;display:block}
.yt-stage{position:relative}
/* 実サムネイル：切り取らない（枠の比率 = 画像の比率 16:9。object-fit:contain）。画像の上には何も重ねない（再生ボタンも枠の外）。YouTube の埋め込みは 200×200 より小さくしない（再生中だけ枠の高さを 200 以上にする） */
.yt-art{position:relative;display:block;margin:0;width:100%;aspect-ratio:16/9;overflow:hidden;background:var(--yt-fb-bg,#2a1a1f)}
.yt.is-playing .yt-stage{min-height:200px}
/* 大きさは width/height:100% ではなく min-width:100% + 自動の高さ：読めなかった img（alt=""）は、サイズを CSS で決め打ちしていないとブラウザが壊れた画像のアイコンを描かない。JS なしでも壊れた画像が見えない */
.yt-img{display:block;width:auto;height:auto;min-width:100%;max-width:100%;max-height:100%;object-fit:contain}
.yt-art>.yt-img{position:relative;z-index:1}
.js .yt-art{cursor:pointer}
/* 代替の下地と作品名は常に絵の「下」の層にある（JS なしでも同じ）。読み込み前・読めなかったときは見え、読めた絵（不透明・枠いっぱい）が上から覆い隠す。絵の上には出ない */
.yt-fb{display:flex;position:absolute;inset:0;z-index:0;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;text-align:center;background:var(--yt-fb-bg,#2a1a1f);color:var(--yt-fb-fg,#fff6ea);box-shadow:inset 0 0 0 2px var(--yt-fb-line,rgba(255,255,255,.22))}
.yt-fb-t{font:700 clamp(18px,3.2vw,28px)/1.5 var(--f-body,sans-serif);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yt-art.is-failed .yt-img{display:none}
/* JS なし：枠全体が YouTube へのリンク。JS あり：絵の外の再生ボタン（絵そのものを押しても再生） */
.yt-stage>.yt-open{position:absolute;inset:0;z-index:5;display:block}
.js .yt-stage>.yt-open{display:none}
.yt-play{display:none;margin:var(--yt-gap,16px) 0 0;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;border-radius:var(--yt-radius,999px)}
.js .yt-play{display:inline-flex}
/* 再生ボタンはいちご色（絵の外・塗りの操作はこの 1 つだけ。白い文字で 5:1 以上） */
.yt-badge{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 24px 0 20px;border-radius:var(--yt-radius,999px);background:var(--yt-bg,#c8364f);color:var(--yt-fg,#fff);
  font:700 17px/1 var(--f-body,sans-serif);letter-spacing:.04em;box-shadow:var(--yt-shadow,0 4px 0 rgba(90,58,44,.28));transition:transform 160ms ease}
.yt-play:hover .yt-badge{transform:translateY(-2px)}
.yt-play:active .yt-badge{transform:scale(.97)}
.yt-play:focus-visible,.yt-open:focus-visible{outline:3px solid var(--yt-ring,#c8364f);outline-offset:3px}
.yt-open:focus-visible{outline-offset:-6px}
.yt-tri{width:16px;height:16px;flex:none}
.yt-stage>iframe{position:absolute;inset:0;z-index:6;width:100%;height:100%;border:0;background:#000}
.yt.is-playing>.yt-play{visibility:hidden}
@media (max-width:767px){.js .yt-play{display:flex;width:100%}.yt-badge{width:100%}}
.yt-ar{width:16px;height:16px;flex:none}
.yt-more{margin:0}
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
document.addEventListener('yt-stop',()=>{if(cur)stop(cur)});
})();`;
