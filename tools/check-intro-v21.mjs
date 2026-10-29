// Verify the v21 opening (OP) contract of docs/v21-opening.md.
// Usage: node tools/check-intro-v21.mjs [design ...]   (default: all designs in artifacts/v21)
// Exit 1 on any failure. Each failure is printed.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const ROOT = (process.argv.find(a => a.startsWith('--root=')) || '--root=artifacts/v21').slice(7);
const named = process.argv.slice(2).filter(a => !a.startsWith('--'));
const designs = named.length ? named : fs.readdirSync(ROOT).filter(d => fs.existsSync(`${ROOT}/${d}/index.html`));
const b = await chromium.launch({channel: 'chrome'});
let failures = 0;
for (const d of designs) {
  const url = pathToFileURL(path.resolve(`${ROOT}/${d}/index.html`)).href;
  const fails = [], fail = m => fails.push(m);
  const fresh = async (opts = {}) => { const ctx = await b.newContext({viewport: {width: 1440, height: 900}, ...opts}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); return {ctx, p, errs}; };
  const shown = p => p.evaluate(() => { const i = document.getElementById('intro'); return !!i && document.documentElement.classList.contains('intro-on') && getComputedStyle(i).display !== 'none' && +getComputedStyle(i).opacity > 0; });

  // 1. plays on first visit, ends by itself within 2.0–2.8 s (+0.4 s tolerance), page usable after
  {
    const {ctx, p, errs} = await fresh();
    const t0 = Date.now(); await p.goto(url);
    if (!(await shown(p))) fail('first visit: #intro not shown (html.intro-on + visible #intro expected)');
    else {
      const inert = await p.evaluate(() => document.getElementById('page')?.inert === true);
      if (!inert) fail('#page should be inert while the OP plays');
      const skip = await p.locator('#intro-skip').boundingBox().catch(() => null);
      if (!skip) fail('no visible #intro-skip'); else if (skip.width < 44 || skip.height < 44) fail(`#intro-skip ${Math.round(skip.width)}x${Math.round(skip.height)} < 44`);
      const fs16 = await p.evaluate(() => parseFloat(getComputedStyle(document.getElementById('intro-skip')).fontSize));
      if (fs16 < 16) fail(`#intro-skip font ${fs16}px < 16`);
      const name = await p.evaluate(() => { const s = document.getElementById('intro-skip'); return (s.getAttribute('aria-label') || s.textContent || '').trim(); });
      if (!/スキップ/.test(name)) fail(`#intro-skip accessible name should mention スキップ (got 「${name}」)`);
      await p.waitForFunction(() => !document.documentElement.classList.contains('intro-on'), null, {timeout: 4000}).catch(() => {});
      const dur = (Date.now() - t0) / 1000;
      if (await p.evaluate(() => document.documentElement.classList.contains('intro-on'))) fail('OP did not end by itself within 4 s');
      else if (dur < 1.6 || dur > 3.4) fail(`OP length ${dur.toFixed(2)} s (expected about 2.0–2.8 s)`);
      else fails.push(`(info) OP length ${dur.toFixed(2)} s`);
      const after = await p.evaluate(() => ({inert: document.getElementById('page')?.inert, skipVis: (() => { const s = document.getElementById('intro-skip'); return !!s && s.getBoundingClientRect().width > 0 && getComputedStyle(s).display !== 'none' && getComputedStyle(s).visibility !== 'hidden'; })()}));
      if (after.inert) fail('#page still inert after the OP');
      if (after.skipVis) fail('#intro-skip still visible after the OP');
    }
    if (errs.length) fail('JS errors: ' + errs.join(' | '));
    // 2. second visit in the same tab: no OP
    await p.goto(url); if (await shown(p)) fail('second visit in the same tab shows the OP again (sessionStorage)');
    await ctx.close();
  }
  // 3. skip button, click anywhere, Escape
  // ?intro=hold keeps the OP up until the visitor acts, so the click cannot race the OP's own end (v22 pages are heavy: the click needs ~0.4 s after load)
  for (const how of ['button', 'click', 'escape']) {
    const {ctx, p} = await fresh(); await p.goto(url + '?intro=hold'); await p.waitForFunction(() => document.documentElement.classList.contains('intro-on'), null, {timeout: 3000}).catch(() => {}); await p.waitForTimeout(150);
    if (!(await shown(p))) { fail(`?intro=1 did not play (${how})`); await ctx.close(); continue; }
    if (how === 'button') await p.locator('#intro-skip').click();
    if (how === 'click') await p.mouse.click(700, 400);
    if (how === 'escape') await p.keyboard.press('Escape');
    await p.waitForTimeout(250);
    if (await p.evaluate(() => document.documentElement.classList.contains('intro-on'))) fail(`skip by ${how} did not end the OP within 250 ms`);
    if (await p.evaluate(() => document.activeElement && document.activeElement.id === 'intro-skip')) fail(`focus left on #intro-skip after skip by ${how}`);
    await ctx.close();
  }
  // 4. conditions that must not show the OP
  for (const [label, suffix, opts] of [['?intro=0', '?intro=0', {}], ['#hash', '#profile', {}], ['reduced motion', '', {reducedMotion: 'reduce'}], ['no JS', '', {javaScriptEnabled: false}]]) {
    const {ctx, p} = await fresh(opts); await p.goto(url + suffix); await p.waitForTimeout(150);
    const vis = await p.evaluate(() => { const i = document.getElementById('intro'); return !!i && getComputedStyle(i).display !== 'none'; });
    if (vis) fail(`OP shown with ${label}`);
    await ctx.close();
  }
  // 5. switching to reduced motion during the OP ends it
  {
    const {ctx, p} = await fresh(); await p.goto(url + '?intro=1'); await p.waitForFunction(() => document.documentElement.classList.contains('intro-on'), null, {timeout: 3000}).catch(() => {}); await p.waitForTimeout(150);
    await p.emulateMedia({reducedMotion: 'reduce'}); await p.waitForTimeout(300);
    if (await p.evaluate(() => document.documentElement.classList.contains('intro-on'))) fail('OP keeps playing after switching to reduced motion');
    await ctx.close();
  }
  // 6. ?intro=hold stays
  {
    const {ctx, p} = await fresh(); await p.goto(url + '?intro=hold'); await p.waitForTimeout(3600);
    if (!(await shown(p))) fail('?intro=hold should keep the OP on screen');
    const css = await p.evaluate(() => document.getAnimations().filter(a => a.effect?.target?.closest?.('#intro')).length);
    if (!css) fail('no CSS/WAAPI animations found inside #intro (frame capture needs them)');
    await ctx.close();
  }
  // 7. SP width also plays and fits
  {
    const {ctx, p} = await fresh({viewport: {width: 390, height: 844}}); await p.goto(url + '?intro=1'); await p.waitForFunction(() => document.documentElement.classList.contains('intro-on'), null, {timeout: 3000}).catch(() => {}); await p.waitForTimeout(200);
    if (!(await shown(p))) fail('390px: OP not shown with ?intro=1');
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (ov) fail('390px: horizontal overflow during the OP');
    await ctx.close();
  }
  const real = fails.filter(f => !f.startsWith('(info)'));
  console.log(`${d}: ${real.length ? 'FAIL' : 'PASS'}  ${fails.join(' / ')}`);
  failures += real.length;
}
await b.close();
process.exit(failures ? 1 : 0);
