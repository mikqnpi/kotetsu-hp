// 作品の節の登録簿。build.mjs はここに並んだものを、index.html の #<key> の節にする（別ページは書き出さない）。
//   作品の割り当て（代表 1 本・残りのリンク行・重複の整理）は shared/showcase.mjs の sectionData()。
import { sectionData } from '../../shared/showcase.mjs';
import { sxMain } from './sx-page.mjs';

export const showPages = ['song', 'voice', 'drama'].map((key) => {
  const d = sectionData(key);
  return { key, label: d.label, main: () => sxMain({ key, label: d.label, hero: d.hero, groups: d.groups, channel: d.channel, cta: d.action }) };
});
