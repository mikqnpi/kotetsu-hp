# こてつ 公式サイト — 5つのデザイン（v10）

5案を、キャンバス／ドールハウス／折り地図／一日の空／二色刷りの冊子という、それぞれ異なるページ構造へ更新しました。設計は Opus 5.5。変更方針・参照技術は [v10の設計記録](docs/redesign-v10.md) を参照してください。

公開用の比較一覧は `side-by-side.html`、各案は `patterns/`。`npm run build:site` で `site/` に公開用ファイルを生成します（デプロイは別操作）。

```sh
node tools/render-roughs.mjs
node tools/check-interactions.mjs
node tools/check-design.mjs
node tools/check-typography.mjs
node tools/check-intro.mjs
node tools/check-kv.mjs
node tools/check-decor.mjs
node tools/build-overview.mjs
npm run build:site
```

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
