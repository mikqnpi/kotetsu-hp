// v22 作品の節（#song #voice #drama）に載せる作品の割り当て。A / B / C と check.mjs が同じものを読む。
//   各節は「代表 1 本」だけをページの中で再生できる大きな枠にし、残りは YouTube へのリンク行にする。
//   代表（featured）は works.mjs の動画 ID。同じ動画が voice と drama の両方にあるため、重複は朗読・ボイスドラマに集約する（ボイスの節から外す）。
//   ページに出すのは「代表 1 本 + リンク行 最大 2 本（MORE）」だけ。残りの作品は works.mjs に残し、節の最後の「もっと見る」（チャンネル）から YouTube で見てもらう。
//   sectionData(key) → { key, label, action, hero, groups, channel }
//     hero   = 代表の作品（+ ratio / sub / action）
//     groups = リンク行の作品。見出しのない 1 まとまり（行がなければ空配列＝空の見出しや枠を出さない）
//     channel = 節の最後の 1 つの行き先（「もっと見る」→ チャンネル）
import { facts } from './kit.mjs';
import { songs, utawaku, voices, voiceSeries, voiceChannel, readings } from './works.mjs';

export const featured = { song: '15UT1wTy__Q', voice: 'q3-bh1oWbyo', drama: 'EkOoxb5VEbg' };

const inDrama = new Set(readings.map((r) => r.id));
const rank = (s) => { const i = voiceSeries.indexOf(s); return i < 0 ? voiceSeries.length : i; };
// ボイスはシリーズ順（voiceSeries の順。ないシリーズは後ろ）。同順位は works.mjs の並びのまま
const voiceOnly = voices.map((v, i) => ({ v, i })).filter(({ v }) => !inDrama.has(v.id)).sort((a, b) => rank(a.v.series) - rank(b.v.series) || a.i - b.i).map((x) => x.v);

// リンク行に出す作品（works.mjs の動画 ID。各節 最大 2 本。朗読・ボイスドラマは代表のほか 1 本しかない）
export const MORE = { song: ['_ehBbdIn1Do', '4WzLOrAnNIY'], voice: ['CQho_A5NoDc', 'MeOgcqHAfFM'], drama: ['88C3k9yqYLU'] };

const voiceCh = { label: 'もっと見る｜こてつぼいす（YouTube）', href: voiceChannel };
const SECTIONS = [
  {
    key: 'song', label: '歌', action: 'YouTubeで聴く',
    groups: [{ title: '歌ってみた', ratio: '9:16', works: songs }, { title: '歌枠', ratio: '16:9', works: utawaku }],
    channel: { label: `もっと見る｜${facts.youtubeName}（YouTube）`, href: facts.youtube },
  },
  { key: 'voice', label: 'ボイス', action: 'YouTubeで聴く', groups: [{ title: '', ratio: '16:9', works: voiceOnly }], channel: voiceCh },
  { key: 'drama', label: '朗読・ボイスドラマ', action: 'YouTubeで聴く', groups: [{ title: '', ratio: '16:9', works: readings }], channel: voiceCh },
];

const sub = (w) => w.credit || w.series || w.kind || '';

/** 節に属する作品の全部（データは削除しない。check.mjs が、ページに出す作品がここにあることを見る） */
export const sectionWorkIds = (key) => SECTIONS.find((s) => s.key === key).groups.flatMap((g) => g.works.map((w) => w.id));

/** ページに出す作品 = 代表 + リンク行（check.mjs が過不足を見る） */
export const shownWorkIds = (key) => [featured[key], ...MORE[key]];

export function sectionData(key) {
  const s = SECTIONS.find((x) => x.key === key);
  if (!s) throw new Error(`unknown section ${key}`);
  const find = (id) => {
    for (const g of s.groups) { const w = g.works.find((x) => x.id === id); if (w) return { ...w, ratio: g.ratio, sub: sub(w) || g.title, action: s.action }; }
    throw new Error(`#${key}: work ${id} is not in this section of works.mjs`);
  };
  const hero = find(featured[key]);
  const rows = MORE[key].map(find);
  return { key, label: s.label, action: s.action, hero, groups: rows.length ? [{ title: '', ratio: hero.ratio, works: rows }] : [], channel: s.channel };
}
