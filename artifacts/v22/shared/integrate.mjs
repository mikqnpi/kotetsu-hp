// v22 統合：歌・ボイス・朗読の作品ページ（song / voice / drama）を、トップ index.html の中の節（#song #voice #drama）にまとめる共通の道具。
//   A / B / C の build.mjs が使う。作品の見せ方（額・夜の映画枠・メニューカード）は各案の parts/ にそのまま残す。
//   scopeFragment(html, key)       1 ページぶんの本文を、ほかの節と id が重ならない形にする（work-<id> → <key>-work-<id>、h1 → h2）
//   worksSection(key, label, html) 節の枠（#song など。メニューから飛んだときにフォーカスできる）
//   assertIntegrated(html, where)  完成した HTML の id の重複と、#アンカーの行き先を検査する（壊れていたらビルドを止める）
//   worksCSS                       節の枠だけの CSS（ヘッダーの高さぶんのスクロール余白）
export const WORK_SECTIONS = [
  { key: 'song', label: '歌' },
  { key: 'voice', label: 'ボイス' },
  { key: 'drama', label: '朗読・ボイスドラマ' },
];

/** 同じ作品が voice と drama の両方にあるため、作品の id は節の名前を前に付けて分ける（直リンクは #song-work-<id> など）。 */
export function scopeFragment(html, key) {
  return html
    .replace(/\b(id|data-work)="work-/g, `$1="${key}-work-`)
    .replace(/href="#work-/g, `href="#${key}-work-`)
    .replace(/\bid="stage"/g, `id="${key}-stage"`)
    .replace(/<(\/?)h1\b/g, '<$1h2'); // h1 はトップの「こてつ」だけ
}

export const worksSection = (key, label, html) => `<section id="${key}" class="ws ws-${key}" tabindex="-1" aria-label="${label}">
${html}
</section>`;

export const worksCSS = `.ws{scroll-margin-top:84px}
@media (min-width:1024px){.ws{scroll-margin-top:16px}}
.ws:focus{outline:none}`;

export function assertIntegrated(html, where) {
  const body = html.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, '');
  const seen = new Set(), dup = new Set();
  for (const m of body.matchAll(/\sid="([^"]+)"/g)) (seen.has(m[1]) ? dup : seen).add(m[1]);
  if (dup.size) throw new Error(`${where}: duplicate ids: ${[...dup].join(', ')}`);
  const broken = [...new Set([...body.matchAll(/\shref="#([^"]+)"/g)].map((m) => m[1]).filter((id) => !seen.has(id)))];
  if (broken.length) throw new Error(`${where}: anchors without a target: ${broken.join(', ')}`);
}
