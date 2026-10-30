// pc-fit: PC（>=1024）だけの詰め。A / B / C の共通の節（#stream 配信・#profile・#works・フッター）の縦長・余白・横並びの不揃いを直す。
//   各案の shell.mjs が baseCSS の最後に 1 回足す。SP（<1024）は 1 行も変えない。DOM は変えず、見た目の並べ方だけ（DOM の順 = 見える順）。
//   作品の節（#song #voice #drama）は案ごとに形が違うので、各案の parts/ に置く（ここには置かない）。
export const pcFitCSS = String.raw`
@media (min-width:1024px){
/* ---- アンカー：ヘッダーは固定ではないので、飛んだ先の上余白は小さくてよい ---- */
#stream,#song,#voice,#drama,#profile,#works{scroll-margin-top:16px}

/* ---- #stream（配信）：外の余白を詰め、入口 → 黒板（全幅）→ 実況ゲーム｜紹介動画（2 行ぶん）／おねがい → CTA の格子に ----
   zone の子の順：1 頭 / 2 入口 / 3 黒板 / 4 実況ゲーム（折りたたみ）/ 5 紹介動画 + ほかの動画 / 6 おねがい（折りたたみ）/ 7 CTA */
#activity{padding:40px 24px 36px}
.zone-stream{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px;align-items:start;margin-top:0;padding:0 32px 6px}
.zone-stream>.zone-head{grid-column:1/-1;margin:0 -32px}
.zone-stream>.blk{max-width:none;margin:0;padding:10px 0}
.zone-stream>.blk:nth-child(2),.zone-stream>.blk:nth-child(3),.zone-stream>.cta-row{grid-column:1/-1}
.zone-stream>.blk:nth-child(4),.zone-stream>.blk:nth-child(6){grid-column:1}
.zone-stream>.blk:nth-child(5){grid-column:2;grid-row:span 2}
.zone-stream>.cta-row{padding:2px 0 8px}
.zone-stream .door-sec .door{padding:18px 24px 10px}
.zone-stream .cboard{max-width:none}
.zone-stream .kraft,.zone-stream .mbk{max-width:none;margin:0}
.zone-stream .osu-grid.one{grid-template-columns:minmax(0,1fr)}
.zone-stream .more{margin-top:14px}

/* ---- #profile：左右の箱の高さを揃える（年表｜ハッシュタグ、目標｜おねがい）。リンク 4 つは 1 行 ---- */
#profile{padding-bottom:72px}
.folds>.blk,.duo-goal>.blk{display:flex;flex-direction:column}
.folds>.blk>*,.duo-goal>.blk>*{flex:1}
.folds,.duo-goal{align-items:stretch}
.duo-goal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;max-width:1240px;margin:0 auto}
.duo-goal>.blk{max-width:none;margin:0}
.duo-goal .kraft{max-width:none;margin:0}
.folds .cb-face{display:flex;flex-direction:column;justify-content:center}
.folds .hist.static{display:flex;flex-direction:column;justify-content:center}
.folds .tg-grid{gap:4px 28px}
.folds .tg{padding:6px 4px 8px}
.lk-grid{grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;max-width:none}
.lk-grid>li{display:flex}
.lk-grid .lk-card{flex:1}
.prow{margin-top:8px}

/* 1024–1099：年表とハッシュタグも 2 列に（年表の写真は SP と同じ「額 | 説明」の行にして狭い箱に収める） */
@media (max-width:1099px){
  .folds{grid-template-columns:repeat(2,minmax(0,1fr));max-width:none}
  .hist .photos{grid-template-columns:minmax(0,1fr);gap:12px}
  .hist .ph{flex-direction:row;align-items:center;gap:14px;padding-top:0;transform:none!important}
  .hist .ph-nail{display:none}
  .hist .ph-fr{flex:none;width:128px;padding:8px}
  .hist .ph-in{height:84px}
  .hist .ph-art{width:56px;max-height:68px}
  .hist .ph figcaption{margin:0;flex:1;align-self:stretch;justify-content:center}
}

/* ---- #works：呼び鈴は CTA と同じ行（右隣）に置く。DOM の順は変えず grid で並べる ---- */
#works{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;padding:56px 24px 48px}
#works>.hd{grid-column:1/-1}
#works>.works-body{grid-column:1/-1;width:min(1100px,100%);justify-self:center}
#works>.cta-row{grid-column:2;grid-row:3}
#works>.resv{grid-column:3;grid-row:3;justify-self:start;margin:0 0 0 24px}

/* ---- フッター：レシートの上下の余白と空きを詰める ---- */
.ft-in{padding:36px 24px 34px}
.receipt{min-height:0}
.rc-in{padding:44px 34px 46px}
.rc-links{margin:14px 0 10px}
.rc-stamp{padding-top:0}
.rc-paw{width:72px}
}
`;
