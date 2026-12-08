# こてつ 公式サイト — デザイン見本

## 公式サイト（v25、2026-12-03〜）
B 案（v24 F10 お出迎え3）を公式サイトにしました（[設計](<docs/v25-production-design.md>)）。

| URL | ファイル | 中身 |
|---|---|---|
| `/` | [public/index.html](<public/index.html>) | TOP。お知らせ・PICK UP・最新の配信/動画/ショート（自動）・作品アーカイブ・こてつについて・お仕事のご依頼 |
| `/work/` | [public/work/index.html](<public/work/index.html>) | お仕事のご依頼。依頼できること・料金の目安・これまでの実績・ご依頼の流れ |
| `/samples/` | （`tools/build-site.mjs` が作る） | これまでのデザイン見本。旧 URL（`/v21/`〜`/v24-illust/`）はここへ転送 |

- **`public/` の HTML がそのまま公開される**。`tools/build-site.mjs` は写すだけで書き換えない（MiqEdit は公開中のページと同じ中身のファイルを repo から探すため）。`build.mjs` などのジェネレーターで作り直さない。
- **MiqEdit で直せるもの**：お知らせ（行の追加・削除・並べ替え）、PICK UP と作品アーカイブ（動画の差し替え・題・説明・カードの追加と削除）、イラスト（絵の差し替え・タグ・制作者名と X のリンク。タグに「サムネイル」を追加済み）、こてつについて、料金の目安、実績、依頼ページの「DMに書いていただきたいこと」の項目。依頼ページでは、さらにサンプルボイス（項目の追加・削除・題・説明・ジャケットの絵）、お仕事メニューの 3 区分の行（追加・削除・文字）、声のお仕事・制作と事務のお仕事の実績（作品のカード：絵・リンク・種類・題・ひとこと。文の行：種類・題・期間としたこと）。実績は TOP と `/work/` で共有していて、どちらで直しても両方に入る（TOP は各 3 件）。
- **自動更新**：毎朝 6:00 JST に GitHub Actions（`.github/workflows/update-youtube.yml`）が、こてつちゃんねる・こてつぼいすの新着を `public/index.html` の `<!-- yt:…:start -->`〜`<!-- yt:…:end -->` の間と `public/data/youtube.json` に書く。目印の中は毎朝上書きされるので手で直さない。夜宵こた名義・R18 寄りの題は `tools/youtube-exclude.json` で外す。
  - 使う前に：GitHub の Settings → Actions → General で Workflow permissions を「Read and write」にする。`YT_API_KEY`（任意。neko-hp と同じ手順）を Secrets に入れると、配信アーカイブと動画の見分けが正確になる。
  - **MiqEdit の編集は、始めたその日のうちに公開する**。朝 6 時より前に始めた下書きは、ボットが更新した日に公開を断られ、編集し直しになる。
  - 確認：`node tools/check-youtube.mjs`（ネットワーク不要）。手で取り直す：`node tools/fetch-youtube.mjs`（`--dry-run` で書かずに表示）。
- サンプルボイスは TOP の `#voice`（音声は `public/assets/voice/`、mp3）。題・説明・並びは MiqEdit で直せる。音声ファイルの差し替えは HP_edit_web の改修待ちで、それまではファイルを置いて `src` をコードで直す。
- 依頼ページ（`/work/`）にもサンプルボイスの一覧（`#voice`）がある。TOP の一覧とは同期しない（MiqEdit の一覧の共有は、ページに 1 つだけで、実績が使っている）。TOP は代表の数本、依頼ページは全件を置く。素材が届くまで、依頼ページのお仕事メニューの説明・「声のお仕事の実績」「制作・事務のお仕事の実績」は仮の文（設計 §16）。

## 最新：v23 C「季節の特別メニュー」× 作品アーカイブ（3パターン）
C案の採用と「過去作品・配信・イラスト・活動実績をジャンル別に探せるポートフォリオ兼アーカイブに」という要望で、C のトップ（カフェ）を保ったまま 3 パターン作りました（[設計](<docs/v23-archive-design.md>)、比較ページ [artifacts/v23/index.html](<artifacts/v23/index.html>)）。

| パターン | 探し方 |
|---|---|
| [A メニューブック](<artifacts/v23/menu-a/index.html>) | 冊子のしおり（5 カテゴリーのタブ）＋小カテゴリーの札＋カードの格子 |
| [B ショーケース](<artifacts/v23/case-b/index.html>) | 値札のタブ＋ガラスのショーケース。小カテゴリーごとの棚を横にスワイプ |
| [C オーダー票](<artifacts/v23/order-c/index.html>) | 黒板の品書き（全カテゴリーの目次）＋キーワード検索＋伝票の行 |

- 3つとも 1 ページ（`#music #stream #video #illust #career`、小カテゴリーは `#stream-game` などで直リンク）。作品は押すと YouTube へ。JS なしでも全作品が読めます。
- 作品の追加・更新は [data.mjs](<artifacts/v23/shared/data.mjs>) に 1 行足してビルドするだけ（サムネイルとリンクは動画 ID から自動）。題はすべて実在の動画です。
- 各小カテゴリーは先頭の数本だけを載せ（A・C 4 本、B 6 本）、残りは「〇〇をすべて見る」で YouTube（チャンネルのタブ・チャンネル内検索）へ。本数は出さない。再生リスト＋本数の仕組みは将来用に残してあり、`data.mjs` の `USE_PLAYLISTS` で切り替え（設計 §10）。
- イラストは素材待ちのため見本の枠（「見本」の判・制作者名の欄）。届いたら `img` と `credit` を埋めます。

```sh
node artifacts/v23/<menu-a|case-b|order-c>/build.mjs   # 生成
node artifacts/v23/shared/check.mjs <パターン>          # 検査（過不足・リンク・クレジット・はみ出し・タブ・直リンク・検索・JSなし）
node artifacts/v23/build-index.mjs                     # 比較ページと renders/cover-*.jpg
```

## 最新：v22 わんこカフェ × 作品ショーケース（3パターン）
こてつさんから「⑤わんこカフェが好み。トップはカフェで、各ページでは歌やボイスの作品を大きく、作品の世界観に合わせて見せたい」という要望があり、3パターン作りました（[設計](<docs/v22-cafe-showcase.md>)）。

| パターン | 作品ページの見せ方 |
|---|---|
| A 店内ギャラリー | 店の壁に大きな額。作品の雰囲気で壁紙と額が変わる（可愛い＝ギンガム、カッコいい＝紺と真鍮、シリアス＝ダマスクとろうそく） |
| B 夜のカフェバー | 同じ店の夜。全幅の大きな画面で、雰囲気ごとに照明と窓の外が変わる（夜の部、夜更けの雨） |
| C 季節の特別メニュー | 作品ごとのメニューカード。紙と箔の色で雰囲気を出す |

- 各パターンは **index.html 1 枚**です。トップ（⑤のカフェ）の下に、作品の節 `#song`（歌）・`#voice`（ボイス）・`#drama`（朗読・ボイスドラマ）が縦に並びます。黒板・メニューの「歌」「ボイス」「朗読・ボイスドラマ」は、同じページの節へのアンカーです。別ページ（song.html など）は公開しません。
- 各節は**代表の 1 本だけ**をページの中で再生できます（歌＝おじゃま虫、ボイス＝雨の日、泣いてた犬耳少女を拾ったら…、朗読・ボイスドラマ＝にっこにこで…）。絵は YouTube の実サムネイル（`i.ytimg.com`。代表 3 本とリンク行 5 本の計 8 枚。切り取らず、文字を重ねない。読めないときは下地と作品名）で、押したときだけ `youtube-nocookie.com` の動画を読み込み、同時に再生するのは 1 本です。JS がなければ、絵は YouTube へのリンクになります。そのほかは、各節 最大 2 本の YouTube へのリンク行（行全体がリンク）と、節の最後の「もっと見る」（YouTube チャンネル）だけです。出さない作品のデータは `works.mjs` に残しています。同じ動画が voice と drama にあるものは、朗読・ボイスドラマに集約しています（`artifacts/v22/shared/showcase.mjs`）。
- 作品は、YouTube の本物の題名とリンクです（`artifacts/v22/shared/works.mjs`）。
- 絵は今は仮の絵です。`works.mjs` の各作品に `art: 'art/<id>.webp'` を指定し、画像を `artifacts/v22/<パターン>/art/` に置けば、本物のイラストや MV の静止画に差し替わります。

```sh
node artifacts/v22/<パターン>/build.mjs                  # index.html（トップ＋#song #voice #drama）
node artifacts/v22/shared/check.mjs <パターン>           # ページ全体と 3 つの節（作品の過不足・YouTube リンク・再生枠（押す前は iframe も通信もなし／押した後は 1 本だけ）・キーボード・JSなし）を検査
npm run deploy                                           # 一覧（v22＋v21）を作り直して公開
```

### 公開サイトのビルド入力と自動デプロイの注意
`node tools/build-site.mjs` は次の入力が**すべてあること**を前提にします。これらは**Git に含めます**（clean checkout でも揃う）。足りなければ失敗し、`site/index.html`・`site/pages.html` のローカル `href`/`src` が出力に無いときも失敗します（壊れたサイトを成功にしない）。25 MiB 超のファイルも失敗です。
- `site-overview.html`・`site-pages.html`（`node tools/build-overview-v22.mjs` が生成。Git に含める。一覧に載る案や作品を更新したら、このコマンドで作り直して**同期**してから一緒にコミットする）
- `artifacts/v21/<案>/`・`artifacts/v22/<パターン>/` の `index.html`＋`build.mjs`、`renders/{1440-full,390-full,intro}.jpg`（これらも Git に含める。案や renders を更新したら一覧 HTML と合わせて同期する）
- v24 は採用した 2 案だけを公開する：`artifacts/v24-illust/<f7b-wanko|f10-omukae3>/` の `index.html` と `renders/{1440-full,390-full,intro}.jpg`（`node artifacts/v24-illust/render-full.mjs` で撮る）、それが参照する `artifacts/v24-illust/img/` と `public/assets/works/` の画像（`site/samples/v24-illust/` の同じ場所に写す）。公開の URL は `/samples/v24-illust/<案>/`（2026-12-03 に移した。`/v24/`・`/v24-illust/` は `site/_redirects` で転送）

### MiqEdit で編集する（v24 の 2 案のイラスト）
- A・B の「作品アーカイブ › イラスト」は、タグ（すべて・一枚絵・SDイラスト…）で絞り込める。MiqEdit で、カードのタグの選び直し・カードの複製と削除・絵の差し替え・題の書き換え・タグのボタンの複製（新しいタグ）ができる（宣言は `artifacts/v24-illust/illust-tags.mjs`）
- MiqEdit は、公開中のページと**同じ中身のファイル**を repo から探して直し、絵の置き場は URL のパスから決める。公開の URL（`/v24-illust/…`）と repo のパス（`artifacts/v24-illust/…`）をそろえてあるのはこのため。ずらすと、差し替えた絵が別のフォルダーに入る
- イラストの絵の置き方は sashimi-hp と同じ：カードは `<a href="大きい絵" data-zoom><img src="小さい絵"></a>`、絵は `public/assets/works/`（v25 で `artifacts/v24-illust/assets/works/` から移した。見本のページからは `../assets/works/` で、`build-site.mjs` が公開時に写す）。押すとリンク先の絵を大きく見せる。MiqEdit で差し替えた絵も同じフォルダーに `hp-<16進>-s.webp`（表示）と `hp-<16進>.webp`（リンク先）の組で入り、リンク先も一緒に変わる。最初の 140 枚は `node artifacts/v24-illust/tools/works-seed.mjs` が `img/` の縮小版から同じ組の名前で写したもの
- MiqEdit は `artifacts/v24-illust/<案>/index.html` を直接直す。`build.mjs` で作り直す前に `git pull` すること。作り直しでは、前の出力に MiqEdit の宣言があれば、イラストの段をそのまま引き継ぐ（`--reset-illust` で build.mjs の一覧から作り直す。編集は消える）。イラスト以外の所を MiqEdit で直した分は、作り直すと消える
- A と B は別のページなので、片方で直したタグやカードは、もう片方には入らない

公開は **Cloudflare Pages の Git 連携**が、main への push でビルドして自動で行います。
`.github/workflows/deploy.yml` は Git 連携との二重デプロイを避けるため、push トリガーを外して**手動実行（workflow_dispatch）のみ**にしています。

---

## v21 犬とこてつの居場所の6案
こてつさんの YouTube と X を実際に見て（[研究](<docs/v21-kotetsu-study.md>)）、犬と本人の居場所からテーマを作り直しました。設計は Opus 5.5（[設計指示](<docs/v21-art-direction.md>)）、実装は Sonnet 5.5 と Haiku 5.5、目視レビューは Opus です（[レビュー](<docs/v21-review-round1.md>)）。

| 案 | 見本 |
|---|---|
| ロマンティック（v20 のまま） | [artifacts/v21/romantic](<artifacts/v21/romantic/index.html>) |
| プリクラとデコ | [artifacts/v21/y2k](<artifacts/v21/y2k/index.html>) |
| こてつの犬小屋 | [artifacts/v21/doghouse](<artifacts/v21/doghouse/index.html>) |
| 犬小屋ゲーム部屋 | [artifacts/v21/gameroom](<artifacts/v21/gameroom/index.html>) |
| わんこカフェ こてつ | [artifacts/v21/cafe](<artifacts/v21/cafe/index.html>) |
| こてとお散歩 | [artifacts/v21/walk](<artifacts/v21/walk/index.html>) |

**公開中**：https://kotetsu-hp.pages.dev/ （2026-10-28 更新）

- トップは、以前と同じカード形式の一覧「Six Directions」です。各カードに HTML／PC／SP／OPENING／全ページ のボタンがあります。
  - 生成は [build-overview-v21.mjs](<tools/build-overview-v21.mjs>)。
  - リポジトリ直下の `index.html`・`side-by-side.html`・`roughs.html` も同じものです。
- 各案には、オープニングアニメーション（OP）があります（[設計](<docs/v21-opening.md>)）。
  - 同じタブでは初回だけ流れます。`?intro=1` で何度でも再生できます。
  - スキップのボタン、Esc、画面のクリックで飛ばせます。動きを減らす設定では流れません。
- 更新の手順：`npm run deploy`（一覧を作り直し → `site/` を組み立て → Cloudflare Pages へ上げる）。
  - 前回の5案は、そのときのデプロイの固有URL（https://22aa87ac.kotetsu-hp.pages.dev ）で見られます。

```sh
node tools/check-intro-v21.mjs   # OPの約束（長さ、スキップ、出さない条件、動きの低減）の検査
node tools/export-intro-v21.mjs  # OPのコマ送り画像 → artifacts/v21/<案>/renders/intro.jpg
npm run deploy                   # 公開サイトを更新
```

文言は [v21-copy.md](<docs/v21-copy.md>) のきまりに従います。
- 説明文、見本の注記、補助ラベルは置きません。器の形とレイアウトで伝えます。
- `check.mjs` が、説明の言い回しを検出すると失敗にします。
- `node tools/copy-inventory.mjs <案>` で、ページの全文字を一覧にできます。

比較ページは [artifacts/v21/index.html](<artifacts/v21/index.html>) です。6案のトップを内蔵しています。

- DSH の GUI のプレビュー（インタラクティブ表示）では、ほかのファイルへのリンクを開けません。そのため、比較ページの中のビューアで表示します。
- ブラウザで直接開いた場合は、普通のリンクとして移動します。

各案は**1ページで完結するLP**です（[設計](<docs/v21-onepage.md>)）。配信・歌・ボイス・こてつについて・お仕事の中身は、すべてトップの各セクションにあります。
- 補足の情報は折りたたんでいます。
- 文言はすべて [content.mjs](<artifacts/v21/shared/content.mjs>) にまとめた、本人の YouTube と X で確かめた事実だけです。
- 以前の下層ページ（[v21-inner-pages.md](<docs/v21-inner-pages.md>)）は削除しました。

```sh
node artifacts/v21/<案>/build.mjs          # 生成
node artifacts/v21/shared/check.mjs <案>   # 検査（装飾の数、装飾が文字を覆わないこと、1ページの中身がそろっていることも見る）
node tools/check-linebreaks.mjs            # 守る語（いらっしゃいませ、仔犬系VTuber など）が行の途中で割れていないか
node tools/review-images.mjs               # 目視用の縮小JPEG
node artifacts/v21/build-index.mjs         # 比較ページ
```

作業が止まる問題（画像の容量、応答の無通信タイムアウト）の対策は [docs/image-review-budget.md](<docs/image-review-budget.md>) にあります。

---

## v13 の5つのデザイン

ユーザー指定の [neko-hp / 02 Y2K Chrome OS](https://neko-hp.pages.dev/patterns/02-y2k-chrome-os/) を基準に、Opus 5.5 / high が公開ページの実画像と旧比較を見て5案を再設計しました。全案に精密なクローム・ベベル・格子・硬い影を通し、色替えではなく構図と器を変えています。旧v12の大きな平面装飾と白縁シールは使いません。[調査](<docs/v13-reference-study.md>)・[設計指示](<docs/v13-art-direction.md>)・[最初の品質ゲート](<docs/v13-first-gate.md>)・[検証記録](<docs/v13-verification.md>)を残しています。参考の猫・画像・動画・マスコットは転用していません。

| 案 | 世界と入口 |
| --- | --- |
| [パール・デスクトップ](<patterns/01-paint-art/index.html>) | 明るい真珠のクローム文字、細線の人物、2つのメッセージ窓と5フォルダ |
| [ワイン・ナイトプレイヤー](<patterns/02-kennel-room/index.html>) | 暗いワインとローズゴールド、大型プレイヤーと5トラック |
| [キャンディ・シェル](<patterns/03-walk-stamp/index.html>) | いちご色の半透明端末、ディザの画面、5つのアプリ |
| [ホロ・ディスク](<patterns/04-ohayo-oyasumi/index.html>) | ホログラムのディスク、銀のレリーフ人物、ジュエルケースの5トラック |
| [クローム・ビルボード](<patterns/05-wantomo-zine/index.html>) | 巨大な和文メタリック文字と人物、押し込む5分割タスクバー |

[比較一覧](<side-by-side.html>) と各案は単体HTMLで開けます。フォルダURLは互換維持。正式イラスト・動画等は差し替え前の仮素材です。`npm run build:site` は公開用ファイルを生成するだけで、コミット・プッシュ・デプロイは行いません。

```sh
node tools/render-roughs.mjs
node tools/check-interactions.mjs
node tools/check-design.mjs
node tools/check-typography.mjs
node tools/check-content-layout.mjs
node tools/check-intro.mjs
node tools/check-kv.mjs
node tools/build-overview.mjs
npm run build:site
```

---

## 撮影画像の目視確認（v20以降）
原寸の `renders/*.png` は開かず、`node tools/review-images.mjs` が作る縮小 JPEG（`artifacts/v20/<案>/review/`、比較シートは `artifacts/v20/_review/`）で確認します。理由と手順は [画像レビューの容量ルール](<docs/image-review-budget.md>) にあります。

---

## 以前の仕様記録（v5）

こてつさんの実際のデザイン（赤いボブ、垂れ耳、黒いブルゾンの肉球ワッペン、首輪の肉球チャーム）と、本人の発信から決めた**3つの世界**。どの案も**オープニング演出つき**で、TOPから配信・歌・ボイス・プロフィール・お仕事へ行ける入口を、その世界の形で設計した色付きワイヤーフレームです。画像生成AI・公開済みイラストは使っていません。立ち絵は顔なしの仮シルエット、動画・日付・実績はすべて仮です。

`index.html`（= `roughs.html`）をブラウザーで開くと比較一覧。各案は `patterns/<案>/index.html` の単体HTML（サーバー・ビルド不要）。

| 案 | 世界 | 入口 | オープニング（約2秒） |
| --- | --- | --- | --- |
| 01 Paint Art | 本人のイラストの語彙（赤いペンキ・刷毛・肉球スタンプ・サイン）で描かれる一枚のキャンバス | 5つのペンキ溜まりスタンプ | 刷毛が走る → 肉球スタンプ → サインが書かれる → ペンキが拭い去る |
| 02 Kennel Game Room | 拠点名そのまま「犬小屋ゲーム部屋」の断面図 | 部屋のモノ5つ（TV・レコード・マイク・名札と首輪・バッグ） | ゲーム機の電源ON → 起動画面 → 部屋が現れる |
| 03 Walk & Stamp | #こてとお散歩のスタンプラリー。赤いリボンのリードが5つの立ち寄り先を結ぶ | 散歩マップ上の5スポット | ドッグタグが回って競り上がる → 肉球の火花 → 白く光ってマップ（buchikui のカード演出の直系） |

## 共通の仕様
- 配色は実キャラから導出（ストロベリーローズ／淡ピンク／クリーム／キャメル、本文は温かい黒）。肉球とリボンを使用。
- 動画は大きな16:9枠＋タブ（配信アーカイブ／歌＝こてうた／ショート）。News・Profile・Voice・Schedule・Gallery/Goods・Business・Contact・フッターを掲載。
- **素材の差し替え・追加更新**: 各HTML冒頭に差し替えガイド（`data-slot`、推奨サイズ）。色は `:root` の変数、文言はまとまったブロック。新衣装・記念ボイスなどの「準備中」枠あり。
- オープニング: 初回のみ、SKIP可、`?intro=0` で無効、`?intro=hold` で固定（確認用）。動きを減らす設定・URLにハッシュ付き・2回目以降は出ない。
- 夜宵こた名義・R18系は掲載していません。

## 画像・資料
- **全ページを画像で順に見る: `renders/pages/index.html`**（各案のPC・スマホの全ページを、上から順に区切った画像で閲覧。`renders/pages/<案>/pc-01.jpg …` / `sp-01.jpg …` が実体）
- `renders/<案>-pc.png`（1440幅 全体）、`-sp.png`（390幅 全体）、`-hero.png`（ファーストビュー）、`-intro.jpg`（オープニングのコマ送り）
- `renders/comparison.jpg` 3案のファーストビュー比較、`renders/overview.png` 比較一覧ページ
- `docs/kotetsu-research.md` こてつさんの調査（X・記事から）、`docs/analysis-buchikui.md` 参考サイトの分析、`docs/brief-v5.md` 共通ブリーフ
- 前回（猫耳版・実キャラと異なっていたもの）は `artifacts/v4-cat-set/`、さらに前は `artifacts/before-redesign-v4/`

## 再生成
```sh
node tools/render-roughs.mjs        # 全案（案名を渡すと個別）
node tools/render-intro.mjs <案>    # オープニングのコマ送り
node tools/overview.mjs             # 比較画像
node tools/export-pages.mjs         # 全ページ画像（連番スライス）と閲覧ページ
node tools/check-intro.mjs          # オープニングの自動終了・契約の確認
node tools/check-decor.mjs          # v9 装飾の契約（各セクションの小物数・境目・本文への被り・密度）
```
Google Fonts はオンライン時に読み込み。オフラインでは代替書体になります。
