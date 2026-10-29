// css-short: 1ページを短く保つ最後の上書き（見出し=メニューブック1ページ・横に流す列・余白の上限）。css-4 のあと、kvCSS の前に置く。
export const cssShort = String.raw`
/* ---- 各 zone の頭：メニューブックの1ページ分（要約と見出しを兼ねる） ---- */
.zone-head{padding:30px 0 0;overflow:hidden}
.zone-head .book{margin:0;max-width:none;border-radius:0 0 20px 20px}
.zone-head .book-bg{left:0;top:0;width:100%;height:100%}
.zone-head .cor{width:34px}
.zh{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 24px;padding:10px 50px 12px;text-align:left}
.zh .pg-sign{flex:none;padding:4px 20px}
.zh .pg-sign .d{width:34px;height:34px}
.zone-head h3,.zone-duo .zone-head h3{font-size:clamp(28px,3vw,40px)}
.zh-tx{flex:1 1 240px;min-width:0}
.zh .dd{margin:0;font:500 17px/1.8 var(--f-body)}
.zh .dt{margin:2px 0 0;font:500 16px/1.5 var(--f-body)}
.zh .stamp{position:relative;right:auto;bottom:auto;flex:none;width:70px;height:70px}
.zh .stamp b{margin-top:20px}

/* ---- 余白：section の上下は PC 96px 以内・SP 64px 以内、帯は 120px 以内 ---- */
#activity,#profile,#works{padding:64px 24px 56px}
#profile{padding-bottom:96px}
.wain{height:92px}
.zone{margin-top:28px}
.zone .hd,#profile .blk .hd,#works .blk .hd{margin-bottom:16px}
.hd{margin-bottom:24px}
.sub-band{height:30px}

/* ---- 折りたたみ（続きの動画ほか） ---- */
.more{margin-top:18px}
.kraft.more{padding:14px 26px 14px}
.kraft.more[open]{padding-bottom:22px}
.more .osu-grid{margin-top:16px;padding-top:12px}
.osu-grid.one{grid-template-columns:minmax(0,520px)}
.zone-duo .osu-grid.one{grid-template-columns:minmax(0,1fr)}

/* ---- 行動ボタン：ボタンと小物を1行に ---- */
.cta-row{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:10px 24px;padding:4px 24px 14px}
.cta-props{width:196px;height:60px;margin:0}
.cp1{left:0;top:12px;width:28px}.cp2{left:40px;top:0;width:60px}.cp3{left:110px;top:12px;width:44px}.cp4{left:164px;right:auto;top:26px;width:28px}

/* ---- #stream：入口・黒板・動画 ---- */
.zone .blk{padding-top:18px;padding-bottom:18px}
.door-sec .door{padding:22px 24px 14px}
.g-q{padding-top:8px}
.g-n{margin-top:8px}
.dr-mat{width:min(200px,70%);margin-top:0}
.cb-face{padding:14px 24px 16px}
.cb-t{margin-bottom:0}
.cb-ul{margin-bottom:8px}
.cb-item{padding:8px 4px 10px}
.cb-tx p:last-child{line-height:1.7}
@media (min-width:1000px){
  .cb-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:0 22px}
  .cb-item{flex-direction:column;gap:4px}
}
@media (min-width:601px){
  .osu{display:grid;grid-template-columns:150px minmax(0,1fr);column-gap:18px;row-gap:6px;align-items:start;padding:26px 18px 16px}
  .osu .vf{grid-row:1/3;height:116px}
  .osu .kd{grid-column:2;justify-self:start}
  .osu .tt{grid-column:2}
}
/* 動画の続き（折りたたみの中）は 3 本まで横に並べる */
@media (min-width:601px){.more .osu-grid{grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:30px 20px}}

/* ---- #song／#voice（2 列のとき） ---- */
.sleeves{gap:16px}
.sleeve{padding:14px 52px 14px 22px}
.sl-tx{margin-top:2px}
.st-row{padding-top:46px}
.st-fig.plate-wrap{width:clamp(120px,22vw,150px);height:clamp(120px,22vw,150px)}
.stagebox .st-floor{height:30px}
@media (min-width:1100px){
  .zone-duo .zh{flex-direction:row;padding:10px 50px 12px;gap:4px 12px;justify-content:center}
  .zone-duo .zh .pg-sign{order:1}
  .zone-duo .zh .stamp{order:2;width:62px;height:62px}
  .zone-duo .zh .stamp b{margin-top:17px}
  .zone-duo .zh-tx{order:3;flex:1 1 100%}
  .zone-duo .vc-row{flex-wrap:nowrap;gap:14px}
  .zone-duo .drink{flex:1 1 0;min-width:0;gap:14px;padding:34px 20px 20px}
  .zone-duo .dk-cup{width:92px;padding-top:44px}
  .zone-duo .dk-cup .dk-c{width:92px}
  .zone-duo .dk-st{height:44px}.zone-duo .dk-st.s1{left:30px}.zone-duo .dk-st.s2{left:54px;top:8px;height:36px}
  .zone-duo .vc-fig.plate-wrap{width:124px;height:124px;margin:0}
  .zone-duo .side-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .zone-duo .sidem{padding:14px 14px 14px 12px;gap:10px}
  .zone-duo .sd-art{width:54px}
}

/* ---- #profile：主役の器を1つに。続きは折りたたみ ---- */
.folds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px;align-items:start;max-width:1240px;margin:0 auto}
.folds>.blk{max-width:none;margin:0;padding:16px 0}
.folds .kraft,.folds .staffcard,.folds .cboard{max-width:none;margin:0}
.staffcard.fold{padding:24px 26px 14px}
.staffcard.fold[open]{padding-bottom:24px}
.staffcard .fs-t,.kraft.hist .fs-t{font-size:clamp(22px,2.2vw,26px)}
.staffcard .sc-t{margin-top:4px}
.staffcard .sc-ring{top:auto;bottom:8px}
.kraft.hist.fold{padding:24px 26px 14px}
.kraft.hist.fold[open]{padding-bottom:24px}
.hist .photos{grid-template-columns:repeat(3,minmax(0,1fr))}
.static>.fold-body{padding-top:0}
.kraft.fold.static{padding:30px 26px 26px}
.cb-fold.tagfold{margin-top:0}
.cb-fold.tagfold .fold-sum{border-top:0;padding-top:0}
.cb-face:has(.tagfold){padding:12px 22px}
.osu .str{left:68px}
@media (min-width:601px){.osu .str{left:93px}}
@media (min-width:900px) and (max-width:1099px){.sleeve{padding:18px 20px 34px}}
.duo-goal>.blk{padding-top:16px;padding-bottom:16px}
.wall{gap:44px}
.prow{margin-top:20px}
@media (max-width:1099px){
  .folds{grid-template-columns:minmax(0,1fr);max-width:760px}
  .hist .photos{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
}

/* ---- #works ---- */
.tk-in{min-height:180px;padding-top:26px;padding-bottom:26px}
.bellbox{height:170px}
.works-body{max-width:1100px;margin:0 auto}
.works-body>.blk{max-width:none;padding:16px 0}
.works-body .pr-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:26px;max-width:none}
.works-body .prc{padding:34px 18px 34px}
.works-body .kraft{max-width:860px}
.works-body .can-grid{margin-top:14px}
@media (max-width:900px){.works-body .pr-grid{grid-template-columns:minmax(0,1fr);gap:28px}}

/* ---- 横に流す列（SP）：次のカードを少し見せる ---- */
@media (max-width:600px){
  #activity,#profile,#works{padding:48px 8px 40px}
  #profile{padding-bottom:64px}
  .wain{height:56px}
  .zone{margin-top:22px}
  .scroll-row{display:flex;flex-wrap:nowrap;gap:12px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scroll-padding-inline:6px;-webkit-overflow-scrolling:touch;padding:6px 6px 14px;margin-inline:0;max-width:100%}
  .scroll-row>*{flex:0 0 78vw;min-width:0;scroll-snap-align:start}
  .scroll-row:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px;border-radius:10px}
  .osu-grid.scroll-row{padding-top:30px}
  .kraft.has-ring{padding-bottom:86px}
  .kraft.more,.kraft.more[open]{padding-left:6px;padding-right:6px}
  .kraft.more .fold-sum{padding:0 10px}
  .kraft.more::before{inset:5px}
  .blk{padding-left:4px;padding-right:4px}
  .cboard{padding:4px;border-radius:12px}
  .cb-face{padding:12px 0 6px}
  .cb-t,.cb-ul{margin-left:8px;margin-right:8px}
  .cb-ul{margin-left:auto;margin-right:auto}
  .zh{flex-direction:row;padding:10px 38px 12px;gap:4px 12px;justify-content:center}
  .zh .pg-sign{order:1}
  .zh .stamp{order:2;width:60px;height:60px}
  .zh .stamp b{margin-top:16px}
  .zh-tx{order:3;flex:1 1 100%}
  .zone-head h3{font-size:clamp(24px,7.4vw,30px)}
}
`;
