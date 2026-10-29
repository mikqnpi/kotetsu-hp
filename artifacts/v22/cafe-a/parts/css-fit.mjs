// css-fit: 1ページに収めるための詰め（余白・並べ方）と、折りたたみの閉じた中身を描画から外す指定。
// css-page / 各 section の CSS のあと、css-4 の前に置く。
export const cssFit = String.raw`
/* 閉じた <details> の中身は描画しない（Chrome は閉じていても要素の矩形を返すため） */
details:not([open])>:not(summary){display:none}

/* 余白を詰める */
.blk{padding:26px 24px}
.zone .hd,#profile .blk .hd,#works .blk .hd{margin-bottom:22px}
.zone{margin-top:40px}
.sub-top{padding:64px 20px 4px}
.pg-lead{margin-top:16px}
.cta-row{padding:10px 24px 26px}
.osu{padding:36px 16px 16px}
.vf{height:112px}
.vf .d{width:76px;max-height:92px}
.kraft.fold{padding:30px 34px 18px}
.kraft.fold[open]{padding-bottom:66px}
.kraft.fold .tape{width:96px;top:-24px}
.mbk.fold{padding-top:20px}
.door-sec .door{padding:34px 24px 26px}
.cb-face{padding:20px 26px 24px}
.cb-item{padding:10px 4px 12px}
.pf-row.solo .staffcard{padding:30px 30px 22px}
.sc-r{padding:6px 0}
.photos{gap:34px 26px}
.ph-in{height:132px}.ph-art{width:92px;max-height:104px}
.prc{padding:40px 20px 50px}
.can{min-height:56px;padding:8px 18px}
.drink{padding:38px 28px 26px}
.side-grid{gap:20px}.sidem{padding:16px 20px 16px 18px}
.sl-tx{line-height:1.7}

/* レコードコーナー：広い画面では3枚を横に並べる */
@media (min-width:1100px){
  .zone-duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;align-items:start;max-width:1240px;margin:40px auto 0}
  .zone-duo>.zone{margin:0;max-width:none}
  .zone-duo .sub-top h3{font-size:44px}
  .zone-duo .osu-grid,.zone-duo .side-grid{grid-template-columns:minmax(0,1fr)}
  .zone-duo .osu-grid.one{grid-template-columns:minmax(0,420px)}
  .zone-duo .blk{padding-left:18px;padding-right:18px}
  .duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;align-items:start;max-width:1240px;margin:0 auto}
  .duo>.blk,.duo-col>.blk{max-width:none;margin:0}
  .duo .can-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .duo-works .pr-grid{grid-template-columns:minmax(0,1fr);gap:30px}
  .duo .photos{grid-template-columns:repeat(3,minmax(0,1fr));gap:30px 14px}
  .duo .ph-fr{padding:8px}
  .duo .pf-row.solo{grid-template-columns:minmax(0,1fr)}
  .duo .tg-grid{grid-template-columns:minmax(0,1fr)}
}
@media (min-width:900px) and (max-width:1099px){
  .sleeves{grid-template-columns:repeat(3,minmax(0,1fr));max-width:1000px;gap:22px}
  .sleeve-row{flex-direction:column;align-items:stretch}
  .sleeve{padding:18px 20px 34px}
  .sleeve-row .rec-d{width:84px;margin:-26px 14px 0 auto}
}

@media (max-width:640px){
  .zone{margin-top:30px}
  .blk{padding:20px 10px}
  .cta-row{padding:6px 14px 18px}
  .cta-props{height:70px}
  .cp2{width:62px}.cp3{width:48px;top:14px}.cp4{width:32px;top:34px}
  .sub-top{padding:62px 12px 0}
  .pg-lead{margin-top:12px;line-height:1.8}
  .sec-lead{margin-bottom:22px}
  .osu-grid{gap:30px}
  .osu{display:grid;grid-template-columns:92px minmax(0,1fr);column-gap:12px;row-gap:4px;align-items:start;padding:26px 12px 14px}
  .osu .vf{grid-row:1/3;height:92px}
  .osu .vf .d{width:56px;max-height:68px}
  .osu .vf i{width:24px;height:24px;right:6px;bottom:6px}
  .osu .vf i::after{left:8px;top:4px;border-left-width:9px;border-top-width:6px;border-bottom-width:6px}
  .osu .kd{grid-column:2;justify-self:start}
  .osu .tt{grid-column:2;font-size:16px;line-height:1.6}
  .cb-face{padding:16px 14px 18px}
  .cb-grid{gap:0}
  .cb-item{padding:8px 2px 10px;gap:10px}
  .cb-ic{width:36px}
  .cb-item h3{font-size:24px}
  .cb-tx p:last-child{font-size:16px;line-height:1.7}
  .door-sec.blk{padding-left:24px;padding-right:24px}
  .photos{gap:14px}
  .ph{flex-direction:row;align-items:center;gap:12px;padding-top:0;transform:none!important}
  .ph-nail{display:none}
  .ph-fr{flex:none;width:108px;padding:8px}
  .ph-in{height:84px}.ph-art{width:56px;max-height:68px}
  .ph figcaption{margin:0;flex:1;align-self:stretch;justify-content:center}
  .pr-grid{gap:30px}
  .prc{padding:34px 16px 38px}
  .can-grid{gap:10px}
  .sc-r{grid-template-columns:6.8em minmax(0,1fr);column-gap:8px}
  .staffcard{padding-top:34px}
  .sleeves{gap:16px}.sleeve{padding:14px 52px 14px 18px}
  .drink{gap:12px;padding:36px 18px 22px}
  .dk-cup{width:110px;padding-top:50px}.dk-cup .dk-c{width:110px}.dk-st.s1{left:36px}.dk-st.s2{left:62px}.dk-st{height:50px}
  .sidem{padding:12px 14px}
  .tg{padding:8px 4px 10px}
  .kraft.fold{padding:28px 16px 14px}
  .kraft.fold[open]{padding-bottom:62px}
  .lk-card{min-height:56px}
  .lk-grid{gap:12px}
  .goal{padding-bottom:62px}
}
@media (max-width:520px){
  .door-sec .door{padding:34px 10px 24px}
}
@media (max-width:420px){
  .g-q{font-size:22px;letter-spacing:0}
}
@media (max-width:360px){
  .g-q{font-size:19px}
  .door-sec.blk{padding-left:14px;padding-right:14px}
}
@media (min-width:1100px){
  .duo-works .prc{padding:34px 18px 34px}
  .duo-works .pr-grid{gap:26px}
}
@media (max-width:480px){
  .sc-r{grid-template-columns:6.8em minmax(0,1fr);row-gap:0}
}
`;
