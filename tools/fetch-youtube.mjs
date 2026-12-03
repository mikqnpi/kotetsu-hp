// こてつちゃんねる・こてつぼいす の YouTube 新着を取り、TOP（public/index.html #latest）に書く。
// neko-hp の tools/fetch-youtube.mjs を移植したもの。設計は docs/v25-production-design.md §4。
//
//   node tools/fetch-youtube.mjs [--dry-run] [--strict] [--offline] [--now <ISO>]
//        [--fixture <main.xml>] [--fixture-voice <voice.xml>] [--fixture-api <dir>] [--fixture-watch <dir>]
//        [--exclude <json>] [--html <path>] [--json <path>]
//
// 出力: public/data/youtube.json と、public/index.html の <!-- yt:live|video|short:start --> 〜 <!-- yt:…:end --> の間
// （カードの HTML は tools/youtube-render.mjs の region()）。目印の外は書き換えない。
//
// 失敗したら何も書かず `::warning::` を出して 0 で終わる（--strict なら 2）。Node の組み込みだけで動く。
// 任意の環境変数 YT_API_KEY（YouTube Data API v3）があると、ライブのアーカイブか動画か・予定・配信中を正確に取る。
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {KINDS, PER_KIND, region} from './youtube-render.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHANNELS = [
  {key: 'main', id: 'UCJQTNIuyS_7TRgxDt84FkRQ', name: 'こてつちゃんねる'},
  {key: 'voice', id: 'UCD11N42oSh7Sm_RsDH2Lf1w', name: 'こてつぼいす'},
];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const JST = 9 * 3600 * 1000;
const DAY = 24 * 3600 * 1000;
// youtube.json に残す数（種類ごと）。表示は PER_KIND 本だが、除外や取りこぼしに備えて多めに持つ。
const KEEP_PER_KIND = 12;
const ID_RE = /^[\w-]{11}$/;

// ---------- args ----------
class Abort extends Error {}
const VALUE_OPTS = new Set(['fixture', 'fixture-voice', 'fixture-api', 'fixture-watch', 'exclude', 'now', 'html', 'json']);
const FLAG_OPTS = new Set(['dry-run', 'strict', 'offline']);
function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) throw new Abort(`unknown argument: ${a}`);
    const k = a.slice(2);
    if (FLAG_OPTS.has(k)) o[k] = true;
    else if (VALUE_OPTS.has(k)) { if (i + 1 >= argv.length) throw new Abort(`--${k} needs a value`); o[k] = argv[++i]; }
    else throw new Abort(`unknown option: --${k}`);
  }
  return o;
}

// ---------- small helpers ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readIf = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null);
function writeAtomic(p, text) {
  fs.mkdirSync(path.dirname(p), {recursive: true});
  const tmp = `${p}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, p);
}
function decodeXml(s) {
  return s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}
const pad = (n) => String(n).padStart(2, '0');
// ホストのタイムゾーンに依らず、いつも JST（+09:00）で書く
function jstIso(ms) {
  const d = new Date(ms + JST);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}+09:00`;
}

async function http(url, {headers = {}, timeout = 15000, retries = 1} = {}) {
  let last;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    try {
      return await fetch(url, {headers: {'User-Agent': UA, ...headers}, signal: ctl.signal, redirect: 'follow'});
    } catch (e) { last = e; if (attempt < retries) await sleep(1500); } finally { clearTimeout(timer); }
  }
  throw last;
}
async function getText(url, opts) {
  const res = await http(url, opts);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url.replace(/key=[^&]+/, 'key=…')}`);
  return res.text();
}
const getJson = async (url, opts) => JSON.parse(await getText(url, opts));

// ---------- 除外 ----------
function loadExclude(file) {
  const raw = readIf(file);
  if (raw == null) throw new Abort(`exclude list not found: ${file}`);
  let j;
  try { j = JSON.parse(raw); } catch (e) { throw new Abort(`exclude list is not valid JSON: ${e.message}`); }
  const arr = (k) => (Array.isArray(j[k]) && j[k].every((x) => typeof x === 'string' && x) ? j[k] : null);
  const words = arr('words'), patterns = arr('patterns'), ids = arr('ids');
  if (!words || !patterns || !ids) throw new Abort('exclude list needs string arrays: words, patterns, ids');
  const res = patterns.map((p) => { try { return new RegExp(p, 'u'); } catch (e) { throw new Abort(`exclude pattern is invalid: ${p}`); } });
  const norm = (s) => s.normalize('NFKC').toLowerCase(); // 全角の「Ｒ１８」なども当てる
  const lw = words.map(norm);
  const idSet = new Set(ids);
  // title は、ハッシュタグを外す前の元の題
  return (id, title) => { const t = norm(title); return idSet.has(id) || lw.some((w) => t.includes(w)) || res.some((r) => r.test(title) || r.test(t)); };
}

// ---------- RSS ----------
function parseRss(xml, channel) {
  const items = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const id = /<yt:videoId>([^<]*)<\/yt:videoId>/.exec(e)?.[1]?.trim();
    const title = /<title>([\s\S]*?)<\/title>/.exec(e)?.[1];
    const href = /<link[^>]*rel="alternate"[^>]*href="([^"]*)"/.exec(e)?.[1] ?? /<link[^>]*href="([^"]*)"/.exec(e)?.[1] ?? '';
    const published = /<published>([^<]*)<\/published>/.exec(e)?.[1]?.trim();
    const v = /<media:statistics[^>]*views="(\d+)"/.exec(e)?.[1];
    items.push({id, title: title == null ? '' : decodeXml(title).trim(), isShort: /\/shorts\//.test(href), published, views: v == null ? null : Number(v), channel});
  }
  if (!items.length) throw new Error('RSS has no entries');
  for (const it of items) {
    if (!ID_RE.test(it.id || '')) throw new Error(`RSS: bad video id ${JSON.stringify(it.id)}`);
    if (!it.title) throw new Error(`RSS: empty title for ${it.id}`);
    if (!Number.isFinite(Date.parse(it.published))) throw new Error(`RSS: bad published for ${it.id}`);
  }
  return items;
}

// ---------- watch ページ（API キー無し。ベストエフォート） ----------
function parseWatch(html) {
  // プレイヤー情報の無いページ（同意画面・形の変わったページ）は判定に使わない。null なら種類は未確定のまま（次回また見る）
  if (!/"videoDetails"\s*:/.test(html)) return null;
  const r = {};
  r.isLiveContent = /"isLiveContent":true/.test(html);
  r.isLiveNow = /"isLiveNow":true/.test(html);
  r.isUpcoming = /"isUpcoming":true/.test(html);
  const st = /"scheduledStartTime":"(\d+)"/.exec(html);
  if (st) r.start = new Date(Number(st[1]) * 1000).toISOString();
  return r;
}

// ---------- YouTube Data API ----------
function kindFromApi(v, isShort) {
  const b = v.snippet?.liveBroadcastContent;
  if (b === 'upcoming') return 'upcoming';
  if (b === 'live') return 'live-now';
  if (isShort) return 'short';
  if (v.liveStreamingDetails?.actualEndTime || v.liveStreamingDetails?.actualStartTime) return 'live';
  return 'video';
}

// ---------- index.html の目印 ----------
const mark = (k, side) => `<!-- yt:${k}:${side} -->`;
const markRe = (k) => new RegExp(`(${mark(k, 'start')})[\\s\\S]*?(${mark(k, 'end')})`);
const count = (s, sub) => s.split(sub).length - 1;
const stripRegions = (html) => KINDS.reduce((h, k) => h.replace(markRe(k.key), '$1$2'), html);

/** 目印の状態：'none'（1 つも無い）| 'ok'（3 組そろっている）。中途半端なら Abort */
function markerState(html) {
  const rows = KINDS.map((k) => ({k: k.key, s: count(html, mark(k.key, 'start')), e: count(html, mark(k.key, 'end'))}));
  if (rows.every((r) => !r.s && !r.e)) return 'none';
  const bad = rows.filter((r) => r.s !== 1 || r.e !== 1 || html.indexOf(mark(r.k, 'start')) > html.indexOf(mark(r.k, 'end')));
  if (bad.length) throw new Abort(`marker mismatch in index.html (${bad.map((r) => `${r.k}: ${r.s}/${r.e}`).join(', ')}); keeping existing data`);
  return 'ok';
}

// ---------- main ----------
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const dryRun = !!args['dry-run'];
  const fixtured = !!(args.fixture || args['fixture-voice']);
  const offline = !!(args.offline || fixtured);
  const now = args.now ? Date.parse(args.now) : Date.now();
  if (!Number.isFinite(now)) throw new Abort(`--now is not a date: ${args.now}`);
  const htmlPath = path.resolve(args.html || path.join(ROOT, 'public/index.html'));
  const jsonPath = path.resolve(args.json || path.join(ROOT, 'public/data/youtube.json'));
  const excluded = loadExclude(path.resolve(args.exclude || path.join(ROOT, 'tools/youtube-exclude.json')));
  const apiKey = process.env.YT_API_KEY || '';

  // 1. 前回のデータ（除外は過去の分にも毎回かける）
  let prev = {items: []};
  const prevText = readIf(jsonPath);
  if (prevText != null) {
    try {
      const p = JSON.parse(prevText);
      if (p && p.schema === 1 && Array.isArray(p.items)) prev = p;
      else console.warn('::notice::previous youtube.json has another schema; starting fresh');
    } catch { console.warn('::notice::previous youtube.json is not valid JSON; starting fresh'); }
  }
  const prevItems = prev.items.filter((i) => i && ID_RE.test(i.id || '') && typeof i.title === 'string' && !excluded(i.id, i.title));
  const prevById = new Map(prevItems.map((i) => [i.id, i]));
  const source = {rss: 'failed', api: 'none'};

  // 2. RSS（2 チャンネルとも必須）
  const rss = [];
  for (const ch of CHANNELS) {
    const fx = ch.key === 'main' ? args.fixture : args['fixture-voice'];
    try {
      if (fixtured && !fx) throw new Error(`fixture for ${ch.key} not given`);
      const xml = fx ? fs.readFileSync(path.resolve(fx), 'utf8') : await getText(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch.id}`);
      rss.push(...parseRss(xml, ch.key));
    } catch (e) { throw new Abort(`RSS unavailable for ${ch.key} (${e.message}); keeping existing data`); }
  }
  source.rss = fixtured ? 'fixture' : 'ok';

  // 3. 取ったものに前回の知識を足す
  const carry = (p) => {
    if (!p) return {kind: null, start: null};
    let kind = p.kind ?? null, start = p.start ?? null;
    if (kind === 'live-now') kind = null;
    // 開始時刻を過ぎた予定は、種類を取り直す
    if (kind === 'upcoming' && !(start && Date.parse(start) > now)) { kind = null; start = null; }
    return {kind, start};
  };
  const map = new Map();
  for (const p of prevItems) map.set(p.id, {...p, ...carry(p)});
  const fresh = [];
  for (const r of rss) {
    if (excluded(r.id, r.title)) { map.delete(r.id); continue; }
    const c = carry(prevById.get(r.id));
    map.set(r.id, {id: r.id, title: r.title, published: jstIso(Date.parse(r.published)), kind: r.isShort ? 'short' : (c.kind === 'short' ? null : c.kind), channel: r.channel, start: c.start});
    fresh.push(r);
  }

  // 4a. API（任意）
  const fixApi = args['fixture-api'] ? path.resolve(args['fixture-api']) : null;
  if (fixApi || (apiKey && !offline)) {
    try {
      const ids = [...new Set(fresh.map((r) => r.id))];
      const vids = [];
      for (let i = 0; i < ids.length; i += 50) {
        const part = ids.slice(i, i + 50);
        const res = fixApi
          ? JSON.parse(fs.readFileSync(path.join(fixApi, 'api-videos.json'), 'utf8'))
          : await getJson(`https://www.googleapis.com/youtube/v3/videos?part=liveStreamingDetails,snippet&id=${part.join(',')}&key=${encodeURIComponent(apiKey)}`);
        vids.push(...(res.items || []));
      }
      for (const v of vids) {
        const cur = map.get(v.id);
        if (!cur || !ids.includes(v.id)) continue;
        cur.kind = kindFromApi(v, cur.kind === 'short');
        cur.start = cur.kind === 'upcoming' && v.liveStreamingDetails?.scheduledStartTime ? new Date(v.liveStreamingDetails.scheduledStartTime).toISOString() : null;
      }
      source.api = 'ok';
    } catch (e) { source.api = 'failed'; console.warn(`::warning::YouTube API failed (${e.message}); continuing without it`); }
  }

  // 4b. watch ページ（API が使えないとき）。種類が分からないもの、再生数 0 の新しいもの（予定・配信中かもしれない）を見る
  if (source.api !== 'ok' && (!offline || args['fixture-watch'])) {
    const watchDir = args['fixture-watch'] ? path.resolve(args['fixture-watch']) : null;
    for (const r of fresh) {
      const it = map.get(r.id);
      if (it.kind === 'short') continue;
      if (!(it.kind == null || (r.views === 0 && now - Date.parse(it.published) < 14 * DAY))) continue;
      let w = null;
      try {
        w = parseWatch(watchDir
          ? fs.readFileSync(path.join(watchDir, `watch-${r.id}.html`), 'utf8')
          : await getText(`https://www.youtube.com/watch?v=${r.id}&hl=en`, {headers: {'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI'}, retries: 0}));
      } catch { /* ベストエフォート。種類が分からないものは今回は載せない */ }
      if (!w) continue;
      if (w.isUpcoming) { it.kind = 'upcoming'; it.start = w.start ?? null; }
      else if (w.isLiveNow) { it.kind = 'live-now'; it.start = null; }
      else { it.kind = w.isLiveContent ? 'live' : 'video'; it.start = null; }
    }
  }

  // 5. 並べる。新しい順（同時刻は ID 順）。種類ごとに KEEP_PER_KIND 本まで持つ
  const sorted = [...map.values()].sort((a, b) => Date.parse(b.published) - Date.parse(a.published) || (a.id < b.id ? -1 : 1));
  const seen = {};
  const all = sorted.filter((i) => { const k = i.kind ?? '-'; seen[k] = (seen[k] || 0) + 1; return seen[k] <= KEEP_PER_KIND; });
  const pick = {};
  for (const k of KINDS) {
    pick[k.key] = all.filter((i) => i.kind === k.key).slice(0, PER_KIND).map((i) => i.id);
    if (!pick[k.key].length) throw new Abort(`no ${k.key} found; keeping existing data`);
  }
  const items = all.map((i) => ({id: i.id, title: i.title, published: i.published, kind: i.kind, channel: i.channel, thumb: `https://i.ytimg.com/vi/${i.id}/mqdefault.jpg`, start: i.start ?? null}));
  const data = {schema: 1, channels: Object.fromEntries(CHANNELS.map((c) => [c.key, c.id])), fetchedAt: jstIso(now), source, items, pick};

  // 6. 書く前の検査
  const html = readIf(htmlPath);
  if (html == null) throw new Abort(`index.html not found: ${htmlPath}`);
  const state = markerState(html);
  const byId = new Map(items.map((i) => [i.id, i]));
  const rendered = {};
  for (const k of KINDS) {
    rendered[k.key] = region(pick[k.key].map((id) => byId.get(id)));
    const n = count(rendered[k.key], '<li class="op-it lt-it"');
    if (n < 1 || n > PER_KIND) throw new Abort(`rendered ${k.key} has ${n} cards (expected 1-${PER_KIND}); keeping existing data`);
  }
  let newHtml = html;
  if (state === 'ok') {
    for (const k of KINDS) newHtml = newHtml.replace(markRe(k.key), (_, a, b) => a + rendered[k.key] + b);
    if (stripRegions(newHtml) !== stripRegions(html)) throw new Abort('text outside the markers would change; keeping existing data');
  }
  const jsonText = JSON.stringify(data, null, 1) + '\n';
  const strip = (d) => JSON.stringify({...d, fetchedAt: null});
  let prevSame = false;
  try { prevSame = prevText != null && strip(JSON.parse(prevText)) === strip(data); } catch { /* 変わった */ }
  const dataChanged = !prevSame;
  const htmlChanged = state === 'ok' && newHtml !== html;
  console.log(JSON.stringify({source, items: items.length, pick, htmlMarkers: state === 'ok' ? 'all 3 present' : 'none (index.html untouched)', changes: {json: dataChanged, html: htmlChanged}}, null, 1));
  if (dryRun) { console.log('dry-run: nothing written'); return; }
  if (!dataChanged && !htmlChanged) { console.log('No changes.'); return; }
  if (dataChanged) writeAtomic(jsonPath, jsonText);
  if (htmlChanged) writeAtomic(htmlPath, newHtml);
  console.log(`Updated: ${[dataChanged && 'youtube.json', htmlChanged && 'index.html'].filter(Boolean).join(', ')}`);
  if (state === 'none') console.log('::notice::index.html has no yt markers yet; only data/ was written');
}

const strict = process.argv.includes('--strict');
try {
  await main();
} catch (e) {
  console.error(`::warning::${e instanceof Abort ? e.message : `fetch-youtube failed: ${(e && e.stack) || e}`}`);
  if (strict) process.exitCode = 2;
}
