# こてつ HP 叩き台 v3 — Claude版を基準に再構成

2026-10-21。色付きワイヤーフレーム5案です。AI画像生成は使用していません。

## 今回の基準

ユーザー指定の `dsh-session-session-7f4d3a47-e99f-4b54-8f3f-35a069a489c3/session.v4.jsonl` の依頼・最終テキストと、対応する `E:/AI2/Github/neko-hp` のHTML・レンダーを直接確認しました。ユーザーから「Claude版を基準に、今回の案を改善してほしい」と明示されています。

前回v2の課題は、5案とも主に文字と単純な立ち絵枠の違いにとどまり、コンセプトが細部まで通っていなかったことです。今回の再構成では、Claude版の配色をコピーするのではなく、各案の物語に従って画面・文字・案内・小物の形を設計しています。これは制作方針と自己評価であり、ユーザーの最終採用を意味しません。

維持する制約は、ピンク・白・クリーム、肉球・リボン、TOPから各活動への回遊、単体HTMLとPC/SP全体画像、架空の実績・情報を事実扱いしないこと、実際のメディア再生・送信・販売を行わないことです。

## 5案と参照対応

| 案 | 今回の構成 | Claude版から参照した考え方 |
| --- | --- | --- |
| 01 Ribbon Maison / リボンのメゾン | 大きな名前、中央の人物、二重アーチ、左右の案内、リボン、シール。ページ下部もサロンの罫線と額装。 | 01 Gothic Cathedralの中央人物・左右の文字・アーチの構成密度。尖頭アーチや宗教装飾は使わず、クラシカルなサロンへ翻案。 |
| 02 Kotetsu Journal / こてつ・ジャーナル | 誌面を横切る名前、人物との重なり、余白、縦の注記、罫線の目次。下部は雑誌の写真配置。 | 04 Noir Editorialの巨大な文字と人物の重なり、非対称の誌面。 |
| 03 Kotetsu On Air / こてつ・オンエア | クリーム色のテレビ、仮の配信画面、ダイヤル、番組の選択。下部もメディア・週間番組表を中心に配置。 | 05 Midnight Broadcastのテレビを主役にする体験。黒紫ではなくクリームとピンクへ翻案。 |
| 04 Dear Kotetsu / ディア・こてつ | リング手帳、罫線、写真と3コマ、リボン、テープ、メモ、肉球のおたより。 | 03 Jirai Diaryのノートと写真、小物の意味のある重なり。地雷系ではなく、やさしい思い出ノートへ翻案。 |
| 05 Kotetsu Room / こてつのデスクトップ | ピンクのOS、お手紙の窓、人物、プロフィール、活動フォルダー、タスクバー。下部もニュース・ボイス・仕事をウィンドウとして統一。 | 02 Y2K Chrome OSのクローム文字、OS画面、窓の構成。いちごミルク色のお部屋へ翻案。 |

05の内部フォルダ名 `05-milk-tea-room` は既存リンクとの互換性のため保持しています。現在の内容は喫茶室ではなくデスクトップ案です。

## 素材

Claude版04のHTMLに内包された仮人物SVGを、こてつ向けの淡いピンクに変更して配置用素材として使用しています。元の `neko-hp` は読み取り専用で、変更していません。ローカルの参照コピーは `tools/wireframe-portrait.svg`。人物・衣装・髪型は正式設定ではなく、画面にも仮の配置見本と明記しています。

AIの画像生成、外部ストック画像、正式なキャラクター素材は使っていません。テレビ枠、紙、窓、リボンなどは色付きワイヤーフレームの構成要素です。

## 指定GitHub

前回の一次資料確認は [redesign-v2.md](redesign-v2.md) に保持しています。今回も以下をデザイン判断に使用しています。

- [Design Taste](https://github.com/madebymustafa/design-taste): コンセプトごとの明確な設計言語、文字の大小、非対称配置、同じテンプレートの色替えを避ける判断。core / playful-color / editorial-minimal / retro-print本文を確認済み。
- [Superdesign](https://github.com/superdesigndev/superdesign): 単体HTMLで複数の方向を比較する形式と余白の設計。旧IDE拡張は導入していません。
- [UI Layouts](https://github.com/ui-layouts/uilayouts): 選択肢とメディア表示を連動させる構成。全5案の動画カテゴリ切替に翻案。
- [Motion Primitives](https://github.com/ibelick/motion-primitives): 選択に対する短いフィードバックと内容切替。React/Motion依存は追加せず、JS/CSSで実装。
- [Better Design](https://github.com/marvkr/better-design): 公開READMEの情報階層・semantic token・focus・contrastの観点を参照。MCPは未接続で、MCP reviewやprinciple取得を行ったとは扱いません。
- [Canvas UI](https://github.com/DavidHDev/canvas-ui)、[Paper Shaders](https://github.com/paper-design/shaders)、[Cursify](https://github.com/ui-layouts/cursify): 公開READMEを確認済み。静的ラフとスマートフォンでの比較を優先して導入していません。

## ファイルと再生成

- 比較一覧: `index.html` / `roughs.html`
- 各案: `patterns/<案>/index.html`。CSS/JS/SVG内包、直接開けるHTML。
- 構図・固有スタイル: `tools/design_directions.py`
- 共通セクションと生成: `tools/redesign-roughs.py`
- 全ページ画像: `renders/<案>-pc.png` / `renders/<案>-sp.png`
- 直前のv2: `artifacts/before-redesign-v3/`。HTML・画像・ZIP・生成スクリプト・READMEを保存。

再生成は `python tools/redesign-roughs.py`、画像と既存チェックは `npm run test:smoke`、書き出しは `npm run build`。Google Fontsはオンライン依存で、オフラインは代替書体です。

## 検証範囲と未確認

レンダーの結果は `renders/verification.json`、追加の操作・画面幅確認は `artifacts/redesign-v3/runtime-verification.json` に保存します。PC/SPの見た目は `artifacts/redesign-v3/` にまとめます。

正式な人物・ロゴ・動画サムネイルへの差し替え、実サービスの再生・送信・販売、スクリーンリーダーと全面的なWCAG監査は未実施です。GPT-6 Pro相談も、Git管理外かつ相談ゲートが必要とする公開・pushが未承認のため未実施です。
