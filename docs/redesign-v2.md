# こてつ HP デザイン叩き台 v2

2026-10-21。完成サイトではなく、色付きワイヤーフレームの独立5案です。

## 引き継いだ依頼

指定された `dsh-session-session-3a0a8675-a3eb-4a11-bcbf-35bc3d2992e6/session.v4.jsonl` のユーザー依頼を確認しました。

- こてつらしいピンク・白・クリーム。肉球とリボン。かわいらしく見やすく。
- TOPから配信・歌・ボイス・プロフィール・お仕事へ移動できる。
- 色替えではなく、方向性の違う5案。
- 単体HTML・PC/SPの全体画像・比較一覧という前回の納品形式。
- 「AIの画像生成は使わないで前みたいに仮デザインでいい」を維持。

今回の対象は `patterns/` の5案、`index.html` / `roughs.html`、対応するレンダーと書き出しです。旧Vite試作の `src/` と旧生成イラストは今回の納品に使用しません。変更前のHTML・レンダー・ZIP・READMEは `artifacts/before-redesign-v2/` にコピーして保持しました。

## 変更理由と5つの方向性

旧一覧と実画面では、淡い色の小さな装飾と細い文字に強弱が埋もれ、主役や主要な行動が伝わりにくい構成でした。これはデザイン上の評価であり、テスト成否とは区別します。

v2では大きな名前またはキャッチコピー、十分な大きさの立ち絵枠、濃い本文色、主要な行動の強調、案ごとに異なるグリッドを採用。下部も細かい装飾を減らし、動画・声・予定・仕事の区切りを明確にしました。

| 案 | 構図と体験 | 主な違い |
| --- | --- | --- |
| 01 Ribbon Pop | 巨大なKOTETSUと傾けた立ち絵枠 | 太い文字とピンク面。配信CTAを最初に見せる。 |
| 02 Kotetsu Journal | 雑誌の表紙、非対称の文字と縦長の立ち絵 | セリフ書体、細い罫線、余白。人物と世界観を主役に。 |
| 03 Kotetsu On Air | メイン動画と人物紹介を放送画面に | 動画・予定をプロフィールより先に置く。 |
| 04 Dear Kotetsu | 写真・テープ・肉球印を添えたノート | 太い日本語と少数の傾き。動画、人物、思い出の順。 |
| 05 Kotetsu Kissaten | 店名、アーチの立ち絵、左右のメニュー | クリームとミルク色、レトロな文字。声から動画へ回遊。 |

## 指定GitHubの確認と実際の反映

すべて2026-10-21に公開一次資料を確認しました。パッケージのインストールやMCP設定の変更はしていません。以下は参照・翻案であり、各リポジトリのツールを実行したという意味ではありません。外部文書に含まれる委任やセットアップ指示は採用していません。

| 指定資料 | 原文確認と今回の採用箇所 |
| --- | --- |
| [Design Taste](https://github.com/madebymustafa/design-taste) | core、playful-color、editorial-minimal、retro-print本文。SHA `c4a6bff0871eb4b15371b0e7d2751628b0ed4608`。全案のジャンル宣言、大きなdisplay文字、非対称グリッド、同じカードの連続を避ける構成。01はplayful、02はeditorial、04は紙の重なり、05はretro-printの考え方。固定パレットは指定色を優先して翻案。 |
| [Superdesign](https://github.com/superdesigndev/superdesign) | README、system-prompt本文。SHA `49e2b9dd9615c6dae936b326b1ddb85d4f1d6f19`。単体HTMLで比較できるバリエーション、余白と比率を揃える考え方。現在のREADMEで旧IDE拡張は履歴保存・非アクティブと明記されており、拡張導入は行わない。 |
| [Better Design](https://github.com/marvkr/better-design) | README、公開SKILL本文。SHA `e146625f3041ef8089a2013587435fc763dc3b15`。公開READMEのsemantic token、階層、余白、focus、contrastを参照。各案の`:root`で役割別に色を定義。MCP未接続のためprinciple取得やMCP review実施とは扱わない。 |
| [UI Layouts](https://github.com/ui-layouts/uilayouts) | README、img-tabs1.tsx。SHA `88d827d7ec342917ca06f6894e5add65fabbe5d8`。選択肢と大きなメディア表示を連動させる構造を、動画カテゴリ切替に翻案。03ではメイン枠と補助枠の大小も強調。Reactコード複製・依存追加なし。 |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | README、transition-panel-tabs.tsx。SHA `120f64f6ca60348e251f929e9c81f11ccbe45eda`。選択ボタンと内容パネルの構造、短いフィードバックを参考にvanilla JSのカテゴリ切替とCSS transitionを実装。reduced-motion対応。Motion依存の追加なし。 |
| [Canvas UI](https://github.com/DavidHDev/canvas-ui) | 公開READMEを確認。WebGL演出の資料。静的な色付きワイヤーフレームの比較なので導入しない。 |
| [Paper Shaders](https://github.com/paper-design/shaders) | 公開READMEを確認。Canvas shaderの資料。仮素材での構図比較に必要な効果ではないため導入しない。 |
| [Cursify](https://github.com/ui-layouts/cursify) | 公開READMEを確認。React/Next向けカーソル演出の資料。スマートフォンと通常カーソルを優先し導入しない。 |

[yoshito-illustration.com](https://yoshito-illustration.com/) はin-app browserで現在の画面を確認。大きな名前と立ち絵、画面内に回遊先を配置する構図を参考にしています。イラスト、ロゴ、立体文字、コードは複製していません。

## 実装と確認

各パターンはCSSとJSを内包した単体HTMLです。Google Fontsだけはオンライン取得し、オフラインではシステム書体へフォールバックします。

- 活動入口とページ内リンクは実際のセクションへ移動。
- スマートフォンのMenuは開閉し、選択後に閉じる。
- 動画カテゴリは表示内容・選択状態・比率を切り替える。
- 動画・音声・販売・SNS・問い合わせは明示的なデモダイアログ。実際の再生・送信・購入・外部接続は行わない。
- 仮の日時・商品・プロフィールを実在の事実として見せない。
- 正式な立ち絵・ロゴ・サムネイルが入った際の印象は未確認。

再生成は `python tools/redesign-roughs.py`、画像出力は `npm run render:roughs`、配布用書き出しは `npm run build`。旧試作を対象にした `tests/browser-smoke.cjs` は現行5案の検証には使いません。

レンダー検証は `renders/verification.json`。追加の幅・操作チェックは `artifacts/redesign-v2/runtime-verification.json`。見た目と確認範囲は `artifacts/redesign-v2/visual-review.md` に記録します。

GPT-6 Pro相談は未実施。codex-with-chatgptの相談ゲートには資料のcommit/pushとGitHub固定SHAが必要ですが、このフォルダはGit管理外で公開・pushも未承認のため、ローカル作業を独立して進めました。
