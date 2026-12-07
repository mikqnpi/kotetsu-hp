// TOP の「最新の配信・動画・ショート」（public/index.html #latest）のカードを作る。tools/fetch-youtube.mjs が、毎朝この HTML を
// <!-- yt:live:start -->〜<!-- yt:live:end -->（video・short も同じ）の間に書く。カードの形は PICK UP（.op-card）と同じで、紹介文の代わりに公開日を出す。
// class は op-* と lt-*。MiqEdit の宣言（data-miq-fields の li.gw-it、data-miq-mirror の li.cr-row）には当たらない（docs/v25-production-design.md §4.3）。
export const KINDS = [
  { key: 'live', label: '配信アーカイブ', flavor: 'mint' },
  { key: 'video', label: '動画', flavor: 'custard' }, // 作品アーカイブの「動画」と同じ味。ショートも動画の仲間
  { key: 'short', label: 'ショート', flavor: 'custard' },
];
export const PER_KIND = 4;

const GO = '<i class="go go-yt" aria-hidden="true"><svg viewBox="0 0 26 26" focusable="false"><path d="M9.4 6.9C9.4 5.5 10.9 4.7 12.1 5.4L21.6 11.4C22.7 12.1 22.7 13.8 21.6 14.5L12.1 20.6C10.9 21.3 9.4 20.5 9.4 19.1Z" fill="currentColor"/></svg></i>';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ID = /^[\w-]{11}$/;

/** 一覧に出す短い題：末尾のハッシュタグの並び（「#vtuber #shorts」「【 #新人vtuber 】」）を外す。外すと空になるなら元の題 */
export function displayTitle(t) {
  const s = t.replace(/\s*[【\[［]\s*(?:#\S+\s*)+[】\]］]\s*$/u, '').replace(/(\s*[#＃]\S+)+\s*$/u, '').trim();
  return s || t.trim();
}

/** 1 本のカード。item = { id, title, published（ISO, +09:00）, kind } */
export function card(item) {
  if (!ID.test(item.id)) throw new Error(`youtube-render: 動画 ID の形が違う：${item.id}`);
  const k = KINDS.find((x) => x.key === item.kind);
  if (!k) throw new Error(`youtube-render: 種類が違う：${item.kind}`);
  const t = displayTitle(item.title), day = item.published.slice(0, 10);
  const href = item.kind === 'short' ? `https://www.youtube.com/shorts/${item.id}` : `https://www.youtube.com/watch?v=${item.id}`;
  return `<li class="op-it lt-it" data-flavor="${k.flavor}"><a class="op-card lt-card" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t)}（${k.label}、YouTubeで見る）">
    <span class="op-ph"><span class="ath"><span class="ath-fb" aria-hidden="true">${esc(t)}</span><img src="https://i.ytimg.com/vi/${item.id}/mqdefault.jpg" alt="" width="320" height="180" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('is-failed')"></span></span>
    <span class="op-tx"><time class="lt-d" datetime="${day}">${day.replaceAll('-', '.')}</time><span class="op-t clamp2">${esc(t)}</span><span class="op-go">${GO}<span class="go-l">YouTubeで見る</span></span></span>
  </a></li>`;
}

/** 種類ごとの目印の中身（前後の改行つき）。items は新しい順 */
export function region(items) {
  return '\n' + items.map(card).join('\n') + '\n';
}
