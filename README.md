# binary2-site

屋号 binary2 のポートフォリオ兼運営者サイト（Astro の静的サイト）。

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
### いま：GitHub Pages（自動）
`main` に push すると `.github/workflows/deploy.yml` がビルドして https://sub-work-1990.github.io/binary2-site/ に公開します。

### 独自ドメインを付けるとき
- GitHub Pages のまま：Settings → Pages → Custom domain にドメインを入れ、workflow の `SITE_URL` をそのドメイン、`BASE_PATH` を `/` に変更
- Cloudflare Pages に移す：Workers & Pages → Create → Pages → Connect to Git でこのリポジトリを選び、Framework preset は Astro（`npm run build` / `dist`）。環境変数は不要
- 連絡先メールは Cloudflare Email Routing で `contact@<ドメイン>` → 個人のGmail に転送し、`src/site.ts` の `email` に入れる（個人アドレスを公開しない）

## 試作（毎日2〜3つ）の作り方

Claude の予約タスク「作る係」「試作係」が、毎晩あわせて2〜3つ、次のどちらかを足して PR を出します。1つの PR は1つの試作だけにします。
判定（伸びたら本作り、伸びなければ一覧から外す）は ops の `strategy/README.md`「成功の基準」です。

| 種類 | 足すファイル（どれも新しいファイルだけ） | 数える GA4 イベント |
|---|---|---|
| 準備中ページ（需要検証ダミー） | `src/data/lab/<slug>.ts`（ページは `/lab/<slug>/` に自動でできる） | `lab_signup`（事前登録） |
| 無料ミニツール | `src/data/tools/<slug>.ts` と `src/pages/tools/<slug>.astro`（`ToolFrame` で包む。例：`minpaku-180`） | `tool_use`（計算した。`window.b2ToolUse()` を呼ぶ）、`cta_click`（案内先へのリンク） |

1件1ファイルにしているのは、同じ夜の試作の PR 同士が同じ配列を書き換えてぶつからないようにするためです。

ミニツールの約束：ブラウザの中だけで計算し、入力を外に送らない（サーバー・AI・個人情報なし）。「参考の計算」と根拠の公的情報を書く。
中身の薄いページを数だけ増やさない（検索エンジンの「大量生成コンテンツ」の扱いになるため）。1つ1つ、実際に使える計算・チェックと「数え方のポイント」（`notes`）を持たせる。

**品質チェック**：`npm run check`（ビルド後は `node scripts/check-prototypes.mjs --dist dist`）。根拠に公的機関のページがあるか、`notes` が2つ以上・120字以上か、
`b2ToolUse` を呼ぶか、`fetch`・フォーム・保存・外部スクリプトを使っていないか、準備中ページに必要な項目と「予定」があるかを見ます。PR と公開のたびに Actions でも動きます。

**検索に出すもの**：準備中ページ（`/lab/`）はすべて `noindex`。ミニツールは品質チェックを通ったものだけ検索に出し、`closed: true` にしたら `noindex` にします。

**自動マージ**（`.github/workflows/prototype.yml`、初期はオフ）：Variable `AUTO_MERGE_PROTOTYPES` を `true` にすると、試作係の PR（タイトル「feat: 試作 」・ブランチ `claude/`・上の3種類のファイルの追加だけ）が
ビルドと品質チェックを通ったら squash でマージし、公開まで行います。既存のファイルに触れる PR、「見送り」ラベルの付いた PR は人がマージします。
