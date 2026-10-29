// 6つの入口（トップの黒板・ヘッダーのメニューで共通）。
//   top  = トップ（index.html）での href       page = ほかのページから見たときの href
// 6 つとも index.html の中の場所。歌・ボイス・朗読・ボイスドラマは作品の節（#song #voice #drama、shared/integrate.mjs）。
export const NAV = [
  { key: 'stream', label: '配信', icon: 'caf-chalk-controller', top: '#stream', page: 'index.html#stream' },
  { key: 'song', label: '歌', icon: 'caf-chalk-note', top: '#song', page: 'index.html#song', file: 'song' },
  { key: 'voice', label: 'ボイス', icon: 'caf-chalk-headphones', top: '#voice', page: 'index.html#voice', file: 'voice' },
  { key: 'drama', label: '朗読・ボイスドラマ', icon: 'caf-chalk-book', top: '#drama', page: 'index.html#drama', file: 'drama' },
  { key: 'profile', label: 'こてつについて', icon: 'caf-chalk-paw', top: '#profile', page: 'index.html#profile' },
  { key: 'works', label: 'お仕事', icon: 'caf-chalk-envelope', top: '#works', page: 'index.html#works' },
];
