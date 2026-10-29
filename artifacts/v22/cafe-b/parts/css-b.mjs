// css-b: v22 の上書き（TOP の黒板6行／作品の節の夜）
export const cssB = String.raw`
/* TOP chalkboard now has 6 rows — keep every row a 44px+ target even on a 320 board */
.row{min-height:max(44px,calc(64*var(--u)))}
.row .lab{white-space:nowrap}
/* night (the work sections #song #voice #drama): the same shop after dark, inside the day page. The header and footer stay the day ones. */
.night{background:#120c10;color:#fbeee6}
`;
