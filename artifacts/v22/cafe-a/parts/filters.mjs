// フィルターと模様（<defs> の中身）。黒板=チョーク、クラフト紙=粒、木=木目。
// 使い方: <svg><defs>${filters}${patterns}</defs></svg> を1回だけ置く。
export const filters = `
<!-- チョーク：線と文字の縁を少し欠かす（displacement 1.2）＋かすれ -->
<filter id="caf-chalk" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.55 0.8" numOctaves="2" seed="3" result="n2"/>
  <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 5.6" result="holes"/>
  <feComposite in="d" in2="holes" operator="in"/>
</filter>
<!-- チョーク（粉）：面の粉、さらに粗く薄く -->
<filter id="caf-chalk-dust" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="3" seed="11" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.96  0 0 0 0 0.95  0 0 0 0 0.92  0 0 0 2.2 -0.85" result="c"/>
  <feComposite in="c" in2="SourceAlpha" operator="in"/>
</filter>
<!-- 木炭の粒：黒板の地に、ごく淡い粒だけ（使う側で opacity 4%） -->
<filter id="caf-charcoal" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="13" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 6 -3" result="g"/>
  <feComposite in="g" in2="SourceAlpha" operator="in"/>
</filter>
<!-- クラフト紙：紙の粒（cocoa の細かい点を 15% 以下で重ねる） -->
<filter id="caf-paper" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="5" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.23  0 0 0 0 0.17  0 0 0 0.9 -0.28" result="grain"/>
  <feComposite in="grain" in2="SourceAlpha" operator="in" result="g2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge>
</filter>
<!-- 白い紙（レシート）用：粒をさらに薄く -->
<filter id="caf-paper-light" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.23  0 0 0 0 0.17  0 0 0 0.45 -0.14" result="grain"/>
  <feComposite in="grain" in2="SourceAlpha" operator="in" result="g2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge>
</filter>
<!-- 木目：横に伸ばしたノイズを乗算で薄く -->
<filter id="caf-wood" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves="3" seed="2" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.23  0 0 0 0 0.17  0 0 0 1.5 -0.55" result="grain"/>
  <feComposite in="grain" in2="SourceAlpha" operator="in" result="g2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge>
</filter>
<!-- 縦の木目（脚・柱） -->
<filter id="caf-wood-v" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.32 0.012" numOctaves="3" seed="4" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.23  0 0 0 0 0.17  0 0 0 1.5 -0.55" result="grain"/>
  <feComposite in="grain" in2="SourceAlpha" operator="in" result="g2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g2"/></feMerge>
</filter>
`;

export const patterns = `
<!-- 苺色と白のストライプ（48px 幅）。日よけ・帯用 -->
<pattern id="caf-pat-awning" width="96" height="16" patternUnits="userSpaceOnUse">
  <rect width="48" height="16" fill="#d8445b"/><rect x="48" width="48" height="16" fill="#ffffff"/>
</pattern>
<!-- 細い帯（フッター）：12px 幅 -->
<pattern id="caf-pat-awning-thin" width="24" height="12" patternUnits="userSpaceOnUse">
  <rect width="12" height="12" fill="#d8445b"/><rect x="12" width="12" height="12" fill="#ffffff"/>
</pattern>
<!-- 肉球柄（玄関マット）：cream の地に latte の肉球 -->
<pattern id="caf-pat-paw" width="44" height="44" patternUnits="userSpaceOnUse">
  <g fill="#d8445b" fill-opacity=".9">
    <path d="M22 17 C17 17 13 21 14 24.5 C15 28 19 27.5 22 27 C25 27.5 29 28 30 24.5 C31 21 27 17 22 17Z"/>
    <ellipse cx="12.6" cy="14" rx="3" ry="4" transform="rotate(-24 12.6 14)"/>
    <ellipse cx="18.4" cy="8.6" rx="3" ry="4.2" transform="rotate(-8 18.4 8.6)"/>
    <ellipse cx="25.6" cy="8.6" rx="3" ry="4.2" transform="rotate(8 25.6 8.6)"/>
    <ellipse cx="31.4" cy="14" rx="3" ry="4" transform="rotate(24 31.4 14)"/>
  </g>
</pattern>
<!-- ギンガム（カフェのカーテン・テーブルクロス用） -->
<pattern id="caf-pat-gingham" width="32" height="32" patternUnits="userSpaceOnUse">
  <rect width="32" height="32" fill="#fff6ea"/>
  <rect width="16" height="32" fill="#d8445b" fill-opacity=".22"/>
  <rect width="32" height="16" fill="#d8445b" fill-opacity=".22"/>
</pattern>
<!-- 床のタイル（チェッカー） -->
<pattern id="caf-pat-checker" width="64" height="64" patternUnits="userSpaceOnUse">
  <rect width="64" height="64" fill="#fff6ea"/><rect width="32" height="32" fill="#ecd6b8"/><rect x="32" y="32" width="32" height="32" fill="#ecd6b8"/>
</pattern>
<!-- 黒板の点線（チョーク） -->
<pattern id="caf-pat-chalk-dots" width="12" height="4" patternUnits="userSpaceOnUse">
  <circle cx="2" cy="2" r="1.4" fill="#f4f1ea"/>
</pattern>
`;
