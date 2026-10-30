// v22 作品の節（#song #voice #drama）に載せる作品の割り当て。A / B / C と check.mjs が同じものを読む。
//   各節は「代表 1 本」だけを、ページの中で再生できる大きな 16:9 の枠にする。ほかの作品のサムネイルや一覧は出さない。続きは節の「もっと見る」（チャンネルへの文字リンク）から YouTube で見てもらう。
//   代表（featured）は works.mjs の動画 ID（歌 = 5周年ありがとう歌枠／ボイス = 雨の日／朗読・ボイスドラマ = にっこにこで…）。ほかの作品のデータは works.mjs に残す（削除しない）。
//   sectionData(key) → { key, label, action, hero, channel }
//     hero    = 代表の作品（+ ratio / sub / action）
//     channel = 節の最後の 1 つの行き先（「もっと見る」→ チャンネル）
import { facts } from './kit.mjs';
import { songs, utawaku, voices, voiceChannel, readings } from './works.mjs';

export const featured = { song: '4WzLOrAnNIY', voice: 'q3-bh1oWbyo', drama: 'EkOoxb5VEbg' };

const voiceCh = { label: 'もっと見る｜こてつぼいす（YouTube）', href: voiceChannel };
const SECTIONS = [
  {
    key: 'song', label: '歌', action: 'YouTubeで聴く',
    groups: [{ title: '歌ってみた', ratio: '9:16', works: songs }, { title: '歌枠', ratio: '16:9', works: utawaku }],
    channel: { label: `もっと見る｜${facts.youtubeName}（YouTube）`, href: facts.youtube },
  },
  { key: 'voice', label: 'ボイス', action: 'YouTubeで聴く', groups: [{ title: '', ratio: '16:9', works: voices }], channel: voiceCh },
  { key: 'drama', label: '朗読・ボイスドラマ', action: 'YouTubeで聴く', groups: [{ title: '', ratio: '16:9', works: readings }], channel: voiceCh },
];

const sub = (w) => w.credit || w.series || w.kind || '';

/** 節に属する作品の全部（データは削除しない。check.mjs が、ページに出す作品がここにあることを見る） */
export const sectionWorkIds = (key) => SECTIONS.find((s) => s.key === key).groups.flatMap((g) => g.works.map((w) => w.id));

/** ページに出す作品 = 代表だけ（check.mjs が過不足を見る） */
export const shownWorkIds = (key) => [featured[key]];

export function sectionData(key) {
  const s = SECTIONS.find((x) => x.key === key);
  if (!s) throw new Error(`unknown section ${key}`);
  for (const g of s.groups) {
    const w = g.works.find((x) => x.id === featured[key]);
    if (w) return { key, label: s.label, action: s.action, hero: { ...w, ratio: g.ratio, sub: sub(w) || g.title, action: s.action }, channel: s.channel };
  }
  throw new Error(`#${key}: work ${featured[key]} is not in this section of works.mjs`);
}
