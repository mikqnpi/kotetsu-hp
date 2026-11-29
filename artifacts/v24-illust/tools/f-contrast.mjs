// 絵の上の文字のコントラストを、背景を実際に撮って測る。node artifacts/v24-illust/tools/f-contrast.mjs [dir]
//   文字を透明にした 1 枚と、文字を目立つ 1 色（#f0f）にした 1 枚を撮り、差が出た画素（＝字の形の所）だけで、背景の画素と文字色の比を出す。いちばん不利な側の 2% 点を採る。
//   字の形を元の文字色との差で決めると、地に近い色の字ほど数から落ちて甘くなるので、目立つ色で決める。半透明の文字色は地に重ねてから比べる。
//   e-check は SVG や絵の上の文字を飛ばすので、その分をここで見る（看板・ひさしの帯・リボン・黒板・PICK UP・おしながき・レシート・見出しの札）。
//   紙の地（繊維）を重ねたカードの上の文字も、ここで撮って測る。
//   読み上げ用の見えない字（.sr-only・.sr・.nt）は、画面に出ないので測らない。
//   測る単位は「文字を直接持つ要素」。子が自分の地や文字色を持つとき（チップなど）に、親の色・親の地で測らない。
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import zlib from 'node:zlib';

const dir = process.argv[2] || 'f-wanko';
const targets = [
  ['ひさしの帯「いらっしゃいませ」', '.greet'], ['リボン', '.ribbon span'], ['黒板の行', '.board .lab'], ['キャッチ', '.catch'],
  ['PICK UP 見出し', '.op-h'], ['PICK UP カードの題', '.op-card .op-t, .op-card h3'], ['見出しの札', '.hdt, .oc-h>span'],
  ['おしながき', '.oc-board .oc-bt, .oc-board a'], ['プロフィールの紙', '.cd-rows dt, .cd-rows dd, .card dt, .card dd'], ['ハッシュタグの黒板', '.cboard b, .cboard span'],
  ['金のプレート', '.br span, .brass span, .plate'], ['レシート', '.receipt dt, .receipt dd, .receipt a'], ['クラフト紙', '.kraft p, .kraft h3'],
  ['PICK UP カードの分類と本文', '.op-card .op-cats, .op-card .op-lead, .op-card .op-go'], ['伝票の行', '.oc-row .oc-tx'],
  ['写真の札', '.ph figcaption'], ['リンクのカード', '.lk-card'], ['お仕事のご依頼のカード', '.ct-card .ct-p, .ct-card .ct-btns'],
  // F5 で出し直した場面（こてつについて・お仕事のご依頼・フッター）と、F5b の品書き
  ['F5 プロフィール', '.p5-rows dt, .p5-rows dd'], ['F5 あゆみ', '.p5-cap'], ['F5 ハッシュタグの黒板', '.p5-tg b, .p5-tg li>span, .p5-fan p'], ['F5 目標と SNS のリンク', '.p5-gt, .p5-gn, .p5-lk'],
  ['F5 注文票', '.c5-n, .c5-p, .c5-act, .c5-link'], ['F5 フッター', '.r5-bye, .r5-c'], ['F5b 品書き', '.s5b-row'],
  ['イラストのカード', '.gw-t, .gw-it .acr', '#illust'], // 3 つ目はその面を開くためのハッシュ。表示が切り替わるので最後に測る
];
// PNG（8bit RGB/RGBA、インターレースなし）を読む
function png(buf) {
  let o = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len); if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0 || (ct !== 2 && ct !== 6)) throw new Error('想定外の PNG（8bit RGB/RGBA・インターレースなしだけ読める）'); } else if (type === 'IDAT') idat.push(d); o += 12 + len; }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) { const f = raw[y * (stride + 1)], s = y * (stride + 1) + 1, t = y * stride;
    for (let x = 0; x < stride; x++) { const a = x >= bpp ? px[t + x - bpp] : 0, b = y ? px[t - stride + x] : 0, c = x >= bpp && y ? px[t - stride + x - bpp] : 0; let v = raw[s + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[t + x] = v & 255; } }
  return { w, h, bpp, px };
}
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };

const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const W of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  // F5 のメニューの札は画面に固定されていて、要素を撮るときに上に写り込む（その要素の地ではない）。測る間だけ隠す
  await p.addStyleTag({ content: '.m5{visibility:hidden!important}' });
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(100); }
  console.log(`== ${dir} ${W}`);
  for (const [name, sel, hash] of targets) {
    if (hash) { await p.evaluate((v) => { location.hash = v; }, hash); await p.waitForTimeout(600); }
    // 見えていて、文字を直接持つ要素だけ（絵文字だけの文字は色を持たないので測らない）
    const list = await p.evaluateHandle((s) => { const out = []; for (const e of document.querySelectorAll(s)) for (const t of [e, ...e.querySelectorAll('*')]) { const r = t.getBoundingClientRect(); if (!out.includes(t) && r.width && r.height && getComputedStyle(t).visibility !== 'hidden' && !t.closest('[aria-hidden="true"]:not(.oc-bt)') && !t.closest('.sr-only,.sr,.nt') && [...t.childNodes].some((n) => n.nodeType === 3 && /[^\p{Extended_Pictographic}️\s]/u.test(n.textContent))) out.push(t); } return out; }, sel);
    const els = [...(await list.getProperties()).values()].map((v) => v.asElement()).filter(Boolean);
    let worst = null, n = 0, seen = 0;
    for (const el of els.slice(0, 40)) { // 見えているものに絞ってから、先頭 40 個
      const info = await el.evaluate((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!r.width || !r.height || c.visibility === 'hidden') return null; const m = c.color.match(/[\d.]+/g).map(Number); return { rgb: m.slice(0, 3), al: m[3] === undefined ? 1 : m[3], px: parseFloat(c.fontSize), fw: +c.fontWeight, text: [...e.childNodes].filter((k) => k.nodeType === 3).map((k) => k.textContent.trim()).join('').slice(0, 10) }; });
      if (!info) continue;
      seen++;
      await el.evaluate((e) => { for (const k of e.querySelectorAll('[aria-hidden="true"]')) { k.dataset.fa = k.style.visibility; k.style.visibility = 'hidden'; } }); // 飾り（ぶら下げた小物など）は字ではないので両方の撮影で消す
      // この要素が直接持つ字だけを透明にする。子の字と地はそのまま残す（色と影は継承されるので、子には今の値を書き戻す）
      await el.evaluate((e) => {
        const kids = [...e.children].map((k) => { const c = getComputedStyle(k); return [k, c.color, c.webkitTextFillColor, c.textShadow]; });
        e.dataset.fc = e.style.cssText;
        for (const [k, col, fill, sh] of kids) { k.dataset.fk = k.style.cssText; k.style.setProperty('color', col, 'important'); k.style.setProperty('-webkit-text-fill-color', fill, 'important'); k.style.setProperty('text-shadow', sh, 'important'); }
        e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); e.style.setProperty('-webkit-text-fill-color', 'transparent', 'important');
      });
      let shot; try { shot = await el.screenshot({ type: 'png' }); } catch { shot = null; }
      await el.evaluate((e) => { e.style.setProperty('color', '#f0f', 'important'); e.style.setProperty('-webkit-text-fill-color', '#f0f', 'important'); });
      let shown; try { shown = await el.screenshot({ type: 'png' }); } catch { shown = null; }
      await el.evaluate((e) => { e.style.cssText = e.dataset.fc; delete e.dataset.fc; for (const k of e.children) { k.style.cssText = k.dataset.fk; delete k.dataset.fk; } for (const k of e.querySelectorAll('[aria-hidden="true"]')) { k.style.visibility = k.dataset.fa; delete k.dataset.fa; } });
      if (!shot || !shown) continue;
      const im = png(shot), on = png(shown), rs = [], a = info.al;
      if (on.px.length !== im.px.length) continue;
      for (let i = 0; i < im.px.length; i += im.bpp) { if (Math.abs(im.px[i] - on.px[i]) + Math.abs(im.px[i + 1] - on.px[i + 1]) + Math.abs(im.px[i + 2] - on.px[i + 2]) < 60) continue; const l = lum(im.px[i], im.px[i + 1], im.px[i + 2]), tl = lum(info.rgb[0] * a + im.px[i] * (1 - a), info.rgb[1] * a + im.px[i + 1] * (1 - a), info.rgb[2] * a + im.px[i + 2] * (1 - a)); rs.push((Math.max(l, tl) + 0.05) / (Math.min(l, tl) + 0.05)); }
      if (rs.length < 20) continue;
      rs.sort((a, c) => a - c);
      const r = rs[Math.floor(rs.length * 0.02)], big = info.px >= 24 || (info.px >= 18.66 && info.fw >= 700), need = big ? 3 : 4.5;
      n++;
      if (!worst || r / need < worst.r / worst.need) worst = { r, need, ...info };
    }
    if (!worst) { if (seen) { bad++; console.log(`  NG ${name}：見えている文字が ${seen} 個あるのに測れなかった`); } else console.log(`  -  ${name}：対象なし`); continue; }
    const ok = worst.r >= worst.need && n === seen; // 測れなかった要素が 1 つでもあれば OK にしない
    if (!ok) bad++;
    console.log(`  ${ok ? 'OK' : 'NG'} ${name}：${worst.r.toFixed(2)}（必要 ${worst.need}、${Math.round(worst.px)}px/${worst.fw}、${seen} 個のうち ${n} 個を測って最小「${worst.text}」）`);
  }
  await p.close();
}
await b.close();
console.log(bad ? `NG ${bad} 件` : 'コントラスト すべて OK');
process.exit(bad ? 1 : 0);
