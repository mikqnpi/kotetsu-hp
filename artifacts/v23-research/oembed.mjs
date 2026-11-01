// oEmbed で動画の題名と投稿者を確かめる（候補の ID）。出力: artifacts/v23-research/oembed.json
import fs from 'node:fs';
const ids = process.argv.slice(2).join(' ').split(/\s+/).filter(Boolean);
const out = {};
await Promise.all(ids.map(async (id) => {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`);
    if (!r.ok) { out[id] = { ok: false, status: r.status }; return; }
    const j = await r.json();
    const mx = await fetch(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, { method: 'HEAD' });
    out[id] = { ok: true, title: j.title, author: j.author_name, w: j.thumbnail_width, h: j.thumbnail_height, maxres: mx.ok };
  } catch (e) { out[id] = { ok: false, err: String(e) }; }
}));
const f = 'artifacts/v23-research/oembed.json';
const prev = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
fs.writeFileSync(f, JSON.stringify({ ...prev, ...out }, null, 1));
for (const id of ids) { const o = out[id]; console.log(id, o.ok ? `${o.author} | maxres:${o.maxres} | ${(o.title||"(no title)").slice(0, 70)}` : `NG ${o.status || o.err}`); }

