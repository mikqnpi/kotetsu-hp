// css-page: 1ページ LP の共通 CSS（小区画・section の地・札・折りたたみ・おすすめ札・CTA）
// 約束：装飾 .d は position:absolute が既定。流れの中に置くときは各クラスで position:static / relative にする。
export const cssPage = String.raw`
/* section ごとの地（長いページでも今どこにいるか分かるように） */
#stream,#song,#voice,#profile,#works{scroll-margin-top:84px}
#profile{background:repeating-linear-gradient(90deg,rgba(185,211,154,.2) 0 56px,rgba(255,246,234,0) 56px 112px)}
#works{background:radial-gradient(circle,rgba(216,68,91,.1) 3px,transparent 3.5px) 0 0/34px 34px,#fbeedd}
.sec-lead{max-width:34em;margin:-18px auto 36px;text-align:center;font:500 18px/1.9 var(--f-body)}

/* #activity の小区画（#stream / #song / #voice） */
.zone{position:relative;max-width:1100px;margin:64px auto 0;padding:0 0 10px;border:var(--line);border-radius:22px;box-shadow:0 9px 0 rgba(90,58,44,.15)}
.zone-stream{background:#fff6ea}
.zone-song{background:#eef3e1}
.zone-voice{background:#fbe7e4}
.zone:focus{outline:none}
.sub-top{position:relative;padding:74px 20px 14px;text-align:center;overflow:hidden;border-radius:20px 20px 0 0}
.sub-band{position:absolute;left:0;top:0;width:100%;height:30px;display:block}
.sub-top h3{margin:0;font:500 clamp(34px,5.2vw,54px)/1.25 var(--f-head);letter-spacing:.06em;white-space:nowrap;color:var(--cocoa)}
.pg-sign{display:inline-flex;align-items:center;justify-content:center;gap:16px;max-width:100%;padding:8px 32px;background:var(--latte);border:var(--line);border-radius:16px;box-shadow:0 6px 0 rgba(90,58,44,.16)}
.pg-sign .d{position:static;width:38px;height:38px;flex:none}
.pg-lead{max-width:32em;margin:24px auto 0;font:500 18px/1.9 var(--f-body)}

/* blocks */
.blk{position:relative;max-width:1040px;margin:0 auto;padding:44px 24px}
.blk>.d{position:absolute}
.zone .hd,#profile .blk .hd,#works .blk .hd{margin-bottom:34px}
.vnote{max-width:40em;margin:22px auto 0;padding:10px 16px;border:2.5px dashed rgba(90,58,44,.5);border-radius:12px;text-align:center;font:500 16px/1.7 var(--f-body)}

/* kraft paper card (おねがい書き) */
.kraft{position:relative;max-width:760px;margin:0 auto;padding:34px 34px 30px;background:var(--latte);border:var(--line);border-radius:12px;box-shadow:0 8px 0 rgba(90,58,44,.14)}
.kraft::before{content:"";position:absolute;inset:8px;border:2px dashed rgba(90,58,44,.4);border-radius:8px;pointer-events:none}
.kraft>*:not(.d){position:relative}
.kraft .tape{left:24px;top:-18px;width:112px;height:auto}
.kraft .ring{right:18px;bottom:12px;width:76px;height:auto}
.kraft h4{margin:0 0 14px;font:500 clamp(22px,2.6vw,28px)/1.4 var(--f-head)}
.pawlist{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.pawlist li{position:relative;padding-left:30px;font:500 17px/1.85 var(--f-body)}
.pawlist li::before{content:"";position:absolute;left:4px;top:.75em;width:14px;height:14px;border-radius:50%;background:var(--strawberry);box-shadow:-9px -8px 0 -3px var(--strawberry),0 -11px 0 -3px var(--strawberry),9px -8px 0 -3px var(--strawberry);transform:translateY(5px)}
.kraft.has-ring{padding-bottom:70px}

/* 折りたたみ（details / summary。JS なしで動く）。閉じていても見出しは見える */
.fold-sum{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:48px;cursor:pointer;list-style:none}
.fold-sum::-webkit-details-marker{display:none}
.fold-sum:focus-visible{outline:3px solid var(--strawberry);outline-offset:4px;border-radius:8px}
.fs-t{margin:0;font:500 clamp(22px,2.6vw,28px)/1.4 var(--f-head)}
.fs-btn{position:relative;flex:none;width:44px;height:44px;border:var(--line);border-radius:50%;background:var(--strawberry);box-shadow:0 3px 0 var(--cocoa)}
.fs-btn::before,.fs-btn::after{content:"";position:absolute;left:50%;top:50%;width:18px;height:3px;margin:-1.5px 0 0 -9px;border-radius:2px;background:#fff}
.fs-btn::after{transform:rotate(90deg);transition:transform 180ms var(--ease)}
details[open]>.fold-sum .fs-btn::after{transform:rotate(0)}
.fold-body{padding-top:14px}
.kraft.fold{padding:20px 34px 22px}
.kraft.fold[open]{padding-bottom:70px}
.kraft.fold .fold-sum .fs-t{padding-left:0}
.mbk.fold[open]{padding-bottom:64px}
.cb-fold{margin-top:22px}
.cb-fold .fold-sum{border-top:3px dotted rgba(244,241,234,.5);padding-top:12px}
.cb-fold .fs-t{font:400 clamp(22px,2.8vw,28px)/1.4 var(--f-chalk);color:var(--chalk-white);filter:url(#caf-chalk)}
.cb-fold .fs-btn{background:var(--chalk-white);border-color:var(--chalk-white);box-shadow:none}
.cb-fold .fs-btn::before,.cb-fold .fs-btn::after{background:var(--chalk)}
.cb-fold .tg-grid{margin-top:12px}

/* おすすめ札（動画の枠） */
.osu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:34px 26px;max-width:1000px;margin:0 auto}
.osu-grid.one{grid-template-columns:minmax(0,420px);justify-content:center}
.osu{position:relative;display:flex;flex-direction:column;gap:10px;padding:46px 18px 20px;background:var(--milk);border:var(--line);border-radius:6px 6px 16px 16px;color:var(--cocoa);text-decoration:none;box-shadow:0 7px 0 rgba(90,58,44,.15);transition:transform 180ms var(--ease)}
.osu:hover{transform:translateY(-4px)}
.osu .str{left:50%;top:-18px;width:46px;height:auto;margin-left:-23px}
.vf{position:relative;height:150px;display:grid;place-items:center;background:var(--cream);border:var(--line);border-radius:10px;box-shadow:inset 0 -6px 0 rgba(90,58,44,.12)}
.vf .d{position:static;width:96px;height:auto;max-height:118px}
.vf i{position:absolute;right:10px;bottom:10px;display:block;width:32px;height:32px;border-radius:50%;background:var(--strawberry);border:2.5px solid var(--cocoa)}
.vf i::after{content:"";position:absolute;left:11px;top:6px;border-left:11px solid #fff;border-top:7px solid transparent;border-bottom:7px solid transparent}
.osu .kd{align-self:flex-start;padding:2px 12px;border:2px solid var(--cocoa);border-radius:999px;background:var(--latte);font:700 16px/1.6 var(--f-body)}
.osu .tt{font:500 17px/29px var(--f-body)}

/* cta（section の終わりの行動） */
.cta-row{display:flex;flex-direction:column;align-items:center;gap:6px;padding:20px 24px 40px;text-align:center}
.cta-row .btn-dm{position:relative;z-index:1}
.cta-props{position:relative;width:250px;height:92px;margin-top:6px}
.cta-props .d{height:auto}
.cp1{left:6px;top:12px;width:34px}.cp2{left:60px;top:2px;width:82px}.cp3{left:158px;top:22px;width:64px}.cp4{right:0;top:44px;width:40px}

@media (max-width:640px){
  .zone{margin-top:44px;border-radius:16px}
  .sub-top{border-radius:14px 14px 0 0;padding:70px 14px 10px}
  .blk{padding:36px 10px}
  .pg-lead,.sec-lead{font-size:17px}
  .kraft{padding:30px 20px 26px}
  .kraft.fold{padding:16px 18px 18px}
  .pg-sign{padding:8px 14px;gap:8px}
  .pg-sign .d{width:24px;height:24px}
  .sub-top h3{font-size:clamp(26px,calc(11.4vw - 10.5px),34px);letter-spacing:.04em}
}
`;
