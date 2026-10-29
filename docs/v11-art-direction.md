# v11 — Opus 5.5 アートディレクション / 実装照合仕様

2026-10-27。設計担当: Claude Opus 5.5 / high（ART-DIRECTION-13）。ユーザーの「1から考え直す」「装飾密度・一貫性・遊び心・デザインの質」を優先する。v10の削ぎ落とす方針は不採用。以下を実装仕様とする。URLのフォルダのみ互換維持し、旧テーマのCSSへ追記せずHTML/CSSを組み直す。

## 共通
- ブランドはピンク・白・クリーム、ローズ/ワイン/キャメル、肉球とリボン。実キャラは赤いボブ・茶色い垂れ耳・黒いブルゾン。既存の顔なしSVGを写真・額・商品カードの仮素材として再利用し、巨大な人物で画面を埋めない。画像生成・外部画像・公開イラスト転用・顔の新規描画はしない。
- KVの枠面積: 1440幅でファーストビュー面積の18%以下、390幅で25%以下。短辺PC160px以上/SP120px以上。プロフィール枠はPC180px/SP140px以上。外形と置き方は各世界の器に従う。
- 本文16px/1.8、重要な和文を読みやすく。小さい文字はインクまたは濃ローズ。英日重複見出し・節番号・「このテーマは…」等の説明で補わない。サンプル・準備中・再生しない/送信しない注記は必要な箇所に残す。
- アンカー: top/news/videos/song/voice/profile/schedule/gallery/works/contact。入口5つはdata-entry="stream|song|voice|profile|works"。通常ナビ併設。見出しまとまりにdata-head。装飾はdata-decorとaria-hidden/pointer-events:none。仕様上の小物にdata-motif="下記の英字名"。
- 動画は大きな16:9枠、archive/song/shortの3タブ（role=tab/tabpanel）。ボイスはデモで音を出さない。フォームは送信しない。プロフィールは9/14、わんとも、イラル様(@iRaruuuu)、目標人数であり実績と混同しない。週間予定はサンプル。
- オープニングは#intro、約2秒、初回のみ、SKIP/クリック/Esc。?intro=0で即バイパス、?intro=holdで残す、hash/reduced-motion時バイパス。CSS主導で必ず閉じる。
- 5案それぞれ単体HTML、inline CSS/SVG+必要な素のJS。新規ライブラリ/WebGL/ビルド方式追加なし。静止・JS無効でも本文を出す。モーションはreduced-motionで止める。装飾の数の機械的下限は設けない。
- 同じ素材背景を3セクション以上続けず、少なくとも2素材でリズムを作る。少なくとも3種類の異なる内容の器を持たせる。同じ白い角丸カード帯の繰り返しは禁止。
- 重ねてよいのは枠の角・外周・文字の背景。本文/フォーム/サムネ文字/入口ラベル/日付時刻を装飾や他文字で覆わない。固定ヘッダーにはアンカー余白を確保。装飾はテキスト用の安全領域の外へ。

## 01 — KOTETSU PAINT Co. / 01-paint-art
### 設計
昔のペンキ缶ラベルと色見本という、ブリキと紙の製品世界。クリーム・ローズ・ワイン・キャメル・銀#D8D2CF、青#5B7FC7を一筋。欧文Bowlby One SC、ロゴLeckerli One、和文Rampart One、本文Zen Kaku Gothic New。
### Hero / 1440
左7列に缶ラベルlabel(約760×520、インク2px+ローズ6px二重罫)。上に銀の楕円のふたlid(760×90)。dripはラベル上端70pxの帯の中に限定。ロゴKotetsu約180px、キャッチ約56px、下端に製品表記風の1行、四隅に肉球の鋲rivet。ラベル右のcameo(楕円220×280)にKV胸像。右5列にchipfan(色見本120×360を5枚、-24〜24°、要は肉球ねじ)。5色はstream rose / song wine / voice pale pink / profile camel / works ink。これが5入口。下端に養生シートdropcloth(約120高)、帆布の質感、肉球跡。背景に青い刷毛筋1本。
### SP
ふた・垂れ・ラベルを縦積み、ロゴ88px。cameo140×180。入口は縦書き色見本5本を1つの短冊に。390では幅66×5、320では56×5の目安。ラベル本文とcameoを重ねない。
### 内容の器
動画=試し塗りボード+テープ/垂れ、タブ3つはチューブ tube-tabs。News=配合伝票の罫線表。歌=3段のペンキ缶棚 can-shelves。Voice=塗った帯の再生バー。Profile=製品仕様書+髪/耳/上着の色見本。Gallery=養生シートにピン留め、Goods=缶ラベルシール。Works/Contact=青罫の複写見積書 estimate。
### 動き
Introはふたが外れ、ローズの幕が下へ拭い取る(約1.6秒)。chipfanがhover/focusで一段開く。クリックが必要な文字は動かしすぎない。
### 合否5項目
1. Heroにlid/label/cameo/chipfan/dropclothが見える。
2. chipfanの指定5色が実際の入口。
3. dripがlabel上端70pxを越えない。
4. 下部にtube-tabsと3段can-shelvesが実在する（角丸箱で代用しない）。
5. 390/320でも縦書き色見本5本が欠けない。

## 02 — KOTETSU-TCHI / こてっち / 02-kennel-room
### 設計
パールピンクの携帯ペット玩具と吊り下げ包装。DotGothic16/Rubik Mono One/M PLUS Rounded 1c。パールピンク、ローズ、銀のグラデ、液晶ミント#DDE8D2、インク。NekoのY2Kの物質感・積層を玩具へ翻案し、OSコピーにはしない。
### Hero / 1440
全体が台紙card(パールピンク紙、網点の放射、四隅斜線)、上中央にhanghole。上全幅に銀のKOTETSU-TCHIロゴ約120px、ゆるい弧。中央blister(約620×680、透明樹脂ハイライトは外周15%だけ)。中にegg(440×520、透明ローズ樹脂+銀縁)、上へchain。lcd(260×220、4px格子)にドット犬小屋と5アイコン、下に銀のabcボタン3つ。右下に付属charcard200×260のKV。左2/右3のcallout(約200×88、Y2Kタイトルバー)を液晶と点線で接続し5入口とする。左上にNEW!星シール160px、左下に「対象年齢 わんとも全員」の注意箱。下部リボンにキャッチ。
### SP
銀ロゴ2行56px、本体260×310。calloutは2列、最後だけ全幅。点線は消すが液晶と同じアイコンを各札へ。NEW!は96pxで空けた右上へ。charcardはSPでも短辺120px以上、主役を奪わない。
### 内容の器
Videos=銀縁LCD player-window+カートリッジtabs。News=受信窓 inbox。Song=イコライザーのplaylist。Voice=メモ装置。Profile=育成status画面(ハート/数値実績はなし)。Goods=pegboard(有孔ボードにフック包装品)、FA=プリクラシート。Works=packback(包装裏の仕様表/バーコード)、Contact=セーブデータ登録窓。
### 動き
LCD起動→電池ゲージ充填→画面が全体へ。A/Bは液晶アイコンを選択、Cで選択入口へ移動。buttonで実装し矢印キー操作も可。
### 合否5項目
1. card/hanghole/blister/egg/lcd/abc/charcardが実在。
2. 5つのcalloutがPCでは点線でつながる。
3. 銀ロゴが全幅で読める。
4. 下部にpegboardの包装品とpackbackがある。
5. A/B/CとTab/矢印キーで選択と移動ができる。

## 03 — こてつ線 / 03-walk-stamp
### 設計
駅名標・路線図・発車標・硬券・駅スタンプの、案内表示の造形密度。白、路線ローズ、支線キャメル、インク。BIZ UDPGothic Bold/Overpass/本文Zen Kaku Gothic New。
### Hero / 1440
上段ekimei(全幅1360×300の白ホーロー板、下にローズ帯、KT01)。中央「こてつ」150px、KOTETSU40px。前後駅は←おはよう / おやすみ→、下にposts2本。中段rosenは太いローズ線と5駅40px丸/KT01〜05/駅名28pxで5入口、タグを乗り換え印に、trainで現在地。下段左led(560×180、インク地に点のマスクのローズ文字、次の配信SAMPLE)、右poster(260×360、アルミ縁のKV)、間にkokken「こてつ→わんとも 9月14日」。下端全幅tenji(キャメル地の点字ブロック)を区切りにも反復。
### SP
駅名標幅358/高さ200程度(320では収める)、こてつ72px。rosenは縦線と高さ56pxの各駅行。led全幅、poster200×280と硬券を横へ（狭ければ券は下へ逃がす）。
### 内容の器
Videos=車両ドア上monitor+「次は」の表示。News=departure発車標一覧。Song=hanging中吊り広告(つり革付き)。Voice=ホームのspeaker/駅メロ枠。Profile=pass定期券(おはよう⇔おやすみ)+駅スタンプ。Schedule=timetable表。Gallery=駅スタンプ帳。Works/Contact=「わんともの窓口」の団体乗車申込書。
### 動き
Intro=パタパタ表示が「わんとも行き」→左右ドアが開く。固定mini-routeの現在駅が表示中セクションに連動(IO)、ナビとしても使う。
### 合否5項目
1. ekimeiに大きな「こてつ」と前後駅がある。
2. rosenの5駅/KT番号が入口。
3. led/poster/kokken/tenjiがある。
4. 下部departure/hanging/timetableがそれぞれの形で見える。
5. SPでrosenが縦になり欠けない。

## 04 — 喫茶こてつ / 04-ohayo-oyasumi
### 設計
おはよう〜おやすみを、モーニング〜閉店の営業時間に翻案する昭和喫茶。Kaisei Decol/Shrikhand/Zen Kaku Gothic New。クリーム、ローズ、ワイン、木#8A5A3A、真鍮#C9A35A。
### Hero / 1440
最上部全幅awning(72px、ローズ/クリーム縞、波の縁)。左5列にワイン板のneon Kotetsu150px、下aboard黒板(キャッチ、OPENおはよう/CLOSEおやすみ)。右7列showcase(760×460、木枠ガラス2段)にsample食品サンプル5皿が5入口: streamモーニング / songローズのクリームソーダ / voiceホットミルク / profile肉球バターのホットケーキ / worksケーキセット。各皿にtent三角札。反射はガラス縁だけ。ケース右上kanban(真鍮名札付き額220×280、KV)。天井pendantランプ2個、下端木カウンター/コースター/シュガーポット。
### SP
awning→幅300程度neon→2/2/1皿の棚→aboard。kanbanは小さな枠として残し、皿/札の文字と重ねない。
### 内容の器
Videos=木箱TV+3つのチャンネルつまみがtabs。News=ギザギザreceipt。Song=点線の品書き付きmenu見開き。Voice=ticket-rail厨房伝票レール。Profile=波コースター+店カード。Schedule=営業カレンダー黒板。Gallery=照明付き額、Goods=マッチ箱。Works=貸切メニュー、Contact=No.0914の伝票フォーム。
### 動き
Intro=neon点灯→肉球紋の暖簾が左右へ。実時刻で看板文言/日よけ/ランプの明るさが朝/昼/夜に変化。?hour=8/22で固定可能。
### 合否5項目
1. awning/neon/aboard/showcase/pendantがある。
2. sample5皿にtentが立ち、実際の入口。
3. 反射が札文字に被らない。
4. 下部receipt/menu/ticket-railが見える。
5. ?hour=8/22で看板文言が変わる。

## 05 — こてうたレコード / 05-wantomo-zine
### 設計
日本盤の帯・ジャケット・ライナーノーツ・値札のレコード屋。Archivo Black/Instrument Serif/Shippori Mincho B1/Zen Kaku Gothic New。段ボールキャメル、ローズ、ワイン、インク盤、クリーム内袋、B面の青。
### Hero / 1440
左6列に-3°のsleeve(600正方形、ローズ地のKOTETSUと飛沫、360正方形のKV写真)。左端obi(110×600、ワイン、縦書き30pxのキャッチとKTR-0914)。右へ半分出るvinyl(直径560、溝、肉球/SIDE A)。右5列にtracklist(和文36px+Instrument Serif斜体)、A1配信/A2歌/A3ボイス/B1プロフィール/B2お仕事が入口。上に推薦盤stickerとdivider、下にcrateとタグ入りspines10本。
### SP
sleeve約300px、盤は右40%出してheroの枠内で裁ち落とす。obi幅56px/縦18px、tracklist全幅、spines一列。重要な字を切らない。
### 内容の器
Videos=listening試聴機+番号ボタン3つがtabs。News=dropcap付き2段ライナーノーツ。Song=crate-jackets木箱のジャケット探索。Voice=cassetteの背を積む(未発売シール)。Profile=credits内袋。Schedule=発売日カード。Gallery=壁のジャケット、Goods=値札付き棚。Works/Contact=reservation予約票。
### 動き
Intro=ジャケットから盤が滑り出て2回転→帯が落ちる。crate-jacketsがhover/focusで持ち上がり、SPはscroll-snapの横列。
### 合否5項目
1. obiの縦書き/sleeve/半分出たvinylがある。
2. A1〜B2が実入口。
3. crateとspines10本がある。
4. 下部listening/cassette/creditsがある。
5. 320幅で盤によるページ全体の横はみ出しがない。

## 実装確認の手順
1. まず共通機能の検査を新しいdata属性へ移し、存在しない旧classを調べて何もせずPASSすることをなくす。旧寸法は上記の新しいKVフレーミングへ置換（ユーザーのゼロベース要件による設計変更であり、故障を隠す閾値緩和ではない）。
2. 静止した1440/390/320のhero・中盤・末尾で上の案別5項目を照合する。装飾を汎用角丸箱で代用、KVだけで画面を埋める、同じ白いカード帯を3連続、読めない文字は不合格。
3. 部品の存在検査に加え実画面を見て、素材・大小・重なり・情報の優先順位を確認する。data-motifを付けるだけでは合格にしない。
4. 機能は8幅×Web/代替フォント、入口5つの重なり/見切れ、見出しと本文の干渉、アンカー、menus/tabs/demoフォーム、intro各条件、reduced-motionを確認。
5. 比較一覧/PC-SP画像/公開用siteを更新。コミット・プッシュ・デプロイは別途明示依頼があるまで行わない。

## 調査と制約
Neko Y2Kとyoshitoの実画面、元の調査・GitHubリポジトリ一覧を読み直した。MotionVideoはカタログの文字情報を確認したのみで個別動画を見たとは扱わない。Motion Primitivesの文字/一度きりの表示、Paper Shadersの素材感はブラウザ標準のCSS/SVG/IOで翻案し、コード複製や新規依存の導入をしない。Paper Shadersの現行ライセンスはApache2.0、Design Taste/Motion PrimitivesはMIT。
