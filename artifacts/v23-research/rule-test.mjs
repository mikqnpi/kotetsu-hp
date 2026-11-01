import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('artifacts/v22-research/yt-titles.json','utf8'));
const R = [
 ['career/pr', /【PR|PR】|#PR|【#?案件|案件\b|PR配信|PR実況|ぶいきゃす/],
 ['career/collab', /【コラボ】|コラボ実況|コラボ配信/],
 ['stream/utawaku', /歌枠/],
 ['stream/serifu', /セリフ枠|セリフ読み/],
 ['music/cover', /歌ってみた|#歌ってみた|歌みた/],
 ['video/clip', /切り抜き/],
 ['stream/project', /記念配信|企画|クイズ|作戦会議/],
 ['stream/talk', /雑談|昼活|健康部|朝活/],
 ['stream/game', /実況|初見|参加型|#\d+|【(FF14|ポケモン|零|モンハン|GOD EATER|ネオアーティファクト)/],
 ['video/planned', /あるある|コント|自己紹介|予告|PV/],
 ['schedule(除外)', /スケジュール|お知らせ|目標/],
];
const out = {};
for (const [ch, tabs] of [['main',['videos','streams','shorts']],['voice',['videos','shorts']]]) for (const t of tabs) {
  const list = j[ch][t]; let hit=0; const miss=[];
  for (const v of list) { const r = ch==='voice' ? 'music/situation' : (R.find(([,re])=>re.test(v.title))||[])[0]; if (r) hit++; else miss.push(v.title.slice(0,40)); }
  console.log(`${ch}.${t}: ${list.length}本中 ${hit} 本をルールで分類（${Math.round(hit/list.length*100)}%） 例外: ${miss.slice(0,4).join(' / ')}`);
}
