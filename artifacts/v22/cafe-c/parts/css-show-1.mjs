// css-show-1: 特別メニューの冊子（札・本・見開きのカード）の骨組み。クラスは sh- で始める（トップの CSS と混ざらない）
export const cssShow1 = String.raw`
/* ---- page frame ---- */
.sh-wrap{max-width:1400px;margin:0 auto;padding:22px 20px 56px}
.sh-top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px 20px;flex-wrap:wrap}
.sh-h1{position:relative;z-index:1;display:inline-flex;align-items:center;gap:12px;margin:0 0 -2.5px;padding:8px 30px 6px 18px;background:var(--latte);color:var(--cocoa);border:var(--line);border-bottom:none;border-radius:16px 16px 0 0;font:500 clamp(28px,3.6vw,40px)/1.3 var(--f-head);letter-spacing:.1em;white-space:nowrap;text-align:left}
.sh-h1 .sh-ti{position:static;width:44px;height:44px;flex:none}
.sh-back-link{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 24px 0 12px;border:var(--line);border-radius:999px;background:var(--milk);color:var(--cocoa);font:700 17px/1 var(--f-body);text-decoration:none;box-shadow:0 4px 0 rgba(90,58,44,.18);transition:transform 200ms var(--ease)}
.sh-back-link .sbk{position:static;width:34px;height:34px;flex:none}
.sh-back-link:hover{transform:translateY(-2px) rotate(-1deg)}
.sh-back-link:active{transform:scale(.97)}
.sh-top .sh-back-link{margin-bottom:8px}
.sh-end{display:flex;justify-content:center;margin-top:36px}

/* ---- the book (menu booklet) ---- */
.sh-book{background:var(--latte);border:var(--line);border-radius:0 28px 28px 28px;padding:22px;box-shadow:0 8px 0 rgba(90,58,44,.16)}
.sh-spread{position:relative}

/* a card = cover (full visual + title) | back (credit, tags, action) */
.sh-card{display:none;grid-template-columns:minmax(0,1fr);max-width:1080px;margin:0 auto;border:var(--line);border-radius:22px;overflow:hidden;background:var(--paper);color:var(--ink);scroll-margin-top:72px}
.sh-card.is-cur,.sh-card:target{display:grid}
.sh-card[data-ratio="tall"]{max-width:960px}
.sh-spread:has(.sh-card:target) .sh-card.is-cur:not(:target){display:none}
.sh-spread.sw .sh-card.is-cur{animation:sh-in 500ms var(--ease) both}
@keyframes sh-in{from{opacity:0;transform:translateY(18px) rotate(-1.2deg)}to{opacity:1;transform:none}}
.sh-card:focus-visible{outline-offset:6px}

.sh-cover{position:relative;min-width:0;border-bottom:var(--line)}
.sh-cover::after{content:"";position:absolute;inset:10px;border:2px solid var(--rule);border-radius:14px;pointer-events:none;z-index:3}
/* the title sits on a solid band under the art (never over the face) */
.sh-cap{position:relative;z-index:4;margin:0;padding:20px 32px 18px;background:var(--paper);color:var(--ink);font:500 clamp(22px,2.7vw,38px)/1.35 var(--f-head);letter-spacing:.04em;border-top:var(--line)}
.sh-cap::before{content:"";position:absolute;left:0;right:0;top:0;height:6px;background:var(--foil)}

/* the back = a tight band under the cover: [small paw mark] series / credit + tags ... [action] */
.sh-back{position:relative;display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:10px 16px;padding:18px 28px 18px 24px;background:var(--paper);color:var(--ink)}
.sh-back::before{content:"";position:absolute;inset:8px 10px;border:2px solid var(--rule);border-radius:12px;pointer-events:none}
.sh-back::after{content:"";position:absolute;left:0;right:0;top:0;height:14px;background:linear-gradient(180deg,rgba(0,0,0,.16),transparent);pointer-events:none}
.sh-back>*{position:relative;z-index:1}
.sh-seal{width:38px;height:38px;flex:none;filter:drop-shadow(0 2px 0 rgba(0,0,0,.22))}
.sh-seal .s-bg{fill:var(--seal);stroke:var(--seal-line);stroke-width:2.5;stroke-linejoin:round}
.sh-seal .s-ring{fill:none;stroke:var(--seal-line);stroke-width:1.5;stroke-opacity:.6}
.sh-seal .s-paw{color:var(--seal-ink)}
.sh-info{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px 14px;flex:1 1 240px;min-width:0}
.sh-credit,.sh-series{font:500 22px/1.4 var(--f-head);letter-spacing:.05em;color:var(--ink)}
.sh-tags{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.sh-tags li{padding:1px 12px;border:2px dashed var(--rule);border-radius:999px;color:var(--tag);font:700 16px/1.5 var(--f-body)}
.sh-go{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 26px 0 22px;border:var(--line);border-radius:999px;background:var(--go);color:var(--go-ink);font:700 19px/1.2 var(--f-body);letter-spacing:.04em;text-decoration:none;box-shadow:0 5px 0 rgba(0,0,0,.28);transition:transform 200ms var(--ease)}
.sh-go:hover{transform:translateY(-2px) rotate(-1deg)}
.sh-go:active{transform:scale(.97)}
.sh-go:focus-visible{outline-color:var(--strawberry)}
.sh-play{width:20px;height:20px;flex:none}

/* SP: the back is compact (<= 220px): mark + series / credit + tags on top, the action full width below */
@media (max-width:719px){
  .sh-wrap{padding:16px 8px 44px}
  .sh-book{padding:8px;border-radius:0 22px 22px 22px}
  .sh-card{border-radius:18px}
  .sh-cap{padding:18px 20px 14px;font-size:22px}
  .sh-back{gap:8px 12px;padding:16px 18px 16px 18px}
  .sh-back::before{inset:6px 7px}
  .sh-seal{width:30px;height:30px}
  .sh-info{flex:1 1 0;gap:4px 10px}
  .sh-credit,.sh-series{font-size:20px}
  .sh-tags li{padding:0 10px}
  .sh-go{width:100%;min-height:50px}
}
`;
