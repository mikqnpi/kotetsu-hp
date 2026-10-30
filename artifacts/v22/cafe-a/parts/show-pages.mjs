// 作品の節の登録簿。build.mjs がトップ（index.html）の #song #voice #drama に節を作る。
// 作品の割り当て（代表 1 本・チャンネル）は shared/showcase.mjs。節の本体は g-gallery.mjs の gallery()。id は shared/integrate.mjs で節ごとに分ける。
import { sectionData } from '../../shared/showcase.mjs';
import { playerJS } from '../../shared/player.mjs';
import { scopeFragment, worksSection, worksCSS } from '../../shared/integrate.mjs';
import { gallery, galleryCSS } from './g-gallery.mjs';

export const KEYS = ['song', 'voice', 'drama'];
export const showcaseCSS = [galleryCSS, worksCSS].join('\n');
export const showcaseJS = playerJS;

// 看板の絵（手描きの音符・マイク・カップ）。肉球は全節の右側に付く
const ICON = { song: 'caf-note', voice: 'caf-mic', drama: 'caf-cup-icon' };

/** 1 節ぶん（<section id="song"> など）。 */
export function showcaseSection(key) {
  const d = sectionData(key);
  return worksSection(key, d.label, scopeFragment(gallery({ key, title: d.label, icon: ICON[key], hero: d.hero, channel: d.channel }), key));
}
