// F5 わんこのおみせ（来店の 1 本の流れ）。F4 の完成 HTML を受け取り、ページ全体を「わんこカフェへの来店」の順に組み直す。
// 開店（オープニング）→ 店先 → 本日のおすすめ（PICK UP）→ メニュー表（作品アーカイブ）→ 店員さんの紹介（こてつについて：人物 → あゆみ → ハッシュタグ → SNS のリンク）→ ご注文（お仕事のご依頼）→ お見送り（フッター）。
// 設計は tools/ux-f5.md。F4 の出力は変えない（CSS はすべて .f5 から始める）。タッチ（F）・間隔の段（F2）・副ラベルなし（F3）・リンクの文法と改行（F4）は引き継ぐ。
//
// 作り直した場面（オープニング・こてつについて・お仕事のご依頼・フッター）は、F4 の HTML から文言・リンクだけを抜き出し、新しいクラス（o5-・p5-・c5-・r5-）で出し直す。
// 古い入れ物（.wall .folds .duo .blk .kraft .cboard .lk-grid .ct-row .ct-card .receipt .rc-*）は出力に残さない（幅ごとの指定やコンテナークエリと上書きがぶつかるため）。
// 共通の部品（見出し .hd、ボタン .btn-dm、シール .go、額 .frame、窓 .win、黒板 .board）はそのまま使う。
// 店先は並べ方の入れ物（.stage .colL .colM .colR）だけを .s5 に替える。窓・ロゴ・黒板は --u（自分の幅）で大きさが決まる部品なので、そのまま入れる。
//
// 幅と軸
//   中身が使う幅は、どの節も同じ（--ax：1200px まで。PICK UP・作品アーカイブと同じ）。左右対称で、中心線は画面の中央。
//   こてつについてからは、幅いっぱいの段を縦に重ねる。1 段は「1 つのまとまり」（1 枚の紙・1 本のひも・1 枚の黒板）で、別々の枠を左右に並べない。まとまりの中では横に並べる。
//
// リンクの整理（外へ出るリンク 92 → 82）
//   F4 … X 5（店先・リンクのカード・こてつについての下・ご依頼・レシート）／イラル様 3（プロフィール・リンクのカード・レシート）／YouTube チャンネル 2／リンク集 2／動画 80。
//   F5 … リンクの一覧は、こてつについての「SNS のリンク」1 か所だけ（X・YouTube・リンク集）。フッターのレシートの 4 行と、こてつについての下の「Xでフォローする」をやめる。
//          X 3（店先＝フォロー／SNS のリンク／ご依頼＝DM）、イラル様 1（プロフィールのママ＆パパ）、YouTube チャンネル 1、リンク集 1、動画 76。
//          アーカイブの面の末尾の「「◯◯」をYouTubeで見る」4 本も外した（出口は小カテゴリーごとの「YouTubeですべて見る」だけ）。
//
// 別案 F5b（f5bPlan）：店先だけ、窓の立ち絵の代わりに横長の一枚絵（カフェの絵）を木の枠に入れて主役にする。黒板は絵の下の横 1 列。店先より下は F5 と同じ。
//
// 作り（2026-11-22 に分けた）
//   f5Read  … F4 の出力から、文言・リンク・部品を 1 回だけ抜き出してデータ D にする（正本は F4 の出力。場面の側で打ち直さない）
//   場面    … introScene・topScene・profileScene・contactScene・footerScene が D から節の中身を組む。CSS も場面ごと（introCSS・topCSS・profileCSS・contactCSS）
//   f5Build … 場面を id ごと差し替え、共通部分（メニューの札と品書き・アーカイブ・検索 0 件の顔・動く絵と表情の動き・リンクの部品）を整える。案（plan）で場面と CSS を渡せる
//   F5＝f5Plan、F5b＝f5bPlan、F10 の各案＝f10/<id>.mjs（f10/shell.mjs が f5Build に渡す）。数の確かめは決め打ちにせず、F4 の入力から数えた値と案の links で比べる
import { phrase } from './f4-wanko.mjs';

const pick = (html, re, what) => { const m = re.exec(html); if (!m) throw new Error('f5 見つからない: ' + what); return m; };
const pickAll = (html, re, n, what) => { const m = [...html.matchAll(re)]; if (m.length !== n) throw new Error(`f5 ${what}: ${n} 個のはずが ${m.length} 個`); return m; };

// ---- 共通（どの案にも入る）：幅の軸とヘッダーの高さ
const baseCSS = `
.f5{--ax:1200px;--hd:63px}
.f5 section:focus{outline:none}
`;

// ---- F5 の場面ごとの CSS（案が場面を差し替えたら、その場面の CSS は入らない）
const introCSS = `
/* ===== オープニング：シャッターに札が 1 枚。札が「準備中」から「OPEN」に返り、シャッターが札ごと上がる。下から出てくるのは本物の店先 ===== */
/* 幕（シャッター）に載る物は幕と一緒に去る。残るのは、位置を合わせたひさしの写しだけ。ヘッダーは写しを置かず、本物を見せる */
.f5 #intro{animation:o5-out 60ms linear 2.3s both}
.intro-hold .f5 #intro{animation-fill-mode:backwards}
/* ひさしとレールの写しは、本物と同じ位置に（ヘッダーは下の線まで入れて 63px。F4 までは 1px 上にずれていた） */
/* 写しには影を付けない（本物の影と重なって、最後のコマだけ濃くなるため） */
.f5 .i-awn{top:77px;animation:none;filter:none}
.f5 .i-rail{top:63px}
.f5 .o5-shop{position:absolute;left:0;right:0;top:63px;bottom:0;overflow:hidden;z-index:1}
.f5 .o5-shutter{position:absolute;inset:0;background:repeating-linear-gradient(180deg,#fff8e8 0,#f6e7cb 5px,#e6cfab 14px,#cfb48c 19px,#5a3a2c 19px,#5a3a2c 22px);animation:o5-up 760ms cubic-bezier(.6,.02,.2,1) 1.52s both;will-change:translate}
.f5 .o5-hem{position:absolute;left:0;right:0;bottom:0;height:26px;background:linear-gradient(#f6e7cb,#d9bf99);border-top:2.5px solid #5a3a2c}
.f5 .o5-tag{position:absolute;left:50%;top:calc(50% - 30px);width:264px;margin-left:-132px;perspective:900px;transform-origin:50% -64px;animation:o5-sway 800ms var(--spring) 80ms both}
.f5 .o5-str{position:absolute;left:0;bottom:100%;display:block;width:100%;height:auto}
.f5 .o5-flip{position:relative;height:192px;transform-style:preserve-3d;animation:o5-flip 640ms var(--spring) 820ms both}
.f5 .o5-f{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-sizing:border-box;backface-visibility:hidden;border:3px solid var(--wood-l);border-radius:20px;background:linear-gradient(var(--wood-a),var(--wood-b));color:var(--cocoa);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.28)}
.f5 .o5-cup{position:relative;display:grid;place-items:center;width:52px;height:52px;margin-bottom:2px;border:2px solid var(--wood-l);border-radius:50%;background:#fffdf8}
.f5 .o5-cup svg{display:block;width:40px;height:40px}
.f5 .o5-cup .o5-steam{position:absolute;left:50%;bottom:calc(100% - 6px);width:30px;height:22px;margin-left:-15px}
.f5 .o5-b .o5-cup{border-color:#8e2337}
.f5 .o5-f small{font:500 15px/20px var(--f-body);letter-spacing:.22em}
.f5 .o5-f b{font:400 46px/56px var(--f-pop);letter-spacing:.06em}
.f5 .o5-b{transform:rotateX(180deg);border-color:#8e2337;background:linear-gradient(#e2566c,#d8445b);color:#fff;box-shadow:inset 0 0 0 3px rgba(255,255,255,.35),inset 0 -7px 0 #b8334b,0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.28)}
@keyframes o5-sway{from{rotate:-6deg}to{rotate:0deg}}
@keyframes o5-flip{from{transform:rotateX(0)}to{transform:rotateX(180deg)}}
@keyframes o5-up{from{translate:0 0}to{translate:0 -102%}}
@keyframes o5-out{from{opacity:1}to{opacity:0}}
@media (max-width:640px){.f5 .o5-tag{width:216px;margin-left:-108px;top:calc(50% - 60px)}.f5 .o5-flip{height:168px}.f5 .o5-cup{width:44px;height:44px}.f5 .o5-cup svg{width:34px;height:34px}.f5 .o5-f b{font-size:38px;line-height:48px}.f5 .o5-f small{font-size:13px}}
@media (prefers-reduced-motion:reduce){.f5 .o5-shutter,.f5 .o5-tag,.f5 .o5-flip{animation:none}}
`;
const topCSS = `
/* ===== 店先：目の順路を 1 本に。窓のこてつ（いちばん大きい）→ ロゴとひとこと → 主ボタン → 黒板（脇役。道ばたの立て看板） ===== */
.f5 .s5{--g5:max(24px,var(--gut));position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,340px) 304px;column-gap:32px;align-items:end;box-sizing:border-box;max-width:calc(var(--ax) + var(--g5)*2);margin:0 auto;padding:16px var(--g5) 0}
.f5 .s5-win{grid-column:1;grid-row:1;min-width:0}
.f5 .s5-win .win{max-width:none;margin:0}
.f5 .s5-sign{grid-column:2;grid-row:1;align-self:start;justify-self:center;position:relative;width:120px;margin-top:-52px}
.f5 .s5-sign .sign-art{position:static;display:block;width:100%}
.f5 .s5-side{grid-column:2;grid-row:1;align-self:center;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:104px}
.f5 .s5-side .h1wrap{max-width:none;padding:0}
.f5 .s5-side .h1-logo img{width:100%}
.f5 .s5 .catch{max-width:none;margin:16px 4px 24px}
.f5 .s5 .ribbon{margin:0 auto}
.f5 .s5-menu{grid-column:3;grid-row:1;min-width:0}
.f5 .s5-menu .board{max-width:none;margin:0}
.f5 .floor-in{justify-content:center}
@media (max-width:1199px){
.f5 .s5{grid-template-columns:minmax(0,1fr) minmax(0,42%);row-gap:32px}
.f5 .s5-menu{grid-column:1/-1;grid-row:2;width:min(360px,100%);margin:0 auto}
}
@media (max-width:699px){
.f5 .s5{display:flex;flex-direction:column;align-items:center;max-width:560px;padding:44px 16px 0}
.f5 .s5-sign{position:absolute;left:50%;top:-22px;width:64px;margin:0 0 0 -32px}
.f5 .s5-win{order:1;width:100%}
.f5 .s5-side{order:2;width:100%;padding-top:8px}
.f5 .s5-side .h1wrap{width:min(264px,74%)}
.f5 .s5 .catch{margin:8px 4px 12px}
.f5 .s5-menu{order:3;width:min(420px,100%);margin:32px auto 0}
}
`;
const f5bCSS = `
/* ===== 別案 F5b の店先：横長の一枚絵を木の枠に入れて主役に。絵 → ロゴとひとこと → 主ボタン → 黒板の品書き（絵の下の横 1 列） ===== */
.f5b .s5{grid-template-columns:minmax(0,1fr) minmax(0,340px);column-gap:40px;row-gap:24px;align-items:center}
.f5b .s5-art{grid-column:1;grid-row:1;min-width:0;margin:0;padding:12px;background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:20px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.25)}
.f5b .s5-art img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;box-sizing:border-box;border:2px solid var(--cocoa);border-radius:10px}
.f5b .s5-side{padding-top:96px}
.f5b .s5-menu{grid-column:1/-1;grid-row:2;width:auto;margin:0;padding:8px;background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:20px;box-shadow:4px 5px 0 rgba(90,58,44,.3)}
.f5b .s5b-nav{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));background:var(--chalk);border:2px solid var(--cocoa);border-radius:12px;box-shadow:inset 0 0 0 4px var(--chalk),inset 0 0 0 6px rgba(244,241,234,.35)}
.f5b .s5b-row{display:flex;align-items:center;justify-content:center;gap:8px;min-height:60px;padding:0 8px;color:var(--chalk-white);text-decoration:none;font:400 19px/28px var(--f-chalk)}
.f5b .s5b-row .lab{white-space:nowrap;filter:url(#caf-chalk)}
.f5b .s5b-i{position:static;display:block;flex:none;width:26px;height:26px}
.f5b .s5b-row:is(:hover,:focus-visible) .lab{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
.f5b .s5b-row:focus-visible{outline:3px solid #ffc2cc;outline-offset:-6px;border-radius:10px}
@media (max-width:1199px){.f5b .s5{grid-template-columns:minmax(0,1fr) minmax(0,36%);column-gap:24px}.f5b .s5b-nav{grid-template-columns:repeat(3,minmax(0,1fr))}.f5b .s5b-row{min-height:52px}}
@media (max-width:699px){
.f5b .s5{row-gap:0}
.f5b .s5-art{order:1;width:100%;box-sizing:border-box;padding:8px;border-radius:16px}
.f5b .s5-art img{aspect-ratio:4/3;object-position:46% 50%}
.f5b .s5-side{padding-top:12px}
.f5b .s5-menu{width:100%;box-sizing:border-box;margin:24px 0 0}
}
@media (max-width:479px){.f5b .s5b-nav{grid-template-columns:repeat(2,minmax(0,1fr))}.f5b .s5b-row{justify-content:flex-start;gap:6px;min-height:48px;padding:0 8px 0 12px;font-size:15px}.f5b .s5b-i{width:22px;height:22px}}
`;
const menuCSS = `
/* ===== どこにいても開けるメニュー表：画面の端の小さな札（つまみ）から、品書きが横にぱっと出る。画面は覆わない・暗くしない（モーダルではない） ===== */
/* 置き場所 … どの幅でも右上（ヘッダーのボタンがあった所）。札は、字・リンク・ボタンに 1 回も重ならない（tools/f5-menu.mjs が数える）
   1440 以上 … 中身の幅 1200 の外（右の余白）
   1024〜1439 … 中身の幅を、全節そろって札の分（右 16＋札 56＋間 8＝80 → 間隔の段の 96）だけ左右から狭め、空いた右の余白に置く（--gut を 96px に。左右対称のまま）
   1023 以下 … ヘッダーを画面の上に貼り付く細い帯にし、札はその右端に入れる。アーカイブの分類バーは、貼り付くとこの帯の上に重なって入れ替わる（帯は 2 本重ねない）
   「上へもどる」の丸は、品書きの最後の行にまとめた */
.f5 .m5{position:fixed;right:16px;top:5px;z-index:60}
.f5 .m5-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;box-sizing:border-box;width:56px;height:52px;padding:0;border:3px solid var(--cocoa);border-radius:14px;background:var(--milk);color:var(--cocoa);font:700 12px/14px var(--f-body);cursor:pointer;box-shadow:3px 4px 0 var(--cocoa);transition:translate .2s var(--out),box-shadow .2s var(--out)}
.f5 .m5-tab svg{position:static;display:block;width:24px;height:24px}
.f5 .m5-tab:is(:hover,:focus-visible){translate:-1px -2px;box-shadow:4px 6px 0 var(--cocoa)}
.f5 .m5-tab:active{translate:2px 3px;box-shadow:1px 1px 0 var(--cocoa)}
.f5 .m5-tab:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
.f5 .m5-tab[aria-expanded="true"]{background:#ffe9e4}
.f5 .m5-book{position:absolute;right:0;top:calc(100% + 10px);width:288px;max-width:calc(100vw - 24px);max-height:calc(100vh - 84px);max-height:calc(100dvh - 84px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:0 16px 12px;background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:20px;box-shadow:5px 6px 0 rgba(90,58,44,.3);transform-origin:100% 0;animation:m5-in .36s var(--spring) both}
.f5 .m5-book[hidden]{display:none}
@keyframes m5-in{from{opacity:0;scale:.86;rotate:4deg}to{opacity:1;scale:1;rotate:0deg}}
.f5 .m5-t{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 -16px 4px;padding:8px 16px;background:var(--chalk);border-bottom:3px solid var(--cocoa);color:var(--chalk-white);font:400 22px/32px var(--f-chalk);letter-spacing:.24em}
.f5 .m5-t svg{position:static;display:block;width:30px;height:30px}
.f5 .m5-book nav{display:grid}
.f5 .m5-i{display:flex;align-items:center;gap:10px;min-height:48px;box-sizing:border-box;padding:4px 8px;border-bottom:2px dotted rgba(90,58,44,.4);border-radius:8px;color:var(--cocoa);text-decoration:none;font:500 19px/28px var(--f-head);transition:translate .2s var(--out),background-color .2s var(--out)}
.f5 .m5-i::before{content:"";flex:none;width:10px;height:10px;border-radius:50%;background:var(--strawberry)}
.f5 .m5-i:is(:hover,:focus-visible){translate:4px 0;background-color:#ffe9e4}
.f5 .m5-i:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px}
.f5 .m5-sub{display:grid;margin-left:12px;padding-left:8px;border-left:2px dotted rgba(90,58,44,.4)}
.f5 .m5-s{min-height:44px;font-size:16px;line-height:24px}
.f5 .m5-s::before{content:none}
.f5 .m5-s .arc-ic{flex:none}
.f5 .m5-up{border-bottom:0;font-size:15px;line-height:24px}
.f5 .m5-up::before{width:0;height:0;border-radius:0;background:none;border:6px solid transparent;border-top-width:0;border-bottom:9px solid var(--strawberry)}
@media (min-width:1024px) and (max-width:1439px){.f5{--gut:var(--sp-96);--cw:min(1200px,calc(100% - var(--sp-96)*2))}}
@media (max-width:1023px){
.f5 #site-header{position:sticky;top:0;box-sizing:border-box;min-height:var(--hd)}
.f5 .oc-side{z-index:55}
.f5 .oc-board{box-sizing:border-box;min-height:var(--hd);padding-right:var(--sp-64)}
.f5 .m5{right:8px}
.f5 :is(#top,#pick,#archive,#profile,#contact,[data-panel],[data-group]){scroll-margin-top:calc(var(--hd) + 16px)}
/* Tab で動いたフォーカスが帯の下に隠れないよう、押せる物にも同じ余白（帯の中の物は除く。html の scroll-padding にすると、貼り付いた分類バーの中の項目まで押し下げられ、f-contrast.mjs の撮影がずれた） */
.f5 :is(main,footer) :is(a,button,input,summary):not(.oc-side *){scroll-margin-top:calc(var(--hd) + 16px)}
}

@media (prefers-reduced-motion:reduce){.f5 .m5-book{animation:none}.f5 .m5-tab,.f5 .m5-i{transition:none}.f5 .m5-tab:is(:hover,:focus-visible),.f5 .m5-tab:active,.f5 .m5-i:is(:hover,:focus-visible){translate:none}}
`;
const playCSS = `
/* ===== 遊び：表情が変わる（押すまで次の絵は読まない）／動く絵（画面に入っている間だけ動く版に差し替える）／押せる所のカーソルは、こてつの顔 ===== */
.f5 .x5-face{position:absolute;inset:0;z-index:4;display:block;width:100%;height:100%;padding:0;border:0;border-radius:12px;background:none;cursor:pointer}
.f5 .fig .x5-face{inset:2% 14% 0 14%;width:auto;height:auto}
.f5 .x5-face:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}
.f5 img.x5-pop{animation:x5-pop .45s var(--spring) both}
@keyframes x5-pop{from{scale:.95}to{scale:1}}
.f5 .x5-sd img{display:block;width:100%;height:auto;filter:drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(2px 4px 0 rgba(90,58,44,.25))}
.f5 .x5-cry{display:block;width:96px;height:96px;box-sizing:border-box;margin:0 auto 8px;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#ffe9e4}
.f5 .x5-cry img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 0}
@media (hover:hover) and (pointer:fine){.f5 :is(a,button,summary,[role="button"]):not(.gw-b){cursor:url(../img/cur-wink.png) 5 7,pointer;cursor:image-set(url(../img/cur-wink.png) 1x,url(../img/cur-wink-2x.png) 2x) 5 7,pointer}}
/* イラストのカード：制作者名の行を外したので、題の下の余白を整える */
.f5 .gw-it .gw-t{margin-bottom:var(--sp-4)}
/* 案（f10）が使い回すリンクの部品：外へ出るリンクの丸い札（.x5-lk の中に シール＋ .x5-ll）と、中で動く文字リンク（.x5-link）。下線はいつも出す（tools/f4-check.mjs が見る） */
.f5 .x5-lk{display:inline-flex;align-items:center;column-gap:var(--sp-8);min-height:48px;box-sizing:border-box;padding:var(--sp-8) var(--sp-16) var(--sp-8) var(--sp-12);background:#fffdf8;border:2px solid var(--cocoa);border-radius:999px;box-shadow:var(--shs-rest) rgba(90,58,44,.3);color:var(--cocoa);text-decoration:none;font:700 16px/24px var(--f-body);transition:translate .2s var(--out),box-shadow .2s var(--out)}
.f5 .x5-ll{text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2px;text-underline-offset:4px;white-space:nowrap}
.f5 .x5-lk:is(:hover,:focus-visible){translate:-1px -1px;box-shadow:var(--shs-up) rgba(90,58,44,.3)}
.f5 .x5-lk:is(:hover,:focus-visible) .x5-ll{text-decoration-thickness:3px}
.f5 .x5-lk:active{translate:2px 3px;box-shadow:var(--shs-down) rgba(90,58,44,.3)}
.f5 .x5-lk:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
.f5 .x5-link{display:inline-flex;align-items:center;min-height:44px;color:var(--cocoa);font:500 16px/24px var(--f-body);text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2px;text-underline-offset:4px}
.f5 .x5-link:is(:hover,:focus-visible){text-decoration-thickness:3px}
.f5 .x5-link:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px;border-radius:4px}
@media (prefers-reduced-motion:reduce){.f5 .x5-lk{transition:none}.f5 .x5-lk:is(:hover,:focus-visible),.f5 .x5-lk:active{translate:none}}
@media (prefers-reduced-motion:reduce){.f5 img.x5-pop{animation:none}}
`;
const profileCSS = `
.f5 .p5-fr .real-fr img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 0}
.f5 .p5-who{position:relative}
.f5 .p5-lie{right:48px;bottom:calc(100% - 16px);width:128px}
@media (max-width:639px){.f5 .p5-lie{right:0;bottom:calc(100% - 30px);width:72px}}
/* ===== こてつについて：幅いっぱいの段を重ねる。人物（1 枚の紙）→ あゆみ（1 本のひも）→ ハッシュタグ（1 枚の黒板）→ 目標と SNS のリンク（1 枚のクラフト紙） ===== */
.f5 #profile{padding-inline:var(--gut)}
.f5 #profile .hd{margin-bottom:var(--sp-48)}
.f5 .p5{display:flex;flex-direction:column;row-gap:var(--sp-48);max-width:var(--ax);margin:0 auto var(--sp-48)}
.f5 .p5>*{box-sizing:border-box}
.f5 .p5-who{display:grid;grid-template-columns:288px minmax(0,1fr);column-gap:var(--sp-48);align-items:center;padding:var(--sp-24) var(--sp-48);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.f5 .p5-rows{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--sp-48)}
.f5 .p5-r{display:grid;grid-template-columns:7em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:72px;padding:var(--sp-8) 0;box-sizing:border-box;border-bottom:2px dashed rgba(90,58,44,.3)}
.f5 .p5-r:last-child{border-bottom:0}
.f5 .p5-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.f5 .p5-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.f5 .p5-r .lk{min-height:44px}
/* あゆみ：1 本のひもに吊るした 3 枚の写真。写真の右に、いつ・なに */
.f5 .p5-tl{position:relative;list-style:none;margin:0;padding:0 var(--sp-24);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-32)}
.f5 .p5-tl::before{content:"";position:absolute;left:0;right:0;top:5px;border-top:3px solid var(--wood-l);border-radius:3px}
.f5 .p5-ev{position:relative;display:flex;align-items:center;column-gap:var(--sp-24);padding-top:var(--sp-24)}
.f5 .p5-ev::before{content:"";position:absolute;left:68px;top:0;width:14px;height:28px;border:2px solid var(--wood-l);border-radius:4px;background:linear-gradient(var(--wood-a),var(--wood-b));box-shadow:2px 3px 0 rgba(90,58,44,.25);z-index:1}
.f5 .p5-ph{flex:none;display:block;width:152px;aspect-ratio:1;box-sizing:border-box;padding:8px 8px 12px;background:#fff;border:2px solid var(--cocoa);border-radius:var(--r-s);box-shadow:3px 5px 0 rgba(90,58,44,.25)}
.f5 .p5-ph img{display:block;width:100%;height:100%;box-sizing:border-box;object-fit:cover;object-position:50% 12%;border-radius:3px;background:#ffe9e4}
.f5 .p5-ev:nth-child(1) .p5-ph img{object-position:50% 80%}
.f5 .p5-ev:nth-child(odd) .p5-ph{rotate:-2.5deg}
.f5 .p5-ev:nth-child(even) .p5-ph{rotate:2deg}
.f5 .p5-cap{margin:0}
.f5 .p5-cap b{display:block;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.f5 .p5-cap span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
/* ハッシュタグ：店の黒板（店先・PICK UP と同じ文法）。8 つ目のますに、ファンへのひとこと */
.f5 .p5-tags{padding:var(--sp-12);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.f5 .p5-tg{list-style:none;margin:0;padding:var(--sp-8) var(--sp-32);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:var(--sp-32);background:var(--chalk);border:2px solid var(--cocoa);border-radius:var(--r-m);box-shadow:inset 0 0 0 5px var(--chalk),inset 0 0 0 7px rgba(244,241,234,.35)}
.f5 .p5-tg li{padding:var(--sp-12) 0;border-bottom:2px dotted rgba(244,241,234,.45)}
.f5 .p5-tg li:nth-last-child(-n+4){border-bottom:0}
.f5 .p5-tg b{display:block;font:400 20px/28px var(--f-chalk);color:var(--chalk-white);white-space:nowrap;filter:url(#caf-chalk)}
.f5 .p5-tg b span{font:inherit;color:inherit}
.f5 .p5-tg li>span{display:block;font:500 15px/24px var(--f-body);color:var(--chalk-white)}
.f5 .p5-tg .p5-fan{display:flex;align-items:center}
.f5 .p5-fan p{margin:0;font:400 18px/28px var(--f-chalk);color:#ffc2cc;filter:url(#caf-chalk)}
/* 目標と SNS のリンク：クラフト紙 1 枚。リンクの一覧はページの中でここだけ */
.f5 .p5-fans{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);align-items:center;padding:var(--sp-24) var(--sp-48);background-color:var(--latte);background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.f5 .p5-fans::before{content:"";position:absolute;inset:8px;border:2px dashed rgba(90,58,44,.4);border-radius:var(--r-m);pointer-events:none}
.f5 .p5-goal{position:relative}
.f5 .p5-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.f5 .p5-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.f5 .p5-links{position:relative;list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}
.f5 .p5-lk{display:inline-flex;align-items:center;column-gap:var(--sp-8);min-height:48px;box-sizing:border-box;padding:var(--sp-8) var(--sp-16) var(--sp-8) var(--sp-12);background:#fffdf8;border:2px solid var(--cocoa);border-radius:999px;box-shadow:var(--shs-rest) rgba(90,58,44,.3);color:var(--cocoa);text-decoration:none;font:700 16px/24px var(--f-body);transition:translate .2s var(--out),box-shadow .2s var(--out)}
.f5 .p5-ll{text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2px;text-underline-offset:4px;white-space:nowrap}
.f5 .p5-lk:is(:hover,:focus-visible){translate:-1px -1px;box-shadow:var(--shs-up) rgba(90,58,44,.3)}
.f5 .p5-lk:is(:hover,:focus-visible) .p5-ll{text-decoration-thickness:3px}
.f5 .p5-lk:active{translate:2px 3px;box-shadow:var(--shs-down) rgba(90,58,44,.3)}
.f5 .p5-lk:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
/* 1024〜1439 では中身の幅が札の分だけ狭い（--gut 96px）。プロフィールの行を 2 列にすると「、」が行の頭に来るので、1 列にする */
@media (max-width:1439px){.f5 .p5-rows{grid-template-columns:minmax(0,1fr)}.f5 .p5-r{min-height:56px}}
@media (max-width:1099px){
.f5 .p5-who{grid-template-columns:232px minmax(0,1fr);column-gap:var(--sp-32);padding-inline:var(--sp-32)}
.f5 .p5-rows{grid-template-columns:minmax(0,1fr)}
.f5 .p5-r{min-height:56px}
.f5 .p5-tl{padding:0;column-gap:var(--sp-16)}
.f5 .p5-ev{flex-direction:column;row-gap:var(--sp-12)}
.f5 .p5-ev::before{left:50%;margin-left:-7px}
.f5 .p5-cap{text-align:center}
.f5 .p5-tg{grid-template-columns:repeat(2,minmax(0,1fr))}
.f5 .p5-tg li:nth-last-child(-n+4){border-bottom:2px dotted rgba(244,241,234,.45)}
.f5 .p5-tg li:nth-last-child(-n+2){border-bottom:0}
.f5 .p5-fans{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);text-align:center;padding-inline:var(--sp-32)}
}
@media (max-width:639px){
.f5 #profile .hd{margin-bottom:var(--sp-32)}
.f5 .p5{row-gap:var(--sp-32);margin-bottom:var(--sp-32)}
.f5 .p5-who{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-8);padding:var(--sp-16)}
.f5 .p5-fr{width:192px;margin:0 auto}
.f5 .p5-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px;padding:var(--sp-4) 0}
.f5 .p5-r dt{font-size:15px}
.f5 .p5-r dd{font-size:16px}
.f5 .p5-tl{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12)}
.f5 .p5-tl::before{left:39px;right:auto;top:8px;bottom:8px;border-top:0;border-left:3px solid var(--wood-l)}
.f5 .p5-ev{flex-direction:row;column-gap:var(--sp-16);padding-top:0}
.f5 .p5-ev::before{content:none}
.f5 .p5-ph{position:relative;width:80px;padding:4px 4px 8px}
.f5 .p5-cap{text-align:left}
.f5 .p5-cap b{font-size:20px;line-height:28px}
.f5 .p5-tags{padding:var(--sp-8)}
.f5 .p5-tg{grid-template-columns:minmax(0,1fr);padding:var(--sp-4) var(--sp-16)}
.f5 .p5-tg li{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8);padding:var(--sp-8) 0}
.f5 .p5-tg li:nth-last-child(2){border-bottom:2px dotted rgba(244,241,234,.45)}
.f5 .p5-tg b{font-size:19px}
.f5 .p5-tg li>span{flex:none;font-size:14px}
.f5 .p5-fans{padding:var(--sp-24) var(--sp-16)}
.f5 .p5-gt{font-size:20px}
}
@media (max-width:359px){.f5 .p5-tg b{font-size:16px}.f5 .p5-tg li>span{font-size:13px}.f5 .p5-r{grid-template-columns:6em minmax(0,1fr);column-gap:var(--sp-8)}.f5 .p5-r dt{font-size:14px}}
@media (prefers-reduced-motion:reduce){.f5 .p5-lk{transition:none}.f5 .p5-lk:is(:hover,:focus-visible),.f5 .p5-lk:active{translate:none}}
`;
const contactCSS = `
/* ===== お仕事のご依頼：注文票 1 枚（幅いっぱい）。頼めること（3 つ）→ 連絡のしかた → 主ボタン → 実績へ ===== */
.f5 .c5{position:relative;max-width:var(--ax);margin:0 auto;padding-top:var(--sp-64)}
.f5 .c5-sd{position:absolute;left:50%;top:0;z-index:2;display:block;width:112px;translate:-50% 0;pointer-events:none}
.f5 .c5-sd img{display:block;width:100%;height:auto}
.f5 .c5-slip{padding:var(--sp-96) var(--sp-48) var(--sp-24);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3);text-align:center}
.f5 .c5-items{list-style:none;margin:0 auto;padding:var(--sp-8) 0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-4) var(--sp-48);max-width:720px;border-block:2px dashed rgba(90,58,44,.4)}
.f5 .c5-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px}
.f5 .c5-n{font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.f5 .c5-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.f5 .c5-ok svg{display:block;width:100%;height:100%}
.f5 .c5-p{margin:var(--sp-24) 0 var(--sp-16);font:500 17px/28px var(--f-body);color:var(--cocoa)}
.f5 .c5-act,.f5 .c5-sub{margin:0}
.f5 .c5-sub{margin-top:var(--sp-4)}
.f5 .c5-link{display:inline-flex;align-items:center;min-height:44px;color:var(--cocoa);font:500 16px/24px var(--f-body);text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2px;text-underline-offset:4px}
.f5 .c5-link:is(:hover,:focus-visible){text-decoration-thickness:3px}
.f5 .c5-link:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px;border-radius:4px}
@media (max-width:639px){
.f5 .c5-slip{padding:var(--sp-64) var(--sp-16) var(--sp-16)}
.f5 .c5-sd{width:96px}
.f5 .c5-items{column-gap:var(--sp-16)}
.f5 .c5-n{font-size:16px;line-height:24px;white-space:nowrap}
.f5 .c5-ok{width:18px;height:18px}
.f5 .c5-p{margin:var(--sp-16) 0 var(--sp-12);font-size:16px}
}
`;
const footerCSS = `
/* ===== フッター：お見送り。リンクの一覧は置かない（こてつについての 1 か所だけ）。手をふる SD（画面に入っている間だけ動く）→ ひとこと → © ===== */
.f5 footer{padding-bottom:0}
.f5 .r5{display:flex;align-items:center;justify-content:center;column-gap:var(--sp-16);box-sizing:border-box;max-width:calc(var(--ax) + var(--gut)*2);margin:0 auto;padding:var(--sp-24) var(--gut)}
.f5 .r5-sd{position:static;flex:none;display:block;width:80px;pointer-events:none}
.f5 .r5-tx{text-align:left}
.f5 .r5-bye{margin:0;font:400 20px/28px var(--f-pop);color:var(--cream)}
.f5 .r5-c{margin:0;font:500 13px/20px var(--f-body);letter-spacing:.08em;color:var(--cream)}
@media (max-width:479px){.f5 .r5-bye{font-size:16px;line-height:24px}.f5 .r5-sd{width:64px}}
`;


// ============================================================ 1) F4 の出力から、文言・リンク・部品を 1 回だけ抜き出す
// 返す D は「データと部品」。場面の描画（下の f5Scenes や、f10/ の各案）は D だけを見て HTML を組む。文言を打ち直さない（正本は F4 の出力）。
export function f5Read(html, { img, dims, IMG }) {
  const sealPaw = pick(html, /<i class="go go-paw" aria-hidden="true">[\s\S]*?<\/i>/, 'シール（肉球）')[0];
  const sealYt = pick(html, /<i class="go go-yt" aria-hidden="true">[\s\S]*?<\/i>/, 'シール（▶）')[0];
  const NT = '<i class="nt">（新しいタブで開く）</i>';
  const seal = (href) => (/youtube\.com|youtu\.be/.test(href) ? sealYt : sealPaw);
  /** 外へ出るリンク。シールは inner の中に seal(href) で 1 つだけ入れる */
  const ext = (cls, href, inner) => `<a${cls ? ` class="${cls}"` : ''} href="${href}" target="_blank" rel="noopener noreferrer">${inner}${NT}</a>`;
  /** 飾りの絵（読み上げない・押せない・lazy）。sizes は表示幅 */
  const deco = (cls, key, sizes) => `<span class="sc ${cls}" aria-hidden="true">${img(key, { sizes })}</span>`;
  const pawGlyph = pick(sealPaw, /<svg[\s\S]*<\/svg>/, '肉球の絵')[0];
  const srcOf = (key) => pick(img(key, { sizes: '1px' }), /src="([^"]+)"/, key)[1];
  /** 動く絵：出すのはポスター（最初のコマ）。動く版は画面に入ってから読み、5 秒以内（1 周の整数倍）で止めてポスターに戻す（WCAG 2.2.2） */
  const anim = (cls, key, sizes) => {
    const a = dims[key] && dims[key].anim;
    if (!a || !a.file || !a.ms) throw new Error('f5 動く絵ではない: ' + key);
    if (a.ms > 5000) throw new Error(`f5 動く絵 ${key} の 1 周が ${a.ms}ms（5 秒まで）`);
    return deco(cls + ' x5-sd', key, sizes).replace('<img ', `<img data-anim="${IMG}${a.file}" data-ms="${Math.floor(5000 / a.ms) * a.ms}" `);
  };
  /** 表情：押すと次の絵に替わる見えないボタン（絵の上に重ねる）。次の絵は押すまで読まない */
  const faceBtn = (keys) => `<button class="x5-face" type="button" data-faces="${keys.map(srcOf).join(',')}" aria-label="こてつの表情を変える"></button>`;
  const text = (s) => s.replace(/<[^>]+>/g, '');

  const sec = (id, next) => pick(html, new RegExp(`<section id="${id}">[\\s\\S]*?<\\/section>\\s*(?=${next})`), '節 ' + id + '（</section> の直後が次の節のはず）')[0];
  const introS = pick(html, /<div id="intro" aria-hidden="true">[\s\S]*?(?=<button id="intro-skip")/, 'intro')[0];
  const topS = sec('top', '<section id="pick"'), proS = sec('profile', '<section id="contact">'), conS = sec('contact', '</main>');

  // ---- オープニング（ひさしとレールの写し）
  const intro = { awn: pick(introS, /<div class="i-awn">[\s\S]*?<\/div>/, 'ひさしの写し')[0], rail: pick(introS, /<svg class="i-rail"[\s\S]*?<\/svg>/, 'レールの写し')[0] };

  // ---- 店先
  const stage = pick(topS, /<div class="stage">[\s\S]*?(?=<div class="floor">)/, 'stage')[0];
  const win = pick(stage, /<div class="win">[\s\S]*?<\/div>(?=\s*<div class="pots">)/, '窓')[0].replace(/<span class="sc e-sill"[\s\S]*?<\/span>/, '');
  if (/e-sill/.test(win)) throw new Error('f5 窓の SD が残っている');
  const board = pick(stage, /<div class="board">[\s\S]*?<\/nav><\/div>\s*<\/div>/, '黒板')[0];
  const rows = [...board.matchAll(/<a class="row onsvg" data-entry="([a-z]+)" href="(#[a-z]+)" data-overlap-ok>\s*(<svg class="d ri"[\s\S]*?<\/svg>)\s*<span class="rt"><span class="lab" data-entry-label>([\s\S]*?)<\/span><\/span>/g)].map((r) => ({ entry: r[1], href: r[2], icon: r[3], label: r[4] }));
  if (rows.length !== (board.match(/<a class="row /g) || []).length || !rows.length) throw new Error('f5 黒板の行を読み切れていない');
  const ribbon = pick(stage, /<a class="ribbon onsvg"[\s\S]*?<\/a>/, 'リボン')[0];
  const top = {
    head: pick(topS, /^<section id="top">([\s\S]*?)(?=<div class="stage">)/, '店先の頭')[1], // ひさしとレール
    tail: pick(topS, /<div class="floor">[\s\S]*?(?=<\/section>)/, '床')[0].replace(/\s*<span class="fl f-bowl e-bowl" aria-hidden="true"><img [^>]*><\/span>/, ''),
    win, winAlt: pick(win, /<img [^>]*alt="([^"]*)"/, '窓の絵の alt')[1],
    sign: pick(stage, /<div class="sign" data-sway>([\s\S]*?)<\/div>/, '看板')[1],
    catchP: pick(stage, /<p class="catch">[\s\S]*?<\/p>/, 'キャッチ')[0],
    ribbon, follow: pick(ribbon, /href="([^"]+)"/, 'フォローの行き先')[1],
    h1: pick(stage, /<div class="h1wrap">[\s\S]*?<\/h1><\/div>/, 'ロゴ')[0],
    board, rows, boardLabel: pick(board, /<nav class="rows" aria-label="([^"]+)">/, '黒板の名前')[1],
  };
  if (/e-bowl/.test(top.tail)) throw new Error('f5 床の皿が残っている');

  // ---- こてつについて
  const cards = [...proS.matchAll(/<a class="lk-card" href="([^"]+)"[^>]*>[\s\S]*?<span>([\s\S]*?)<\/span><i class="nt">/g)].map((l) => ({ href: l[1], label: l[2].replace(/<wbr>/g, '') }));
  const all = (re, what) => { const m = [...proS.matchAll(re)]; if (!m.length) throw new Error('f5 見つからない: ' + what); return m; };
  const profile = {
    bg: pick(proS, /^<section id="profile">([\s\S]*?)(?=<h2 class="hd">)/, '壁')[1],
    h2: pick(proS, /<h2 class="hd">[\s\S]*?<\/h2>/, '見出し')[0],
    frame: pick(proS, /<div class="frame">[\s\S]*?<\/figure><\/div>\s*<\/div>/, '額')[0],
    rows: all(/<div class="cd-r"><dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g, 'プロフィールの行').map((r) => ({ dt: r[1], dd: r[2].replace(/((?:<\/span>)+)([、。])/g, (x, close, mark) => mark + close) })), // 語のまとまり（.nw＝inline-block）の直後の「、」は、まとまりの中へ入れる（外にあると、その前で折れて行の頭に「、」が来る）
    caps: all(/<figcaption>(<b>[^<]*<\/b><span>[\s\S]*?<\/span>)<\/figcaption>/g, 'あゆみ').map((c) => ({ html: c[1], when: pick(c[1], /<b>([^<]*)<\/b>/, 'あゆみの時期')[1], what: pick(c[1], /<span>([\s\S]*?)<\/span>/, 'あゆみの出来事')[1] })),
    tags: all(/<li class="tg[^"]*">(<b>[\s\S]*?<\/b><span>[\s\S]*?<\/span>)<\/li>/g, 'ハッシュタグ').map((t) => ({ html: t[1] })),
    goalT: pick(proS, /<p class="gl-t">([\s\S]*?)<\/p>/, '目標')[1], goalN: pick(proS, /<p class="gl-n">([\s\S]*?)<\/p>/, '目標の添え書き')[1],
    fan: pick(proS, /<ul class="pawlist"><li>([\s\S]*?)<\/li><\/ul>/, 'ファンへのひとこと')[1],
    // SNS のリンク：イラル様はプロフィールの行（ママ＆パパ）にあるので、ここではくり返さない
    sns: cards.filter((l) => !/iRaruuuu/.test(l.href)),
  };
  if (profile.sns.length !== cards.length - 1 || profile.sns.length < 1) throw new Error('f5 リンクのカードの中のイラル様は 1 つのはず');
  profile.frameAlt = pick(profile.frame, /<img [^>]*alt="([^"]*)"/, '額の絵の alt')[1];

  // ---- お仕事のご依頼（「A・B・C のご依頼は、X の DM から…」を、頼めること（A・B・C）と連絡のしかたに分ける。文言は F4 のまま）
  const lead = pick(text(pick(conS, /<p class="ct-p">([\s\S]*?)<\/p>/, 'ご依頼の文')[1]), /^(.+?)の(ご依頼は、.+)$/, 'ご依頼の文の形');
  const contact = {
    h2: pick(conS, /<h2 class="hd">[\s\S]*?<\/h2>/, '見出し')[0],
    dm: pick(conS, /<a class="btn-dm" href="([^"]+)"/, 'DM のボタン')[1],
    dmLabel: text(pick(conS, /<a class="btn-dm"[^>]*>([\s\S]*?)<i class="nt">/, 'DM のボタンの字')[1]),
    items: lead[1].split('・'), how: lead[2].replace('XのDM', '<span class="nw">XのDM</span>'),
    career: pick(conS, /<a class="ct-link" href="(#[a-z]+)">([^<]+)<\/a>/, '実績へのリンク'),
  };
  contact.career = { href: contact.career[1], label: contact.career[2] };
  if (contact.items.length < 2 || !/XのDM/.test(lead[2])) throw new Error('f5 お仕事のご依頼の文言が変わっている');

  return { img, phrase, seal, sealPaw, sealYt, pawGlyph, NT, ext, deco, anim, faceBtn, srcOf, intro, top, profile, contact };
}

// ============================================================ 2) F5 の場面（節の中身を返す。節のタグと id は f5Build が付ける）
// 札の上の丸い印は、店先に吊るした丸い看板（カップ＋わんこカフェ）と同じ組み合わせ。OPEN の面にだけ湯気（淹れたて）
const introScene = (D) => {
  const cup = (steam) => `<span class="o5-cup">${steam ? '<svg class="o5-steam" viewBox="0 0 30 22" focusable="false"><path d="M9 20C5 15 13 11 9 5M20 20C16 15 24 11 20 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>' : ''}<svg viewBox="0 0 48 48" focusable="false"><use href="#caf-cup-icon" x="0" y="0" width="48" height="48"/></svg></span>`;
  const face = (cls, word) => `<span class="o5-f ${cls}">${cup(cls === 'o5-b')}<small>わんこカフェ</small><b>${word}</b></span>`;
  return `<div class="o5-shop"><div class="o5-shutter"><div class="o5-tag"><svg class="o5-str" viewBox="0 0 264 66" focusable="false"><path d="M44 66L132 8L220 66" fill="none" stroke="#a26f4b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="132" cy="8" r="6.5" fill="#fff" stroke="#5a3a2c" stroke-width="3"/></svg><div class="o5-flip">${face('o5-a', '準備中')}${face('o5-b', 'OPEN')}</div></div><i class="o5-hem"></i></div></div>${D.intro.awn}${D.intro.rail}`;
};
// 店先：窓のこてつ（腰から上に寄せた hero5。押すと表情が替わる）→ ロゴとひとこと → 主ボタン → 黒板
const topScene = (D) => {
  const T = D.top;
  const win = T.win.replace(/<div class="wp fig" style="[^"]*">(<figure[^>]*>)<img [^>]*>(<\/figure>)<\/div>/, (x, a, b) => `<div class="wp fig" style="--x:214;--y:62;--w:352;--h:374">${a}${D.img('hero5', { sizes: '(max-width:699px) 60vw, 360px', alt: T.winAlt, eager: true })}${b}${D.faceBtn(['hero5-wink', 'hero5-doya'])}</div>`);
  if (!/x5-face/.test(win) || !/hero5-/.test(win)) throw new Error('f5 窓の絵と表情のボタン');
  return `${T.head}<div class="s5">\n<div class="s5-sign">${T.sign}</div>\n<div class="s5-win">${win}</div>\n<div class="s5-side">${T.h1}${T.catchP}${T.ribbon}</div>\n<div class="s5-menu">${T.board}</div>\n</div>\n${T.tail}`;
};
// F5b の店先：主役は横長の一枚絵（一枚絵まとめ\cafe_illustration.png＝g-cafe）。黒板は絵の下の横 1 列
const topSceneB = (D) => {
  const T = D.top;
  const nav = `<nav class="s5b-nav" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="s5b-row" data-entry="${r.entry}" href="${r.href}">${r.icon.replace('class="d ri"', 'class="s5b-i"')}<span class="lab" data-entry-label>${r.label.replace(/<wbr>/g, '')}</span></a>`).join('')}</nav>`;
  const art = `<figure class="s5-art">${D.img('g-cafe', { sizes: '(max-width:699px) 100vw, 800px', alt: 'カフェの制服で迎えるこてつ', eager: true })}</figure>`;
  return `${T.head}<div class="s5">\n<div class="s5-sign">${T.sign}</div>\n${art}\n<div class="s5-side">${T.h1}${T.catchP}${T.ribbon}</div>\n<div class="s5-menu">${nav}</div>\n</div>\n${T.tail}`;
};
// こてつについて：人物（1 枚の紙）→ あゆみ（1 本のひも）→ ハッシュタグ（1 枚の黒板）→ 目標と SNS のリンク（1 枚のクラフト紙）
// あゆみの絵。年表の絵は「その時期の姿」という事実になるので、裏づけのある絵だけを姿として出す。
//   2024年1月 いまのモデル … 立ち絵書き出し\01デフォルト_キラキラ.png（フォルダー名とファイル名が「デフォルト」＝いまのモデルの立ち絵）
//   2020年1月・2025年9月 … 当時の姿・新衣装だと裏づけられる絵がない。時期を主張しないスタンプの絵（はじめましての手・投げキッス）にしてある。正しい絵は利用者に確認する。
const profileScene = (D) => {
  const P = D.profile;
  const frame = P.frame.replace(/(<figure class="kv-slot real-fr">)<img [^>]*>(<\/figure>)/, (x, a, b) => a + D.img('profile5', { sizes: '(max-width:639px) 150px, 220px', alt: P.frameAlt }) + b + D.faceBtn(['profile5-wink', 'profile5-kira']));
  if (!/profile5-/.test(frame) || !/x5-face/.test(frame)) throw new Error('f5 額の絵');
  const pics = ['st-hajime', 'tl-model', 'st-kiss'];
  if (P.caps.length !== pics.length) throw new Error(`f5 あゆみ ${P.caps.length} 件に、絵は ${pics.length} 枚`);
  const sizes = '(max-width:639px) 80px, 152px';
  return `${P.bg}${P.h2}
<div class="p5">
<div class="p5-who">${D.anim('p5-lie', 'a-lie', '128px')}
<div class="p5-fr">${frame}</div>
<dl class="p5-rows">${P.rows.map((r) => `<div class="p5-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>
</div>
<ol class="p5-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="p5-ev"><span class="p5-ph" aria-hidden="true">${D.img(pics[i], { sizes })}</span><p class="p5-cap">${c.html}</p></li>`).join('')}</ol>
<div class="p5-tags"><ul class="p5-tg" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="p5-fan"><p>${P.fan}</p></li></ul></div>
<div class="p5-fans"><div class="p5-goal"><p class="p5-gt">${P.goalT}</p><p class="p5-gn">${P.goalN}</p></div>
<ul class="p5-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('p5-lk', l.href, `${D.seal(l.href)}<span class="p5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div>
</div>`;
};
// お仕事のご依頼：注文票 1 枚。頼めること（チェックの付いた一覧。押せる物に見せない）→ 連絡のしかた → 主ボタン → 実績へ
const contactScene = (D) => {
  const C = D.contact;
  const slip = D.phrase(`<ul class="c5-items">${C.items.map((t) => `<li><i class="c5-ok" aria-hidden="true">${D.pawGlyph}</i><span class="c5-n">${t}</span></li>`).join('')}</ul>
<p class="c5-p">${C.how}</p>`);
  return `
  ${C.h2}
<div class="c5">${D.deco('c5-sd', 'p-sign', '112px')}
<div class="c5-slip">
${slip}
<p class="c5-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="c5-sub"><a class="c5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
</div>`;
};
// フッター：お見送りのひとことだけ（リンクの一覧は「こてつについて」の 1 か所）
const footerScene = (D) => `<div class="r5">${D.anim('r5-sd', 'a-bye', '80px')}
<div class="r5-tx"><p class="r5-bye">${D.phrase('またのご来店を、おまちしています')}</p>
<p class="r5-c">© こてつ</p></div>
</div>`;

/** 案（plan）の形：{ scenes:{intro,top,profile,contact[,footer]}, css, js?, links? }。links は 4 場面とフッターに置く外へ出るリンクの内訳 */
const LINKS = { x: 3, iraru: 1, channel: 1, litlink: 1 }; // 店先＝フォロー／SNS のリンク（X・YouTube・リンク集）／プロフィールのイラル様／ご依頼＝DM
export const f5Plan = { scenes: { intro: introScene, top: topScene, profile: profileScene, contact: contactScene, footer: footerScene }, css: introCSS + topCSS + profileCSS + contactCSS, links: LINKS };
export const f5bPlan = { ...f5Plan, scenes: { ...f5Plan.scenes, top: topSceneB }, css: f5Plan.css + f5bCSS };

// ============================================================ 3) 組み立て：場面を id ごと差し替え、共通部分（メニュー・アーカイブ・検索・遊び）を整える
export function f5Build(html, H, plan = f5Plan) {
  const { swap, addCSS, addJS, img, IMG } = H;
  const bodyOf = (h) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  // 外へ出るリンク＝ href が http(s) の <a>。属性の順には頼らない。target="_blank" のないものは決まり違反なので止める
  const extOf = (h) => [...bodyOf(h).matchAll(/<a\b[^>]*>/g)].map((x) => x[0]).filter((t) => /\shref="https?:/.test(t)).map((t) => { if (!/\starget="_blank"/.test(t) || !/\srel="[^"]*noopener/.test(t)) throw new Error('f5: 外へ出るリンクに target="_blank" と rel="noopener" が要る ' + t.slice(0, 120)); return /\shref="([^"]+)"/.exec(t)[1]; });
  const input = html, inputHrefs = new Set(extOf(input));
  const D = f5Read(html, H);
  const S = { ...f5Plan.scenes, ...plan.scenes };
  const out = { intro: S.intro(D), top: S.top(D), profile: S.profile(D), contact: S.contact(D), footer: S.footer(D) };
  for (const [k, v] of Object.entries(out)) if (typeof v !== 'string' || !v.trim()) throw new Error('f5 場面が空: ' + k);

  // ---------------------------------------------------------- 場面の差し替え（境界は次の節の開始タグ）。飛び先になる節には tabindex="-1"（メニューで選んだ後、フォーカスが節に移る）
  html = swap(html, /<div id="intro" aria-hidden="true">[\s\S]*?(?=<button id="intro-skip")/, () => `<div id="intro" aria-hidden="true">${out.intro}</div>\n`, 'intro');
  html = swap(html, /<section id="top">[\s\S]*?<\/section>\s*(?=<section id="pick")/, () => `<section id="top" tabindex="-1">${out.top}</section>\n\n`, 'top');
  html = swap(html, /<section id="profile">[\s\S]*?<\/section>\s*(?=<section id="contact">)/, () => `<section id="profile" tabindex="-1">${out.profile}\n</section>\n`, 'profile');
  html = swap(html, /<section id="contact">[\s\S]*?<\/section>\s*(?=<\/main>)/, () => `<section id="contact" tabindex="-1">${out.contact}\n</section>\n`, 'contact');
  html = swap(html, /<div class="ft-in">[\s\S]*?<\/div>\s*(?=<svg class="fband bot")/, () => out.footer + '\n  ', 'footer');

  // ---------------------------------------------------------- オープニングは読み込みのたびに流す（セッションで 1 回だけにしていた保存をやめる）。?intro=0・#付き・reduced-motion では出さない決まりはそのまま（plan.opReduce の案を除く）
  html = swap(html, /var k='kotetsu-intro-cafe',seen=false;[\s\S]*?try\{sessionStorage\.setItem\(k,'1'\)\}catch\(e\)\{\}\s*/, '', 'intro の保存');
  if (/sessionStorage/.test(html)) throw new Error('f5: sessionStorage が残っている');
  // plan.opReduce（採用 2 案）：動きを減らす設定でもオープニングを流す（利用者の指示 2026-12-02）。スキップ・Esc・クリックで閉じられるのはそのまま
  if (plan.opReduce) {
    html = swap(html, /\|\|\(window\.matchMedia&&matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\)/, '', 'OP を出さない reduced-motion の判定');
    html = swap(html, /@media \(prefers-reduced-motion:reduce\)\{#intro,#intro-skip\{display:none!important\}\}/, '', 'OP を隠す reduced-motion の規則');
    html = swap(html, /(@media \(prefers-reduced-motion:reduce\)\{)\*,\*::before,\*::after\{/, (m, a) => `${a}:not(#intro,#intro *),:not(#intro,#intro *)::before,:not(#intro,#intro *)::after{`, '動きを全部止める規則（#intro を外す）');
  }

  // ---------------------------------------------------------- アーカイブ：面の末尾の「「◯◯」をYouTubeで見る」を外す（出口は小カテゴリーごとの「YouTubeですべて見る」だけ）。数は入力から数える
  const amoreIn = (bodyOf(input).match(/<p class="oc-yt"><a class="amore"/g) || []).length;
  {
    let k = 0;
    html = html.replace(/\s*<p class="oc-yt"><a class="amore"[\s\S]*?<\/a><\/p>/g, () => { k++; return ''; });
    if (!k || k !== amoreIn || /class="amore"/.test(bodyOf(html))) throw new Error(`f5: 面の末尾のリンク ${amoreIn} 本のうち ${k} 本しか外せていない`);
  }

  // ---------------------------------------------------------- メニュー：ヘッダーのボタンと全画面のメニューをやめ、画面の端の札＋横に出る品書きにする。「上へもどる」の丸は品書きの最後の行にまとめる
  const cupIcon = pick(html, /<button id="menu-trigger"[^>]*>(<svg[\s\S]*?<\/svg>)<span>メニュー<\/span><\/button>/, 'メニューのボタン')[1].replace('class="d mt-cup"', 'class="m5-cup"');
  html = swap(html, /\s*<button id="menu-trigger"[\s\S]*?<\/button>/, '', 'ヘッダーのボタン');
  const navIn = pick(html, /<div id="menu-dialog"[^>]*>[\s\S]*?<nav>([\s\S]*?)<\/nav>/, 'メニューの中身')[1];
  const items = navIn.replace(/class="m-item m-s"/g, 'class="m5-i m5-s"').replace(/class="m-item"/g, 'class="m5-i"').replace(/class="m-sub"/g, 'class="m5-sub"').replace(/class="mi-l"/g, 'class="m5-l"');
  if (/class="m-|class="mi-/.test(items) || !(items.match(/<a class="m5-i/g) || []).length) throw new Error('f5: メニューに古いクラスが残っている／項目がない');
  for (const h of items.matchAll(/href="#([a-z-]+)"/g)) if (!new RegExp(`id="${h[1]}"`).test(html)) throw new Error('f5: メニューの行き先がない #' + h[1]);
  // plan.menuFold（採用 2 案）：一番上に TOP を足し、作品アーカイブの中身は押すまで畳む（利用者の指示 2026-12-02）。畳む行はボタン（飛ばない）。品書きを閉じたら畳み直す
  let nav = items;
  if (plan.menuFold) {
    nav = `<a class="m5-i" href="#top"><span class="m5-l">TOP</span></a>` + swap(items, /<a class="m5-i" href="#archive">(<span class="m5-l">[\s\S]*?<\/span>)<\/a><div class="m5-sub">/, (m, lab) => `<button class="m5-i m5-fold" type="button" aria-expanded="false" aria-controls="m5-arc">${lab}<span class="m5-chev" aria-hidden="true"></span></button><div class="m5-sub" id="m5-arc" hidden>`, 'メニューの作品アーカイブ');
    html = addCSS(html, `.f5 .m5-sub[hidden]{display:none}
.f5 .m5-fold{width:100%;margin:0;background:none;border-width:0 0 2px;border-style:dotted;border-color:rgba(90,58,44,.4);text-align:left;cursor:pointer}
.f5 .m5-chev{margin-left:auto;width:8px;height:8px;border:solid currentColor;border-width:0 2.5px 2.5px 0;rotate:45deg;translate:0 -2px;transition:rotate .2s var(--out),translate .2s var(--out)}
.f5 .m5-fold[aria-expanded="true"] .m5-chev{rotate:-135deg;translate:0 2px}
@media (prefers-reduced-motion:reduce){.f5 .m5-chev{transition:none}}`);
  }
  html = swap(html, /<div id="menu-overlay" hidden>[\s\S]*?<\/nav>\s*<svg[^>]*>[\s\S]*?<\/svg>\s*<\/div>\s*<\/div>/, '', '全画面のメニュー');
  html = swap(html, /\s*<a class="e-top" href="#top"[\s\S]*?<\/a>/, '', '上へもどる');
  html = swap(html, /<\/header>/, () => `</header>
<div class="m5"><button id="menu-trigger" class="m5-tab" type="button" aria-expanded="false" aria-controls="menu-book">${cupIcon}<span>メニュー</span></button>
<div id="menu-book" class="m5-book" hidden><p class="m5-t" aria-hidden="true">${cupIcon}<span>MENU</span></p><nav aria-label="メニュー">${nav}<a class="m5-i m5-up" href="#top"><span class="m5-l">上へもどる</span></a></nav></div></div>`, 'メニューの置き場所');
  // モーダルではない：背景を inert にしない・スクロールを止めない。開いたら最初の項目へ、Esc・外側を押す・項目を選ぶ で閉じる。Esc と つまみで閉じたときは、つまみへフォーカスを戻す。項目を選んだら、飛び先の節（tabindex="-1"）へフォーカスを移す
  html = swap(html, /<script>\(\(\)=>\{\s*const trigger=document\.getElementById\('menu-trigger'\),overlay=[\s\S]*?<\/script>/, () => `<script>(()=>{
const t=document.getElementById('menu-trigger'),d=document.getElementById('menu-book');
if(!t||!d)return;
function open(){if(!d.hidden)return;d.hidden=false;t.setAttribute('aria-expanded','true');const f=d.querySelector('a');if(f)f.focus({preventScroll:true})}
const fb=d.querySelector('.m5-fold'),fs=fb&&document.getElementById(fb.getAttribute('aria-controls'));
function fold(o){if(!fs)return;fb.setAttribute('aria-expanded',String(o));fs.hidden=!o}
if(fs)fb.addEventListener('click',()=>fold(fs.hidden));
function close(back){if(d.hidden)return;d.hidden=true;t.setAttribute('aria-expanded','false');fold(false);if(back)t.focus({preventScroll:true})}
t.addEventListener('click',()=>{d.hidden?open():close(true)});
d.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{close(false);const id=a.hash&&a.hash.slice(1);if(id)requestAnimationFrame(()=>{const x=document.getElementById(id);if(x){if(!x.hasAttribute('tabindex'))x.setAttribute('tabindex','-1');x.focus({preventScroll:true})}})}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.hidden){e.preventDefault();close(true)}});
document.addEventListener('pointerdown',e=>{if(!d.hidden&&!d.contains(e.target)&&!t.contains(e.target))close(false)});
d.addEventListener('focusout',e=>{if(!d.hidden&&e.relatedTarget&&!d.contains(e.relatedTarget)&&!t.contains(e.relatedTarget))close(false)});
})();</script>`, 'メニューの動き');

  // ---------------------------------------------------------- イラスト：各カードの制作者名の行（仮の文言）を外す。検索用の data-q からも外す。プロフィールの「ママ＆パパ イラル様」は残す
  {
    let a = 0, q = 0;
    html = html.replace(/<p class="acr">[\s\S]*?<\/p>/g, () => { a++; return ''; });
    html = html.replace(/ 制作者名\(確認中\)(?=")/g, () => { q++; return ''; });
    if (!a || a !== q || /制作者名/.test(bodyOf(html))) throw new Error(`f5: 制作者名の行 ${a}・data-q ${q}（同じ数で、残りなしのはず）`);
  }
  // ---------------------------------------------------------- 検索が 0 件のとき：しょんぼりの顔（立ち絵書き出し\01デフォルト_泣き.png）。隠れている間は読まれない
  html = swap(html, /(<div class="oc-empty" data-empty hidden>)(<p>)/, (x, a, b) => `${a}<span class="x5-cry" aria-hidden="true">${img('face-cry', { sizes: '96px' })}</span>${b}`, '0 件の顔');
  // ---------------------------------------------------------- 遊びの動き
  //   動く絵：画面に 6 割入ったら動く版を読み、data-ms（5 秒以内）たったらポスターに戻す。画面から出ても戻す。reduced-motion に切り替わったら、その場で止める
  //   表情：押すと次の絵。連打したときは最後の 1 回だけを反映し、読めなかったら元の絵のまま
  html = addJS(html, `(()=>{var calm=matchMedia('(prefers-reduced-motion: reduce)');
var an=[].slice.call(document.querySelectorAll('img[data-anim]'));
function stop(i){if(i.dataset.on!=='1')return;i.dataset.on='0';clearTimeout(i._t);i.srcset=i.dataset.poster}
function play(i){if(calm.matches||i.dataset.on==='1')return;if(!i.dataset.poster)i.dataset.poster=i.getAttribute('srcset');i.dataset.on='1';var t=new Image();t.onload=function(){if(i.dataset.on!=='1'||calm.matches)return;i.srcset=i.dataset.anim;i._t=setTimeout(function(){stop(i)},Math.min(5000,+i.dataset.ms||5000))};t.onerror=function(){i.dataset.on='0'};t.src=i.dataset.anim}
if(an.length&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?play(e.target):stop(e.target)})},{threshold:.6});an.forEach(function(i){io.observe(i)});
try{calm.addEventListener('change',function(){if(calm.matches)an.forEach(stop)})}catch(e){}}
[].forEach.call(document.querySelectorAll('.x5-face'),function(b){var img=b.parentElement.querySelector('img'),list=null,k=0,seq=0;if(!img)return;
b.addEventListener('click',function(){if(!list)list=[img.currentSrc||img.src].concat(b.dataset.faces.split(','));var n=(k+1)%list.length,u=list[n],t=new Image(),my=++seq;
t.onload=function(){if(my!==seq)return;k=n;img.removeAttribute('srcset');img.src=u;if(!calm.matches){img.classList.remove('x5-pop');void img.offsetWidth;img.classList.add('x5-pop')}};t.onerror=function(){};t.src=u})});
})();`);
  if (plan.js) html = addJS(html, plan.js);

  // ---------------------------------------------------------- 確かめ（数は決め打ちにしない。入力から数えた値・案の links と比べる）
  const body = bodyOf(html);
  const old = body.match(/class="(?:[^"]* )?(wall|folds|duo|blk|kraft|cboard|lk-grid|lk-card|ct-row|ct-card|receipt|rc-in|rc-links|stage|colL|colM|colR|cta-row|bellbox|menu-trigger|menu-backdrop|menu-close|m-item|e-top)(?: [^"]*)?"/);
  if (old) throw new Error('f5: 古い入れ物が残っている ' + old[0]);
  for (const id of ['intro', 'top', 'pick', 'archive', 'profile', 'contact']) if ((body.match(new RegExp(` id="${id}"`, 'g')) || []).length !== 1) throw new Error('f5: id が 1 つではない #' + id);
  if ((body.match(/<h1[\s>]/g) || []).length !== 1) throw new Error('f5: h1 は 1 つ');
  if ((body.match(/loading="eager"/g) || []).length !== 2) throw new Error('f5: eager は主役の絵とロゴの 2 枚（今 ' + (body.match(/loading="eager"/g) || []).length + '）');
  if (html.includes('$1')) throw new Error('f5: $1 が残っている');
  // 外へ出るリンク：(1) F4 にない行き先を作っていない (2) 場面に置いたリンクの内訳が案の links どおり (3) 場面の外（PICK UP・アーカイブ）は、F4 の数から面の末尾のリンクを引いた数 (4) どれにも「新しいタブで開く」
  const hrefs = extOf(html);
  const stray = hrefs.filter((h) => !inputHrefs.has(h));
  if (stray.length) throw new Error('f5: F4 にない行き先 ' + stray.join(' '));
  const kind = (h) => (/x\.com\/kotetsu_399/.test(h) ? 'x' : /x\.com\/iRaruuuu/.test(h) ? 'iraru' : /youtube\.com\/channel\/[^/"]+$/.test(h) ? 'channel' : /lit\.link/.test(h) ? 'litlink' : 'other');
  const inScenes = Object.values(out).flatMap(extOf), got = {};
  for (const h of inScenes) got[kind(h)] = (got[kind(h)] || 0) + 1;
  const want = plan.links || LINKS, show = (o) => ['x', 'iraru', 'channel', 'litlink', 'other'].map((k) => `${k}:${o[k] || 0}`).join(' ');
  if (show(got) !== show(want)) throw new Error(`f5: 場面に置いた外へ出るリンクの内訳が違う。今 ${show(got)}／案の links ${show(want)}`);
  const kept = (s) => extOf(s).length, pickIn = pick(input, /<section id="pick"[\s\S]*?(?=<section id="archive")/, 'pick')[0], arcIn = pick(input, /<section id="archive"[\s\S]*?(?=<section id="profile">)/, 'archive')[0];
  if (hrefs.length !== inScenes.length + kept(pickIn) + kept(arcIn) - amoreIn) throw new Error(`f5: 外へ出るリンクの数 ${hrefs.length}（場面 ${inScenes.length}＋PICK UP ${kept(pickIn)}＋アーカイブ ${kept(arcIn)}−面の末尾 ${amoreIn} のはず）`);
  if ((body.match(/新しいタブで開く/g) || []).length !== hrefs.length) throw new Error('f5: 「新しいタブで開く」の数が、外へ出るリンクの数と違う');
  return addCSS(html, (baseCSS + menuCSS + playCSS + footerCSS).replaceAll('../img/', IMG) + (plan.css || ''));
}
