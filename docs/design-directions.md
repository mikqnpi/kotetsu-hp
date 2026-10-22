# 初回試作の記録・参考リンク

> **形式修正済み**：以下のデザイン案・生成素材の記述は初回試作の履歴です。現行の納品は [README](<../README.md>) と [比較一覧](<../index.html>) を参照してください。現行の5案は前回同様の色付きワイヤーフレームで、AI生成画像は使わず、立ち絵・動画・商品写真をCSS/SVGの仮枠で表しています。下のX投稿リンクと調査記録は参考資料として残しています。

## 共通の設計

- ピンク・白・クリーム、リボンと肉球をブランドの共通要素にする。
- 初めての訪問でも、配信・歌・ボイス・プロフィール・お仕事へTOPから移動できる。
- 動画はサムネイルから選択し、ユーザー操作後にプレイヤーを表示する。
- 全案を同じ内容で比較し、配色だけでなく情報の優先順位とレイアウトを変える。
- 現段階はデザイン比較用。画像・紹介文・動画等は仮素材。実在するこてつさんの公式情報ではない。

## 5案

| 案 | 狙い | 相性のよい活動 |
| --- | --- | --- |
| 01 リボンのアトリエ | クリームの余白と柔らかいピンク、イラスト主体の華やかな入口 | かわいらしさと全活動のバランス |
| 02 雑誌風エディトリアル | 大きな文字、細い罫線、余白、目次のような構成 | 世界観・プロフィール・お仕事 |
| 03 配信チャンネル | 動画を主役にし、見る・聴くをすぐ選べる構成 | 配信・歌・動画 |
| 04 スクラップブック | 紙・メモ・写真を並べた親しみのある構成 | 日常・ファンとの距離感 |
| 05 夜の音楽室 | 夜色に淡いピンク、静かな音楽の世界観 | 歌・ボイス・落ち着いた配信 |

選択後は、例えば「01のヒーロー＋03の動画導線＋02のお仕事紹介」のように組み合わせて本制作へ進められる。

## 参考サイト

- https://yoshito-illustration.com/
  - 大きなイラストと文字、自由に回遊できる入口、作品を主役にした余白を参考にした。
  - 同サイトのイラスト・ロゴ等は流用していない。

## ご指定のX投稿から取得したリンク

元投稿: https://x.com/so_ainsight/status/2111338935742079368

1. Superdesign — https://github.com/superdesigndev/superdesign
2. Better Design — https://github.com/marvkr/better-design
3. Design Taste — https://github.com/madebymustafa/design-taste
4. Canvas UI — https://github.com/DavidHDev/canvas-ui
5. Paper Shaders — https://github.com/paper-design/shaders
6. UI Layouts — https://github.com/ui-layouts/uilayouts
7. Motion Primitives — https://github.com/ibelick/motion-primitives
8. Cursify — https://github.com/ui-layouts/cursify

### 今回使った考え方・見送ったもの

- **Design Taste**: READMEおよびeditorial-minimal / taste-motionを確認。異なるジャンルを意図的に選ぶ、文字の大小と非対称構成、紙色と罫線、控えめな登場アニメーション、reduced-motion対応の考え方を参考にした。コードやスキルのインストールはしていない。
- **Better Design**: READMEの情報階層・意味別デザイントークン・キーボードフォーカス・視認性というチェック観点を参考にした。MCP連携の追加はしていない。
- **Motion Primitives**: React / Motion / Tailwind向けの構成を確認。今回は軽量なVite + vanilla JS構成のため直接導入せず、CSSとブラウザー標準APIで動きを実装。
- Canvas UI / Paper Shaders / Cursifyなどの画面全体・カーソル演出は、読みやすさとモバイル操作を優先して今回の比較版では見送った。
- 外部リポジトリの実装コードは複製していない。

## 素材と本制作時の差し替え

- public/assets/kotetsu-concept.png は今回生成したオリジナルの仮イラスト。こてつさんの実際のキャラクターデザインを再現したものではない。
- 本番用の立ち絵・ロゴ・キービジュアル、YouTube / X / BOOTH等のURL、紹介文、歌動画と配信アーカイブ、ボイス商品、お仕事窓口を確認して差し替える。
- 動画はデザイン用サンプルであり、ご本人の動画ではない。お問い合わせは送信しないデモとして扱う。
