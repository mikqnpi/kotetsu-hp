// v22: the six places of the shop. TOP chalkboard rows and the menu use this one list.
//   in   = anchor inside index.html (song / voice / drama are the work sections #song #voice #drama of the same page)
//   ctx  = 'top' (we are on index.html)  |  'page' (any other page: the anchor is prefixed with index.html)
export const items = [
  { key: 'stream', label: '配信', in: '#stream', icon: 'caf-chalk-controller' },
  { key: 'song', label: '歌', in: '#song', icon: 'caf-chalk-note' },
  { key: 'voice', label: 'ボイス', in: '#voice', icon: 'caf-chalk-headphones' },
  { key: 'drama', label: '朗読・ボイスドラマ', in: '#drama', icon: 'caf-chalk-book' },
  { key: 'profile', label: 'こてつについて', in: '#profile', icon: 'caf-chalk-paw' },
  { key: 'works', label: 'お仕事', in: '#works', icon: 'caf-chalk-envelope' },
];

export const hrefOf = (it, ctx) => (ctx === 'top' ? it.in : 'index.html' + it.in);
