// 2 つのチャンネルの再生リスト（ID・題・本数）を集める → artifacts/v23/shared/playlists.json
//   build.mjs は「すべて見る（n本）」の本数をここから読む。自動更新にするときは、毎日のビルドの前にこれ（または YouTube Data API の playlists.list）を動かす。
import fs from 'node:fs';
import { chromium } from 'playwright';
const CH = [['main', 'https://www.youtube.com/channel/UCJQTNIuyS_7TRgxDt84FkRQ'], ['voice', 'https://www.youtube.com/@%E4%BB%94%E7%8A%AC%E4%B9%83%E3%81%93%E3%81%A6%E3%81%A4']];
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ locale: 'ja-JP' });
const out = {};
for (const [k, base] of CH) {
  const p = await ctx.newPage();
  await p.goto(base + '/playlists', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 5000); await p.waitForTimeout(700); }
  out[k] = await p.evaluate(() => {
    const res = new Map();
    const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk);
      if (o.lockupViewModel && o.lockupViewModel.contentType === 'LOCKUP_CONTENT_TYPE_PLAYLIST') {
        const l = o.lockupViewModel; const t = l.metadata?.lockupMetadataViewModel?.title?.content;
        const s = JSON.stringify(l); const m = /"text":"(\d[\d,]*) 本の動画"/.exec(s) || /"text":"(\d[\d,]*)本の動画"/.exec(s) || /"text":"(\d[\d,]*) videos?"/.exec(s);
        res.set(l.contentId, { id: l.contentId, title: t, count: m ? +m[1].replace(/,/g, '') : null });
      }
      for (const x in o) walk(o[x]); };
    walk(window.ytInitialData);
    document.querySelectorAll('a[href*="list="]').forEach(a => { const m = /list=([\w-]+)/.exec(a.href); if (m && !res.has(m[1])) res.set(m[1], { id: m[1], title: (a.title || a.textContent).trim(), count: null, dom: true }); });
    return [...res.values()];
  });
  console.log(k, out[k].length);
  await p.close();
}
await b.close();
fs.writeFileSync('artifacts/v23/shared/playlists.json', JSON.stringify({ fetched: new Date().toISOString(), ...out }, null, 1));
for (const k in out) for (const x of out[k]) console.log(k, x.id, x.count, x.title);
