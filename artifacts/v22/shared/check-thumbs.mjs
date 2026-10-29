// v22: the real YouTube thumbnails (i.ytimg.com) of the 3 featured works and the 5 link rows.
// Usage: node artifacts/v22/shared/check-thumbs.mjs   (needs network)
//   1. fetches the 8 URLs over HTTP: status 200, image/jpeg, JPEG magic, real pixel size (featured wide maxresdefault 1280x720, featured short oar2 1080x1920, rows mqdefault 320x180)
//   2. every cafe-a / cafe-b / cafe-c index.html contains exactly these 8 URLs as <img src> (nothing else external)
// Exit code 1 on any failure.
import fs from 'node:fs';
import { featured, MORE, sectionData } from './showcase.mjs';

const KEYS = ['song', 'voice', 'drama'];
const DIM = { maxresdefault: [1280, 720], oar2: [1080, 1920], mqdefault: [320, 180] };
const url = (id, kind) => `https://i.ytimg.com/vi/${id}/${kind}.jpg`;
const want = KEYS.flatMap((k) => [[url(featured[k], sectionData(k).hero.ratio === '9:16' ? 'oar2' : 'maxresdefault'), `#${k} featured`], ...MORE[k].map((id) => [url(id, 'mqdefault'), `#${k} row ${id}`])]);
const fails = [];

// JPEG size from the first SOFn marker
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < buf.length;) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

for (const [u, what] of want) {
  try {
    const r = await fetch(u, { signal: AbortSignal.timeout(20000) });
    const buf = Buffer.from(await r.arrayBuffer());
    const kind = u.match(/\/([a-z0-9]+)\.jpg$/)[1], size = jpegSize(buf);
    const ok = r.status === 200 && /image\/jpeg/.test(r.headers.get('content-type') || '') && size && size[0] === DIM[kind][0] && size[1] === DIM[kind][1];
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.status} ${r.headers.get('content-type')} ${size ? size.join('x') : 'not a jpeg'} ${buf.length}B ${what} ${u}`);
    if (!ok) fails.push(`${what}: ${u} → ${r.status} ${size ? size.join('x') : 'not a jpeg'} (expected 200 ${DIM[kind].join('x')})`);
  } catch (e) { console.log(`FAIL ${what} ${u} ${e.message}`); fails.push(`${what}: ${u} → ${e.message}`); }
}

for (const d of ['cafe-a', 'cafe-b', 'cafe-c']) {
  const html = fs.readFileSync(`artifacts/v22/${d}/index.html`, 'utf8');
  const srcs = [...html.matchAll(/<img\b[^>]*\ssrc="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  const bad = srcs.filter((s) => !want.some(([u]) => u === s)), miss = want.filter(([u]) => !srcs.includes(u));
  console.log(`${bad.length || miss.length || srcs.length !== want.length ? 'FAIL' : 'ok  '} ${d}/index.html: ${srcs.length} external <img>`);
  if (bad.length || miss.length || srcs.length !== want.length) fails.push(`${d}: external images differ (unexpected ${bad.join(',') || '-'}, missing ${miss.map(([, w]) => w).join(',') || '-'}, count ${srcs.length})`);
}
if (fails.length) { console.log('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('ALL THUMBNAIL CHECKS PASSED (8 URLs fetched over HTTP, 3 designs)');
