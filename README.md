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

## 公開
### 本番：Cloudflare Workers（https://meru-soft.com/）
`main` に push すると `.github/workflows/deploy-cloudflare.yml` がビルドし、`wrangler.jsonc` の設定で Cloudflare に公開します（静的ファイルの配信だけで、Worker のコードはなし）。
- 必要な Secrets：`CLOUDFLARE_API_TOKEN`（テンプレート「Cloudflare Workers を編集する」に、ゾーン meru-soft.com の「DNS：編集」を足したもの。独自ドメインの DNS レコードを自動で作るため）、`CLOUDFLARE_ACCOUNT_ID`
- Secrets が未登録のあいだは、ビルドだけして公開しません
- 独自ドメイン（meru-soft.com）は `wrangler.jsonc` の `routes` で自動的につながります（`www.meru-soft.com` も。www は `worker/index.js` が meru-soft.com へ転送）
- `worker/index.js` は入口の小さな Worker です。www の転送と、セキュリティのヘッダーを付けるだけで、ほかは `dist/` をそのまま返します

## 検索とSNS向けの設定
- `sitemap.xml`（`src/pages/sitemap.xml.ts`）と `robots.txt` は、`src/lab.ts`・`src/tools.ts` から自動で作られます
- SNSでシェアされたときの画像（OGP画像）は `public/og/` にあります。LP やツールを足したら、次を実行して画像もコミットします
  ```bash
  node --experimental-strip-types scripts/og/build.mjs
  ```
  撮影には Playwright の chrome-headless-shell を使います（無ければ `npx playwright install chromium-headless-shell`）

### 旧：GitHub Pages
`.github/workflows/deploy.yml` は、旧URL（https://sub-work-1990.github.io/binary2-site/）の各ページを、同じパスの meru-soft.com へ移るページ（`scripts/redirect-pages.mjs`）にして公開しています。古いリンクや検索結果から来た人を新しいサイトへ送るためです。

### 連絡先メール
Cloudflare Email Routing で `contact@meru-soft.com` を個人のメールへ転送し、`src/site.ts` の `email` に入れる（個人アドレスは公開しない）

## 試作（毎日1つ）の作り方

Claude の予約タスク「試作係」が毎日1つ、次のどちらかを足して PR を出します。1つの PR は1つの試作だけにし、協力者がすぐ確かめてマージできる大きさにします。
判定（伸びたら本作り、伸びなければ一覧から外す）は ops の `strategy/README.md`「成功の基準」です。

| 種類 | 足すところ | 数える GA4 イベント |
|---|---|---|
| 準備中ページ（需要検証ダミー） | `src/lab.ts` に1件（ページは `/lab/<slug>/` に自動でできる） | `lab_signup`（事前登録） |
| 無料ミニツール | `src/tools.ts` に1件と `src/pages/tools/<slug>.astro`（`ToolFrame` で包む。例：`minpaku-180.astro`） | `tool_use`（計算した。`window.b2ToolUse()` を呼ぶ）、`cta_click`（案内先へのリンク） |

ミニツールの約束：ブラウザの中だけで計算し、入力を外に送らない（サーバー・AI・個人情報なし）。「参考の計算」と根拠の公的情報を書く。
中身の薄いページを数だけ増やさない（検索エンジンの「大量生成コンテンツ」の扱いになるため）。1つ1つ、実際に使える計算・チェックを持たせる。
