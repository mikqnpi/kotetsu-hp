# F10 実装ブリーフ：全案に共通の決まり（各案のブリーフと一緒に、これを先に読む）

こてつ（赤い髪・茶色のたれ犬耳の子犬系 VTuber）の公式サイト見本。世界観は「わんこカフェ」。同じ世界観のまま、構成と見せ方の違う 10 案を作っている。あなたは 1 案の 4 場面（オープニング・店先・こてつについて・お仕事のご依頼）を実装する。出力・コメント・報告は日本語。コード識別子とパスは原文のまま。**commit・push・依存の追加・インストール・外部への公開はしない。**

## 場所と、書いてよいファイル
- repo：`E:\AI2\Github\kotetsu-hp`。コマンドは repo の直下から。`artifacts/` は git の追跡外。
- **書いてよいのは 2 つだけ**：`artifacts/v24-illust/f10/<id>.mjs` と `artifacts/v24-illust/f10/<id>.assets.json`。
  - コマンドが書き出す物（`img/<id>-*`・`img/dims-<id>.json`・`f10-<id>/index.html`・`renders/_s/<id>…`）は書かれてよい。
  - **触らない**：`build.mjs`・`f5-wanko.mjs`・`f10/shell.mjs`・`f10/build-all.mjs`・`tools/*`・`tools/manifest.json`・`img/dims.json`・ほかの案のファイル・一覧の `index.html`。直したい所があれば、直さずに報告に書く。
- お手本：`f10/madobe.mjs`（案 1。通しで作ってある）と `f10/madobe.assets.json`。殻の説明は `f10/shell.mjs` の頭のコメント。設計の全体は `tools/ux-10.md`。

## 殻の使い方
`f10/<id>.mjs` は `export const plan = { id, name, scenes: { intro(D), top(D), profile(D), contact(D) }, css, js? }` を出す。
- 各 `scenes.*` は節の**中身**の HTML を返す（`<section id="top">` などのタグは殻が付ける）。フッターは共通なので書かない。
- **文言とリンクは `D` から使う。打ち直さない。** 主なもの：
  - 店先：`D.top.h1`（ロゴ。h1 はこれ 1 つ。必ず 1 回だけ使う）、`D.top.catchP`、`D.top.ribbon`（「Xでフォローする」のリボン。クラス `.ribbon` は検査が見るので、これをそのまま置く）、`D.top.rows`（行き先 6 つ `{entry,href,icon,label}`）、`D.top.boardLabel`。
  - 紹介：`D.profile.h2`、`rows[{dt,dd}]`（5 行。dd にイラル様のリンクが入っている。そのまま出す）、`caps[{html,when,what}]`（あゆみ 3 つ）、`tags[{html}]`（7 つ）、`fan`、`goalT`・`goalN`、`sns[{href,label}]`（3 つ）。
  - 依頼：`D.contact.h2`、`items`（3 つ）、`how`、`dm`・`dmLabel`、`career{href,label}`。
- 部品：`D.img(key,{sizes,alt,eager})`、`D.deco(cls,key,sizes)`（飾りの絵。`aria-hidden`・lazy・押せない。CSS で `pointer-events:none` を付ける）、`D.anim(cls,key,sizes)`（動く絵。画面に入ると動き、5 秒以内で止まる）、`D.faceBtn([key…])`（絵の上に重ねる見えないボタン。押すと表情が替わる。親を `position:relative` に）、`D.ext(cls,href,inner)`（外へ出るリンク。inner の中に `D.seal(href)` を 1 つ入れる）、`D.phrase(html)`（文節で折る）、`D.pawGlyph`。
- 使い回すクラス（共通の CSS がある）：`.hd`（見出し。`D.*.h2` に入っている）、`.btn-dm`（主ボタン）、`.x5-lk`＋`.x5-ll`（外へ出る丸い札のリンク）、`.x5-link`（中で動く文字リンク）、`.go`（シール）、`.lk`（プロフィールの中のリンク）。
- **使えないクラス**：F5 の場面のクラス（`o5-`・`s5-`・`p5-`・`c5-`）。殻が止める。自分のクラスは `<id>-` で始める。
- CSS は**すべての規則を `.p-<id>` から始める**（`@media`・`@supports` の中も）。さらに、どのセレクターにも **案のクラス（`.<id>-…`）か、4 場面の id（`#intro`・`#top`・`#profile`・`#contact`）のどれか**を入れる（`.p-<id>` は `<body>` に付くので、それだけだとヘッダーやアーカイブにも届く）。例：`.p-madobe .madobe-win{…}`、`.p-madobe #top{…}`、`.p-madobe #profile .hd{…}`。`.p-<id> .hd{…}` や `.p-<id> .btn-dm{…}` は通らない。`@keyframes` の名前は `<id>-` で始める。殻が確かめて、違えば throw する。
- 色・間隔・字は既存の変数を使う：`--cocoa --milk --cream --strawberry --latte --chalk --chalk-white --wood-a --wood-b --wood-l --wood-s`、間隔 `--sp-4/8/12/16/24/32/48/64/96`（**margin・padding・gap はこの段の値だけ**。`tools/f2-rhythm.mjs` が見る）、角丸 `--r-s/m/l`、影 `--sh-rest --shs-rest`、字 `--f-pop --f-head --f-body --f-chalk`、動き `--spring --out`、紙の繊維 `--fib`、幅 `--ax`（1200px）と `--gut`（左右の余白。1024〜1439 では 96px になる。節の左右の余白は必ず `var(--gut)`）。
- 表情を替える絵（`D.faceBtn`）は、`img` に `aspect-ratio` を決め打ちで付ける（例：`hero5` 系は `600/644`、`profile5` 系は `600/755`。あわせて `object-fit:cover`）。差分の絵は幅が違い、付けないと丸めで高さが 1px 動いて `tools/f5-states.mjs` が NG になる。
- `D.faceBtn([…])` に渡す差分の絵は、**ページのどこでも最初から出している絵と重ねない**（たとえば紹介の主役に `hero5-doya` を出したら、店先の差分に `hero5-doya` を入れない）。重なると「押すまで読まない」が崩れ、`tools/f5-weight.mjs f10-<id>` が NG になる（この検査も回す）。
- 320 では紙の中の幅が 250px を切ると、リボンと主ボタンの字が 2 行に割れる（`tools/f4-linebreak.mjs` が NG）。359px 以下では枠と紙の左右の余白を `--sp-4`〜`--sp-8` に詰める。
- 前の層の規則が残っている所（案 1 で踏んだもの）：`#top{padding-top:104px;background:…}`（ひさしの分。上書きする）、`#intro{animation:io-out … 2.62s}`（自分の `animation` で上書き。`background:none` も）、`#profile`・`#contact` の地の柄（`background` を上書き）、`.h1wrap{max-width;padding}`・`.catch{max-width;margin}`・`.ribbon{margin}`（入れ物に合わせて上書き）。

## 絵（`f10/<id>.assets.json`）
- 形は `tools/manifest.json` と同じ（`images`：`src`・`widths`・`q`・`crop`[左,上,右,下 の割合]・`trim_as`、`anims`：`src`・`fps`・`width`・`q`・`pre`・`t`）。**キーは `<id>-` で始める。** `src` は `C:\Users\mshio\Desktop\kotetsu_sozai` からの相対パス。
- 設計役が初期値を書き、絵も作ってある（`img/<id>-*.webp`）。切り抜きと幅は、元の絵と出来上がりを見て直してよい。既存のキー（`hero5`・`hero5-wink`・`hero5-doya`・`profile5`・`tl-model`・`st-hajime`・`st-kiss`・`p-sign`・`a-lie`・`o-bone` など。`img/dims.json` にある）も使ってよい。
- **使ってよい素材は、各案のブリーフに書いた物と、`tools/assets-10.md` の「使える」の表にある物だけ。** 足したい絵があれば、必ず元の絵を開いて（Read で画像を見る）、赤髪・茶色のたれ犬耳のこてつだと確かめる。ファイル名で選ばない。迷ったら使わない。
- **使ってはいけない**：こてつ以外の人物（銀髪・紫髪の猫耳や狐耳。ファイル名が「こてつ様」でも別キャラの絵がある）、`kota_*`、`gigafile-0517`・`-1002`・`-1026` の中身、水着・下着・胸元など露出の多い絵、R18 寄りのサムネ、SAMPLE の透かし、ChatGPT Image、`wanwan2.jpg`、CMYK、ゲーム衣装の立ち絵、上着なしの立ち絵（おやすみ・眠い・ジャケットOFF・暑い）、髪型の差分（02〜06。利用者の確認待ち）、`1-1.gif`・`1-2.gif`（赤ちゃんの姿）。「ハロウィン」名の 4 点は使わない。
- 年表：2024年1月＝`tl-model` だけが「その時期の姿」。2020年1月と 2025年9月は `st-hajime`・`st-kiss`（時期を主張しない絵）のまま。別の立ち絵や衣装の絵を年表に置かない。
- 作り方：`node artifacts/v24-illust/f10/build-all.mjs <id>`（絵を作り直してページを書く）／`node artifacts/v24-illust/f10/build-all.mjs <id> --no-img`（ページだけ）。ほかの案と同時に回してよい（自分のファイルしか書かない）。

## 守る決まり
- その案の物語（ブリーフの 1 文）が、上から下まで通っていること。小物と紙の使い分けを場面ごとに変えない。
- **中身の幅はページ全体でそろえる**（`max-width:var(--ax)`、節の左右は `var(--gut)`）。急に細い柱にしない。別々の枠を左右に並べて目が左右に飛ぶ形にしない（1 つの枠の中で絵と文を並べるのはよい）。
- **高さ**：店先＋こてつについて＋お仕事のご依頼 の合計が F5 以下（1440＝2850px、1024＝3582px、768＝3572px、390＝3920px）。
- こてつについての順番：人物紹介 → これまでのあゆみ → ハッシュタグ → SNS のリンク（リンクの一覧はここ 1 か所）。最後のリンク集は置かない。
- 外へ出るリンクは 6 つだけ：店先の「Xでフォローする」、プロフィールのイラル様、SNS の 3 つ、ご依頼の「XのDMで連絡する」。増やすと殻が throw する。↗ は使わない。シールは `D.seal(href)`。
- 副ラベルを足さない（見出しと同じ言葉を札でくり返さない）。表記は「子犬系」。イラストに制作者名を書かない。資料にない事実（日付・名前・数字・経歴・値段・営業時間）を作らない。
- 素材は遠慮せず使うが、**1 画面に主役 1 つ**。読む所の上に絵を置かない。動く物は画面内でだけ動かし、同時に動くのは 1 画面に 1 つまで。CSS の動きも 5 秒を超えて自動でくり返さない。`prefers-reduced-motion:reduce` では止める。
- 軽さ：`loading="eager"` は主役の絵 1 枚とロゴの 2 枚だけ（`D.img(key,{eager:true})` は主役の 1 回だけ。ロゴは `D.top.h1` に入っている）。最初の画面の素材の絵は 1440 で 250KB、390（DPR2）で 200KB まで。動く絵は 1 つ 300KB 以内。下まで見て読む素材の絵は 1284KB 以内。`sizes` は表示幅に合わせる。
- オープニング：`#intro` の中の CSS アニメーションがすべて終わると消える（JS は共通）。**全部で 2.5 秒以内**。幕に載る物は幕と一緒に去り、最後のコマが `?intro=0` の店先と同じになること。`.p-<id> #intro{background:none;animation:<id>-out 60ms linear 2.3s both}` を入れる。
- a11y：h1 は 1 つ、見出しの段を飛ばさない（場面の中の小見出しは h3）、押せる所は 44px 以上、コントラスト 4.5:1（絵の上に字を直接置くなら、地に不透明な色を敷く）、キーボードで全部たどれる、フォーカスの輪郭（`outline:3px solid var(--strawberry)`）、飾りは `alt=""`、320〜1440 で横スクロールなし。
- スクロールに合わせた動きは `@supports (animation-timeline:view())` と `@media (prefers-reduced-motion:no-preference)` の中に書き、効かないときは止まった絵で成り立つこと。sticky で場面を止めない（高さが増える）。

## 確かめ方（全部 repo の直下から）
1. `node artifacts/v24-illust/f10/build-all.mjs <id>`
2. `node artifacts/v24-illust/tools/f10-shots.mjs f10-<id> 1440 1024 768 390 320`（場面の画像と、高さ・KB・横スクロール）。画像は `artifacts/v24-illust/renders/_s/f10-<id>-<幅>-fv|top|profile|contact.jpg`。**1440 と 390 の 4 枚ずつを必ず Read で開いて自分の目で見る。** 見て直す、を 2 周する。
3. `node artifacts/v24-illust/tools/f5-intro.mjs 1440 390 --dir f10-<id> --tag <id>`（オープニングのコマ撮り。`renders/_s/<id>-<幅>-op-N.png` を見る）
4. 検査（どれも引数が要る）：`tools/e-check.mjs f10-<id>`、`tools/f3-search-check.mjs f10-<id>`、`tools/f4-check.mjs f10-<id>`、`tools/f4-linebreak.mjs f10-<id>`、`tools/f-contrast.mjs f10-<id>`、`tools/f2-rhythm.mjs f10-<id>`、`tools/lightbox-check.mjs f10-<id>`、`tools/f5-menu.mjs f10-<id>`、`tools/f5-states.mjs f10-<id>`（頭に `node artifacts/v24-illust/` を付ける）。検査を変えない・ゆるめない。通らないときは案を直す。案の構図のせいでどうしても通らない検査があれば、直さずに理由を報告する。
   - `e-check` は `.ribbon` と `.sc`（`D.deco`／`D.anim` の絵）が 1 つ以上あること、1440 で左の余白（x 40〜100）が絵や字でない地面であることを前提にしている。
   - `f5-menu` は、メニューの札が字・リンク・ボタンに重ならないことを見る（1024 以上は右の余白、1023 以下は上の帯）。節の左右の余白を `var(--gut)` にしていれば通る。

## 完了の報告（40 行以内、結論から）
- 物語が通っているか（自分の目で見た感想を 2〜3 行）。等倍で見た幅と場面、見ていない所。
- 数字：3 場面の高さ（1440・390）、最初の画面の KB（1440・390）、下まで見た KB、オープニングの長さと最後のコマの差。
- Checks：コマンドと結果（数字そのまま。NG は理由とともに）。Chrome 以外は未確認、と書く。
- 使った素材（相対パス）と、元の絵を開いて確かめたかどうか。迷って使わなかった絵。
- うまくいかなかった点、設計から変えた点、共通部分に直してほしい点。
- Changed：`f10/<id>.mjs`・`f10/<id>.assets.json`。Rollback：この 2 つと `f10-<id>/`・`img/<id>-*`・`img/dims-<id>.json` を消す。
- 検査が通ることは合格の根拠にしない。合格は画像を見て判断する。
