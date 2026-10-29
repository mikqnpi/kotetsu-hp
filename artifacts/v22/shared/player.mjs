// v22 作品の再生枠とリンク行（A / B / C 共通）。
//   thumbArt(work)               代表 1 本の絵 = YouTube の実サムネイル（i.ytimg.com）。リンク行の小さな絵も同じ（moreRows）。切り取らず、文字を重ねない。読めなければ下地 + 作品名
//   playFrame(artHtml, work)     代表 1 本の絵（thumbArt）を .yt で包む。押したときだけ youtube-nocookie の iframe を同じ枠に読み込む。
//                                JS なし：枠全体が YouTube へのリンク（.yt-open）。JS あり：枠全体が再生ボタン（.yt-play）。
//   moreRows({ groups, label, channel })   リンク行（最大 2 本）と「もっと見る」（チャンネル）。行は <a> 全体が YouTube へのリンクで、ボタンは繰り返さない（右端に矢印だけ）。
//   playerCSS / playerJS         共通の部品（色は --yt-bg / --yt-fg / --yt-ring で案ごとに変える）。JS は同時に 1 本だけ再生する
// 読み込みの重い埋め込みは、押す前には一切つくらない（iframe も youtube-nocookie への通信もなし。押す前の通信はサムネイルの i.ytimg.com だけ）。直接のリンクは、ヒーローの行動ボタンと各行に常にある。
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = 'target="_blank" rel="noopener noreferrer"';
const tri = '<svg class="yt-tri" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 3L17 10L5 17Z" fill="currentColor"/></svg>';
const arrow = '<svg class="yl-ar" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M7 4h9v9M16 4 5 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ---- YouTube の実サムネイル（i.ytimg.com。作品の動画 ID から）。代表の横長 = maxresdefault（1280×720）／縦のショート = oar2（1080×1920）／リンク行 = mqdefault（320×180）。
//   どれも切り取らず、文字を重ねない。読み込めなかったときは onerror で .is-failed を付け、代替の下地（+ 代表は作品名）を見せる。
export const THUMB = {
  wide: { kind: 'maxresdefault', w: 1280, h: 720 },
  tall: { kind: 'oar2', w: 1080, h: 1920 },
  row: { kind: 'mqdefault', w: 320, h: 180 },
};
export const thumbSrc = (id, t) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${t.kind}.jpg`;
const thumbImg = (w, t) => `<img class="yt-img" src="${thumbSrc(w.id, t)}" alt="" width="${t.w}" height="${t.h}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('[data-thumb]').classList.add('is-failed')">`;

/** 代表の絵（実サムネイル）。ratio '9:16' は縦、それ以外は横長。作品名はふだん出さない（画像に文字を重ねない）。失敗時だけ .yt-fb（下地 + 作品名）が出る。 */
export function thumbArt(w, ratio = w.ratio) {
  const tall = ratio === '9:16';
  return `<figure class="yt-art" data-art data-thumb data-ratio="${tall ? '9x16' : '16x9'}" aria-label="${esc(w.title)}">${thumbImg(w, tall ? THUMB.tall : THUMB.wide)}<span class="yt-fb" aria-hidden="true"><span class="yt-fb-t">${esc(w.title)}</span></span></figure>`;
}

export function playFrame(artHtml, w, { cls = '' } = {}) {
  return `<div class="yt${cls ? ' ' + cls : ''}" data-yt data-yt-id="${esc(w.id)}" data-yt-title="${esc(`YouTube動画：${w.title}`)}">
${artHtml}
<a class="yt-open" href="${esc(w.href)}" ${ext} aria-label="${esc(w.title)}をYouTubeで開く"></a>
<button class="yt-play" type="button" aria-label="${esc(w.title)}をここで再生"><span class="yt-badge">${tri}<span>ここで再生</span></span></button>
</div>`;
}

export function moreRows({ groups, label, channel }) {
  const row = (w) => `<li><a class="yl-row" id="work-${esc(w.id)}" href="${esc(w.href)}" ${ext} data-mood="${w.mood}" aria-label="${esc(`${w.title}（${w.action}）`)}"><span class="yl-th" data-thumb aria-hidden="true">${thumbImg(w, THUMB.row)}</span><span class="yl-ti" data-work-title>${esc(w.title)}</span>${w.sub ? `<span class="yl-by">${esc(w.sub)}</span>` : ''}<span class="yl-go" aria-hidden="true">${arrow}</span></a></li>`;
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
.yt{position:relative}
/* 実サムネイル：切り取らない（枠の比率 = 画像の比率。object-fit:contain）。画像の上に重ねるのは再生のボタンだけ。YouTube の埋め込みは 200×200 より小さくしない（再生中だけ .yt の高さを 200 以上にする） */
.yt-art{position:relative;display:block;margin:0;width:100%;aspect-ratio:16/9;overflow:hidden;background:var(--yt-fb-bg,#2a1a1f)}
.yt.is-playing{min-height:200px}
.yt-art[data-ratio="9x16"]{aspect-ratio:9/16}
.yt-img{display:block;width:100%;height:100%;object-fit:contain}
/* 読み込めなかったとき（onerror → .is-failed）：代替の下地と作品名 */
.yt-fb{display:none;position:absolute;inset:0;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;text-align:center;background:var(--yt-fb-bg,#2a1a1f);color:var(--yt-fb-fg,#fff6ea);box-shadow:inset 0 0 0 2px var(--yt-fb-line,rgba(255,255,255,.22))}
.yt-fb-t{font:700 clamp(18px,3.2vw,28px)/1.5 var(--f-body,sans-serif);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yt-art.is-failed .yt-img,.yl-th.is-failed .yt-img{display:none}
.yt-art.is-failed .yt-fb{display:flex}
.yl-th{position:relative;display:block;flex:none;width:96px;aspect-ratio:16/9;overflow:hidden;background:var(--yl-th-bg,#2a1a1f)}
.yl-th.is-failed::after{content:"";position:absolute;inset:0;margin:auto;width:0;height:0;border-left:14px solid var(--yl-th-fg,#fff6ea);border-top:9px solid transparent;border-bottom:9px solid transparent}
@media (min-width:768px){.yl-th{width:128px}}
.yt>.yt-open,.yt>.yt-play{position:absolute;inset:0;z-index:5;display:block;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit}
.js .yt>.yt-open{display:none}
.yt>.yt-play{display:none;align-items:flex-end;justify-content:flex-end;box-sizing:border-box;padding:var(--yt-pad,12px);cursor:pointer}
.js .yt>.yt-play{display:flex}
.yt-badge{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;background:var(--yt-bg,#fff6ea);color:var(--yt-fg,#2a1a1f);
  font:700 16px/1 var(--f-body,sans-serif);letter-spacing:.04em;box-shadow:0 0 0 2px var(--yt-ring,#d8445b),0 4px 14px rgba(0,0,0,.35);transition:transform 160ms ease}
.yt-play:hover .yt-badge{transform:scale(1.04)}
.yt-play:active .yt-badge{transform:scale(.97)}
.yt-play:focus-visible,.yt-open:focus-visible{outline:3px solid var(--yt-ring,#d8445b);outline-offset:-6px}
.yt-tri{width:16px;height:16px;flex:none}
.yt>iframe{position:absolute;inset:0;z-index:6;width:100%;height:100%;border:0;background:#000}
.yt.is-playing>.yt-play{display:none}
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
  f.appendChild(i);f.classList.add('is-playing');cur=f;
}
document.querySelectorAll('[data-yt]').forEach(f=>f.querySelector('.yt-play').addEventListener('click',()=>play(f)));
})();`;
