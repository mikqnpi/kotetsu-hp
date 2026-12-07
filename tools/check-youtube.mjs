// YouTube 自動更新の検査（ネットワーク不要）。tools/fetch-youtube.mjs を fixture で動かして確かめる。
//   node tools/check-youtube.mjs
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {KINDS, PER_KIND} from './youtube-render.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIX = path.join(ROOT, 'tools/fixtures/youtube');
const FETCH = path.join(ROOT, 'tools/fetch-youtube.mjs');
const NOW = '2026-12-03T06:00:00+09:00';
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'kotetsu-yt-'));
let failures = 0, passes = 0;

const marker = (n, body = 'OLD') => `<!-- yt:${n}:start -->${body}<!-- yt:${n}:end -->`;
// 目印の外に、MiqEdit が直す文と、日本語・記号を置く。ここは 1 バイトも変わってはいけない。
const TEMPLATE = [
  '<!doctype html><html lang="ja"><body>',
  '<section id="latest">OUTSIDE-A 見出し「最新の配信」 & <b>x</b>',
  `<ul>${marker('live')}</ul> OUTSIDE-B`,
  `<ul>${marker('video')}</ul>`,
  `<ul>${marker('short')}</ul>`,
  '</section><p>OUTSIDE-C</p>', '</body></html>', ''].join('\n');
const CRLF = TEMPLATE.replace(/\n/g, '\r\n');

function workdir(name, html = TEMPLATE) {
  const d = path.join(tmpRoot, name);
  fs.mkdirSync(d, {recursive: true});
  fs.writeFileSync(path.join(d, 'index.html'), html);
  return {d, html: path.join(d, 'index.html'), json: path.join(d, 'data/youtube.json')};
}
function run(w, extra = [], env = {}) {
  const r = spawnSync(process.execPath, [FETCH, '--html', w.html, '--json', w.json, '--now', NOW, ...extra], {
    encoding: 'utf8', env: {...process.env, YT_API_KEY: '', ...env}, cwd: ROOT,
  });
  return {code: r.status, out: r.stdout, err: r.stderr};
}
const fx = (f) => path.join(FIX, f);
const FEEDS = (m = 'feed-main.xml', v = 'feed-voice.xml') => ['--fixture', fx(m), '--fixture-voice', fx(v)];
const API = ['--fixture-api', FIX];
const WATCH = ['--fixture-watch', path.join(FIX, 'watch')];
const sha = (p) => (fs.existsSync(p) ? crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex') : 'missing');
const snap = (w) => [w.json, w.html].map(sha).join('|');
const mtimes = (w) => [w.json, w.html].map((p) => fs.statSync(p).mtimeMs).join('|');
const readJson = (w) => JSON.parse(fs.readFileSync(w.json, 'utf8'));
const between = (html, n) => new RegExp(`<!-- yt:${n}:start -->([\\s\\S]*?)<!-- yt:${n}:end -->`).exec(html)[1];
const outside = (html) => KINDS.reduce((h, k) => h.replace(new RegExp(`<!-- yt:${k.key}:start -->[\\s\\S]*?<!-- yt:${k.key}:end -->`), ''), html);
const idsIn = (html, n) => [...between(html, n).matchAll(/(?:watch\?v=|shorts\/)([\w-]{11})"/g)].map((m) => m[1]);

function test(name, fn) {
  try { fn(); passes++; console.log(`PASS ${name}`); }
  catch (e) { failures++; console.log(`FAIL ${name}\n     ${String(e.message).split('\n').join('\n     ')}`); }
}

const WANT = {
  live: ['VoiceLive01', 'MainLive001', 'MainLive002', 'MainLive003'],
  video: ['MainVid0001', 'VoiceVid001', 'MainVid0002', 'MainVid0003'],
  short: ['VoiceShrt01', 'MainShort01', 'MainShort02', 'MainShort03'],
};
const EXCLUDED = ['MxTagOnly01', 'MxR18Word01', 'VxYoruWord1'];

try {
  // ---------- A. 生成 ----------
  const base = workdir('base');
  test('A1 API ありで生成：exit 0、json と html が書かれる', () => {
    const r = run(base, [...FEEDS(), ...API]);
    assert.equal(r.code, 0, r.err);
    assert(fs.existsSync(base.json));
    assert.notEqual(fs.readFileSync(base.html, 'utf8'), TEMPLATE);
  });
  const data = readJson(base);
  const html = fs.readFileSync(base.html, 'utf8');

  test('A1 選択：種類ごとに新しい順で 4 本。予定・配信中は載せない', () => {
    assert.equal(PER_KIND, 4);
    assert.deepEqual(data.pick, WANT);
    for (const k of KINDS) assert.deepEqual(idsIn(html, k.key), WANT[k.key]);
    const shown = new Set(Object.values(WANT).flat());
    assert(!shown.has('MainUpcom01') && !shown.has('MainNow0001'));
    const kinds = Object.fromEntries(data.items.map((i) => [i.id, i.kind]));
    assert.equal(kinds.MainUpcom01, 'upcoming');
    assert.equal(kinds.MainNow0001, 'live-now');
  });

  test('A1 json の形：id・title（元の題）・published（+09:00）・kind・channel・thumb', () => {
    assert.equal(data.schema, 1);
    const ts = data.items.map((i) => Date.parse(i.published));
    assert.deepEqual(ts, [...ts].sort((a, b) => b - a), '新しい順');
    for (const i of data.items) {
      assert.match(i.id, /^[\w-]{11}$/);
      assert.match(i.published, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+09:00$/);
      assert(['live', 'video', 'short', 'upcoming', 'live-now'].includes(i.kind), i.kind);
      assert(['main', 'voice'].includes(i.channel));
      assert.equal(i.thumb, `https://i.ytimg.com/vi/${i.id}/mqdefault.jpg`);
    }
    const live = data.items.find((i) => i.id === 'MainLive001');
    assert.equal(live.title, '【雑談】朝の配信 <b>&"q"</b> #vtuber', 'title は元の題のまま');
    assert.equal(live.published, '2026-11-30T19:00:00+09:00');
  });

  test('A1 カード：題のハッシュタグは外れ、< & " は逃がされ、ショートは /shorts/ へ', () => {
    const l = between(html, 'live');
    assert(l.includes('【雑談】朝の配信 &lt;b&gt;&amp;&quot;q&quot;&lt;/b&gt;'), l);
    assert(!l.includes('<b>') && !l.includes('#vtuber'));
    assert(between(html, 'short').includes('href="https://www.youtube.com/shorts/VoiceShrt01"'));
    assert(between(html, 'live').includes('<time class="lt-d" datetime="2026-11-30">2026.11.30</time>'), 'JST の日付');
    for (const k of KINDS) assert.equal((between(html, k.key).match(/<li class="op-it lt-it"/g) || []).length, 4);
  });

  test('A2 目印の外は 1 バイトも変わらない', () => {
    assert.equal(outside(html), outside(TEMPLATE));
  });

  test('A3 2 チャンネルが合わさる（配信は main と voice が混ざる）', () => {
    const ch = Object.fromEntries(data.items.map((i) => [i.id, i.channel]));
    assert.deepEqual(new Set(data.pick.live.map((id) => ch[id])), new Set(['main', 'voice']));
    assert.equal(ch.VoiceLive01, 'voice');
    assert.equal(ch.MainLive001, 'main');
    assert.equal(data.pick.live[0], 'VoiceLive01', 'voice の方が新しければ先頭');
    assert(data.items.some((i) => i.id === 'VoiceLive02'), '表示から溢れた分も保存される');
    assert(!data.pick.live.includes('VoiceLive02'));
  });

  test('A4 API なしでも watch ページで同じ結果（種類の判定）', () => {
    const w = workdir('watch');
    const r = run(w, [...FEEDS(), ...WATCH]);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(readJson(w).pick, WANT);
    assert.equal(fs.readFileSync(w.html, 'utf8'), html);
    assert.deepEqual(readJson(w).items, data.items);
    assert.equal(readJson(w).source.api, 'none');
  });

  // ---------- B. 除外 ----------
  test('B1 除外：元の題のハッシュタグにだけ「夜宵」がある動画・R18 寄りの語・名義の語は載らず、保存もされない', () => {
    for (const id of EXCLUDED) {
      assert(!data.items.some((i) => i.id === id), `${id} が保存されている`);
      assert(!html.includes(id), `${id} が html に出ている`);
    }
  });

  test('B2 除外は「当たったものだけ」：こたつ・こたえ・こてつ は載る（正規表現 こた(?![つえ])）', () => {
    const t = Object.fromEntries(data.items.map((i) => [i.id, i.title]));
    assert(t.MainVid0001.includes('こたつ') && t.MainVid0002.includes('こたえ'));
    assert(html.includes('MainVid0001') && html.includes('MainVid0002'));
  });

  test('B3 過去に保存した分にも毎回かかる', () => {
    const w = workdir('past');
    const none = path.join(tmpRoot, 'exclude-none.json');
    fs.writeFileSync(none, JSON.stringify({words: [], patterns: [], ids: []}));
    assert.equal(run(w, [...FEEDS(), ...API, '--exclude', none]).code, 0);
    const before = readJson(w);
    for (const id of EXCLUDED) assert(before.items.some((i) => i.id === id), `前提：${id} が一度は保存される`);
    // 除外リストを効かせ、feed からは除外対象を外す（保存済みの分だけが残っている状況）
    const feedMain = path.join(tmpRoot, 'feed-main-pruned.xml'), feedVoice = path.join(tmpRoot, 'feed-voice-pruned.xml');
    const prune = (f) => fs.readFileSync(fx(f), 'utf8').replace(/ <entry>(?:(?!<\/entry>)[\s\S])*?(?:MxTagOnly01|MxR18Word01|VxYoruWord1)[\s\S]*?<\/entry>\n/g, '');
    fs.writeFileSync(feedMain, prune('feed-main.xml')); fs.writeFileSync(feedVoice, prune('feed-voice.xml'));
    assert(!fs.readFileSync(feedMain, 'utf8').includes('MxTagOnly01'), '前提：feed から消えている');
    const r = run(w, ['--fixture', feedMain, '--fixture-voice', feedVoice, ...API]);
    assert.equal(r.code, 0, r.err);
    const after = readJson(w);
    for (const id of EXCLUDED) assert(!after.items.some((i) => i.id === id), `${id} が残っている`);
    assert.deepEqual(after.pick, WANT);
  });

  test('B4 動画 ID での除外（--exclude の ids）', () => {
    const w = workdir('ids');
    const f = path.join(tmpRoot, 'exclude-ids.json');
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/youtube-exclude.json'), 'utf8'));
    j.ids = ['MainLive001'];
    fs.writeFileSync(f, JSON.stringify(j));
    assert.equal(run(w, [...FEEDS(), ...API, '--exclude', f]).code, 0);
    const d = readJson(w);
    assert(!d.items.some((i) => i.id === 'MainLive001'));
    assert.deepEqual(d.pick.live, ['VoiceLive01', 'MainLive002', 'MainLive003', 'VoiceLive02']);
  });

  test('B5 実際の除外リストの形：設計 §4.2 の語・正規表現がそろっている', () => {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/youtube-exclude.json'), 'utf8'));
    for (const w of ['夜宵', '囁き牢', 'やこうひめ', 'R18', 'R-18', '18禁', 'コテ癖', '女性上位', '女性優位', '主従逆転', '監禁', '匂い']) assert(j.words.includes(w), w);
    assert.deepEqual(j.patterns, ['(?<![んね])こた(?![つえ])']);
    for (const w of ['ヤンデレ', 'メスガキ', '誘惑', 'ASMR']) assert(!j.words.includes(w), `${w} は外さない`);
  });

  // ---------- C. 失敗したら何も変えない ----------
  const fails = [
    ['C1 main の RSS が壊れている', FEEDS('feed-broken.xml')],
    ['C2 voice の RSS が空', FEEDS('feed-main.xml', 'feed-empty.xml')],
    ['C3 fixture が足りない（voice なし）', ['--fixture', fx('feed-main.xml'), ...API]],
  ];
  for (const [name, extra] of fails) {
    test(`${name}：exit 0、::warning::、json も html も変わらない。--strict は 2`, () => {
      const w = workdir(`fail-${name.slice(0, 2)}`);
      assert.equal(run(w, [...FEEDS(), ...API]).code, 0);
      const before = snap(w);
      const r = run(w, extra);
      assert.equal(r.code, 0);
      assert(r.err.includes('::warning::'), r.err);
      assert.equal(snap(w), before);
      assert.equal(run(w, [...extra, '--strict']).code, 2);
      assert.equal(snap(w), before);
    });
  }
  test('C4 目印が欠けている（live の end が無い）：何も書かない', () => {
    const w = workdir('mark', TEMPLATE.replace('<!-- yt:live:end -->', ''));
    const before = snap(w);
    const r = run(w, [...FEEDS(), ...API]);
    assert.equal(r.code, 0);
    assert(r.err.includes('marker mismatch'), r.err);
    assert.equal(snap(w), before);
  });
  test('C5 ある種類が 0 本（live が全部除外）：何も書かない', () => {
    const w = workdir('nolive');
    const f = path.join(tmpRoot, 'exclude-live.json');
    fs.writeFileSync(f, JSON.stringify({words: ['配信'], patterns: [], ids: ['MainLive001', 'MainLive002', 'MainLive003', 'VoiceLive01', 'VoiceLive02']}));
    const r = run(w, [...FEEDS(), ...API, '--exclude', f]);
    assert.equal(r.code, 0);
    assert(r.err.includes('no live found'), r.err);
    assert.equal(snap(w), 'missing|' + sha(w.html));
  });
  test('C6 目印が 1 つも無い html：data だけ書き、html は触らない', () => {
    const w = workdir('nomark', '<html>nothing</html>\n');
    const r = run(w, [...FEEDS(), ...API]);
    assert.equal(r.code, 0, r.err);
    assert(fs.existsSync(w.json));
    assert.equal(fs.readFileSync(w.html, 'utf8'), '<html>nothing</html>\n');
  });
  test('C7 --dry-run は何も書かない', () => {
    const w = workdir('dry');
    const r = run(w, [...FEEDS(), ...API, '--dry-run']);
    assert.equal(r.code, 0);
    assert(!fs.existsSync(w.json));
    assert.equal(fs.readFileSync(w.html, 'utf8'), TEMPLATE);
  });

  // ---------- D. 2 回目 ----------
  test('D1 2 回目は変更なし（ファイルを書き直さない）', () => {
    const w = workdir('again');
    assert.equal(run(w, [...FEEDS(), ...API]).code, 0);
    const s = snap(w), m = mtimes(w);
    const r = run(w, [...FEEDS(), ...API, '--now', '2026-12-03T07:30:00+09:00']);
    assert.equal(r.code, 0, r.err);
    assert(r.out.includes('No changes.'), r.out);
    assert.equal(snap(w), s);
    assert.equal(mtimes(w), m);
  });

  // ---------- E. 改行・タイムゾーン ----------
  test('E1 CRLF の html でも目印の外が変わらない', () => {
    const w = workdir('crlf', CRLF);
    assert.equal(run(w, [...FEEDS(), ...API]).code, 0);
    assert.equal(outside(fs.readFileSync(w.html, 'utf8')), outside(CRLF));
    assert.equal(between(fs.readFileSync(w.html, 'utf8'), 'live').includes('MainLive001'), true);
  });
  test('E2 ホストのタイムゾーンで結果が変わらない（UTC・Asia/Tokyo・America/Los_Angeles・Pacific/Kiritimati）', () => {
    const hashes = new Set();
    for (const tz of ['UTC', 'Asia/Tokyo', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
      const w = workdir(`tz-${tz.replace('/', '-')}`);
      const r = run(w, [...FEEDS(), ...API], {TZ: tz});
      assert.equal(r.code, 0, r.err);
      hashes.add(snap(w));
    }
    assert.equal(hashes.size, 1);
  });

  // ---------- F. 実物 ----------
  test('F1 public/index.html：目印が 3 組そろって #latest の中にあり、BOM なし・LF', () => {
    const buf = fs.readFileSync(path.join(ROOT, 'public/index.html'));
    assert(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), 'BOM');
    const h = buf.toString('utf8');
    assert(!h.includes('\r'), 'CR');
    const a = h.indexOf('id="latest"');
    assert(a > 0);
    for (const k of KINDS) {
      const s = h.indexOf(`<!-- yt:${k.key}:start -->`), e = h.indexOf(`<!-- yt:${k.key}:end -->`);
      assert(s > a && e > s, `${k.key} の目印`);
      assert.equal(h.split(`<!-- yt:${k.key}:start -->`).length, 2);
    }
  });

  test('F2 新着のカードの味は、作品アーカイブの同じ分類と同じ（配信アーカイブ＝mint、動画とショート＝custard）', () => {
    const h = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
    const want = {live: 'mint', video: 'custard', short: 'custard'};
    assert.equal(h.match(/data-panel="stream"[^>]*data-flavor="(\w+)"/)[1], 'mint');
    assert.equal(h.match(/data-panel="video"[^>]*data-flavor="(\w+)"/)[1], 'custard');
    for (const k of KINDS) assert.equal(k.flavor, want[k.key], k.key);
  });
} finally {
  fs.rmSync(tmpRoot, {recursive: true, force: true});
}
console.log(`\n${passes} OK / ${failures} NG`);
process.exitCode = failures ? 1 : 0;
