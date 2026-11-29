// 光と壁（お出迎え2 f10/omukae2.mjs と F7・F7b f7-wanko.mjs で共用）。最初の画面だけに掛ける。
// 光源は 2 種類だけ：左上から入る午後の光（1 つ）と、ガーランドの電球。影はすべて右下へ落ちる。
// 足すのは影と光だけ（物は増やさない）。作りは CSS のグラデーションと、小さな drop-shadow だけ（大きな blur・backdrop-filter・mix-blend-mode・動く影は使わない）。
// 置き方：S＝#top までの接頭辞（例 '.p-omukae2 #top'・'.f5.f7 #top'）、c＝光の層のクラスの頭（例 'omukae2-lt'・'s7-lt'）。
//   店先の HTML の頭に wallLayers(c) を入れる（#top の最初の子。壁の柄の上・日よけとガーランドの下）。

/** 壁の明るさ（左上が明るく、右下が少し深い。差は 7% 前後）と、日よけが壁に落とす波形の影の帯。この 2 枚を #top の頭に置く */
export const wallLayers = (c) => `<i class="${c}-wall" aria-hidden="true"></i><i class="${c}-awn" aria-hidden="true"></i>`;

const SH = '90,58,44'; // 影の色（ココアの茶。--cocoa と同じ）

/** 木の面のつや：左上にハイライト、右下に陰（地の木の色の上に重ねる） */
export const woodSheen = `linear-gradient(100deg,rgba(255,250,236,.34),rgba(255,250,236,0) 34%),linear-gradient(100deg,rgba(${SH},0) 62%,rgba(${SH},.09))`;
/** 薄い木目（横向き。周期の違う 2 本を重ねて、縞に見えないようにする） */
export const woodGrain = `repeating-linear-gradient(180deg,rgba(${SH},.035) 0 1px,transparent 1px 7px),repeating-linear-gradient(180deg,rgba(${SH},.03) 0 1px,transparent 1px 13px)`;
/** 接地の影（物が床・台に触れている所。右下へ少し伸びる楕円） */
export const contactShadow = (a = 0.22) => `radial-gradient(closest-side,rgba(${SH},${a}),rgba(${SH},${(a * 0.45).toFixed(3)}) 55%,rgba(${SH},0))`;

/** 日よけの影の形（高さと背景）。dy＝影が下へずれる量（px）、a＝濃さ */
export function awnShadow(dy, a = '.2') {
  const dx = 12, col = `rgba(${SH},${a})`;
  return `height:${78 + dy}px;background:radial-gradient(circle 24px at 24px 50px,${col} 23.5px,rgba(${SH},0) 24.5px) ${dx}px ${1 + dy}px/48px 76px repeat-x,linear-gradient(${col},${col}) 0 1px/100% ${dy + 50}px no-repeat`;
}

/**
 * 壁・日よけの影・ロゴと看板の影の CSS。
 * awnTop：日よけ（svg.awning）の上の端の、#top の上の端からの距離（px）。awnDrop：影が下へずれる量（px。既定 26＝日よけのすぐ下の帯）。日よけの形は 96×76 の繰り返し（赤と白の 48px の帯、下の端は半径 24 の半円）で、rect は y=1 から
 * sign：丸い看板の SVG のセレクター（S の中）
 * bulb：電球のにじみを描く要素のセレクター（S の中）。ガーランドと同じ上の端・同じ幅に置き、ガーランドのすぐ後ろに重ねる
 *   ガーランドは viewBox 1920×54・xMidYMin slice・高さ max(44px,2.85vw) なので、倍率は 高さ/54 で、電球は中央から ±40 倍率・その先 80 倍率ごと（中心の高さ y=31）
 */
export function lightCSS(S, c, { awnTop = 14, awnDrop = 26, sign, bulb } = {}) {
  // 日よけの影：日よけの形を右下（12px, awnDrop）へずらして、日よけ自身の所から下へ伸ばした形（張り出した日よけが作る日陰。日よけと影の間に日なたの隙間を作らない）。壁の層（z 0）とガーランド（z 2）の間に置く（電球・看板・こてつには載らない）
  return `
${S} .${c}-wall{position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(118deg,rgba(255,252,244,.45),rgba(255,252,244,0) 40%),linear-gradient(118deg,rgba(${SH},0) 50%,rgba(${SH},.09))}
${S} .${c}-awn{position:absolute;left:0;right:0;top:${awnTop}px;z-index:1;pointer-events:none;${awnShadow(awnDrop)}}
${S} .awning{filter:drop-shadow(3px 5px 0 rgba(${SH},.15))}
${S} .h1-logo img{filter:drop-shadow(4px 6px 0 rgba(${SH},.2)) drop-shadow(12px 17px 5px rgba(${SH},.13))}
${bulb ? `${S} ${bulb}{--gh:max(44px,2.85vw);--bs:calc(var(--gh)*80/54);height:calc(var(--gh) + 40px);pointer-events:none;background:radial-gradient(closest-side,rgba(255,200,112,.62),rgba(255,210,140,.24) 55%,rgba(255,214,150,0)) calc(50% + var(--bs)/2) calc(var(--gh)*31/54 - var(--bs)*.55)/var(--bs) calc(var(--bs)*1.1) repeat-x}` : ''}
${sign ? `${S} ${sign}{filter:drop-shadow(3px 6px 0 rgba(${SH},.12)) drop-shadow(12px 17px 5px rgba(${SH},.13))}` : ''}
`;
}

/** 電球のにじみ：その出力の中だけで、ガーランドのシンボルの光の円（fg-glow）を大きく・濃くする（静止）。シンボルは F と共有なので、組み上がった HTML に掛ける */
export function bulbFinish(html) {
  const at = html.indexOf('<symbol id="caf-bulb-garland"');
  const end = html.indexOf('</symbol>', at);
  if (at < 0 || end < 0) throw new Error('light: ガーランドのシンボルが見つからない');
  const sym = html.slice(at, end);
  const re = /r="17" fill="url\(#fg-glow\)" opacity="\.5"/g;
  const n = (sym.match(re) || []).length;
  if (n !== 8) throw new Error(`light: ガーランドの電球の光の円が 8 つではない（${n}）`);
  // 半径 22（シンボルの高さ 54 の中に収まる大きさ。電球の中心 y=31）
  return html.slice(0, at) + sym.replace(re, 'r="22" fill="url(#fg-glow)" opacity=".9"') + html.slice(end);
}
