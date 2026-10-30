// A「縦縞の壁の額」：店の壁（縦縞の壁紙・木のレール・足元のギンガムの腰板）に、木の額に入れた代表の 1 本を掛け、真ちゅうの銘板を添える。
//   トップの「こてつについて」の壁（ピスタチオの縦縞・ギンガムの腰板・壁のランプ・木の額）と同じ店の部品。色はクリーム・ココア・いちご・ラテ・真ちゅう（サムネイルの色は使わない）。
//   ≥1024（12 列）：額（サムネイル 1–8 列から額の厚みを引いた幅、16:9）｜銘板 9–12 列。サムネイルの左端が列の線に乗り、額は左の余白へ出る。
//   ≤1023：1 列。壁の看板 → 額（左右の余白いっぱい）→ 再生ボタン（額の外）→ 銘板。
//   額と再生ボタン：額は .yt-stage の ::before（サムネイルの裏）と .yt-art の外側の影だけ。サムネイルの上には何も重ならない。再生ボタンは額の外（--yt-gap）。
export const gHeroCSS = String.raw`
.gx{--wall:rgba(185,211,154,.28);--fw:30px;position:relative;isolation:isolate;padding:calc(14px + var(--sp-4)) 0 calc(var(--sp-4) + 56px + var(--sp-3));color:var(--cocoa);overflow-x:clip;
  background:repeating-linear-gradient(90deg,var(--wall) 0 56px,rgba(255,246,234,0) 56px 112px),var(--cream)}
.gx{--fs-title:28px}
@media (max-width:767px){.gx{--fs-title:24px}}
.ws-voice .gx{--wall:rgba(216,68,91,.1)}
.ws-drama .gx{--wall:rgba(201,161,90,.24)}
@media (max-width:1023px){.gx{--fw:16px;padding-top:calc(14px + var(--sp-3));padding-bottom:calc(var(--sp-4) + 56px + var(--sp-2))}}
/* 木のレール（壁の上）と足元の腰板（ギンガム） */
.gx::before{content:"";position:absolute;z-index:-1;left:0;right:0;top:0;height:14px;background:#b98a5b;border-block:2.5px solid var(--cocoa)}
.gx::after{content:"";position:absolute;z-index:-1;left:0;right:0;bottom:0;height:56px;border-top:2.5px solid var(--cocoa);
  background:linear-gradient(90deg,rgba(216,68,91,.22) 50%,transparent 50%) 0 0/32px 32px,linear-gradient(rgba(216,68,91,.22) 50%,transparent 50%) 0 0/32px 32px,#fff6ea}
/* 壁のランプ（広い画面だけ。レールから下がる） */
.gx-lamp{top:14px;width:44px;height:auto;display:none}
.gx-lamp.l1{left:4%}.gx-lamp.l2{right:4%}
@media (min-width:1280px){.gx-lamp{display:block}}

/* ---- 壁の看板（節の名前）：トップの配信の看板と同じ、ラテ色の札に手描きの絵 ---- */
.gx-sign{display:inline-flex;align-items:center;gap:var(--sp-2);margin:0;padding:6px var(--sp-3) 8px;background:var(--latte);border:var(--line);border-radius:16px;
  font:500 var(--fs-sign)/1.3 var(--f-head);letter-spacing:.12em;box-shadow:0 6px 0 rgba(90,58,44,.16)}
.gx-sign .gx-ic{position:static;width:36px;height:36px;flex:none}

/* ---- 額 ---- */
.gx-art{position:relative}
.gx-media{position:relative;min-width:0;padding-top:calc(var(--fw) + 46px)}
.gx-hang{left:14%;width:72%;top:0;height:46px}
.gx-media .yt{--yt-gap:calc(var(--fw) + var(--sp-2));--yt-fb-bg:#f3e3d2;--yt-fb-fg:var(--cocoa);--yt-fb-line:var(--cocoa)}
.gx-media .yt-stage{isolation:isolate}
.gx-media .yt-stage::before{content:"";position:absolute;z-index:-1;inset:calc(var(--fw) * -1);border:var(--line);border-radius:6px;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0 3px,transparent 3px 14px),linear-gradient(#b98a5b,#a87a4c);
  box-shadow:inset 0 0 0 3px #d7b27d,0 10px 0 rgba(90,58,44,.18)}
/* 白いマットとココアの線（外側に出すのでサムネイルの大きさは変わらない） */
.gx-media .yt-art{box-shadow:0 0 0 6px var(--cream),0 0 0 8.5px var(--cocoa)}

/* ---- 真ちゅうの銘板 ---- */
.gx-plate{--pp:20px;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-2);padding:var(--sp-4) var(--pp) var(--sp-3);background:linear-gradient(#f0d9a0,#e6c98a);border:var(--line);border-radius:8px;box-shadow:0 6px 0 rgba(90,58,44,.2),inset 0 0 0 4px rgba(255,255,255,.28);
  background-image:radial-gradient(circle at 12px 12px,#8a5a2c 0 3px,transparent 3.5px),radial-gradient(circle at calc(100% - 12px) 12px,#8a5a2c 0 3px,transparent 3.5px),radial-gradient(circle at 12px calc(100% - 12px),#8a5a2c 0 3px,transparent 3.5px),radial-gradient(circle at calc(100% - 12px) calc(100% - 12px),#8a5a2c 0 3px,transparent 3.5px),linear-gradient(#f0d9a0,#e6c98a)}
.gx-title{margin:0;font:500 var(--fs-title)/1.5 var(--f-head);color:var(--cocoa)}
.gx-credit{margin:0;font:500 var(--fs-credit)/1.6 var(--f-body)}
/* 外部リンクは文字のリンク（塗りの操作は再生ボタンの 1 つだけ）。「もっと見る」は同じ形で控えめに */
.gx-link,.gx .yt-chan{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:48px;color:var(--cocoa);font:700 var(--fs-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:3px;text-underline-offset:5px}
.gx .yt-more{align-self:stretch;margin-top:var(--sp-1);padding-top:var(--sp-1);border-top:2px dashed rgba(90,58,44,.45)}
.gx .yt-chan{font-weight:500;font-size:16px;text-decoration-thickness:2px}
.gx-link:hover,.gx .yt-chan:hover,.gx-back:hover{text-decoration-thickness:5px}
.gx-link:focus-visible,.gx .yt-chan:focus-visible,.gx-back:focus-visible{outline:3px solid var(--strawberry);outline-offset:4px;border-radius:4px}

@media (min-width:1200px){
  .gx-art{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gut);align-items:center}
  .gx-media{grid-column:1/9;padding-right:calc(var(--fw) + 14px)}
  /* 銘板の文字の左端を列の線に乗せる（銘板は縁と余白のぶん左へ出る。額とは 14px 以上あく） */
  .gx-plate{grid-column:9/13;margin-left:calc(-1 * (var(--pp) + 2.5px))}
}
@media (max-width:1199px){
  .gx-art{display:flex;flex-direction:column;gap:var(--sp-4)}
  .gx-media{padding-inline:var(--fw)}
}
@media (max-width:1023px){.gx-media .yt-art{box-shadow:0 0 0 4px var(--cream),0 0 0 6.5px var(--cocoa)}}
@media (max-width:767px){.gx-media{margin-inline:calc(var(--gm) * -1 + 8px)}}

/* ---- PC（≥1024）：額は左、看板 → 銘板 → 戻るは右の列（節の高さを削る）。DOM の順（看板 → 額 → 銘板 → 戻る）は変えず grid で並べる。額と動画の大きさはそのまま ---- */
@media (min-width:1024px){
  .gx{padding-top:calc(14px + var(--sp-3));padding-bottom:calc(var(--sp-3) + 56px)}
  /* 右の列は 373–406px。「朗読・ボイスドラマ」の札は 40px だと最短でも 425px になり列（1024 では画面の右端）からはみ出して切れるので、タブレットと同じ 32px にする */
  .gx{--fs-sign:32px}
  .gx-wrap{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:auto auto 1fr;column-gap:var(--gut);align-items:start}
  .gx-art{display:contents}
  .gx-media{grid-column:1/8;grid-row:1/4;padding-inline:var(--fw)}
  .gx-sign{grid-column:8/13;grid-row:1;justify-self:start;margin-bottom:var(--sp-3)}
  .gx-plate{grid-column:8/13;grid-row:2;margin-left:0}
  .gx-end{grid-column:8/13;grid-row:3;align-self:end;margin-top:var(--sp-2)}
}
@media (min-width:1200px){
  .gx-media{grid-column:1/9;padding-inline:0 calc(var(--fw) + 14px)}
  .gx-sign,.gx-plate{grid-column:9/13;margin-left:-22.5px}
  .gx-end{grid-column:9/13}
}
`;
