# binary2-site

屋号 **メルーソフト（MeruSoft）** のポートフォリオ兼運営者サイト（Astro の静的サイト）。公開先は https://meru-soft.com/ 。
リポジトリ名の `binary2-site` は旧屋号のなごりで、中身はメルーソフトのサイトです。

## 開発
```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ に出力
```

## 書き換える場所
- `src/site.ts` … ドメイン・連絡先メール・サービス/実績/スキルの文面。サービスの公開URLが決まったら `url` を入れると「サービスサイトへ」ボタンが出ます
- `public/works/` … サービスの画面画像

## アクセス解析（GA4）
1. [Google アナリティクス](https://analytics.google.com/) でプロパティとウェブストリームを作り、測定ID（`G-XXXXXXXXXX`）を控える
2. このリポジトリの Settings → Secrets and variables → Actions → **Variables** に `PUBLIC_GA_ID` として登録し、Actions から再デプロイ
3. 送っているイベント（GA4 の「レポート → エンゲージメント → イベント」で見られる。ラベル別に見るには「管理 → カスタム定義」で `label` をイベントスコープのディメンションに登録）
   - `service_click`：サービスの画像・ボタンのクリック（label＝サービス名）
   - `cta_click`：問い合わせ・相談などのボタン（label＝ボタンの場所）
   - `section_view`：各セクションが半分以上表示された（label＝セクションID）
   - `faq_open`：よくある質問の開閉（label＝質問文）
   - `outbound_click`：外部リンク
   計測したい要素を増やすときは `data-track="イベント名" data-label="ラベル"` を付けるだけ
4. 身内の閲覧は計測しない（`src/components/Analytics.astro`）
   - 運営者・協力者は、自分の端末・ブラウザごとに一度 https://meru-soft.com/internal/ を開く。以後そのブラウザでは GA4 に何も送らない（`?internal=0` で戻す）
   - 自動で動かしたブラウザ（Claude のスクリーンショット・確認で使う Playwright など、`navigator.webdriver` が true）も送らない
   - 計測しないブラウザでも `window.gtag` は空の関数として置くので、各部品の `gtag?.()` はそのままでよい

## 公開
### 本番：Cloudflare Workers（https://meru-soft.com/）
`main` に push すると `.github/workflows/deploy-cloudflare.yml` がビルドし、`wrangler.jsonc` の設定で Cloudflare に公開します（静的ファイルの配信だけで、Worker のコードはなし）。
- 必要な Secrets：`CLOUDFLARE_API_TOKEN`（テンプレート「Cloudflare Workers を編集する」に、ゾーン meru-soft.com の「DNS：編集」を足したもの。独自ドメインの DNS レコードを自動で作るため）、`CLOUDFLARE_ACCOUNT_ID`
- Secrets が未登録のあいだは、ビルドだけして公開しません
- 独自ドメイン（meru-soft.com）は `wrangler.jsonc` の `routes` で自動的につながります（`www.meru-soft.com` も同じ内容を返し、canonical で meru-soft.com にまとめる）
- セキュリティのヘッダーは `public/_headers` で付けます。Worker のコードは置いていません（置くと全リクエストが Worker の回数に数えられ、無料枠を超えるとサイトが止まるため）

## 検索とSNS向けの設定
- `sitemap.xml`（`src/pages/sitemap.xml.ts`）は、`src/data/lab/`・`src/data/tools/`・`src/guides.ts` から自動で作られます。検索に出さないページ（アイデア段階の LP、受付を終えた LP、宣伝をやめたツール）は載せません。`robots.txt` は `public/` にあります
- OGP 画像が無いページは、サイト共通の画像（`public/og/site.png`）になります
- SNSでシェアされたときの画像（OGP画像）は `public/og/` にあります。LP やツールを足したら、次を実行して画像もコミットします
  ```bash
  node --experimental-strip-types scripts/og/build.mjs
  ```
  撮影には Playwright の chrome-headless-shell を使います（無ければ `npx playwright install chromium-headless-shell`）

### 連絡先メール
Cloudflare Email Routing で `contact@meru-soft.com` を個人のメールへ転送し、`src/site.ts` の `email` に入れる（個人アドレスは公開しない）

## 試作（毎日2〜3つ）の作り方

Claude の予約タスク「作る係」「試作係」が、毎晩あわせて2〜3つ、次のどちらかを足して PR を出します。1つの PR は1つの試作だけにします。
判定（伸びたら本作り、伸びなければ一覧から外す）は ops の `strategy/README.md`「成功の基準」です。

| 種類 | 足すファイル（どれも新しいファイルだけ） | 数える GA4 イベント |
|---|---|---|
| 準備中ページ（需要検証ダミー） | `src/data/lab/<slug>.ts`（`kind: 'idea'`。ページは `/lab/<slug>/` に自動でできる） | `lab_signup`（事前登録） |
| 無料ミニツール | `src/data/tools/<slug>.ts` と `src/pages/tools/<slug>.astro`（`ToolFrame` で包む。例：`minpaku-180`） | `tool_use`（計算した。`window.b2ToolUse()` を呼ぶ）、`cta_click`（案内先へのリンク） |

事前登録の動作確認は `@example.com` のアドレスで送る（GA4 の `lab_signup` に数えない。Formspree には届く）。2026-12-15 の `signup-test@example.com` の 1 件は GA4 に残っているので、kyujin-check の事前登録数はこの 1 件を引いて読む。

1件1ファイルにしているのは、同じ夜の試作の PR 同士が同じ配列を書き換えてぶつからないようにするためです。

ミニツールの約束：ブラウザの中だけで計算し、入力を外に送らない（サーバー・AI・個人情報なし）。「参考の計算」と根拠の公的情報を書く。
中身の薄いページを数だけ増やさない（検索エンジンの「大量生成コンテンツ」の扱いになるため）。1つ1つ、実際に使える計算・チェックと「知っておきたいこと」（`notes`）を持たせる。案内のラベルの屋号は `{brand}` と書く（直書きしない）。

**品質チェック**：`npm run check`（ビルド後は `node scripts/check-prototypes.mjs --dist dist`）。根拠に公的機関のページがあるか、`notes` が2つ以上・120字以上か、
`b2ToolUse` を呼ぶか、`fetch`・フォーム・保存・外部スクリプトを使っていないか、準備中ページに必要な項目と「予定」があるかを見ます。PR と公開のたびに Actions でも動きます。

**検索に出すもの**：アイデアの段階の準備中ページ（`kind` が `service` でない `/lab/<slug>/`）は `noindex`。作ってある `service` の LP と一覧は検索に出す。ミニツールは品質チェックを通ったものだけ検索に出し、`closed: true` にしたら `noindex` にします。

**自動マージ**（`.github/workflows/prototype.yml`、初期はオフ）：Variable `AUTO_MERGE_PROTOTYPES` を `true` にすると、試作係の PR（タイトル「feat: 試作 」・ブランチ `claude/`・上の3種類のファイルの追加だけ）が
ビルドと品質チェックを通ったら squash でマージし、公開（`deploy-cloudflare.yml`）まで行います。既存のファイルに触れる PR、「見送り」ラベルの付いた PR は人がマージします。
鍵 `GEMINI_API_KEY` があるときは、下の外部レビューが今のコミットで重大な指摘なし（または「外部レビュー：確認済み」ラベル）であることも条件です。

**根拠リンクの検査**（`scripts/check-links.mjs`）：PR で変わったファイルの外部リンクを実際に開き、404・410 なら検査を落とします（403・5xx・時間切れは「要確認」と表示だけ）。
毎週月曜には全ページを点検し（`.github/workflows/links.yml`）、切れていれば Issue（ラベル `リンク切れ`）を立てます。手元では `node scripts/check-links.mjs <ファイル>`（プロキシ越しの環境では届かないサイトが「要確認」になります）。

**外部レビュー**（`scripts/external-review.mjs`、鍵 `GEMINI_API_KEY` を登録したときだけ動く）：`claude/` ブランチの PR が開いたときと push のたびに、別の会社の AI（Gemini。Google 検索で今の法令を確かめる）が
「法令と一次情報」の観点で差分を読み、PR にコメントします（1つの PR で3回まで）。重大な指摘があると `外部レビュー：要確認` が付き、自動マージしません。
指摘が当たっていれば直して push、当たらなければ根拠を書いて `外部レビュー：確認済み` を付けます。モデルは Variable `EXTERNAL_REVIEW_MODEL`（既定 `gemini-4-hydrogen`）、
費用の目安の単価は `EXTERNAL_REVIEW_PRICE_IN`・`EXTERNAL_REVIEW_PRICE_OUT`（100万トークンあたりのドル）。
