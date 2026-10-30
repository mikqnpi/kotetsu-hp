// 作品の節の登録簿。build.mjs はここに並んだものを、index.html の #<key> の節にする（別ページは書き出さない）。
//   作品の割り当て（代表 1 本・チャンネル）は shared/showcase.mjs の sectionData()。
import { sectionData } from '../../shared/showcase.mjs';
import { sxMain } from './sx-page.mjs';

const SHORT = { song: '歌', voice: 'ボイス', drama: '朗読' }; // 番号の横に出す短い名前
export const showPages = ['song', 'voice', 'drama'].map((key) => {
  const d = sectionData(key);
  return { key, label: d.label, short: SHORT[key], main: () => sxMain({ key, label: d.label, hero: d.hero, channel: d.channel }) };
});
