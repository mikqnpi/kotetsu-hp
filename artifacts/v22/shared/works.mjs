// v22 works data — real titles and URLs from Kotetsu's YouTube channels (collected 2026-10-29,
// artifacts/v22-research/yt-titles.json). Each work has a `mood` that drives how the showcase page frames it:
//   sweet  = 可愛い／甘々      cool = カッコいい／ギャップ      dark = シリアス／ヤンデレ／夜
// `art` is the slot for the official illustration / MV still / voice-work visual. Until the owner supplies
// them the pages draw a placeholder (kvSlot of the figure) — never the YouTube thumbnails (no permission).
// `cover` = hand-set lines for the cover lettering inside the placeholder key visual (each line is nowrap).
// Titles are shown short (the 「…」 part or the core phrase); the full title stays in `full` for links/aria.
const yt = id => `https://www.youtube.com/watch?v=${id}`;
const short = id => `https://www.youtube.com/shorts/${id}`;
export const voiceChannel = 'https://www.youtube.com/@%E4%BB%94%E7%8A%AC%E4%B9%83%E3%81%93%E3%81%A6%E3%81%A4';

export const songs = [
  {id: '15UT1wTy__Q', cover: ["おじゃま虫"], href: short('15UT1wTy__Q'), title: 'おじゃま虫', credit: 'DECO*27', kind: '歌ってみた', mood: 'cool', full: '【歌にした想い】大好きすぎて、君に歌いたくなったんだ♡ #歌ってみたshort #おじゃま虫 #DECO*27'},
  {id: '_ehBbdIn1Do', cover: ["恋愛","サーキュレーション"], href: short('_ehBbdIn1Do'), title: '恋愛サーキュレーション', credit: '', kind: '歌ってみた', mood: 'sweet', full: '「あの子、こんな声で歌うの…？」恋しちゃう歌声ギャップshort #恋愛サーキュレーション'},
  {id: 'bi27eTu8Ai4', cover: ["可愛くて","ごめん"], href: short('bi27eTu8Ai4'), title: '可愛くてごめん', credit: '', kind: '歌ってみた', mood: 'sweet', full: '突然のアイドルモード！？地声からの爆かわギャップ！#可愛くてごめん'},
];
export const utawaku = [
  {id: '4WzLOrAnNIY', cover: ["5周年","ありがとう歌枠"], href: yt('4WzLOrAnNIY'), title: '5周年ありがとう歌枠', mood: 'sweet'},
  {id: 'GcN-WwFBh3g', cover: ["誕生日","歌枠"], href: yt('GcN-WwFBh3g'), title: '誕生日歌枠', mood: 'sweet'},
  {id: 'VTuUhEccKxs', cover: ["HoneyWorks","曲縛り"], href: yt('VTuUhEccKxs'), title: 'HoneyWorks曲縛り', mood: 'sweet'},
  {id: 'KzNtGfZfsFg', cover: ["アニソン＆","ゲーソン祭り"], href: yt('KzNtGfZfsFg'), title: 'アニソン＆ゲーソン祭り', mood: 'cool'},
  {id: 'sf7ddx-fNfw', cover: ["ハロウィン","歌枠"], href: yt('sf7ddx-fNfw'), title: 'ハロウィン歌枠', mood: 'cool'},
];
export const voices = [
  // dark / serious
  {id: 'JraYSPv8agg', cover: ["大好きな配信者に","攫われて、","もう戻れなくなってて…"], href: yt('JraYSPv8agg'), title: '大好きな配信者に攫われて、もう戻れなくなってて…', series: 'ヤンデレ', mood: 'dark'},
  {id: 'Rc4pYv_7_M8', cover: ["スケジュールも心も、","全部こてつが","管理するね♡"], href: yt('Rc4pYv_7_M8'), title: 'スケジュールも心も、全部こてつが管理するね♡', series: 'ヤンデレ', mood: 'dark'},
  {id: 'EkOoxb5VEbg', cover: ["にっこにこで、","あなたの絶望","ぶっ壊しにきました♡"], href: yt('EkOoxb5VEbg'), title: 'にっこにこで、あなたの絶望ぶっ壊しにきました♡', series: 'ボイスドラマ', mood: 'dark'},
  {id: '88C3k9yqYLU', cover: ["コンビニ"], href: yt('88C3k9yqYLU'), title: '『コンビニ』──ただの“帰り道”じゃなかった。', series: 'ボイスドラマ', mood: 'dark'},
  // cool
  {id: 'u0vBvI4_cxY', cover: ["護衛任務中に","恋しても…","守り抜ける？"], href: yt('u0vBvI4_cxY'), title: '護衛任務中に恋しても…守り抜ける？', series: '甘ギャル護衛', mood: 'cool'},
  {id: 'AZkKul9_lFA', cover: ["やさしい冒険へ。"], href: yt('AZkKul9_lFA'), title: 'やさしい冒険へ。バッジを集める癒しの物語', series: '眠れない夜', mood: 'cool'},
  {id: 'QMmouClTFgc', cover: ["紅茶の魔法と","秘密の約束"], href: yt('QMmouClTFgc'), title: '紅茶の魔法と秘密の約束', series: '魔法', mood: 'cool'},
  // sweet
  {id: 'CQho_A5NoDc', cover: ["ずっと","好きでした。"], href: yt('CQho_A5NoDc'), title: 'ずっと好きでした。幼なじみに夜の公園で告白される夜', series: 'すれ違いと、ときめき', mood: 'sweet'},
  {id: 'q3-bh1oWbyo', cover: ["雨の日、","泣いてた","犬耳少女を拾ったら…"], href: yt('q3-bh1oWbyo'), title: '雨の日、泣いてた犬耳少女を拾ったら…', series: 'わんこ系彼女', mood: 'sweet'},
  {id: 'MeOgcqHAfFM', cover: ["眠れない夜に、","朝まで通話しよ？"], href: yt('MeOgcqHAfFM'), title: '眠れない夜に、朝まで通話しよ？', series: '癒し', mood: 'sweet'},
  {id: '_yZy8of8rXI', cover: ["こてつ","ポーション店"], href: yt('_yZy8of8rXI'), title: 'こてつポーション店', series: '後輩彼女', mood: 'sweet'},
];
export const voiceSeries = ['日常のシチュエーション', 'ヤンデレ', 'わんこ系彼女', 'すれ違いと、ときめき', '甘ギャル護衛', '後輩彼女', 'ごほうび甘え系', '甘々彼女／季節', '癒し'];
export const readings = [
  {id: 'EkOoxb5VEbg', cover: ["にっこにこで、","あなたの絶望","ぶっ壊しにきました♡"], href: yt('EkOoxb5VEbg'), title: 'にっこにこで、あなたの絶望ぶっ壊しにきました♡', kind: 'ボイスドラマ', mood: 'dark'},
  {id: '88C3k9yqYLU', cover: ["コンビニ"], href: yt('88C3k9yqYLU'), title: '『コンビニ』', kind: 'ボイスドラマ', mood: 'dark'},
];
