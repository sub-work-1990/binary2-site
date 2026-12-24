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
| 公開中のサービスの紹介ページ | `src/data/lab/<slug>.ts` に `live`（本体の URL・無料プランの量・有料の受付）を足す。バッジ・ボタン・一覧・窓口が「公開中」に変わる。トップのカードは `src/site.ts` | `cta_click`（`lab_<slug>_app_hero`・`_app_signup`・`_app_top`）、本体の `sign_up` |
| 無料ミニツール | `src/data/tools/<slug>.ts` と `src/pages/tools/<slug>.astro`（`ToolFrame` で包む。例：`minpaku-180`） | `tool_use`（計算した。`window.b2ToolUse()` を呼ぶ）、`cta_click`（案内先へのリンク） |

事前登録の動作確認は `@example.com` のアドレスで送る（GA4 の `lab_signup` に数えない。Formspree には届く）。2026-12-15 の `signup-test@example.com` の 1 件は GA4 に残っているので、kyujin-check の事前登録数はこの 1 件を引いて読む。

1件1ファイルにしているのは、同じ夜の試作の PR 同士が同じ配列を書き換えてぶつからないようにするためです。

ミニツールの約束：ブラウザの中だけで計算し、入力を外に送らない（サーバー・AI・個人情報なし）。「参考の計算」と根拠の公的情報を書く。
中身の薄いページを数だけ増やさない（検索エンジンの「大量生成コンテンツ」の扱いになるため）。1つ1つ、実際に使える計算・チェックと「知っておきたいこと」（`notes`）を持たせる。案内のラベルの屋号は `{brand}` と書く（直書きしない）。

**判定できないとき**：判定を信じて義務を外す人を出さないため、どのツールにも次を持たせます（無いと品質チェックで落ちる）。
- `outOfScope`：このツールでは判定できない人・場合。入力の前に出て、「当てはまる・迷う」を選ぶと入力を閉じて「判定しません」と確かめ先（`ask`）が出る。書くのは人・取引・施設の条件だけ。誰にでも関係する論点や言葉の説明は `scopeNote` に書く（チェックの対象にしない）
- `window.b2NoJudge(理由のHTML)`：入力が足りない・境目にある・「迷う」を選んだときに、結果に入れる箱を返す。空の欄を0とみなしたり、読めない行を飛ばしたりして「問題なし」に見せない。入力を直せば済むときは第2引数に `true` を渡す（「まだ判定できません」になり、窓口は出さない）
- `checkedAt`：根拠を一次情報で最後に確かめた日。結果のすぐ下に根拠と一緒に出る。根拠を読み直したときだけ直す。180日より古いものは品質チェックが一覧に出す（落とさない）

**品質チェック**：`npm run check`（ビルド後は `node scripts/check-prototypes.mjs --dist dist`）。根拠に公的機関のページがあるか、`notes` が2つ以上・120字以上か、
`b2ToolUse` と `b2NoJudge` を呼ぶか、対象外・確かめ先・最終確認日があるか、`fetch`・フォーム・保存・外部スクリプトを使っていないか、準備中ページに必要な項目と「予定」があるかを見ます。PR と公開のたびに Actions でも動きます。

**無料で配る Excel**（`public/downloads/`）：民泊の宿泊者名簿は `python3 scripts/meibo/build.py public/downloads/minpaku-shukuhakusha-meibo.xlsx` で作り、`python3 scripts/meibo/check.py` で定期報告の数字を確かめます（openpyxl と LibreOffice が要る。CI では動かないので、直したら手元で回す）。

**スマホ幅の確認**：`node scripts/mobile/check-mobile.mjs --dist dist`（ビルド後）。全ページをスマホ幅 375px で開き、横にはみ出す（右が切れる・横スクロールが出る）ページがあれば落とします。
`--width 320` で小さい機種、`--shots <フォルダ>` で全ページの画面も保存できます。PR のたびに Actions でも動きます。横スクロールの箱（`overflow-x: auto`）でも、中身が箱より広ければ「右が切れて見える」ので落とします。表は折り返しや余白で幅に収め、列の多い計算結果などわざと横に流すものだけ `data-mobile-scroll` を付けます。

**検索に出すもの**：アイデアの段階の準備中ページ（`kind` が `service` でない `/lab/<slug>/`）は `noindex`。作ってある `service` の LP と一覧は検索に出す。ミニツールは品質チェックを通ったものだけ検索に出し、`closed: true` にしたら `noindex` にします。

**自動マージ**（`.github/workflows/prototype.yml`、初期はオフ）：Variable `AUTO_MERGE_PROTOTYPES` を `true` にすると、試作係の PR（タイトル「feat: 試作 」・ブランチ `claude/`・上の3種類のファイルの追加だけ）が
ビルドと品質チェックを通ったら squash でマージし、公開（`deploy-cloudflare.yml`）まで行います。既存のファイルに触れる PR、「見送り」ラベルの付いた PR は人がマージします。

**根拠リンクの検査**（`scripts/check-links.mjs`）：PR で変わったファイルの外部リンクを実際に開き、404・410 なら検査を落とします（403・5xx・時間切れは「要確認」と表示だけ）。
毎週月曜には全ページを点検し（`.github/workflows/links.yml`）、切れていれば Issue（ラベル `リンク切れ`）を立てます。手元では `node scripts/check-links.mjs <ファイル>`（プロキシ越しの環境では届かないサイトが「要確認」になります）。

**別の会社の AI**：オーナーの ChatGPT の Codex が週1回、戦略とサービスをまとめて見ます（ops の `review/codex/README.md`）。利用枠が小さいので PR ごとの自動レビューはしません（chatgpt.com/settings/code-review の Automatic review はオフのまま）。
特定の PR を見てほしいときだけ、オーナーがその PR に `@codex review` とコメントします。そのとき Codex は `AGENTS.md` の `## Code Review Rules` を読みます。
