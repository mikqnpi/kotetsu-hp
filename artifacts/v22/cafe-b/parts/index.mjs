// まとめ：<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${cafeDefs}</defs>${cafeSymbols}</svg>
import { symbols1 } from './symbols-1.mjs';
import { symbols2 } from './symbols-2.mjs';
import { symbols3 } from './symbols-3.mjs';
import { symbols4 } from './symbols-4.mjs';
import { symbols5 } from './symbols-5.mjs';
import { filters, patterns } from './filters.mjs';
export { symbols1, symbols2, symbols3, symbols4, symbols5, filters, patterns };
export { C, paw } from './_lib.mjs';
export const cafeDefs = `${filters}\n${patterns}`;
export const cafeSymbols = [symbols1, symbols2, symbols3, symbols4, symbols5].join('\n');
