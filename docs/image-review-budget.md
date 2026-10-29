# 作業が止まる対策（画像の容量と、応答の無通信タイムアウト）

## 症状
レビューの途中で、次のエラーでターンが止まる。

```
pi-ai request images exceed the 20971520-byte base64 bound; 1 more oldest occurrence(s) must be offloaded.
```

## 原因
DSH の Claude 経路（pi-ai）は、1回のリクエストに含まれる画像の合計を base64 で 20MB までに制限している。超えると古い画像を文字に置き換えて再送するが、置き換えられる画像が残っていないとターンがエラーで終わる。

`artifacts/v20/<案>/renders/` の撮影画像は PNG で1枚 0.3〜1.4MB、全ページの撮影はさらに大きい。5案×数枚を1つの会話で開くと、すぐに 20MB を超えていた。

## 対策
1. **原寸の撮影画像は開かない。** 目視には、縮小した JPEG だけを使う。
   ```sh
   node tools/review-images.mjs            # 5案すべて
   node tools/review-images.mjs zine y2k   # 指定した案だけ
   ```
   - 出力：`artifacts/v20/<案>/review/*.jpg`（幅1100px以下、1枚の高さ1400px以下、品質70）。1枚20〜230KB。全ページの撮影は縦に分割する。
   - 5案の比較シート：`artifacts/v20/_review/sheet-390-hero.jpg` など。5枚を開く代わりに1枚で比べられる。
   - 5案すべての review 画像を合わせても base64 で約6.4MB。以前は原寸 PNG を数枚開くだけで超えていた。
2. **目視は分担する。** Lead（Opus）が開くのは比較シートと要点の数枚だけ。案ごとの細かい確認は、案ごとのサブエージェントが自分の会話の中で行う。サブエージェントの画像は Lead の会話に入らない。
3. **数値で確かめられることは DOM で測る。** 位置、文字の大きさ、改行、余白は playwright の `getBoundingClientRect` などで測る。画像で見るのは、数値では判断できない見た目だけにする。
4. **拡大が必要な場合**は、`page.screenshot({type:'jpeg', quality:70, clip})` で 1100×900px 以下の切り抜きを作って開く。
5. **1つの会話で開く画像は12枚まで**を目安にする。

## 補足：Sonnet サブエージェントは画像を見られない
このプロファイル（`~/.dsh/profiles/web/cordis.yml`）では、`anthropic`（OAuth）経路のモデルに `input: [text, image]` が設定されていない。そのため、workflow で `provider: 'anthropic', model: 'claude-sonnet-5-5'` を指定したサブエージェントは `read_image` が失敗する。Sonnet には DOM の計測で確かめさせ、見た目の確認は Lead（Opus）が縮小 JPEG で行う。Sonnet にも画像を見せたい場合は、画像入力がある `anthropic-api` 経路を使う。この経路には API キーが必要になる。


## 2つ目の原因：応答の無通信タイムアウト（2026-10-28）
### 症状
サブエージェントが1時間たってもファイルを1つも書かない。セッションの記録には次が5回続き、エージェントが終了していた。
```
pi-ai stream idle timeout after 300000ms
```
### 原因
大きなファイルを一度に書く前に、モデルが長く考える。Claude の思考は途中経過が流れてこないため、その間は通信が無い状態になる。DSH はこれを5分（300000ms）で切り、再試行する。5回とも同じところで切れて、エージェントが終了した。
### 対策
1. **DSH の設定**：`~/.dsh/profiles/web/cordis.yml` の `llm-pi-ai` → `providers.anthropic` に `streamIdleTimeoutMs: 1200000`（20分）を足した。元の設定は `cordis.yml.bak-20261028-idle` にある。設定が反映されるのは DSH の再起動後かもしれない。
2. **仕事の分け方**：大きなページを1回で書かせない。
   - 1つの書き込みは約250行までにする。
   - ページを部品のファイル（`parts/symbols-*.mjs`、`css-*.mjs`、`hero.mjs` など）に分ける。
   - 工程を、新しいエージェントに分けて渡す（絵の部品 → ページの組み立て → 検査と修正）。
   - プロンプトに「短く考えて、少しずつ書く」と明記する。
3. **見張り方**：サブエージェントの様子は `~/.dsh/sessions/<作業フォルダ>/<id>/session.v4.jsonl.zstd` で分かる。Node の `zlib.zstdDecompressSync` で展開して `llm/retry` を探すと、止まっている理由が分かる。

## 3つ目の原因：ログインの鍵の取り消し（2026-10-28）
### 症状
ターンが「API key is invalid」で止まる。記録には次が残る。
```
401 authentication_error: OAuth access token has been revoked.
```
### 原因
DSH の Claude 接続（dsh-claude-oauth）は、Claude Code（公式の CLI）とログイン情報を共有している（`~/.claude/.credentials.json`）。

トークンの期限が来ると、動いている Claude Code のどれかが新しいトークンに更新し、古いトークンは取り消される。このとき Claude Code が12個動いていた。更新の瞬間に DSH が古いトークンで送った依頼が、401 で落ちた。2つのログイン情報ファイルは、エラーと同じ 11:51:01〜02 に書き換わっていた。

### 対策
`cordis.yml` の `providers.anthropic` に `retryPolicy` を足し、`AUTH` を再送の対象に入れた。元の設定は `cordis.yml.bak-20261028-auth` にある。

DSH は依頼のたびにトークンを読み直すので、再送すれば新しいトークンで通る。本当に鍵が無効な場合は、5回再送してから止まる（数十秒）。使っていない Claude Code を閉じると、更新の取り合いそのものが減る。