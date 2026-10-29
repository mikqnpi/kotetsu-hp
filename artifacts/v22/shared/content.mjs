// v21 inner-page content (配信／歌／ボイス／こてつについて／お仕事).
// Written by Opus from verified sources only (docs/v21-kotetsu-study.md; YouTube RSS + channel about;
// X syndication timeline 2026-10-28). Every design uses this same copy so no design invents facts.
// Rules: do not add numbers, dates, prices or news that are not here. Recent videos are real titles,
// shown as 「見本」 slots that the owner will replace when the site is updated.
import {facts} from './kit.mjs';

const yt = id => `https://www.youtube.com/watch?v=${id}`;
export const voiceChannelUrl = 'https://www.youtube.com/@%E4%BB%94%E7%8A%AC%E4%B9%83%E3%81%93%E3%81%A6%E3%81%A4'; // @仔犬乃こてつ（こてつぼいす）

// Note shown once on pages that list videos.
// v21 copy rules (docs/v21-copy.md): no explanations, no meta notes, no secondary labels. Empty string = render nothing.
export const videoNote = '';

export const pages = {
  stream: {
    file: 'stream.html', label: '配信', title: '配信',
    lead: '',
    greeting: {quote: 'いらっしゃいませ！', note: ''},
    kinds: [
      {key: 'morning', name: '朝活', tag: '#こてつ朝活', text: '「おはよ！おきおき！」から始まる朝。'},
      {key: 'game', name: 'ゲーム実況', tag: '', text: 'ビビりだけど、ホラーゲームも頑張る。'},
      {key: 'talk', name: '雑談', tag: '', text: '昼活、夜のまったり雑談、こてつ健康部。'},
      {key: 'sing', name: '歌枠', tag: '#こてうた', text: 'アニソンとJ-POP。'},
    ],
    games: {title: '実況したゲーム', list: facts.games},
    recent: {title: '', items: [
      {title: '【GOD EATER RESURRECTION】4時間プチ耐久！思い出し実況でアラガミ討伐に挑戦 #6', href: yt('x4UC9Tpq8es'), kind: 'ゲーム実況'},
      {title: '【零 ～紅い蝶～ REMAKE】ビビりがホラゲ頑張る…！恐怖の和風ホラーを初見実況 #5', href: yt('HSwaxZL55w0'), kind: 'ゲーム実況'},
      {title: '【昼活/雑談】こてつ健康部 ゆるっとストレッチ＆おしゃべり！一緒に健康になろう！', href: yt('D6DoXENERn8'), kind: '雑談'},
    ]},
    welcome: {title: 'おねがい', items: [
      '初見さん・ROM・聞き専、大歓迎。',
      'ネタバレと、求めていない攻略の指示はお控えください。',
      'リスナーさん同士の長い会話と、ほかの配信者さんのお名前はお控えください。',
    ]},
    cta: {label: 'YouTubeで見る', href: facts.youtube},
  },
  song: {
    file: 'song.html', label: '歌', title: '歌',
    lead: '',
    kinds: [
      {key: 'kotetsu-uta', name: 'こてうた', tag: '#こてうた', text: '歌ってみたとショート。アレンジ、ボカロ、アニソン。'},
      {key: 'utawaku', name: '歌枠', tag: '', text: 'アニソンとJ-POPを生配信で。'},
      {key: 'shorts', name: 'ショート', tag: '#こてつShorts', text: '短い歌とセリフ。'},
    ],
    recent: {title: '', items: [
      {title: '【ハロウィン歌枠】アニソン・J-POPを楽しく歌う！初見さん大歓迎', href: yt('sf7ddx-fNfw'), kind: '歌枠'},
    ]},
    welcome: {title: 'おねがい', items: [
      'コメント・弾幕・合いの手、大歓迎。',
      'リクエストは、当日の案内に沿ってお願いします。',
    ]},
    cta: {label: 'YouTubeで聴く', href: facts.youtube},
  },
  voice: {
    file: 'voice.html', label: 'ボイス', title: 'ボイス',
    lead: '',
    channel: {name: facts.voiceChannel, tagline: '', href: voiceChannelUrl, cta: 'こてつぼいすで聴く'},
    genres: ['甘々', '癒やし', '日常'],
    tip: 'イヤホン推奨',
    also: [
      {name: 'セリフ系ショート', text: '毎日投稿。'},
      {name: '朗読・声劇・ボイスドラマ', text: ''},
    ],
    recent: {title: '', items: [
      {title: '【男性向けシチュボ】筋トレを頑張る君に、ポンコツ彼女が愛情たっぷりプロテインを作ってくれる♡【甘々・癒やし・日常】', href: yt('7xG31N5jh1w'), kind: 'シチュエーションボイス'},
    ]},
    tag: '#みてきいてこてつ',
  },
  profile: {
    file: 'profile.html', label: 'こてつについて', title: 'こてつについて',
    lead: '',
    rows: [
      ['なまえ', 'こてつ'],
      ['しゅるい', '仔犬系VTuber（わんこVTuber）'],
      ['たんじょうび', facts.birthday],
      ['ファンネーム', facts.fanName],
      ['ファンマーク', facts.fanMark],
      ['すきなもの', 'ご飯、ゲーム、ルイボス豆乳ラテ、シナモン茶'],
      ['ママ＆パパ', facts.illustrator],
    ],
    history: {title: '', items: [
      ['2020年1月', 'Xをはじめる'],
      ['2024年1月', 'いまのモデルに進化'],
      ['2025年9月', '新衣装をお披露目'],
    ]},
    tags: {title: '', items: [
      ['#こてつ朝活', '朝活配信'],
      ['#こてとお散歩', 'お散歩の動画'],
      ['#こてつのわんわんランド', '写真'],
      ['#こてらーと', 'ファンアート'],
      ['#こてつShorts', 'ショート動画'],
      ['#こてうた', '歌'],
      ['#みてきいてこてつ', '宣伝・拡散'],
    ]},
    welcome: '切り抜き・ファンアート大歓迎！',
    goal: {title: '', text: facts.goal, note: facts.goalNote},
    links: [
      {label: `X ${facts.xHandle}`, href: facts.x},
      {label: `YouTube ${facts.youtubeName}`, href: facts.youtube},
      {label: 'リンク集', href: facts.links},
      {label: `イラスト ${facts.illustrator}`, href: facts.illustratorX},
    ],
  },
  works: {
    file: 'works.html', label: 'お仕事', title: 'お仕事',
    lead: '',
    can: {title: '', items: []}, // the sections above already show every activity
    pr: {title: 'PR配信', items: [
      ['2026年10月', '『NTE: Neverness to Everness』 PR企画「ぶいきゃす」'],
      ['2025年10月', '緑茶'],
      ['2024年10月', 'カレー'],
    ]},
    cta: {label: 'XのDMで連絡する', href: facts.x},
  },
};
export const pageOrder = ['stream', 'song', 'voice', 'profile', 'works'];
