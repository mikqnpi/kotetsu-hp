// 小さな部品：装飾の <svg><use> を作る。viewBox は cafeSymbols から読む。
import { cafeSymbols } from './index.mjs';

const VB = {};
for (const m of cafeSymbols.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)"/g)) VB[m[1]] = m[2].split(/\s+/).map(Number);

/**
 * 装飾（aria-hidden / data-decor / data-name）。
 * o: w,h,l,t,r,b（CSS 値）, rot（deg）, z, cls, style, none（preserveAspectRatio=none）
 */
export function deco(id, name, o = {}) {
  const v = VB[id];
  if (!v) throw new Error('unknown symbol ' + id);
  const [x, y, w, h] = v;
  const st = [];
  for (const k of ['w:width', 'h:height', 'l:left', 't:top', 'r:right', 'b:bottom', 'z:z-index']) {
    const [a, c] = k.split(':');
    if (o[a] !== undefined) st.push(`${c}:${o[a]}`);
  }
  if (o.rot) st.push(`transform:rotate(${o.rot}deg)`);
  if (o.style) st.push(o.style);
  const s = st.length ? ` style="${st.join(';')}"` : '';
  return `<svg class="d ${o.cls || ''}" viewBox="${x} ${y} ${w} ${h}"${o.none ? ' preserveAspectRatio="none"' : ''} data-decor data-name="${name}" aria-hidden="true" focusable="false"${s}><use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/></svg>`;
}

/** 黒板のチョーク絵など、他の装飾の子として使う（data-decor を付けない）。 */
export function plainUse(id) {
  const [x, y, w, h] = VB[id];
  return `<svg class="d" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" focusable="false"><use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/></svg>`;
}

export const ext = 'target="_blank" rel="noopener noreferrer"';
export { VB };
