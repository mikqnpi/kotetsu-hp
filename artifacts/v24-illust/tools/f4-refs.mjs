// F4 の参考サイト調査：一覧の URL を 1440 と 390 で開いて撮り、リンクと改行の作りを文字で書き出す。
//   node artifacts/v24-illust/tools/f4-refs.mjs <出力先のフォルダー> <url…>
//   出力：<フォルダー>/<番号>-<host>.jpg（1440 の上・中・下と 390 の上・中を 1 枚に並べた絵）と facts.json
//   他サイトの絵は repo に置かない（出力先は repo の外にする）。絵・文・コードは写さず、作りの考え方だけを見る。
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [outDir, ...urls] = process.argv.slice(2);
if (!outDir || !urls.length) { console.error('usage: f4-refs.mjs <outDir> <url…>'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });

const facts = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const ext = [...document.querySelectorAll('a[target="_blank"],a[href^="http"]')].filter((a) => { try { return new URL(a.href).host !== location.host || a.target === '_blank'; } catch { return false; } });
  const sample = ext.filter(vis).slice(0, 60).map((a) => {
    const s = getComputedStyle(a), af = getComputedStyle(a, '::after'), bf = getComputedStyle(a, '::before');
    return {
      t: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30), cls: String(a.className).slice(0, 40),
      svg: a.querySelectorAll('svg').length, img: a.querySelectorAll('img').length,
      after: [af.content, af.backgroundImage !== 'none' || af.maskImage !== 'none' ? 'bg' : ''].join(' ').slice(0, 30), before: bf.content.slice(0, 20),
      ul: s.textDecorationLine, bg: s.backgroundImage !== 'none' ? 'bg' : '', host: (() => { try { return new URL(a.href).host; } catch { return ''; } })(),
    };
  });
  // 改行の作り：見出しと段落の <br>・<wbr>・inline-block の区切り、word-break／text-wrap／line-break
  const blocks = [...document.querySelectorAll('h1,h2,h3,p,li,dt,dd')].filter(vis);
  const cnt = {}; const add = (k) => { cnt[k] = (cnt[k] || 0) + 1; };
  for (const b of blocks) {
    const s = getComputedStyle(b);
    if (s.wordBreak !== 'normal') add('word-break:' + s.wordBreak);
    if (s.textWrap && !/^wrap$/.test(s.textWrap)) add('text-wrap:' + s.textWrap);
    if (s.lineBreak !== 'auto') add('line-break:' + s.lineBreak);
    if (s.overflowWrap !== 'normal') add('overflow-wrap:' + s.overflowWrap);
    if (s.textAlign === 'justify') add('justify');
    if (s.fontFeatureSettings !== 'normal') add('ffs:' + s.fontFeatureSettings);
    if (b.querySelector('br')) add('br入り');
    if (b.querySelector('wbr')) add('wbr入り');
    if ([...b.querySelectorAll('span')].some((x) => { const d = getComputedStyle(x); return d.display === 'inline-block' || d.whiteSpace === 'nowrap'; })) add('まとまりspan入り');
  }
  let hover = 0, hoverT = 0, focusV = 0, reduced = 0;
  for (const ss of document.styleSheets) { let rules; try { rules = ss.cssRules; } catch { continue; }
    const walk = (rs) => { for (const r of rs) { if (!r.selectorText && r.cssRules) { if (r.conditionText && /prefers-reduced-motion/.test(r.conditionText)) reduced++; walk(r.cssRules); continue; } const t = r.selectorText || ''; if (/:hover/.test(t)) { hover++; if (/transform|translate|scale|rotate/.test(r.cssText)) hoverT++; } if (/:focus-visible/.test(t)) focusV++; } };
    walk(rules); }
  const h = (q) => [...document.querySelectorAll(q)].filter(vis).slice(0, 6).map((x) => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 40));
  return { title: document.title.slice(0, 60), lang: document.documentElement.lang, font: getComputedStyle(document.body).fontFamily.slice(0, 80), bodySize: getComputedStyle(document.body).fontSize, extCount: ext.length, sample, wrap: cnt, blocks: blocks.length, hover, hoverT, focusV, reduced, h1: h('h1'), h2: h('h2'), nav: document.querySelectorAll('header a,nav a').length, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight };
};

const b = await chromium.launch({ channel: 'chrome' });
const all = [];
async function one(url, i) {
  const host = new URL(url).host.replace(/^www\./, '');
  const id = String(i + 1).padStart(2, '0') + '-' + host.replace(/[^a-z0-9.-]/gi, '_') + (new URL(url).pathname.replace(/\W+/g, '_').replace(/_$/, '').slice(0, 24));
  const rec = { url, id, ok: false };
  const shots = [];
  try {
    for (const [W, H, ys] of [[1440, 900, [0, 1.3, 3.2]], [390, 844, [0, 2.2]]]) {
      const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, userAgent: W < 500 ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : undefined, isMobile: W < 500, hasTouch: W < 500 });
      const p = await ctx.newPage();
      const res = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 35000 });
      rec['status' + W] = res ? res.status() : 0;
      await p.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(3500);
      for (const k of ys) {
        await p.evaluate((y) => scrollTo(0, y), Math.round(k * H));
        await p.waitForTimeout(900);
        const f = path.join(outDir, `_${id}-${W}-${k}.jpg`);
        await p.screenshot({ path: f, type: 'jpeg', quality: 70 });
        shots.push([f, W, H]);
      }
      rec['f' + W] = await p.evaluate(facts);
      await ctx.close();
    }
    // 5 枚を 1 枚に並べる
    const p = await b.newPage({ viewport: { width: 1560, height: 520 } });
    const html = `<body style="margin:0;display:flex;gap:6px;background:#222;align-items:flex-start">${shots.map(([f, W, H]) => `<img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}" style="height:${W > 500 ? 250 : 520}px;${W > 500 ? '' : ''}">`).join('')}</body>`;
    // 1440 の 3 枚は左に縦積み、390 の 2 枚は右に並べる
    const big = shots.filter((s) => s[1] > 500), small = shots.filter((s) => s[1] < 500);
    const im = ([f]) => `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`;
    await p.setViewportSize({ width: 1456, height: 1040 });
    await p.setContent(`<body style="margin:0;background:#222;display:flex;gap:6px"><div style="display:grid;gap:6px">${big.slice(0, 2).map((s) => `<img src="${im(s)}" style="width:820px;display:block">`).join('')}</div><div style="display:grid;gap:6px;align-content:start"><img src="${im(big[2])}" style="width:300px;display:block">${''}</div>${small.map((s) => `<img src="${im(s)}" style="height:680px;display:block">`).join('')}</body>`);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(outDir, id + '.jpg'), type: 'jpeg', quality: 72 });
    await p.close();
    void html;
    for (const [f] of shots) fs.unlinkSync(f);
    rec.ok = true;
  } catch (e) { rec.err = String(e).slice(0, 160); for (const [f] of shots) { try { fs.unlinkSync(f); } catch {} } }
  all.push(rec);
  console.log(rec.ok ? 'OK ' : 'NG ', id, rec.status1440 || '', rec.err || '');
}
const queue = urls.map((u, i) => [u, i]);
await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = queue.shift());) await one(...j); }));
await b.close();
const fp = path.join(outDir, 'facts.json');
const prev = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : [];
fs.writeFileSync(fp, JSON.stringify([...prev.filter((r) => !all.some((a) => a.url === r.url)), ...all], null, 1));
