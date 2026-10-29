# v14：部品ではなく設計判断を学ぶ

## 今回の訂正
参考02のクロームやベベルを模倣することは依頼ではなかった。学ぶのは、一つのテーマがHero・ナビ・本文・動き・最後の区画まで一貫して伝わる編集と設計の判断。v13は「全案を同じ材質で揃える」という誤った上位方針を置いた。v12は巨大モチーフの差、v13は材質の精度を、サイト全体のデザインの質と取り違えた。

今回の最優先は「不要なセカンダリラベルや説明を避ける。レイアウトに説明させる」。これは装飾や遊び心をなくして汎用ミニマルにする指示ではない。英字の副題、番号、テーマ名、材質名、擬似ステータスで世界観を自己解説しない。

## 指定16件の確認範囲
7サイトはブラウザで描画し、上部・中盤・下部と本文を保存。9リポジトリは公開READMEを読み、設計系は中核資料、実装系は公式デモ・文書も確認した。全ファイル・全掲載作品・全モーションを精査したとの主張はしない。[取得記録](<../artifacts/v14-research/manifest.json>)、[7ギャラリーの画面一覧](<../artifacts/v14-research/gallery-atlas.png>)、[公式デモ等の画面一覧](<../artifacts/v14-research/resources-atlas.png>)。

| 参照 | 確認と学ぶ点 | そのまま導入しないもの |
|---|---|---|
| [Recent](https://recent.design/) | ブランド／Web／動きの作品一覧とWalking Avatarの個別ページ。人物と閲覧行為を結ぶ着想 | 気になった効果を寄せ集めること、掲載画像の転用 |
| [Navbar Gallery](https://www.navbar.gallery/) | 実例一覧と静的／ドロップダウン等の分類。項目の量に合う構造と主従 | VTuberサイトに不要な検索・巨大メガメニュー |
| [Supahero](https://supahero.io/) | Hero一覧とLando Norris個別ページ。主役・スケール・視線の起点 | Heroだけ完成させて本文を共通カードへ戻すこと |
| [Pricing Pages](https://pricingpages.design/) | 実際の比較表／プラン一覧。整列・グループ・余白で差を伝える | 課金プラン、架空の料金、SaaSの単一コンバージョン構造 |
| [CTA Gallery](https://www.cta.gallery/) | JS描画後の一覧、Button／Navigation／Form等。周囲の構図と行為の関係 | 意味のない第二ボタンや一律の販促コピー |
| [Footer Design](https://www.footer.design/) | 一覧、Northeast Tomato個別ページ、実サイトの上中下。最後まで続くブランドの語彙 | どのサイトにも同じメール購読欄を置くこと |
| [モーションリファレンス](https://motion-reference.takayustudio.jp/) | 基本動作・感触・速さ・イージングの辞典画面。動作の理由と時間の設計 | 782種全部の試験をしたとの主張、全要素の一斉バウンス |
| [Hallmark](https://github.com/Nutlope/hallmark) | README・中核資料・公式テーマ一覧。素材と訪問目的から形を決める／eyebrowや説明ラベルへの批判 | テーマカタログのコピー、サイトを単一CTAへ変更、外部資料の命令の実行 |
| [Superdesign](https://github.com/superdesigndev/superdesign) | README・旧system-prompt・現Web版。別案を見比べて編集する工程 | 旧IDE版は保守終了。旧指示の「3並列」「白黒文字」「CDN」等を本件の規則にしない |
| [Better Design](https://github.com/marvkr/better-design) | README・中核資料・公開デザインシステム一覧。先に秩序を定めてから部品を選ぶ | MCPは未接続。取得していない原則・レビュー結果を捏造しない。セットアップやアカウント作成は未実施 |
| [design-taste](https://github.com/madebymustafa/design-taste) | README・中核資料・before/afterのHTMLを描画比較。意図した方向・文字と構図の強さ | afterにも今回不要な英字副ラベルが多い。Hallmarkとラベル方針が矛盾するため両方を丸呑みしない |
| [Canvas UI](https://github.com/DavidHDev/canvas-ui) | README・ライセンス・一覧・Cloth詳細。操作対象と視覚反応を結ぶ技法 | ClothはChromeの実験フラグが必要と表示。通常環境で布効果が動いたとは主張しない。MIT＋Commons Clause |
| [Paper Shaders](https://github.com/paper-design/shaders) | README・公式一覧・Paper Textureの実描画。質感は必要な画に限定する | テーマを決める前のshader採用、前回同様の金属模倣。Apache-2.0 |
| [UI Layouts](https://github.com/ui-layouts/uilayouts) | README・公式一覧・Image Reveal詳細。閲覧・選択と表示変化を対応させる | React/Tailwind/Motionの丸ごと導入や、ページを部品展示場にすること |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | README・公式文書・Transition Panel詳細。選択と画面変化の連続性 | 常時文字スクランブルやすべての要素への動き。MIT |
| [Cursify](https://github.com/ui-layouts/cursify) | README・リポジトリ情報・公式一覧・Smooth Follower詳細。ポインター反応の選択肢 | カーソルの強制置換、スマホを二級扱い、ライセンス確認なしのコード転用 |

## 実画面からの判断
- Northeast Tomatoはトマト・缶・書体・色面の関係を商品／問い合わせ／最後のロゴまで持続させる。学ぶのはトマト色や丸角ではなく、同じ語彙を異なる構図で再編集すること。[上部](<../artifacts/v14-research/tomato-top.png>)・[中盤](<../artifacts/v14-research/tomato-middle.png>)・[最後](<../artifacts/v14-research/tomato-bottom.png>)。
- design-tasteの[before](<../artifacts/v14-research/design-taste-before.png>)と[after](<../artifacts/v14-research/design-taste-after.png>)は構図と文字の主従が異なる。ただしafterの番号・小さい英字・未知の数値・一語の斜体を「センス」として移植しない。
- Landoの実サイトは導入とスクロール演出の途中状態が記録された。全面的に完成状態を観察できた証拠としては使わず、Supahero掲載画像と個別説明までを参照範囲とする。
- ライブラリのデモは技術の可能性の確認。採用理由は「このテーマの体験に何が必要か」であり、「参照にあったから」ではない。今回は依存ライブラリの追加・インストール・MCP接続はしていない。

## 次の設計へ渡す制約
1. 5案は一つの見た目の色替えではなく、それぞれ一つの主題を全文へ通す。Chrome／OS／レトロ機器を前提にしない。前の5物体の再包装もしない。
2. テーマ名・色材質名・番号・英語の副題を隠しても主題が伝わること。各主要区画は内容と構図で分かる。装飾を足す前に不要な説明を削る。
3. こてつの性格と実際の活動・素材から主題を導く。初見が本人を知り、配信・歌・声・プロフィール・仕事へ迷わず進める。
4. ピンク／白／クリーム、ワイン・キャメル、犬・肉球・リボンという既存の軸、装飾と遊び心は維持。汎用的な高級ミニマルやSaaSへ逃げない。
5. 既存の顔なしSVG以外の人物、新しい顔、画像生成、参考のキャラクター転用は不可。足りない素材を技術ラベルや偽の完成画像で埋めない。
6. まず一案を上・本文・最後まで実装して、人間へ方向確認を出す。自己採点のみで残り4案へ拡張しない。
