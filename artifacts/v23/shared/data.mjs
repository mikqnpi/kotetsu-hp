// v23 作品アーカイブのデータ（A / B / C 共通）。作品を足すときは、ここに 1 行足して build.mjs を動かすだけ。
//   題と ID は、こてつちゃんねる・こてつぼいすの YouTube の実際の題（artifacts/v22-research/yt-titles.json、2026-10-29）と、
//   oEmbed で確かめた題（artifacts/v23-research/oembed.json、2026-11-01）だけ。架空の作品・数字・日付は書かない。
//   夜宵こた名義・R18 寄りの題は載せない。
//
// 1 作品 = { cat, sub, id, title, note, tags?, short?, full? }
//   cat / sub : categories の key
//   id        : YouTube の動画 ID（サムネイルとリンクは自動）
//   title     : 一覧に出す短い題（【】やハッシュタグを除く）
//   note      : 紹介文（全角 40 字まで。題・概要にある事実だけ）
//   tags      : ゲーム名・曲名・企業名など（札と検索に使う）
//   short     : true なら /shorts/<id> へ
// イラスト = { cat:'illust', sub, title, note?, img?, href?, credit:{ name, href? }, sample? }
//   img が無いときは見本の絵。sample:true は「見本」の判を押す（素材が届いたら外す）。

const CH_MAIN = 'https://www.youtube.com/channel/UCJQTNIuyS_7TRgxDt84FkRQ';
const CH_VOICE = 'https://www.youtube.com/@%E4%BB%94%E7%8A%AC%E4%B9%83%E3%81%93%E3%81%A6%E3%81%A4';

export const channels = {
  main: { name: 'こてつちゃんねる', href: CH_MAIN },
  voice: { name: 'こてつぼいす', href: CH_VOICE },
};

// 大カテゴリーと小カテゴリー（表示順）。flavor = 紙と箔の色（archive-kit.mjs の FLAVOR）。more = 「YouTube でもっと見る」の行き先
// 小カテゴリーの「すべて見る」（サイトに出すのは各小カテゴリーの先頭の数本だけ。残りは YouTube で見てもらう）
//   href  : いまの行き先（チャンネルのタブ・チャンネル内検索）。本数は出さない
//   list  : 再生リスト ID（将来用）。USE_PLAYLISTS を true にすると、再生リストへ飛ばして本数（playlists.json）を「（n本）」で出す
//   どちらも無い → 「すべて見る」を出さない（載せている分で全部）
export const USE_PLAYLISTS = false; // 2026-11-01：再生リストでの対応はいったん保留
const S = (q) => `${CH_MAIN}/search?query=${encodeURIComponent(q)}`;
const SV = (q) => `${CH_VOICE}/search?query=${encodeURIComponent(q)}`;
export const categories = [
  { key: 'music', label: '音楽・音声作品', short: '音楽・音声', flavor: 'berry', icon: 'note', more: 'voice',
    subs: [{ key: 'cover', label: '歌ってみた', href: S('歌ってみた'), list: 'PL7Ch0rACq4atcy5t4mhT-Aodsa-7FGfWu' },
      { key: 'situation', label: 'シチュエーションボイス', href: `${CH_VOICE}/videos`, list: 'PLhE7RbwQhiL7efvuLCiKouL7jO4BzRpsc' },
      { key: 'reading', label: '朗読', href: SV('ボイスドラマ'), list: 'PL7Ch0rACq4avbvoS30EBx24r6j6ChCrHY' }] },
  { key: 'stream', label: '配信アーカイブ', short: '配信アーカイブ', flavor: 'mint', icon: 'live', more: 'main',
    subs: [{ key: 'game', label: 'ゲーム実況', href: `${CH_MAIN}/streams` },
      { key: 'utawaku', label: '歌枠', href: S('歌枠'), list: 'PL7Ch0rACq4asxanApxyP1pp5VZzvoNWPX' },
      { key: 'serifu', label: 'セリフ枠', href: S('セリフ枠'), list: 'PL7Ch0rACq4atvITQRdPR3deEbjDNHbZYD' },
      { key: 'talk', label: '雑談', href: S('雑談'), list: 'PL7Ch0rACq4auN4pyibJk6ySpVYpeyRwuz' },
      { key: 'project', label: '企画配信', href: S('企画'), list: 'PL7Ch0rACq4av7K2LdCWdVI-vKvTD2W93X' }] },
  { key: 'video', label: '動画コンテンツ', short: '動画', flavor: 'custard', icon: 'film', more: 'main',
    subs: [{ key: 'voiceclip', label: 'ボイス動画', href: `${CH_MAIN}/shorts`, list: 'PL7Ch0rACq4avCl4O9bArKl6e5Ny-ndSnD' },
      { key: 'clip', label: '切り抜き', href: S('切り抜き'), list: 'PL7Ch0rACq4avQ6m_y8GXcP6IVMmazNiCM' },
      { key: 'vlog', label: 'Vlog', href: `${CH_MAIN}/shorts` },
      { key: 'planned', label: '企画動画', href: `${CH_MAIN}/videos`, list: 'PL7Ch0rACq4as4tDmp_4IYsMgE9L-cBgu-' }] },
  { key: 'illust', label: 'イラストギャラリー', short: 'イラスト', flavor: 'blueberry', icon: 'brush', more: null,
    subs: [{ key: 'single', label: '一枚絵' }, { key: 'sd', label: 'SDイラスト' }, { key: 'season', label: '季節・イベントイラスト' }] },
  { key: 'career', label: '活動・案件実績', short: '活動・案件実績', flavor: 'choco', icon: 'star', more: 'main',
    subs: [{ key: 'pr', label: '企業案件', href: S('PR') },
      { key: 'event', label: 'イベント出演' },
      { key: 'collab', label: 'コラボ実績', href: S('コラボ') }] },
];

// 本日のおすすめ（代表作品）。動画 ID を並べるだけ。lead = おすすめの一言（無ければ note）
export const featured = [
  { id: 'q3-bh1oWbyo', lead: '雨の日に拾った犬耳少女。その涙の奥に“すき”があふれていた――こてつぼいすの代表作。' },
  { id: '4WzLOrAnNIY', lead: '活動 5 周年。ありがとうを込めて、たくさん歌った記念の歌枠。' },
  { id: 'EkOoxb5VEbg', lead: '可愛いだけじゃない。にっこにこで迫る、ダークなボイスドラマ。' },
  { id: '4hP1dYCFz1o', lead: '『NTE: Neverness to Everness』の PR 企画「ぶいきゃす」に参加。' },
];

export const works = [
  // ---------------------------------------------------------------- 音楽・音声作品
  // 歌ってみた
  { cat: 'music', sub: 'cover', id: '15UT1wTy__Q', short: true, title: 'おじゃま虫', note: '大好きすぎて、君に歌いたくなった。歌声ギャップの歌ってみた。', tags: ['DECO*27', 'ショート'] },
  { cat: 'music', sub: 'cover', id: '_ehBbdIn1Do', short: true, title: '恋愛サーキュレーション', note: '「あの子、こんな声で歌うの…？」恋しちゃう歌声ギャップ。', tags: ['ショート'] },
  { cat: 'music', sub: 'cover', id: 'bi27eTu8Ai4', short: true, title: '可愛くてごめん', note: '突然のアイドルモード。地声からの爆かわギャップ。', tags: ['ショート'] },
  { cat: 'music', sub: 'cover', id: 'DBuj5rG0p30', short: true, title: 'ピースサイン', note: '誰かのヒーローになれますように。一発撮りで歌った元気が出る歌。', tags: ['一発撮り', 'ショート'] },
  { cat: 'music', sub: 'cover', id: 'Jffx3-jHQz8', short: true, title: 'ピエロ（アカペラ）', note: '気持ちを込めて、アカペラの一発撮り。', tags: ['アカペラ', '一発撮り', 'ショート'] },
  { cat: 'music', sub: 'cover', id: 'p22ZlZbb04o', short: true, title: 'ラヴィ（寝起きで一発撮り）', note: '寝起きのまま、一発撮りで歌ってみた。', tags: ['一発撮り', 'ショート'] },
  // シチュエーションボイス（こてつぼいす）
  { cat: 'music', sub: 'situation', id: 'q3-bh1oWbyo', title: '雨の日、泣いてた犬耳少女を拾ったら…', note: 'その涙の奥に“すき”があふれてた。わんこ系彼女のシリーズ。', tags: ['わんこ系彼女', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'CQho_A5NoDc', title: 'ずっと好きでした。幼なじみに夜の公園で告白される夜', note: '純愛・幼なじみ・告白。すれ違いと、ときめきのシリーズ。', tags: ['幼なじみ', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'MeOgcqHAfFM', title: '眠れない夜に、朝まで通話しよ？', note: '寝落ち通話・睡眠導入・癒し。眠れない夜のおともに。', tags: ['癒し', '睡眠導入', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'u0vBvI4_cxY', title: '護衛任務中に恋しても…守り抜ける？', note: '甘々×プロ意識のギャップ。甘ギャル護衛シリーズ。', tags: ['甘ギャル護衛', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'QMmouClTFgc', title: '紅茶の魔法と秘密の約束', note: '特別なサロンで、癒しのティータイム。', tags: ['魔法', 'ASMR', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'AZkKul9_lFA', title: 'やさしい冒険へ。バッジを集める癒しの物語', note: '眠れない夜に聴く、やさしい冒険のお話。', tags: ['眠れない夜', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: '_yZy8of8rXI', title: 'こてつポーション店', note: '耳としっぽが生える、癒しのポーション店。', tags: ['後輩彼女', 'ASMR', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'Z_Lj1o2yLT8', title: 'スーパー帰り、彼女と手を繋いで帰るだけの幸せな時間', note: '日常・甘々。なんでもない帰り道の幸せ。', tags: ['日常', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'JraYSPv8agg', title: '大好きな配信者に攫われて、もう戻れなくなってて…', note: '甘いだけじゃない、ヤンデレのシチュエーションボイス。', tags: ['ヤンデレ', 'こてつぼいす'] },
  { cat: 'music', sub: 'situation', id: 'Rc4pYv_7_M8', title: 'スケジュールも心も、全部こてつが管理するね♡', note: 'ヤンデレのシリーズ。こてつがぜんぶ管理します。', tags: ['ヤンデレ', 'こてつぼいす'] },
  // 朗読（ボイスドラマ・声劇）
  { cat: 'music', sub: 'reading', id: 'EkOoxb5VEbg', title: 'にっこにこで、あなたの絶望ぶっ壊しにきました♡', note: 'にっこにこで迫る、ダークなボイスドラマ。', tags: ['ボイスドラマ', 'こてつぼいす'] },
  { cat: 'music', sub: 'reading', id: '88C3k9yqYLU', title: '『コンビニ』──ただの“帰り道”じゃなかった。', note: '夜のコンビニから始まる、ボイスドラマ。', tags: ['ボイスドラマ', 'こてつぼいす'] },
  { cat: 'music', sub: 'reading', id: '8hQK8dreAks', title: '声劇 Trick or Treat!', note: 'ハロウィン企画で演じた声劇。', tags: ['声劇', 'ハロウィン'] },

  // ---------------------------------------------------------------- 配信アーカイブ
  // ゲーム実況（ゲームごとのページは作らず、タグで示す）
  { cat: 'stream', sub: 'game', id: 'A1lmE9079aM', title: 'FF14 #20 モグル・モグXII世討滅戦へ！？', note: '新生ストーリーを新キャラで振り返る、まったり実況。', tags: ['FF14'] },
  { cat: 'stream', sub: 'game', id: 'OA6nAoFtHQA', title: 'ポケモンソード #18 進化も知らない冒険', note: 'ポケモン知識ほぼゼロの完全初見。雑談しながらレベリング。', tags: ['ポケモンソード'] },
  { cat: 'stream', sub: 'game', id: 'lHt7ZF0tqWw', title: '零 ～紅い蝶～ REMAKE #3', note: 'ビビりVTuberが初見で挑む、和風ホラー。', tags: ['零 ～紅い蝶～', 'ホラー'] },
  { cat: 'stream', sub: 'game', id: '6zG2ywsyL3Y', title: 'My Little Puppy #3', note: '虹の橋を渡った犬が、飼い主を迎えに行く感動の物語。', tags: ['My Little Puppy'] },
  { cat: 'stream', sub: 'game', id: 'eQnorvIfjC4', title: 'GOD EATER RESURRECTION #4 4時間プチ耐久', note: '記憶を取り戻せ。うろ覚えの思い出し実況。', tags: ['ゴッドイーター'] },
  { cat: 'stream', sub: 'game', id: 'tpUse-LKcc0', title: 'モンハンワイルズ 参加型', note: '初心者さん大歓迎。みんなで素材集めと装備作り。', tags: ['モンハンワイルズ', '参加型'] },
  { cat: 'stream', sub: 'game', id: 'EROX48LVXQU', title: 'ネオアーティファクト #19', note: '完全初見で、ソシャゲのストーリーを楽しむ。', tags: ['ネオアーティファクト'] },
  { cat: 'stream', sub: 'game', id: '6HuISK362l0', title: 'Fast Food Simulator', note: 'ハンバーガーが作れない店員の、ゆる雑談。', tags: ['Fast Food Simulator'] },
  // 歌枠
  { cat: 'stream', sub: 'utawaku', id: '4WzLOrAnNIY', title: '5周年ありがとう歌枠', note: '活動 5 周年。感謝を込めて歌う記念配信。', tags: ['記念配信'] },
  { cat: 'stream', sub: 'utawaku', id: 'GcN-WwFBh3g', title: '誕生日歌枠', note: '誕生日直前。ありがとうを込めて、大好きな歌を。', tags: ['誕生日'] },
  { cat: 'stream', sub: 'utawaku', id: 'KzNtGfZfsFg', title: 'アニソン＆ゲーソン祭り', note: '夏よりあっつい、アニソンとゲームソングの歌枠。', tags: ['アニソン', 'ゲームソング'] },
  { cat: 'stream', sub: 'utawaku', id: 'VTuUhEccKxs', title: 'HoneyWorks曲縛り', note: 'ハニワ好き集合。HoneyWorks の曲をたくさん。', tags: ['HoneyWorks'] },
  { cat: 'stream', sub: 'utawaku', id: 'sf7ddx-fNfw', title: 'ハロウィン歌枠', note: 'アニソンと J-POP を楽しく歌うハロウィン。', tags: ['ハロウィン', 'アニソン', 'J-POP'] },
  // セリフ枠
  { cat: 'stream', sub: 'serifu', id: 'jYMAODMgEtk', title: '秋の夜にまったりセリフ枠', note: 'いろんなシチュエーションを演じる、秋の夜のセリフ読み。', tags: ['シチュエーションボイス'] },
  { cat: 'stream', sub: 'serifu', id: 'xvZrmt_y-5M', title: '暑い夏を吹き飛ばせ！セリフ枠', note: '元気が出るセリフを、たっぷりお届け。', tags: ['シチュエーションボイス'] },
  { cat: 'stream', sub: 'serifu', id: '7dclYQBn_U4', title: '元気が出るセリフをたくさん読む！', note: '癒しと応援のボイス配信。', tags: ['応援ボイス'] },
  { cat: 'stream', sub: 'serifu', id: 'BIH4CcSfmas', title: '元気が出るボイス ゆるっと癒し＆甘々セリフ配信', note: 'ゆるっと癒しと、甘々のセリフ。', tags: ['甘々'] },
  // 雑談
  { cat: 'stream', sub: 'talk', id: 'hQl_9pDimCg', title: '8月をみんなで振り返ろう！', note: '9月の予定と作戦会議もする雑談配信。', tags: ['振り返り'] },
  { cat: 'stream', sub: 'talk', id: 'aN7H1U6xkek', title: 'こてつ健康部 昼活', note: 'VTuber とゆるく運動＆ストレッチ。お昼の雑談。', tags: ['こてつ健康部', '昼活'] },
  { cat: 'stream', sub: 'talk', id: 'iEYcMO7aybA', title: 'スクラッチを削りながら、まったり夜雑談', note: '一緒にのんびりお話ししよ。', tags: ['Scritchy Scratchy'] },
  { cat: 'stream', sub: 'talk', id: 'vC2nT1PKnWY', title: '9月最初の土曜日！まったりお話', note: '月初めもゆるふぁい。初見歓迎の雑談。', tags: ['初見歓迎'] },
  { cat: 'stream', sub: 'talk', id: 'Hr6y-2bGpLY', title: '昼活69日目 お昼雑談', note: '土曜のまったり、のんびりトーク。', tags: ['昼活'] },
  // 企画配信
  { cat: 'stream', sub: 'project', id: 'u7jjXJSQqsg', title: '5周年記念 ありがとう配信', note: 'これまでの活動を振り返りながら、感謝を伝える。', tags: ['記念配信'] },
  { cat: 'stream', sub: 'project', id: '3mjA7jOoOXg', title: '誕生日記念配信', note: '今年も一緒に。みんなと過ごすバースデー配信。', tags: ['誕生日'] },
  { cat: 'stream', sub: 'project', id: 'nh0uoZy9PnA', title: 'お菓子当てクイズ', note: '一口食べただけで何のお菓子かわかる？お菓子企画＆雑談。', tags: ['クイズ'] },
  { cat: 'stream', sub: 'project', id: 'MK7j_hR4Mvg', title: '8月の活動作戦会議', note: '「こてつとお出かけするなら？」バッグの中身紹介も。', tags: ['作戦会議'] },

  // ---------------------------------------------------------------- 動画コンテンツ
  // ボイス動画
  { cat: 'video', sub: 'voiceclip', id: '7xG31N5jh1w', title: '筋トレを頑張る君に、ポンコツ彼女がプロテインを作ってくれる', note: '甘々・癒やし・日常のボイス動画。', tags: ['シチュエーションボイス'] },
  { cat: 'video', sub: 'voiceclip', id: 'rC4i8rXCsbk', short: true, title: '今日もおつかれさま。ぎゅーして元気あげるね', note: 'がんばったあなたへ、甘やかしの癒しボイス。', tags: ['癒しボイス', 'ショート'] },
  { cat: 'video', sub: 'voiceclip', id: 'T1V6F_0YLaE', short: true, title: '『おっはよ〜〜っ！！』朝の応援ボイス', note: '元気とぎゅーで包み込む、朝の応援。', tags: ['おはようVtuber', 'ショート'] },
  { cat: 'video', sub: 'voiceclip', id: 'qhTEgfxttC4', short: true, title: '今日もおつかれさま。おやすみの魔法を', note: '夜に聴きたい、おやすみボイス。', tags: ['おやすみボイス', 'ショート'] },
  { cat: 'video', sub: 'voiceclip', id: 'cFEPE02vVKE', short: true, title: 'お布団から出られたあなたへ', note: 'こてつがそばにいる朝。', tags: ['おはようボイス', 'ショート'] },
  // 切り抜き
  { cat: 'video', sub: 'clip', id: 'IDdC8rytuZQ', short: true, title: '3メートルのスマホってなに！？', note: '朝活での言い間違い。', tags: ['朝活', 'ショート'] },
  { cat: 'video', sub: 'clip', id: 'rKYIEdE5v2A', short: true, title: '歌い出した瞬間に全部忘れたVTuber', note: '歌枠でのど忘れの瞬間。', tags: ['歌枠', 'ショート'] },
  { cat: 'video', sub: 'clip', id: 'S8QIGIG6Vas', short: true, title: 'おにぎりにぎにぎ', note: '朝活アーカイブからの切り抜き。', tags: ['朝活', 'ショート'] },
  { cat: 'video', sub: 'clip', id: 'zeia0JN7wpc', short: true, title: '『きみの胸で鼓動する宝物』←怖すぎるんだが', note: 'ネオアーティファクトの実況から。', tags: ['ネオアーティファクト', 'ショート'] },
  { cat: 'video', sub: 'clip', id: 'CLiV1d0tFOc', title: '誕生日配信で感極まって想いを叫ぶ！', note: '誕生日配信の切り抜き。', tags: ['誕生日'] },
  // Vlog
  { cat: 'video', sub: 'vlog', id: '_Yr54nBrhUI', short: true, title: '夜でもOK？ルイボス×豆乳が優秀すぎた', note: 'ノンカフェインで簡単。こてつの好きな飲み物。', tags: ['ルイボス豆乳ラテ', 'ショート'] },
  { cat: 'video', sub: 'vlog', id: 'LF55Ab-ACm8', short: true, title: 'カモミールティーの効果って知ってる？', note: 'ハーブティーで、ほっとひと息。', tags: ['ハーブティー', 'ショート'] },
  { cat: 'video', sub: 'vlog', id: '0ICNjSbIarg', title: 'こてつと一緒に初詣に行こう！', note: 'お正月企画。こてつと初詣へ。', tags: ['お正月'] },
  // 企画動画
  { cat: 'video', sub: 'planned', id: 'Hs7d54ZMC2M', title: '新衣装予告 ティザーPV', note: '9月7日、新衣装のお披露目に向けた予告。', tags: ['新衣装'] },
  { cat: 'video', sub: 'planned', id: 'L6nift24Mpo', short: true, title: 'VTuberあるある 配信終了後の現実', note: '配信者の裏側を、あるあるネタで。', tags: ['あるある', 'ショート'] },
  { cat: 'video', sub: 'planned', id: '0Ivo9WIdanY', short: true, title: 'ニュース風コント', note: 'メディキュア破損案件が発生しました。', tags: ['コント', 'ショート'] },
  { cat: 'video', sub: 'planned', id: 'vSiCTrkBcUw', short: true, title: '推しプレ開封リハと本番のテンション差', note: 'VTuberあるある。', tags: ['あるある', 'ショート'] },
  { cat: 'video', sub: 'planned', id: 'QQ8D7ry_E8k', title: '学力テスト こてつ回答編', note: 'リスナーと一緒の学力テスト企画、こてつの回答。', tags: ['企画'] },

  // ---------------------------------------------------------------- イラストギャラリー（素材待ち。見本の枠）
  { cat: 'illust', sub: 'single', title: 'こてつ 立ち絵', note: 'Live2D・イラスト', credit: { name: 'イラル様', href: 'https://x.com/iRaruuuu' } },
  { cat: 'illust', sub: 'single', title: '新衣装（2025年9月）', sample: true, credit: { name: '制作者名' } },
  { cat: 'illust', sub: 'sd', title: 'SDこてつ', sample: true, credit: { name: '制作者名' } },
  { cat: 'illust', sub: 'sd', title: 'SDこてつ（スタンプ）', sample: true, credit: { name: '制作者名' } },
  { cat: 'illust', sub: 'season', title: 'ハロウィン', sample: true, credit: { name: '制作者名' } },
  { cat: 'illust', sub: 'season', title: '誕生日（9月14日）', sample: true, credit: { name: '制作者名' } },

  // ---------------------------------------------------------------- 活動・案件実績
  // 企業案件（題に書かれた企業・作品名だけをタグにする）
  { cat: 'career', sub: 'pr', id: '4hP1dYCFz1o', title: 'NTE: Neverness to Everness #1', note: 'PR 企画「ぶいきゃす」。超現実都市を完全初見で。', tags: ['NTE', 'ぶいきゃす', 'PR'] },
  { cat: 'career', sub: 'pr', id: 'cUUYO6qzvKY', title: 'ブループロトコル：スターレゾナンス #10', note: 'PR 企画「ぶいきゃす」。完全初見でプレイ。', tags: ['ブループロトコル', 'ぶいきゃす', 'PR'] },
  { cat: 'career', sub: 'pr', id: 'oMbOEZ-4VGc', title: 'ダイブロス・コアをわちゃわちゃ挑戦中！#1', note: 'PR の連続配信、第 1 回。', tags: ['ダイブロス・コア', 'PR'] },
  { cat: 'career', sub: 'pr', id: '9TZ4jrL85Dc', title: 'ネオアーティファクト #12', note: 'PR の実況。ソシャゲ初心者が物語の核心へ。', tags: ['ネオアーティファクト', 'PR'] },
  { cat: 'career', sub: 'pr', id: 'Wf6VWLUEeNo', title: 'ラパン 第一章', note: 'PR の実況。操作が下手すぎてやばいのは…？', tags: ['ラパン', 'PR'] },
  { cat: 'career', sub: 'pr', id: 'YE0syY30rGs', title: 'コネクテッド・クルー 体験版', note: '推理アドベンチャーを 1 時間プレイした PR 配信。', tags: ['Connected Clue', 'PR'] },
  { cat: 'career', sub: 'pr', id: '6m8U0bi_J7k', title: '緑茶×こてつ コラボPR配信', note: '限定グッズも紹介。', tags: ['Couleur', '緑茶', 'PR'] },
  { cat: 'career', sub: 'pr', id: '1Ah21u9TI60', title: '100時間カレー × こてつ', note: 'アレンジ実食。甘くてスパイシーな冒険。', tags: ['100時間カレー', 'PR'] },
  { cat: 'career', sub: 'pr', id: 'yQqaVv8zYho', title: 'カフェミモザさんとコラボ', note: '限定スイーツとクーポンの PR。', tags: ['カフェミモザ', 'PR'] },
  { cat: 'career', sub: 'pr', id: 'x-SVkT-6lzI', title: '白雪小町×SweetsPentas ガトーショコラ', note: 'コラボスイーツを試食してレビュー。', tags: ['SweetsPentas', 'PR'] },
  { cat: 'career', sub: 'pr', id: 'wGb7-yuSGsE', title: 'バニラ醤油でスイーツを味わう', note: '甘じょっぱい醤スイーツの PR 配信。', tags: ['醤スイーツ', 'PR'] },
  { cat: 'career', sub: 'pr', id: '_dyK2pADYZ4', title: 'Giptでウィッシュリスト作り', note: '推し活がもっと楽しくなる、ウィッシュリストの PR。', tags: ['Gipt', 'PR'] },
  // イベント出演
  { cat: 'career', sub: 'event', id: 'oD5yYw40gVY', title: '雀魂 青華杯', note: '初心者が準決勝進出！？大会に出場。', tags: ['雀魂', '大会'] },
  { cat: 'career', sub: 'event', id: 'usiSsgcBNDM', title: 'バーチャル物産展 SOBA SWEETS LAB', note: 'そば粉のスイーツを紹介した PR。', tags: ['バーチャル物産展', 'PR'] },
  { cat: 'career', sub: 'event', id: 'ojllYWZB3mI', title: '公開収録', note: 'シチュエーションボイスの公開収録と雑談。', tags: ['公開収録'] },
  // コラボ実績
  { cat: 'career', sub: 'collab', id: '9oPS0lPyXsM', title: 'こてつとなぁさんが行く！トリックアンドトリート！', note: 'なぁさんとの企画で、歌ってみた。', tags: ['なぁさん', '歌ってみた'] },
  { cat: 'career', sub: 'collab', id: 'HfvlNv9RvIQ', title: 'ディビジョン2 コラボ実況', note: 'hotさんとのコラボ実況。', tags: ['hotさん', 'ディビジョン2'] },
  { cat: 'career', sub: 'collab', id: 'pHpvFbVahxY', title: '地球防衛軍5 コラボ', note: 'ポケにぃさんとのコラボ実況。', tags: ['ポケにぃさん', '地球防衛軍5'] },
  { cat: 'career', sub: 'collab', id: 'MvtbSdgEcUI', title: 'バイオハザード6 コラボ', note: 'くまさんとのホラーコラボ。', tags: ['くまさん', 'バイオハザード6'] },
  { cat: 'career', sub: 'collab', id: 'HgkdQj7B38c', title: '対談雑談企画', note: 'コラボで対談する雑談企画。', tags: ['対談'] },
];
