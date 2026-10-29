// 守りたい語（途中で改行させない）を <span class="kw">…</span> で包む後処理。
// タグ・属性・script/style/title/svg の中身には触れず、本文テキストだけを対象にする。
const WORDS = ['いらっしゃいませ', '子犬系VTuber', '仔犬系VTuber', 'わんこVTuber', 'こてつぼいす', '「こてうた」', 'こてうた', 'シチュエーションボイス', 'ショート', 'アニソン', 'ボカロ', 'アレンジ', '犬小屋ゲーム部屋', '寄り添う', 'おはよ！おきおき！', 'ゆるふぁい', 'ルイボス豆乳ラテ', 'シナモン茶', 'ファンアート', 'ハッシュタグ', 'ポストの前', '甘えん坊', '飼い主さん', 'こてつ健康部', 'ボイスドラマ', 'わんとも'];
const re = new RegExp([...WORDS].sort((a, b) => b.length - a.length).join('|'), 'g');
const SKIP = new Set(['script', 'style', 'title', 'svg', 'textarea']);

export function protect(html) {
  const parts = html.split(/(<!--[\s\S]*?-->|<[^>]+>)/);
  let skip = null;
  return parts.map((seg, i) => {
    if (i % 2 === 1) {
      const m = /^<(\/?)([a-zA-Z0-9]+)/.exec(seg);
      if (m) {
        const tag = m[2].toLowerCase();
        if (!m[1] && SKIP.has(tag) && !seg.endsWith('/>')) skip = tag;
        else if (m[1] && skip === tag) skip = null;
      }
      return seg;
    }
    if (skip || !seg.trim()) return seg;
    return seg.replace(re, (w) => `<span class="kw">${w}</span>`);
  }).join('');
}
