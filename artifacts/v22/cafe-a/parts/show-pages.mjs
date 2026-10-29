// 作品の節の登録簿。build.mjs がトップ（index.html）の #song #voice #drama に節を作る。
// 作品の割り当て（代表 1 本・残りのリンク行・重複の整理）は shared/showcase.mjs。節の本体は g-gallery.mjs の gallery()。id は shared/integrate.mjs で節ごとに分ける。
import { fontsQuery } from '../../shared/keyvisual.mjs';
import { sectionData } from '../../shared/showcase.mjs';
import { playerJS } from '../../shared/player.mjs';
import { scopeFragment, worksSection, worksCSS } from '../../shared/integrate.mjs';
import { gallery, galleryCSS } from './g-gallery.mjs';

export const KEYS = ['song', 'voice', 'drama'];
export const showcaseCSS = [galleryCSS, worksCSS].join('\n');
export const showcaseJS = playerJS;
export const showcaseFonts = fontsQuery; // Shippori Mincho B1（cool / dark の作品名）

/** 1 節ぶん（<section id="song"> など）。 */
export function showcaseSection(key) {
  const d = sectionData(key);
  return worksSection(key, d.label, scopeFragment(gallery({ title: d.label, hero: d.hero, groups: d.groups, channel: d.channel }), key));
}
