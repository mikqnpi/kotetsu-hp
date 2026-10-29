// 6つの行き先（黒板の本日のメニュー・ヘッダーのメニュー共通）
//   top  = index.html から見た href（トップ内のアンカー）
//   sub  = ほかのページから見た href（index.html#…）。6 つとも index.html の中の場所で、歌・ボイス・朗読・ボイスドラマは作品の節（#song #voice #drama）
//   icon = 黒板のチョーク絵
export const nav = [
  { key: 'stream', label: '配信', top: '#stream', sub: 'index.html#stream', icon: 'caf-chalk-controller' },
  { key: 'song', label: '歌', top: '#song', sub: 'index.html#song', icon: 'caf-chalk-note' },
  { key: 'voice', label: 'ボイス', top: '#voice', sub: 'index.html#voice', icon: 'caf-chalk-headphones' },
  { key: 'drama', label: '朗読・ボイスドラマ', top: '#drama', sub: 'index.html#drama', icon: 'caf-chalk-book' },
  { key: 'profile', label: 'こてつについて', top: '#profile', sub: 'index.html#profile', icon: 'caf-chalk-paw' },
  { key: 'works', label: 'お仕事', top: '#works', sub: 'index.html#works', icon: 'caf-chalk-envelope' },
];
export const navHref = (n, onTop) => (onTop ? n.top : n.sub);
