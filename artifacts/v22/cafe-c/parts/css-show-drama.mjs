// css-show-drama: drama.html 専用。冊子ぜんたいを夜に：ダークチョコの紙、金の細い罫、赤い封蝋。
//   他のページと同じ殻・同じカードの骨組みのまま、色と罫と影だけを変える（[data-page="drama"] の中だけ）。
export const cssShowDrama = String.raw`
.sh-wrap[data-page="drama"]{--gold:#c9a15a;--gold-hi:#f1d9a4;background:radial-gradient(ellipse 70% 46% at 50% 38%,rgba(110,14,36,.26),transparent 72%)}
.sh-wrap[data-page="drama"] .sh-h1{background:#2a1713;color:var(--gold-hi);border:2px solid var(--gold);border-bottom:none;text-shadow:0 0 18px rgba(201,161,90,.35)}
.sh-wrap[data-page="drama"] .sh-h1 .sh-ti{filter:sepia(1) saturate(1.6) brightness(1.5) hue-rotate(-12deg)}
.sh-wrap[data-page="drama"] .sh-book{position:relative;background:#241210;border:2px solid var(--gold);box-shadow:0 10px 0 rgba(0,0,0,.35),0 0 90px rgba(120,10,40,.3)}
.sh-wrap[data-page="drama"] .sh-book::before{content:"";position:absolute;inset:7px;border:1px solid rgba(201,161,90,.55);border-radius:0 22px 22px 22px;pointer-events:none}
.sh-wrap[data-page="drama"] .sh-spread{position:relative;z-index:1}
.sh-wrap[data-page="drama"] .sh-card{border:2.5px solid #8a6a2c;border-radius:20px;box-shadow:0 0 0 6px #241210,0 0 0 7px rgba(201,161,90,.5)}
.sh-wrap[data-page="drama"] .sh-cover{border-bottom:2.5px solid #8a6a2c}
.sh-wrap[data-page="drama"] .sh-cover::after{border:1px solid rgba(241,217,164,.75);inset:12px}
.sh-wrap[data-page="drama"] .sh-art::after{background:radial-gradient(ellipse 76% 88% at 50% 46%,rgba(0,0,0,0) 28%,rgba(60,2,18,.92) 100%),linear-gradient(0deg,rgba(0,0,0,.5),transparent 24%,transparent 82%,rgba(0,0,0,.4))}
.sh-wrap[data-page="drama"] .sh-cap{background:#1b0d0b;border-top:1.5px solid var(--gold);color:var(--gold-hi);letter-spacing:.06em}
.sh-wrap[data-page="drama"] .sh-cap::before{height:3px;background:linear-gradient(90deg,#8a6a2c,#f1d9a4 50%,#8a6a2c)}
.sh-wrap[data-page="drama"] .sh-back{background:linear-gradient(180deg,#3a211b,#2a1713)}
.sh-wrap[data-page="drama"] .sh-back::before{border:1px solid rgba(201,161,90,.7)}
.sh-wrap[data-page="drama"] .sh-back::after{background:linear-gradient(180deg,rgba(0,0,0,.5),transparent)}
.sh-wrap[data-page="drama"] .sh-seal{filter:drop-shadow(0 2px 0 rgba(0,0,0,.5)) drop-shadow(0 0 10px rgba(190,20,50,.5))}
.sh-wrap[data-page="drama"] .sh-seal .s-bg{fill:#a3202f;stroke:#5a0f18}
.sh-wrap[data-page="drama"] .sh-seal .s-ring{stroke:#e9a0a6;stroke-opacity:.45}
.sh-wrap[data-page="drama"] .sh-series{font:400 26px/1.4 var(--f-chalk);color:var(--gold-hi);letter-spacing:.14em}
.sh-wrap[data-page="drama"] .sh-go{border:1.5px solid var(--gold);box-shadow:0 5px 0 rgba(0,0,0,.5),0 0 24px rgba(163,32,47,.45)}
.sh-wrap[data-page="drama"] .sh-go:focus-visible,.sh-wrap[data-page="drama"] .sh-mini:focus-visible{outline-color:var(--gold-hi)}

/* the fan: two dark cards, gold rules */
.sh-wrap[data-page="drama"] .sh-fan{--mw:340px;--mh:108px;justify-content:center;padding-top:50px}
.sh-wrap[data-page="drama"] .sh-mini{border:1.5px solid var(--gold);box-shadow:-4px 5px 0 rgba(0,0,0,.45);background:linear-gradient(180deg,#3a211b,#2a1713)}
.sh-wrap[data-page="drama"] .sh-mini::before{border-color:rgba(201,161,90,.6)}
.sh-wrap[data-page="drama"] .sh-mini[aria-current="true"]{box-shadow:-4px 14px 0 rgba(0,0,0,.45),0 0 28px rgba(163,32,47,.5)}
.sh-wrap[data-page="drama"] .sh-mt{font-size:19px}

@media (max-width:719px){
  .sh-wrap[data-page="drama"] .sh-series{font-size:22px}
  .sh-wrap[data-page="drama"] .sh-h1{max-width:100%;gap:8px;padding:8px 14px 6px 10px;font-size:21px;letter-spacing:.06em}
  .sh-wrap[data-page="drama"] .sh-h1 .sh-ti{width:32px;height:32px}
  .sh-wrap[data-page="drama"] .sh-book::before{inset:4px}
  .sh-wrap[data-page="drama"] .sh-fan{--mw:268px;--mh:124px;padding-top:18px}
  .sh-wrap[data-page="drama"] .sh-card{box-shadow:0 0 0 3px #241210,0 0 0 4px rgba(201,161,90,.5)}
}
`;
