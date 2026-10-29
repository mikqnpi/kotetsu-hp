// symbols-4: 下層ページ用（歌のステージ、おすすめ札、レシートの飾りなど）。描き方は symbols-1〜3 と同じ。
import { C, K, ln, lw, sh, hl, paw, ck } from './_lib.mjs';

/** レコード（120x120）：黒いビニール、溝、苺色のラベルに肉球 */
const record = `<symbol id="caf-record" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="56" fill="#3a2a24" ${ln}/>
  ${sh('M60 60L108 88C98 106 80 116 60 116C44 116 30 110 20 100C46 96 58 80 60 60Z')}
  <circle cx="60" cy="60" r="44" fill="none" stroke="${C.latte}" stroke-width="1.5" stroke-opacity=".5"/>
  <circle cx="60" cy="60" r="35" fill="none" stroke="${C.latte}" stroke-width="1.5" stroke-opacity=".5"/>
  ${hl('M22 40C28 26 40 17 54 14', 3)}
  <circle cx="60" cy="60" r="21" fill="${C.strawberry}" ${ln}/>
  ${paw(60, 63, 0.5, C.cream, false)}
  <circle cx="60" cy="60" r="3.2" fill="${C.cream}" ${lw(1.5)}/>
</symbol>`;

/** スタンドマイク（64x136）：丸い台、ポール、網のヘッド */
const mic = `<symbol id="caf-mic" viewBox="0 0 64 136">
  <ellipse cx="32" cy="126" rx="26" ry="8" fill="${C.latte}" ${ln}/>
  ${sh('M32 134C46 134 58 130 58 126C52 130 42 131 32 131Z')}
  <path d="M32 54V118" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
  <path d="M32 54V118" stroke="${C.gold}" stroke-width="2" stroke-linecap="round"/>
  <path d="M12 38C12 56 20 62 32 62S52 56 52 38" fill="none" ${ln}/>
  <rect x="14" y="4" width="36" height="52" rx="18" fill="${C.milk}" ${ln}/>
  ${sh('M38 6C50 10 50 46 36 55C46 46 46 16 38 6Z')}
  <path d="M15 22H49M15 34H49M32 5V55" stroke="${K}" stroke-width="1.6" stroke-opacity=".55" fill="none"/>
  <rect x="12" y="26" width="40" height="8" rx="3" fill="${C.strawberry}" ${ln}/>
</symbol>`;

/** ハートの音符（56x64）：苺色の連桁つき八分音符 */
const note = `<symbol id="caf-note" viewBox="0 0 56 64">
  <path d="M18 48V14L48 8V42" fill="none" ${ln}/>
  <path d="M18 14L48 8V20L18 26Z" fill="${C.strawberry}" ${ln}/>
  <ellipse cx="12" cy="50" rx="9" ry="7" fill="${C.strawberry}" ${ln} transform="rotate(-18 12 50)"/>
  <ellipse cx="42" cy="44" rx="9" ry="7" fill="${C.strawberry}" ${ln} transform="rotate(-18 42 44)"/>
  ${hl('M7 48C8 46 10 45 12 45', 2)}
</symbol>`;

/** 札の穴とひも（52x60）：真ちゅうのハトメに赤いひも。札の上端に重ねる */
const tagString = `<symbol id="caf-tag-string" viewBox="0 0 52 60">
  <path d="M26 14C8 4 6 28 20 36M26 14C44 4 46 28 32 36" fill="none" stroke="${C.strawberry}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="26" cy="16" r="9" fill="${C.gold}" ${ln}/>
  <circle cx="26" cy="16" r="3.6" fill="${C.cream}" ${lw(1.8)}/>
  ${hl('M20 12C21 10 23 9 25 9', 2)}
</symbol>`;

/** 小さなスピーカー（72x100）：木箱に2つのコーン */
const speaker = `<symbol id="caf-speaker" viewBox="0 0 72 100">
  <rect x="6" y="6" width="60" height="88" rx="8" fill="${C.latte}" ${ln}/>
  ${sh('M52 8C64 8 64 92 52 92H64C66 92 66 8 64 8Z')}
  <circle cx="36" cy="32" r="12" fill="${C.milk}" ${ln}/><circle cx="36" cy="32" r="4.5" fill="${K}" fill-opacity=".25"/>
  <circle cx="36" cy="68" r="17" fill="${C.milk}" ${ln}/><circle cx="36" cy="68" r="7" fill="${K}" fill-opacity=".25"/>
  ${hl('M12 14V84', 2)}
</symbol>`;

/** 壁に掛ける額のひも（96x40）：山形のひもと釘 */
const hang = `<symbol id="caf-hang" viewBox="0 0 96 40">
  <path d="M6 38L48 6L90 38" fill="none" ${lw(2)}/>
  <circle cx="48" cy="7" r="5.5" fill="${C.gold}" ${ln}/>
</symbol>`;

/** チョークの本（56x56）：朗読・ボイスドラマの黒板の絵 */
const chalkBook = `<symbol id="caf-chalk-book" viewBox="0 0 56 56"><g filter="url(#caf-chalk)" ${ck()}><path d="M28 14C22 9 13 9 7 11V43C13 41 22 41 28 46C34 41 43 41 49 43V11C43 9 34 9 28 14Z"/><path d="M28 14V46"/><path d="M13 19H22M13 26H22M34 19H43M34 26H43"/></g></symbol>`;

export const symbols4 = [record, mic, note, tagString, speaker, hang, chalkBook].join('\n');
