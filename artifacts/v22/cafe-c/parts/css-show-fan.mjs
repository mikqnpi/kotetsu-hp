// css-show-fan: 作品の一覧＝カードの縁を少しずつずらして重ねた扇形。選ぶと手前に引き出される（translateY＋rotate、500ms）
//   判型：一覧のカードは作品の縦横によらず同じ大きさ。札の中は題名だけ（右上の小さな丸が mood の色見本）。空の枠は置かない。
export const cssShowFan = String.raw`
.sh-shelf{margin-top:30px}
.sh-sh{display:flex;align-items:center;gap:16px;margin:0 0 4px;font:400 clamp(24px,2.6vw,30px)/1.4 var(--f-chalk);letter-spacing:.1em;color:var(--cocoa)}
.sh-sh::after{content:"";flex:1;height:0;border-top:2.5px dotted rgba(90,58,44,.5)}
.sh-fan{--mw:232px;display:flex;align-items:flex-end;padding:42px 28px 18px;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scroll-snap-type:x proximity}
.sh-mini{position:relative;flex:0 0 var(--mw);height:var(--mh,104px);margin-left:-34px;padding:14px 50px 12px 18px;display:flex;flex-direction:column;justify-content:center;gap:6px;text-decoration:none;color:var(--ink);background:var(--paper);border:var(--line);border-radius:14px;box-shadow:-4px 5px 0 rgba(90,58,44,.2);scroll-snap-align:center;transform-origin:50% 140%;transform:rotate(calc((var(--i) - (var(--n) - 1) / 2) * 3.2deg));transition:transform 500ms var(--ease),box-shadow 500ms var(--ease)}
.sh-mini:first-child{margin-left:0}
.sh-mini::before{content:"";position:absolute;inset:6px;border:1.5px solid var(--rule);border-radius:9px;pointer-events:none}
.sh-mini::after{content:"";position:absolute;right:14px;top:14px;width:22px;height:22px;border-radius:50%;background:var(--seal);border:2px solid var(--seal-line)}
.sh-mini[data-mood="dark"]::after{border-radius:46% 54% 50% 50% / 52% 46% 54% 48%}
.sh-mt{position:relative;z-index:1;font:500 17px/1.45 var(--f-head);letter-spacing:.03em}
.sh-mini:hover{transform:translateY(-12px) rotate(calc((var(--i) - (var(--n) - 1) / 2) * 1.2deg));box-shadow:-4px 12px 0 rgba(90,58,44,.16)}
.sh-mini[aria-current="true"]{z-index:6;transform:translateY(-28px) rotate(0deg);box-shadow:-4px 14px 0 rgba(90,58,44,.22)}
.sh-mini:focus-visible{z-index:7;outline:3px solid var(--strawberry);outline-offset:4px;transform:translateY(-16px) rotate(0deg)}
@media (max-width:719px){
  .sh-fan{--mw:204px;padding:40px 14px 18px}
  .sh-mini{height:112px;padding:12px 46px 10px 16px}
}
/* SP: the list is a vertical stack of full-width cards (nothing is cut by the right edge, nothing scrolls sideways) */
@media (max-width:600px){
  .sh-fan{flex-direction:column;align-items:stretch;gap:12px;padding:18px 4px 12px;overflow:visible;scroll-snap-type:none}
  .sh-fan .sh-mini{flex:none;width:100%;height:auto;min-height:76px;margin-left:0;padding:14px 56px 12px 20px;gap:8px;transform:none;transform-origin:50% 50%;scroll-snap-align:none;box-shadow:0 4px 0 rgba(90,58,44,.2)}
  .sh-fan .sh-mini:hover,.sh-fan .sh-mini:focus-visible{transform:none;box-shadow:0 4px 0 rgba(90,58,44,.2)}
  .sh-fan .sh-mini:focus-visible{outline-offset:2px}
  .sh-fan .sh-mini[aria-current="true"]{transform:none;box-shadow:inset 8px 0 0 var(--seal),0 4px 0 rgba(90,58,44,.22)}
  .sh-fan .sh-mini::after{right:18px;top:16px}
  .sh-mini:first-child{margin-left:0}
  .sh-mt{font-size:18px}
}
`;
