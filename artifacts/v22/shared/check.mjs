// v22 (integrated): the whole site of a pattern is ONE page, index.html = TOP + the work sections #song #voice #drama (shared/integrate.mjs).
// Usage: node artifacts/v22/shared/check.mjs <design>   (cafe-a | cafe-b | cafe-c)
// Reads artifacts/v22/<design>/index.html and artifacts/v22/<design>/check.config.json
//   {"fonts":["Kaisei Decol", ...]}   // families that must actually load
// Checks the whole page (layout, text, menu, a11y, motion, no-JS) and each work section (assignment: shared/showcase.mjs):
//   one featured work per section (song 4WzLOrAnNIY / voice q3-bh1oWbyo / drama EkOoxb5VEbg) in a click-to-play 16:9 frame; NO other work's thumbnail or list (no .yl-row / [data-more]),
//   exactly the featured work once (it exists in shared/works.mjs, which keeps the full data), one clear "もっと見る" link (a.yt-chan) to the existing YouTube channel, a direct YouTube link always visible, no empty headings,
//   no old song-info / voice-info guides, no link to the old song/voice/drama.html pages.
//   Pattern B only (it has a [role=tablist]): the 3 genres are tabs of one board. aria-selected / aria-controls / tabpanel, one panel visible, arrow keys move focus and Enter / Space select, #song #voice #drama (direct URL, back / forward, entries) select the tab,
//     switching stops the playing iframe; without JS the 3 panels are stacked vertically and the tabs are hidden.
//   Thumbnails (2026-10-30 request): the 3 featured works show the REAL YouTube image from i.ytimg.com/vi/<ID>/maxresdefault.jpg (16:9),
//     exactly these 3 URLs and no other external image; never cropped (box aspect = natural aspect, object-fit contain), no text over the image (except the play button),
//     no decoration over it; when the image fails to load the frame shows a ground + the work title (context with i.ytimg.com aborted).
//     By default i.ytimg.com is answered by a stub image of the real size (reproducible offline); CHECK_LIVE_IMG=1 fetches the real images (and the natural sizes must match the real ones).
//   Player (JS on): no iframe and no request to YouTube before the click (only the thumbnails from i.ytimg.com); after it exactly one youtube-nocookie iframe (title, size >= 200x200); starting another one replaces it; keyboard.
//     The play button is strawberry (red, white text >= 4.5) and sits outside the image.
//   No JS: the frame is a plain link to YouTube, no iframe.
// Writes artifacts/v22/<design>/report.json, screenshots in renders/ (whole page) and renders/<song|voice|drama>/ (one image per section).
// Exit code 1 when any check fails. Every failure is listed; nothing is silently skipped.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {featured, sectionWorkIds, shownWorkIds, sectionData} from './showcase.mjs';

const design = process.argv[2];
if (!design) { console.error('usage: check.mjs <design>'); process.exit(2); }
if (process.argv[3]) console.warn(`note: "${process.argv[3]}" is a section of index.html now; the whole page and every section are checked together.`);
const dir = `artifacts/v22/${design}`;
const file = path.resolve(dir, 'index.html');
if (!fs.existsSync(file)) { console.error('missing ' + file); process.exit(2); }
const url = pathToFileURL(file).href;
const cfg = fs.existsSync(`${dir}/check.config.json`) ? JSON.parse(fs.readFileSync(`${dir}/check.config.json`, 'utf8')) : {};
const out = `${dir}/renders`;
fs.mkdirSync(out, {recursive: true});
const fails = [], notes = [];
const fail = (w, m) => fails.push(`[${w}] ${m}`);
// The work sections and the works they must hold (ids of shared/works.mjs, assignment in shared/showcase.mjs: the voice/drama duplicates live in drama only).
const KEYS = ['song', 'voice', 'drama'];
const SECTIONS = Object.fromEntries(KEYS.map(k => [k, shownWorkIds(k)]));
// Every shown work must exist in works.mjs (the full data stays there; the rest is reached through "もっと見る"). Only the featured work is shown.
// 2026-10-30 request: the representatives are song 4WzLOrAnNIY (5周年ありがとう歌枠), voice q3-bh1oWbyo, drama EkOoxb5VEbg, all 16:9.
const WANT = {song: '4WzLOrAnNIY', voice: 'q3-bh1oWbyo', drama: 'EkOoxb5VEbg'};
for (const k of KEYS) {
  const all = new Set(sectionWorkIds(k));
  for (const id of SECTIONS[k]) if (!all.has(id)) { console.error(`#${k}: ${id} is not in works.mjs`); process.exit(2); }
  if (SECTIONS[k].length !== 1 || featured[k] !== WANT[k] || sectionData(k).hero.ratio !== '16:9') { console.error(`#${k}: expected the single 16:9 representative ${WANT[k]} (got ${SECTIONS[k].join(',')} ${sectionData(k).hero.ratio})`); process.exit(2); }
}
const CHANNEL = Object.fromEntries(KEYS.map(k => [k, sectionData(k).channel]));
const YT_HOST = /(^|\.)(youtube|youtube-nocookie|ytimg|googlevideo|ggpht)\.[a-z.]+$|(^|\.)youtu\.be$/;
const IMG_HOST = 'i.ytimg.com';
// The 3 thumbnails of the page (hard-coded on purpose: maxresdefault) and their real pixel size.
const IMG_DIM = {maxresdefault: [1280, 720]};
const imgUrl = (id, kind) => `https://${IMG_HOST}/vi/${id}/${kind}.jpg`;
const HERO_IMG = Object.fromEntries(KEYS.map(k => [k, imgUrl(featured[k], 'maxresdefault')]));
const ALL_IMG = KEYS.map(k => HERO_IMG[k]);
// Pattern B shows the 3 genres as tabs of one board: only the selected panel is visible. openSection() selects it before a section is measured / pressed.
const openSection = async (pg, k) => {
  const tab = pg.locator(`[role="tab"][aria-controls="${k}"]`);
  if (await tab.count() && await tab.isVisible() && (await tab.getAttribute('aria-selected')) !== 'true') { await tab.click(); await pg.waitForFunction((k) => { const t = document.querySelector(`[role="tab"][aria-controls="${k}"]`), p = document.getElementById(k); return t.getAttribute('aria-selected') === 'true' && p.checkVisibility(); }, k, {timeout: 2500}).catch(() => {}); }
};
const LIVE = !!process.env.CHECK_LIVE_IMG;
const imgSeen = new Set();
// i.ytimg.com: stub image of the real size (default), the real one (CHECK_LIVE_IMG=1) or aborted (mode 'abort': the failure display)
const stubImg = (ctx, mode = 'stub') => ctx.route((u) => u.hostname === IMG_HOST, (r) => {
  const url = r.request().url(); imgSeen.add(url);
  if (mode === 'abort') return r.abort('failed');
  if (LIVE) return r.continue();
  const d = IMG_DIM[(url.match(/\/([a-z0-9]+)\.jpg$/) || [])[1]];
  if (!d) return r.fulfill({status: 404, body: ''});
  return r.fulfill({contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${d[0]}" height="${d[1]}" viewBox="0 0 ${d[0]} ${d[1]}"><rect width="100%" height="100%" fill="#456"/><circle cx="50%" cy="50%" r="${Math.min(...d) / 4}" fill="#9ab"/></svg>`});
});

const b = await chromium.launch({channel: 'chrome'});
const ready = async p => {
  await p.evaluate(() => document.fonts.ready);
  // thumbnails are loading="lazy": load them all (and wait) before measuring
  await p.evaluate(async () => { const im = [...document.querySelectorAll('img.yt-img')]; im.forEach(i => { i.loading = 'eager'; }); await Promise.all(im.map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r, {once: true}); i.addEventListener('error', r, {once: true}); setTimeout(r, 10000); }))); });
  await p.waitForFunction(() => [...document.querySelectorAll('canvas[data-kv]')].filter(c => c.checkVisibility({visibilityProperty: true})).every(c => c.classList.contains('kv-ready')), null, {timeout: 15000}).catch(() => {});
  await p.waitForTimeout(250);
};

const probe = () => {
  const vis = e => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const hiddenTree = e => !!e.closest('[aria-hidden="true"],[hidden],#menu-overlay,.sr-only,[data-decor]');
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
  const refs = [];
  document.querySelectorAll('use').forEach(u => { const h = u.getAttribute('href') || u.getAttribute('xlink:href'); if (h && h.startsWith('#')) refs.push(h.slice(1)); });
  document.querySelectorAll('*').forEach(e => { for (const a of ['fill', 'stroke', 'filter', 'mask', 'clip-path', 'marker-end', 'marker-start']) { const v = e.getAttribute(a); const m = v && v.match(/url\(#([^)]+)\)/); if (m) refs.push(m[1]); } });
  // text leaves
  const leaves = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!el || hiddenTree(el) || !vis(el)) continue;
    if (el.closest('svg')) continue; // svg text is checked visually
    const range = document.createRange(); range.selectNodeContents(t);
    const rects = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1);
    if (!rects.length) continue;
    const s = getComputedStyle(el);
    leaves.push({text: t.textContent.trim().slice(0, 30), el, size: parseFloat(s.fontSize), small: !!el.closest('[data-allow-small]'), overlapOk: !!el.closest('[data-overlap-ok]'), rects: rects.map(r => ({x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height}))});
  }
  const overl = [];
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
    const A = leaves[i], B = leaves[j]; if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el) || A.overlapOk || B.overlapOk) continue;
    for (const a of A.rects) for (const c of B.rects) { const ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), iy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ix > 3 && iy > 3) overl.push(`${A.text} × ${B.text}`); }
  }
  // contrast against nearest solid background
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return {r: v[0], g: v[1], b: v[2], a: v[3] ?? 1}; };
  const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const bgOf = e => { for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage && s.backgroundImage !== 'none') return null; const c = parse(s.backgroundColor); if (c && c.a > .9) return c; } return {r: 255, g: 255, b: 255, a: 1}; };
  const lowContrast = [];
  for (const l of leaves) { const fg = parse(getComputedStyle(l.el).color), bg = bgOf(l.el); if (!fg || !bg || fg.a < .9) continue; const r = (Math.max(L(fg), L(bg)) + .05) / (Math.min(L(fg), L(bg)) + .05); const big = l.size >= 24 || (l.size >= 18.66 && +getComputedStyle(l.el).fontWeight >= 700); if (r < (big ? 3 : 4.5)) lowContrast.push(`${l.text} ${r.toFixed(2)}`); }
  const R = e => e && e.getBoundingClientRect().toJSON();
  // v21: decorations. Every decorative object carries [data-decor]. data-decor="bg" marks full background layers.
  // A decor object (not "bg", visible, opacity >= .35) must not cover more than 20% of any text line box.
  const vw = innerWidth, vh = innerHeight;
  const decor = [...document.querySelectorAll('[data-decor]')].filter(e => e.dataset.decor !== 'bg' && vis(e) && !e.closest('#menu-overlay') && !e.parentElement.closest('[data-decor]'));
  const decorOver = [];
  for (const d of decor) {
    if (+getComputedStyle(d).opacity < .35) continue;
    const r = d.getBoundingClientRect(); if (r.width * r.height > vw * vh * .25) continue; // treat as background
    const dr = {x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height};
    for (const l of leaves) { if (l.overlapOk) continue; for (const a of l.rects) { const ix = Math.min(a.x + a.w, dr.x + dr.w) - Math.max(a.x, dr.x), iy = Math.min(a.y + a.h, dr.y + dr.h) - Math.max(a.y, dr.y); if (ix > 0 && iy > 0 && ix * iy > a.w * a.h * .2) decorOver.push(`${d.getAttribute('data-name') || d.className.baseVal || d.className || d.tagName} over 「${l.text}」`); } }
  }
  // featured thumbnails: nothing but the play button may sit over the image (no text, no decoration)
  const arts = [...document.querySelectorAll('.yt-art')].filter(e => vis(e) && !e.classList.contains('is-failed')).map(e => { const r = e.getBoundingClientRect(); return {x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height}; });
  const hit = (a, c, min) => Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) > min && Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) > min;
  const imgText = [], imgDecor = [];
  for (const l of leaves) { if (l.el.closest('.yt-play')) continue; for (const a of l.rects) if (arts.some(c => hit(a, c, 2))) imgText.push(l.text); }
  for (const d of decor) { const r = d.getBoundingClientRect(), a = {x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height}; if (arts.some(c => hit(a, c, 4))) imgDecor.push(d.getAttribute('data-name') || String(d.className.baseVal ?? d.className) || d.tagName); }
  const zone = e => { const s = e.closest('footer') ? 'footer' : (e.closest('section[id]') || {}).id || 'other'; return s; };
  const decorCount = {}; for (const d of decor) { const z = zone(d); decorCount[z] = (decorCount[z] || 0) + 1; }
  return {
    hrefs: [...document.querySelectorAll('a[href]')].filter(a => !a.closest('#menu-overlay')).map(a => a.getAttribute('href')),
    menuHrefs: [...document.querySelectorAll('#menu-dialog a[href]')].map(a => a.getAttribute('href')),
    allHrefs: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
    mainAll: (document.querySelector('main') || {}).textContent || '',
    // every human-readable string on the page: text (minus scripts/styles) + aria-label/alt/title attributes
    pageText: (() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style,template').forEach(e => e.remove()); return c.textContent + ' ' + [...document.querySelectorAll('[aria-label],[alt],[title]')].map(e => [e.getAttribute('aria-label'), e.getAttribute('alt'), e.getAttribute('title')].filter(Boolean).join(' ')).join(' ') + ' ' + document.title; })(),
    pageH: document.documentElement.scrollHeight,
    hasMain: !!document.querySelector('main'), mainText: (document.querySelector('main') || {}).innerText?.length || 0,
    decorTotal: decor.length,
    decorOver: [...new Set(decorOver)].slice(0, 12),
    imgText: [...new Set(imgText)].slice(0, 6),
    imgDecor: [...new Set(imgDecor)].slice(0, 6),
    decorCount,
    width: document.documentElement.scrollWidth,
    dup: ids.filter((x, i) => ids.indexOf(x) !== i),
    missing: [...new Set(refs.filter(r => !document.getElementById(r)))],
    h1: R(document.querySelector('h1')), h1Text: document.querySelector('h1')?.textContent || '', h1Label: document.querySelector('h1')?.getAttribute('aria-label') || document.querySelector('h1 [role=img]')?.getAttribute('aria-label') || document.querySelector('h1 svg title')?.textContent || '',
    entries: [...document.querySelectorAll('#top [data-entry]')].map(e => ({key: e.dataset.entry, href: e.getAttribute('href'), rect: R(e), size: parseFloat(getComputedStyle(e.querySelector('[data-entry-label]') || e).fontSize)})),
    small: leaves.filter(l => !l.small && l.size < 16).map(l => `${l.text} ${l.size}px`),
    tiny: leaves.filter(l => l.size < 12).map(l => `${l.text} ${l.size}px`),
    overlaps: [...new Set(overl)].slice(0, 20),
    lowContrast: lowContrast.slice(0, 20),
    kv: [...document.querySelectorAll('canvas[data-kv]')].filter(c => c.checkVisibility({visibilityProperty: true})).map(c => ({ready: c.classList.contains('kv-ready'), w: c.width})),
    fonts: [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')))],
    targets: [...document.querySelectorAll('a[href],button')].filter(e => vis(e) && !hiddenTree(e)).map(e => ({t: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 20), r: R(e)})).filter(x => x.r.width < 44 || x.r.height < 44).map(x => `${x.t} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
    words: document.body.innerText.length,
    sections: ['top', 'activity', 'profile', 'works'].filter(id => !document.getElementById(id)),
    footer: !!document.querySelector('footer'),
  };
};

// The click-to-play player (JS on). Each step uses a fresh page, so no state leaks. YouTube hosts are answered by a stub, and every request to them is recorded.
async function behaviour(ctx, w) {
  const reqs = [];
  await ctx.route((u) => YT_HOST.test(u.hostname) && u.hostname !== IMG_HOST, (r) => { reqs.push(r.request().url()); return r.fulfill({contentType: 'text/html', body: '<!doctype html><title>stub</title><body style="margin:0;background:#222">stub player</body>'}); });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => fail(w, `player: JS error ${e.message}`));
  await pg.goto(url, {waitUntil: 'networkidle'}); await ready(pg);
  // 1. before any click: no iframe, no request to YouTube, no switcher
  if (await pg.locator('iframe').count()) fail(w, 'player: an iframe exists before the click');
  if (reqs.length) fail(w, `player: requests to YouTube (other than the thumbnails of i.ytimg.com) before the click: ${reqs.slice(0, 3).join(' ')}`);
  if (await pg.locator('[data-index],#song-info,#voice-info,.zone-song,.zone-voice').count()) fail(w, 'the switcher ([data-index]) or the old song/voice guides are still on the page');
  const info = (k) => pg.evaluate((k) => {
    const s = document.getElementById(k), f = s.querySelector('[data-yt]'), fr = [...document.querySelectorAll('iframe')];
    const r = e => e && e.getBoundingClientRect().toJSON();
    const btn = f && f.querySelector('.yt-play');
    return {
      frames: s.querySelectorAll('[data-yt]').length, id: f && f.dataset.ytId, btnVisible: !!btn && getComputedStyle(btn).display !== 'none',
      playing: !!f && f.classList.contains('is-playing'),
      iframes: fr.map(i => ({section: i.closest('.ws')?.id, src: i.getAttribute('src'), title: i.getAttribute('title'), allow: i.getAttribute('allow'), fs: i.hasAttribute('allowfullscreen'), rect: r(i)})),
      cta: (() => { const a = s.querySelector('[data-hero-cta]'); const b = a && a.getBoundingClientRect(); return a && {href: a.getAttribute('href'), h: b.height, shown: getComputedStyle(a).visibility !== 'hidden' && b.width > 0}; })(),
    };
  }, k);
  const press = async (k, how) => {
    await openSection(pg, k);
    await pg.locator(`#${k}`).evaluate(e => e.scrollIntoView({block: 'start'}));
    const b = pg.locator(`#${k} .yt-play`);
    if (how === 'key') { await b.focus(); await pg.keyboard.press('Enter'); } else await b.click();
    await pg.waitForSelector(`#${k} iframe`, {timeout: 4000}).catch(() => {});
    await pg.waitForTimeout(300);
  };
  const expectPlayer = async (what, k, otherPlaying) => {
    const a = await info(k), id = featured[k];
    if (a.frames !== 1 || a.id !== id) fail(w, `${what}: #${k} play frames ${a.frames}, id ${a.id} (expected one frame for ${id})`);
    if (!a.playing) fail(w, `${what}: #${k} is not playing after the click`);
    if (a.iframes.length !== 1) fail(w, `${what}: ${a.iframes.length} iframes on the page (expected exactly 1)`);
    const f = a.iframes[0];
    if (f) {
      if (f.section !== k) fail(w, `${what}: the iframe is in #${f.section} (expected #${k})`);
      if (!f.src || !f.src.startsWith(`https://www.youtube-nocookie.com/embed/${id}`)) fail(w, `${what}: iframe src ${f.src} (expected https://www.youtube-nocookie.com/embed/${id}…)`);
      if (!/autoplay=1/.test(f.src || '')) fail(w, `${what}: iframe src has no autoplay=1 (the click already is the user's choice)`);
      if (!f.title || f.title.length < 4) fail(w, `${what}: iframe has no title`);
      if (!f.fs || !/picture-in-picture/.test(f.allow || '')) fail(w, `${what}: iframe lacks allowfullscreen / allow`);
      if (f.rect.width < 200 || f.rect.height < 200) fail(w, `${what}: player ${Math.round(f.rect.width)}×${Math.round(f.rect.height)} (YouTube needs >= 200×200)`);
      if (w === 1440 && f.rect.width < 560) fail(w, `${what}: player only ${Math.round(f.rect.width)}×${Math.round(f.rect.height)} at 1440`);
      if (w === 390 && f.rect.width < 340) fail(w, `${what}: player only ${Math.round(f.rect.width)}px wide at 390`);
      notes.push(`${what} #${k} player ${Math.round(f.rect.width)}×${Math.round(f.rect.height)} @${w}`);
    }
    if (!a.cta || !a.cta.shown || !a.cta.href.includes(id) || a.cta.h < 44) fail(w, `${what}: the direct YouTube link is not visible while playing (#${k})`);
    if (otherPlaying) fail(w, `${what}: another frame is still playing`);
  };
  // 2. click song → exactly one iframe, in #song. The only requests (besides the thumbnails of i.ytimg.com) are to youtube-nocookie for that video.
  await press('song', 'click');
  await expectPlayer('click', 'song', false);
  const hosts = [...new Set(reqs.map(u => new URL(u).hostname))];
  if (!reqs.length) fail(w, 'player: the click made no request to youtube-nocookie');
  if (hosts.some(h => h !== 'www.youtube-nocookie.com')) fail(w, `player: requests to ${hosts.join(', ')} (only www.youtube-nocookie.com expected)`);
  // 3. start #voice → the song iframe goes away (one at a time), the song frame is a poster with a play button again
  await press('voice', 'click');
  await expectPlayer('second', 'voice', (await info('song')).playing);
  const s = await info('song'); if (s.playing || !s.btnVisible) fail(w, 'second: the first frame did not return to its play button');
  // 4. keyboard: Enter on the focused play button starts #drama, and #voice is released
  await press('drama', 'key');
  await expectPlayer('keyboard', 'drama', (await info('voice')).playing);
  await pg.close();
}

// Pattern B only: the 3 genres are tabs of one board (role=tablist). ARIA, keyboard (arrows move focus, Enter / Space select), URL (#song #voice #drama, back / forward, direct URL), the playing iframe stops on a switch.
async function tabBehaviour(ctx, w) {
  const pg = await ctx.newPage();
  pg.on('pageerror', e => fail(w, `tabs: JS error ${e.message}`));
  await ctx.route((u) => YT_HOST.test(u.hostname) && u.hostname !== IMG_HOST, (r) => r.fulfill({contentType: 'text/html', body: '<!doctype html><title>stub</title>stub player'}));
  await pg.goto(url, {waitUntil: 'networkidle'}); await ready(pg);
  if (!(await pg.locator('[role="tablist"]').count())) { await pg.close(); return false; }
  const st = () => pg.evaluate((keys) => {
    const vis = (e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
    const tabs = [...document.querySelectorAll('[role="tab"]')], list = document.querySelector('[role="tablist"]').getBoundingClientRect();
    return {
      n: tabs.length, keys: tabs.map(t => t.dataset.tab),
      sel: tabs.filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.dataset.tab),
      tabbable: tabs.filter(t => t.tabIndex === 0).map(t => t.dataset.tab),
      ctl: tabs.map(t => t.getAttribute('aria-controls')),
      panels: keys.map(k => { const p = document.getElementById(k); return {k, role: p.getAttribute('role'), lab: p.getAttribute('aria-labelledby'), vis: vis(p)}; }),
      tabIds: tabs.map(t => t.id), focus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.tab || '' : '',
      hash: location.hash, listTop: list.top, listBottom: list.bottom, vh: innerHeight, iframes: document.querySelectorAll('iframe').length,
      playing: [...document.querySelectorAll('[data-yt].is-playing')].length, tabH: Math.min(...tabs.map(t => t.getBoundingClientRect().height)),
    };
  }, KEYS);
  const only = (s, k, what) => {
    if (s.sel.join() !== k) fail(w, `tabs ${what}: aria-selected ${s.sel.join() || 'none'} (expected only ${k})`);
    if (s.tabbable.join() !== k) fail(w, `tabs ${what}: tabindex=0 on ${s.tabbable.join() || 'none'} (expected only ${k})`);
    const vis = s.panels.filter(p => p.vis).map(p => p.k);
    if (vis.join() !== k) fail(w, `tabs ${what}: visible panels ${vis.join() || 'none'} (expected only ${k})`);
  };
  let s = await st();
  if (s.n !== 3 || s.keys.join() !== KEYS.join()) fail(w, `tabs: ${s.n} tabs ${s.keys.join()} (expected ${KEYS.join()})`);
  if (s.ctl.join() !== KEYS.join()) fail(w, `tabs: aria-controls ${s.ctl.join()} (expected ${KEYS.join()})`);
  if (s.panels.some((p, i) => p.role !== 'tabpanel' || p.lab !== s.tabIds[i])) fail(w, `tabs: the panels need role=tabpanel and aria-labelledby = their tab (${JSON.stringify(s.panels)})`);
  if (s.tabH < 44) fail(w, `tabs: a tab is only ${Math.round(s.tabH)}px tall`);
  only(s, 'song', 'initially');
  const tab = (k) => pg.locator(`[role="tab"][data-tab="${k}"]`);
  // keyboard: arrows move the focus only, Enter / Space select
  await pg.locator('#menu-board').evaluate(e => e.scrollIntoView({block: 'start'}));
  await tab('song').focus(); await pg.keyboard.press('ArrowRight');
  s = await st(); if (s.focus !== 'voice') fail(w, `tabs: ArrowRight moved the focus to "${s.focus}" (expected voice)`); only(s, 'song', 'after ArrowRight (focus only)');
  await pg.keyboard.press('Enter');
  s = await st(); only(s, 'voice', 'after Enter'); if (s.hash !== '#voice') fail(w, `tabs: Enter on voice left the hash ${s.hash}`);
  await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('Space');
  s = await st(); only(s, 'drama', 'after ArrowRight + Space'); if (s.hash !== '#drama') fail(w, `tabs: Space on drama left the hash ${s.hash}`);
  await pg.keyboard.press('ArrowRight'); s = await st(); if (s.focus !== 'song') fail(w, `tabs: ArrowRight from the last tab went to "${s.focus}" (expected song: wraps)`);
  await pg.keyboard.press('End'); s = await st(); if (s.focus !== 'drama') fail(w, `tabs: End went to "${s.focus}"`);
  await pg.keyboard.press('Home'); s = await st(); if (s.focus !== 'song') fail(w, `tabs: Home went to "${s.focus}"`);
  await pg.keyboard.press('ArrowLeft'); s = await st(); if (s.focus !== 'drama') fail(w, `tabs: ArrowLeft from the first tab went to "${s.focus}" (expected drama: wraps)`);
  // switching stops the playing iframe (only one iframe at a time, none after a switch)
  await pg.locator('#drama .yt-play').click(); await pg.waitForSelector('#drama iframe', {timeout: 4000}).catch(() => {});
  s = await st(); if (s.iframes !== 1) fail(w, `tabs: ${s.iframes} iframes after pressing play (expected 1)`);
  await tab('voice').focus(); await pg.keyboard.press('Enter');
  s = await st(); only(s, 'voice', 'after switching while playing'); if (s.iframes !== 0 || s.playing !== 0) fail(w, `tabs: the playing iframe was not stopped by the switch (iframes ${s.iframes}, playing ${s.playing})`);
  // history: song(no hash) → #voice → #drama → #voice
  await tab('song').click(); s = await st(); only(s, 'song', 'after clicking the song tab');
  await pg.goBack(); await pg.waitForTimeout(200); s = await st(); only(s, 'voice', 'after Back (to #voice)');
  await pg.goBack(); await pg.waitForTimeout(200); s = await st(); only(s, 'drama', 'after Back (to #drama)');
  await pg.goForward(); await pg.waitForTimeout(200); s = await st(); only(s, 'voice', 'after Forward (to #voice)');
  await pg.goBack(); await pg.goBack(); await pg.goBack(); await pg.waitForTimeout(200); s = await st(); only(s, 'song', 'after Back to the first entry');
  await pg.close();
  // direct URL: the tab for #voice / #drama is selected and the board is in view (tab list visible)
  for (const k of ['voice', 'drama', 'song']) {
    const q = await ctx.newPage();
    await q.goto(url + '#' + k, {waitUntil: 'networkidle'}); await q.waitForTimeout(700);
    const r = await q.evaluate((k) => { const vis = (e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && r.width > 0 && r.height > 0; }; const l = document.querySelector('[role="tablist"]').getBoundingClientRect(); return {sel: [...document.querySelectorAll('[role="tab"]')].filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.dataset.tab).join(), vis: vis(document.getElementById(k)), top: l.top, bottom: l.bottom, vh: innerHeight}; }, k);
    if (r.sel !== k || !r.vis) fail(w, `direct URL #${k}: selected ${r.sel}, panel visible ${r.vis}`);
    if (r.bottom < 0 || r.top > r.vh) fail(w, `direct URL #${k}: the tab list is out of view (top ${Math.round(r.top)})`);
    await q.close();
  }
  return true;
}

try {
  for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844], [320, 640]]) {
    const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'});
    await stubImg(ctx);
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()); });
    await p.goto(url, {waitUntil: 'networkidle'}); await ready(p);
    const f = await p.evaluate(probe);
    if (f.width > w) fail(w, `horizontal overflow ${f.width}`);
    if (errs.length) fail(w, 'JS/console errors ' + errs.join(' | '));
    if (f.dup.length) fail(w, 'duplicate ids ' + f.dup.join(','));
    if (f.missing.length) fail(w, 'missing svg refs ' + f.missing.join(','));
    if (!f.h1 || !(f.h1Text + f.h1Label).includes('こてつ')) fail(w, 'h1 must contain or label こてつ');
    else if (f.h1.x < -1 || f.h1.right > w + 1) fail(w, 'h1 clipped horizontally');
    if ((await p.evaluate(() => document.querySelectorAll('h1').length)) !== 1) fail(w, 'the page must have exactly one h1 (the sections use h2)');
    // v22 (integrated): 6 entries, all in-page anchors — 歌/ボイス/朗読・ボイスドラマ go to the sections #song #voice #drama of this same page.
    if (f.entries.length !== 6) fail(w, `need 6 [data-entry] inside #top, found ${f.entries.length}`);
    for (const k of ['stream', 'song', 'voice', 'drama', 'profile', 'works']) if (!f.entries.some(e => e.key === k)) fail(w, `missing [data-entry="${k}"]`);
    for (const e of f.entries) {
      if (e.size < 16) fail(w, `entry ${e.key} label ${e.size}px`);
      if (e.rect.width < 44 || e.rect.height < 44) fail(w, `entry ${e.key} target ${Math.round(e.rect.width)}x${Math.round(e.rect.height)}`);
      if (e.rect.x < -1 || e.rect.right > w + 1) fail(w, `entry ${e.key} clipped`);
      if (w >= 1024 && e.rect.bottom > h) fail(w, `entry ${e.key} below first screen (${Math.round(e.rect.bottom)})`);
      if (e.href !== '#' + e.key) fail(w, `entry ${e.key} href ${e.href} (expected #${e.key})`);
    }
    // The old separate pages are not published: nothing may link to them.
    const oldPages = f.allHrefs.filter(h => /(^|\/)(stream|song|voice|drama|profile|works)\.html/.test(h));
    if (oldPages.length) fail(w, 'links to the old separate pages: ' + [...new Set(oldPages)].join(','));
    for (const k of KEYS) if (!f.menuHrefs.includes('#' + k)) fail(w, `menu has no link to #${k}`);
    // v21 one-page LP: every block of shared/content.mjs must be on the TOP, and nothing may link to the deleted inner pages.
    if (cfg.onepage) {
      const MARKERS = ['いらっしゃいませ', '実況したゲーム', 'ネタバレ', 'リクエスト', 'こてつぼいす', 'イヤホン', '朗読・声劇・ボイスドラマ', '2024年1月', '2025年9月', '#こてつのわんわんランド', '宣伝・拡散', 'PR配信', 'NTE', '緑茶', 'カレー', '切り抜き・ファンアート'];
      const VIDEOS = ['x4UC9Tpq8es', 'HSwaxZL55w0', 'D6DoXENERn8', 'sf7ddx-fNfw', '7xG31N5jh1w'];
      for (const m of MARKERS) if (!f.mainAll.includes(m)) fail(w, `one-page content missing in <main>: 「${m}」`);
      for (const v of VIDEOS) if (!f.allHrefs.some(h => h.includes(v))) fail(w, `one-page: no link to video ${v}`);
      if (w === 390 || w === 1440) notes.push(`page height @${w}: ${f.pageH}px`);
      const maxH = (cfg.maxHeight || {})[w]; if (maxH && f.pageH > maxH) fail(w, `one-page too long: ${f.pageH}px > ${maxH}px`);
    }
    // v21 copy rules (docs/v21-copy.md): no meta notes, explanations or secondary "read more" labels anywhere on the page.
    // Exception (2026-10-29 request): each work section ends with ONE clear "もっと見る" link to the YouTube channel; that wording is allowed (and required, see the section checks), the other secondary labels stay banned.
    if (w === 1440) {
      const BANNED = ['見本', '仮のシルエット', '差し替え', 'このサイト', 'このページ', 'こちら', 'ご覧', 'ぜひ', 'お楽しみに', '紹介', 'いかが', 'くわしく', '詳しく', 'ひらく', 'クリック', 'タップ', 'AI', '生成', 'デザイン', '準備中', 'しています', 'できます', 'になります'];
      const hit = BANNED.filter(w => f.pageText.includes(w));
      if (hit.length) fail(w, 'copy rules: explanatory/meta wording found: ' + hit.map(h => `「${h}」`).join(' '));
    }
    if (cfg.pages) for (const pg of ['stream', 'song', 'voice', 'profile', 'works']) { if (!f.hrefs.some(h => h === pg + '.html' || h === './' + pg + '.html')) fail(w, `TOP has no visible link to ${pg}.html`); if (!f.menuHrefs.some(h => h.includes(pg + '.html'))) fail(w, `menu has no link to ${pg}.html`); }
    if (f.small.length) fail(w, 'text under 16px (mark purely decorative/legal small print with data-allow-small): ' + f.small.slice(0, 8).join(' / '));
    if (f.tiny.length) fail(w, 'text under 12px: ' + f.tiny.slice(0, 5).join(' / '));
    if (f.overlaps.length) fail(w, 'text overlaps text: ' + f.overlaps.join(' / '));
    if (f.imgText.length) fail(w, 'text over a featured thumbnail (only the play button may sit on it): ' + f.imgText.join(' / '));
    if (f.imgDecor.length) fail(w, 'decoration over a featured thumbnail: ' + f.imgDecor.join(' / '));
    if (f.lowContrast.length) fail(w, 'low contrast: ' + f.lowContrast.join(' / '));
    if (f.kv.some(k => !k.ready)) fail(w, 'kv canvas not rendered');
    if (f.targets.length) fail(w, 'interactive targets under 44px: ' + f.targets.slice(0, 8).join(' / '));
    if (f.sections.length) fail(w, 'missing section ids ' + f.sections.join(','));
    // work sections #song #voice #drama (docs/v22-cafe-showcase.md, shared/showcase.mjs, shared/integrate.mjs): the featured work in a click-to-play frame, a text link to the channel, a way back to #top. (B: each panel is opened first.)
    const secs = [];
    for (const k of KEYS) {
      await openSection(p, k);
      secs.push(await p.evaluate((k) => {
        const s = document.getElementById(k);
        if (!s) return {k, missing: true};
        const vis = (e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
        const rgbOf = (t) => (t.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
        const btn = s.querySelector('.yt-play .yt-badge'), art = s.querySelector('.yt-art');
        const bs = btn && getComputedStyle(btn), br = btn && btn.getBoundingClientRect(), ar = art && art.getBoundingClientRect();
        let play = null;
        if (btn && art) { const bg = rgbOf(bs.backgroundColor), fg = rgbOf(bs.color); play = {bg, fg, contrast: (Math.max(lum(bg), lum(fg)) + .05) / (Math.min(lum(bg), lum(fg)) + .05), outside: br.top >= ar.bottom - 1 || br.bottom <= ar.top + 1, shown: vis(btn), h: br.height}; }
        return {
          k,
          arts: [...s.querySelectorAll('[data-art]')].map(e => { const r = e.getBoundingClientRect(); return {w: r.width, h: r.height, label: e.getAttribute('aria-label') || e.querySelector('[aria-label]')?.getAttribute('aria-label') || ''}; }),
          // real thumbnails: the featured one (inside .yt-art); the box they sit in is measured too (never cropped = same aspect)
          thumbs: [...s.querySelectorAll('img.yt-img')].map(i => { const bx = i.closest('.yt-art').getBoundingClientRect(), r = i.getBoundingClientRect(); return {src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, nw: i.naturalWidth, nh: i.naturalHeight, fit: getComputedStyle(i).objectFit, bw: bx.width, bh: bx.height, iw: r.width, ih: r.height, alt: i.getAttribute('alt'), shown: vis(i)}; }),
          ids: [...s.querySelectorAll(`[id^="${k}-work-"]`)].map(a => a.id.slice(k.length + 6)),
          yt: [...s.querySelectorAll('a[href*="youtube.com"]')].map(a => a.getAttribute('href')),
          frames: [...s.querySelectorAll('[data-yt]')].map(e => e.dataset.ytId),
          heroCta: [...s.querySelectorAll('[data-hero-cta]')].map(a => ({href: a.getAttribute('href'), shown: vis(a)})),
          rows: s.querySelectorAll('a.yl-row, [data-more], .yl-th').length,
          chan: [...s.querySelectorAll('a.yt-chan')].map(a => ({href: a.getAttribute('href'), text: a.textContent.trim(), ext: a.target === '_blank' && /noopener/.test(a.rel), shown: vis(a)})),
          emptyHeads: [...s.querySelectorAll('h2,h3,h4')].filter(h => !h.textContent.trim()).map(h => h.className || h.tagName).slice(0, 3),
          current: s.querySelectorAll('[aria-current]').length,
          back: !!s.querySelector('a[href="#top"]'),
          visible: vis(s),
          play,
          h: Math.round(s.getBoundingClientRect().height),
        };
      }, k));
    }
    for (const s of secs) {
      if (s.missing) { fail(w, `section #${s.k} missing`); continue; }
      const want = SECTIONS[s.k], id = featured[s.k];
      if (!s.visible) fail(w, `#${s.k}: not visible after selecting it`);
      if (s.ids.length !== want.length || want.some(x => !s.ids.includes(x))) fail(w, `#${s.k}: works differ from shared/showcase.mjs (page ${s.ids.join(',')}, expected only ${want.join(',')})`);
      if (!s.yt.some(h => h.includes(id))) fail(w, `#${s.k}: no YouTube link for ${id}`);
      if (s.frames.join() !== id) fail(w, `#${s.k}: play frames ${s.frames.join(',') || 'none'} (expected only ${id})`);
      if (s.heroCta.length !== 1 || !s.heroCta[0].href.includes(id) || !s.heroCta[0].shown) fail(w, `#${s.k}: the featured work needs one visible direct YouTube link ([data-hero-cta])`);
      if (s.rows) fail(w, `#${s.k}: other works' thumbnails / link rows are not shown any more (found ${s.rows})`);
      // the rest of the works is reached through one clear "もっと見る" link to the existing YouTube channel
      if (s.chan.length !== 1 || s.chan[0].href !== CHANNEL[s.k].href || !s.chan[0].text.includes('もっと見る') || !s.chan[0].ext || !s.chan[0].shown) fail(w, `#${s.k}: needs exactly one visible external "もっと見る" link to ${CHANNEL[s.k].href} (found ${JSON.stringify(s.chan)})`);
      if (s.emptyHeads.length) fail(w, `#${s.k}: empty heading ${s.emptyHeads.join(',')}`);
      if (s.current) fail(w, `#${s.k}: aria-current found (no switcher)`);
      if (!s.back) fail(w, `#${s.k}: no link back to #top`);
      if (!s.arts.length) fail(w, `#${s.k}: no [data-art] artwork slot`);
      if (s.arts.some(a => !a.label)) fail(w, `#${s.k}: every [data-art] needs an aria-label with the work title`);
      const big = Math.max(0, ...s.arts.map(a => a.w));
      // docs/v22-design-quality.md 1-5: the landscape hero is large (>= 680 wide at 1440, >= 340 at 390)
      if (w === 1440 && big < 680) fail(w, `#${s.k}: largest artwork only ${Math.round(big)}px wide at 1440 (>= 680 expected)`);
      if (w === 390 && big < 340) fail(w, `#${s.k}: largest artwork only ${Math.round(big)}px wide at 390 (>= 340 expected)`);
      // the play button: strawberry (red), white text, outside the image
      if (!s.play || !s.play.shown) fail(w, `#${s.k}: no visible play button`);
      else {
        const [r, g, bl] = s.play.bg;
        if (!(r >= 170 && g <= 90 && bl <= 120 && r > g * 2)) fail(w, `#${s.k}: the play button is rgb(${s.play.bg}) (expected strawberry red)`);
        if (s.play.contrast < 4.5) fail(w, `#${s.k}: play button contrast ${s.play.contrast.toFixed(2)} (< 4.5)`);
        if (!s.play.outside) fail(w, `#${s.k}: the play button overlaps the thumbnail`);
      }
      // the real thumbnail: exactly its URL, loaded, never cropped
      if (s.thumbs.length !== 1 || s.thumbs[0].src !== HERO_IMG[s.k]) fail(w, `#${s.k}: thumbnails ${s.thumbs.map(t => t.src).join(',') || 'none'} (expected only ${HERO_IMG[s.k]})`);
      for (const t of s.thumbs) {
        const what = `#${s.k} thumbnail`, kind = (t.src.match(/\/([a-z0-9]+)\.jpg$/) || [])[1], d = IMG_DIM[kind];
        if (!t.ok || !t.shown) { fail(w, `${what} did not load / is not visible (${t.src})`); continue; }
        if (d && (t.nw !== d[0] || t.nh !== d[1])) fail(w, `${what}: natural size ${t.nw}×${t.nh} (expected ${d[0]}×${d[1]})`);
        const nat = t.nw / t.nh, box = t.bw / t.bh;
        if (t.fit !== 'contain' && t.fit !== 'fill') fail(w, `${what}: object-fit ${t.fit} (never crop: contain)`);
        if (Math.abs(box / nat - 1) > 0.02 || Math.abs(t.iw / t.ih / nat - 1) > 0.02) fail(w, `${what}: box ${Math.round(t.bw)}×${Math.round(t.bh)} is not the image's ${t.nw}:${t.nh} (cropped or stretched)`);
        if (t.alt !== '') fail(w, `${what}: alt must be empty (the title is in the frame's aria-label)`);
        if (w === 1440 && t.bw < 580) fail(w, `${what}: only ${Math.round(t.bw)}×${Math.round(t.bh)} at 1440`);
      }
      if (w === 390 && s.h > 1500) fail(w, `#${s.k}: section is ${s.h}px tall at 390 (compact sections <= 1500)`);
      if (w === 1440 || w === 390) notes.push(`#${s.k}@${w}: 1 player, section ${s.h}px`);
    }
    await openSection(p, KEYS[0]);
    // external images: exactly the 3 i.ytimg.com thumbnails above, nothing else from YouTube / Google
    const imgs = await p.evaluate(() => [...document.querySelectorAll('img[src]')].map(i => i.getAttribute('src')).filter(s => /^(https?:)?\/\//.test(s)));
    if (imgs.length !== ALL_IMG.length || ALL_IMG.some(u => !imgs.includes(u)) || new Set(imgs).size !== imgs.length) fail(w, `external images must be exactly the ${ALL_IMG.length} thumbnails of i.ytimg.com (nothing else, no other work) (found ${imgs.length}: ${imgs.filter(u => !ALL_IMG.includes(u)).slice(0, 3).join(',') || 'missing/duplicate ones'})`);
    if (await p.evaluate(() => !!document.querySelector('iframe'))) fail(w, 'no iframe before the click (the player loads only when pressed)');
    if (w === 1440) notes.push(`page height ${f.pageH}px`);
    if (!f.footer) fail(w, 'missing <footer>');
    for (const fam of cfg.fonts || []) if (!f.fonts.includes(fam)) fail(w, `font not loaded: ${fam}`);
    if (f.decorOver.length) fail(w, 'decoration covers text (move it, or mark the text data-overlap-ok only if the text sits on a designed label): ' + f.decorOver.join(' / '));
    if (w === 1440) {
      notes.push('decor@1440 ' + JSON.stringify(f.decorCount));
      for (const [z, min] of Object.entries(cfg.decorMin || {})) if ((f.decorCount[z] || 0) < min) fail(w, `too few decorations in ${z}: ${f.decorCount[z] || 0} < ${min}`);
    }
    // screenshots
    const tag = `${w}`;
    await p.screenshot({path: `${out}/${tag}-hero.png`});
    if ([1440, 390].includes(w)) for (const k of KEYS) { // first screen of each work section (renders/<song|voice|drama>/; tools/build-overview-v22.mjs uses drama/1440-hero.png)
      fs.mkdirSync(`${out}/${k}`, {recursive: true});
      await openSection(p, k);
      await p.locator('#' + k).evaluate(e => e.scrollIntoView({block: 'start'})); await p.waitForTimeout(150);
      await p.screenshot({path: `${out}/${k}/${tag}-hero.png`});
    }
    await p.evaluate(() => scrollTo(0, 0));
    if ([1440, 390].includes(w)) {
      await p.screenshot({path: `${out}/${tag}-full.jpg`, type: 'jpeg', quality: 85, fullPage: true});
      for (const id of ['activity', 'profile']) { const el = p.locator('#' + id); if (await el.count()) { await el.evaluate(e => e.scrollIntoView({block: 'start'})); await p.waitForTimeout(150); await p.screenshot({path: `${out}/${tag}-${id}.png`}); } }
      const ft = p.locator('footer'); if (await ft.count()) { await ft.evaluate(e => e.scrollIntoView({block: 'end'})); await p.waitForTimeout(150); await p.screenshot({path: `${out}/${tag}-footer.png`}); }
      await p.evaluate(() => scrollTo(0, 0));
      const h1 = p.locator('h1');
      if (w === 1440 && await h1.count()) { const r = await h1.boundingBox(); const z = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: 3, reducedMotion: 'reduce'}); const zp = await z.newPage(); await zp.goto(url, {waitUntil: 'networkidle'}); await ready(zp); await zp.screenshot({path: `${out}/wordmark-3x.png`, clip: {x: Math.max(0, r.x - 20), y: Math.max(0, r.y - 20), width: Math.min(w - Math.max(0, r.x - 20), r.width + 40), height: r.height + 40}}); await z.close(); }
    }
    // entries navigate natively
    for (const e of f.entries) {
      await p.evaluate(() => scrollTo(0, 0));
      await p.locator(`#top [data-entry="${e.key}"]`).click();
      const hash = await p.evaluate(() => location.hash);
      if (hash !== e.href) fail(w, `entry ${e.key} navigated to ${hash}`);
      // B selects the tab on hashchange (asynchronous): wait (finite, 2.5s) until the destination is visible and its tab is selected; a destination that never gets there still fails.
      else if (!(await p.waitForFunction((h) => {
        const el = document.querySelector(h), r = el && el.getBoundingClientRect();
        const tab = document.querySelector(`[role="tab"][aria-controls="${h.slice(1)}"]`);
        return !!el && el.checkVisibility() && r.width > 0 && r.height > 0 && (!tab || tab.getAttribute('aria-selected') === 'true');
      }, hash, {timeout: 2500}).then(() => true, () => false))) fail(w, `destination ${hash} not visible / its tab not selected within 2.5s`);
    }
    // menu
    await p.evaluate(() => { history.replaceState(null, '', location.pathname); scrollTo(0, 0); });
    const trig = p.locator('#menu-trigger'), ov = p.locator('#menu-overlay'), dlg = p.locator('#menu-dialog');
    if (!(await trig.count()) || !(await ov.count()) || !(await dlg.count())) fail(w, 'menu contract: #menu-trigger #menu-overlay #menu-dialog required');
    else if (await trig.isVisible()) {
      await trig.click(); await p.waitForTimeout(450);
      if (await trig.getAttribute('aria-expanded') !== 'true') fail(w, 'menu aria-expanded');
      if (!(await p.locator('#page').evaluate(e => e.inert).catch(() => false))) fail(w, '#page not inert while menu open');
      const inDialog = await p.evaluate(() => !!document.activeElement && !!document.activeElement.closest('#menu-dialog'));
      if (!inDialog) fail(w, 'focus not moved into menu');
      if ([1440, 390].includes(w)) await p.screenshot({path: `${out}/${w}-menu.png`});
      // tab cycle stays inside
      let escaped = false; for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); if (!(await p.evaluate(() => !!document.activeElement.closest('#menu-dialog')))) escaped = true; }
      if (escaped) fail(w, 'Tab escapes the menu');
      for (let i = 0; i < 3; i++) { await p.keyboard.press('Shift+Tab'); if (!(await p.evaluate(() => !!document.activeElement.closest('#menu-dialog')))) escaped = true; }
      if (escaped) fail(w, 'Shift+Tab escapes the menu');
      await p.keyboard.press('Escape'); await p.waitForTimeout(450);
      if (!(await ov.evaluate(e => e.hidden))) fail(w, 'Escape does not close');
      if (!(await trig.evaluate(e => e === document.activeElement))) fail(w, 'focus not restored to trigger');
      await trig.click(); await p.waitForTimeout(450);
      const back = p.locator('#menu-overlay [data-close-menu]').first();
      if (await back.count()) { await back.click({position: {x: 5, y: 5}, force: true}); await p.waitForTimeout(450); if (!(await ov.evaluate(e => e.hidden))) fail(w, 'backdrop does not close'); } else fail(w, 'no [data-close-menu] backdrop');
      await trig.click(); await p.waitForTimeout(450);
      const cl = p.locator('#menu-dialog .menu-close');
      if (await cl.count()) { await cl.click(); await p.waitForTimeout(450); if (!(await ov.evaluate(e => e.hidden))) fail(w, 'close button does not close'); } else fail(w, 'no .menu-close button');
      await trig.click(); await p.waitForTimeout(450);
      // the menu goes to the in-page anchors: #profile and each work section (the menu closes and the section comes into view)
      for (const target of ['profile', 'drama', 'song', 'voice']) {
        if (await ov.evaluate(e => e.hidden)) { await p.evaluate(() => { history.replaceState(null, '', location.pathname); scrollTo(0, 0); }); await trig.click(); await p.waitForTimeout(450); }
        const ml = p.locator(`#menu-dialog a[href="#${target}"]`).first();
        if (!(await ml.count())) { fail(w, `menu lacks the #${target} link`); continue; }
        await ml.click(); await p.waitForTimeout(700);
        if ((await p.evaluate(() => location.hash)) !== '#' + target) fail(w, `menu link #${target} did not navigate`);
        else if (!(await ov.evaluate(e => e.hidden))) fail(w, `menu link #${target} does not close`);
        else { const r = await p.locator('#' + target).evaluate(e => { const b = e.getBoundingClientRect(); return {top: b.top, bottom: b.bottom}; }); if (r.top > h * 0.6 || r.bottom < 0) fail(w, `menu link #${target}: section not in view (top ${Math.round(r.top)})`); }
      }
    }
    const running = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    if (running) fail(w, `reduced motion: ${running} running animations`);
    if ([1440, 390].includes(w)) { await behaviour(ctx, w); if (await tabBehaviour(ctx, w)) notes.push(`tabs @${w} checked`); }
    await ctx.close();
    console.log(`checked ${w}`);
  }
  // 768 & 320 crops already saved as -hero. Motion without reduce: everything finite or declared ambient.
  {
    const ctx = await b.newContext({viewport: {width: 1440, height: 900}});
    const p = await ctx.newPage(); await p.goto(url, {waitUntil: 'networkidle'}); await ready(p); await p.waitForTimeout(300);
    const anims = await p.evaluate(() => document.getAnimations().map(a => { const t = a.effect.getComputedTiming(); const el = a.effect.target; return {inf: t.iterations === Infinity, dur: t.duration, ambient: !!(el && el.closest && el.closest('[data-ambient]'))}; }));
    for (const a of anims) if (a.inf && !(a.ambient && a.dur >= 8000)) fail('motion', `infinite animation ${a.dur}ms not declared ambient (>=8s, [data-ambient])`);
    notes.push(`animations at load: ${anims.length}`);
    await p.emulateMedia({reducedMotion: 'reduce'}); await p.waitForTimeout(400);
    const still = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
    if (still) fail('motion', `switching to reduced motion leaves ${still} running`);
    await ctx.close();
  }
  {
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, javaScriptEnabled: false});
    await stubImg(ctx);
    const p = await ctx.newPage(); await p.goto(url, {waitUntil: 'networkidle'});
    if (await p.locator('#menu-trigger').isVisible() ) fail('noJS', 'menu trigger visible but cannot work without JS');
    const n = await p.locator('#top [data-entry]').count(); if (n !== 6) fail('noJS', `entries ${n}`);
    const txt = await p.locator('#profile').innerText().catch(() => ''); if (!txt.includes('9月14日')) fail('noJS', 'profile content not visible');
    for (const k of KEYS) { // each work section without JS: readable, the frame is a plain link to YouTube (no play button, no iframe), the rows are links
      const t = await p.locator('#' + k).innerText().catch(() => ''); if (t.length < 10) fail('noJS', `#${k} content not visible`);
      if (!(await p.locator(`#${k} a[href*="youtube.com"]`).count())) fail('noJS', `#${k}: no YouTube link`);
      const open = p.locator(`#${k} .yt-open`);
      if (!(await open.isVisible()) || !((await open.getAttribute('href')) || '').includes(featured[k])) fail('noJS', `#${k}: the frame is not a visible link to YouTube`);
      else { const bx = await open.boundingBox(); if (bx.width < 200 || bx.height < 150) fail('noJS', `#${k}: the frame link is ${Math.round(bx.width)}×${Math.round(bx.height)}`); }
      if (!(await p.locator(`#${k} .yt-art img.yt-img`).count())) fail('noJS', `#${k}: the thumbnail is missing without JS`);
      if (await p.locator(`#${k} .yt-play`).isVisible()) fail('noJS', `#${k}: a play button is shown without JS`);
      if (await p.locator(`#${k} iframe`).count()) fail('noJS', `#${k}: iframe without JS`);
      if (!(await p.locator(`#${k} a.yt-chan`).isVisible())) fail('noJS', `#${k}: the channel link is not visible`);
    }
    // no JS: the tabs (pattern B) are hidden and the 3 sections are all visible, stacked top to bottom without overlap
    if (await p.locator('[role="tablist"]').count()) {
      if (await p.locator('[role="tablist"]').isVisible()) fail('noJS', 'the tab list is shown without JS (it cannot work)');
      const bx = [];
      for (const k of KEYS) bx.push(await p.locator('#' + k).boundingBox());
      for (let i = 1; i < bx.length; i++) if (!bx[i] || !bx[i - 1] || bx[i].y < bx[i - 1].y + bx[i - 1].height - 1) fail('noJS', 'the 3 sections are not stacked vertically (each below the previous one)');
      if (await p.locator('[role="tabpanel"]').count()) fail('noJS', 'tabpanel roles exist without JS');
    }
    await p.screenshot({path: `${out}/390-nojs.png`});
    await ctx.close();
  }
  {
    // the thumbnails cannot be loaded (i.ytimg.com aborted): a ground + the work title in the frame; the page still reads and works. Desktop and phone.
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'});
      await stubImg(ctx, 'abort');
      const p = await ctx.newPage(); await p.goto(url, {waitUntil: 'networkidle'}); await ready(p);
      const r = [];
      for (const k of KEYS) { await openSection(p, k); r.push(await p.evaluate((k) => {
        const s = document.getElementById(k), vis = (e) => { const c = getComputedStyle(e), b = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
        const art = s.querySelector('.yt-art'), fb = art && art.querySelector('.yt-fb-t');
        const box = art && art.getBoundingClientRect();
        return {k, failed: !!art && art.classList.contains('is-failed'), imgShown: !!art && vis(art.querySelector('img')), fbShown: !!fb && vis(fb), fbText: fb ? fb.textContent : '', fbSize: fb ? parseFloat(getComputedStyle(fb).fontSize) : 0, title: art ? art.getAttribute('aria-label') : '',
          fbInside: !!fb && (() => { const b = fb.getBoundingClientRect(); return b.left >= box.left - 1 && b.right <= box.right + 1 && b.top >= box.top - 1 && b.bottom <= box.bottom + 1; })(),
          play: !!s.querySelector('.yt-play'), open: !!s.querySelector('.yt-open')};
      }, k)); }
      await openSection(p, KEYS[0]);
      for (const s of r) {
        const what = `thumbnail failure @${w} #${s.k}`;
        if (!s.failed || s.imgShown || !s.fbShown) fail(w, `${what}: the featured frame does not switch to the fallback (failed ${s.failed}, image shown ${s.imgShown}, fallback shown ${s.fbShown})`);
        if (s.fbText !== s.title || !s.fbText) fail(w, `${what}: the fallback shows 「${s.fbText}」 (expected the work title 「${s.title}」)`);
        if (s.fbSize < 16 || !s.fbInside) fail(w, `${what}: fallback title ${s.fbSize}px / inside the frame ${s.fbInside}`);
        if (!s.play || !s.open) fail(w, `${what}: the play button / the direct link is gone`);
      }
      const f = await p.evaluate(probe);
      if (f.small.length) fail(w, `thumbnail failure: text under 16px ${f.small.slice(0, 4).join(' / ')}`);
      if (f.overlaps.length) fail(w, `thumbnail failure: text overlaps text ${f.overlaps.join(' / ')}`);
      if (f.lowContrast.length) fail(w, `thumbnail failure: low contrast ${f.lowContrast.join(' / ')}`);
      if (f.width > w) fail(w, `thumbnail failure: horizontal overflow ${f.width}`);
      if (w === 390) { await p.locator('#song').evaluate(e => e.scrollIntoView({block: 'start'})); await p.waitForTimeout(150); await p.screenshot({path: `${out}/390-thumb-failed.png`}); }
      await ctx.close();
    }
    for (const u of imgSeen) if (!ALL_IMG.includes(u)) fail('net', `unexpected request to ${u}`);
    for (const u of ALL_IMG) if (!imgSeen.has(u)) fail('net', `thumbnail never requested: ${u}`);
    notes.push(`${IMG_HOST} requested: ${imgSeen.size} urls${LIVE ? ' (live)' : ' (stub images)'}`);
  }
} finally {
  await b.close();
  fs.writeFileSync(`${dir}/report.json`, JSON.stringify({design, fails, notes, at: new Date().toISOString()}, null, 2));
}
if (fails.length) { console.log('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('ALL CHECKS PASSED', notes.join('; '));
