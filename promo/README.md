# SNS自動投稿（X・Threads）

メルーソフトの公式アカウントで、各サービスの対象者に役立つ短い投稿を毎朝1本出す仕組みです。

## 毎週やること（5分）

1. 金曜の朝に「SNS投稿案：〇〇の週」というPRが届きます（AIが翌週7本を作成）。
2. 読んで問題なければマージします。直したい文は PR の Files changed から編集できます。
3. あとは毎朝7:30（日本時間）にXとThreadsへ自動で投稿されます。

マージしなかった週は投稿されません。止めたいときは、リポジトリの Variables で `PROMO_ENABLED` を `false` にします。

## ファイル

| ファイル | 中身 |
| --- | --- |
| `promo/config.json` | サービスごとの対象者・紹介文・話題、使わない表現、リンク付き投稿の上限 |
| `promo/queue/<月曜の日付>.json` | その週の投稿。`date`・`service`・`text`・`link`（Xにリンクを付けるか）・`path`（任意。リンク先のページ） |
| `promo/posted.json` | 投稿済みの記録（自動で更新） |
| `scripts/promo/` | 検査・投稿・投稿案作成・トークン延長のスクリプト |

## リンク

投稿の末尾には、サイト（meru-soft.com）へのリンクが自動で付きます。本文にURLは書きません。

- **Threads**：無料なので毎回付けます（本文で「詳しく」と案内していなければ「詳しくは」を添えます）。
- **X**：URL付き投稿が1本0.2ドルのため、`link: true` の投稿だけ。週 `xLinkPostsPerWeek`（2）本までです。週の中で一番サイトに合う投稿を `link: true` にします。
- **リンク先**：投稿に `path`（例 `/tools/roudou-joken-meiji/`）があれば `https://meru-soft.com` + path、なければ `config.json` のサービスの `url`。話題に合う無料ツール（`/tools/<slug>/`）や準備中ページ（`/lab/<slug>/`）に向けると、読んだ人がそのまま使えます。path は `/` で始まり `/` で終わる形で書き、サイトに無いページだと検査で落ちます。投稿案のPRで、話題に合う path を書き足してください。
- **計測**：リンクには `utm_source=x|threads`、`utm_medium=social`、`utm_campaign=<サービスID>` が付き、GA4で投稿からの流入を見られます（path を変えても campaign はサービスID）。

## 自動で弾くもの

- 「最安」「No.1」「今だけ」「お客様の声」などの誇大表現・煽り（`bannedPhrases`）
- Xの文字数（全角は1文字2で数えて280まで）、Threadsの500文字（どちらも付くリンク込みで数える）
- サイトに無いページを指す `path`、Xのリンク付き投稿が週の上限を超えること
- 同じ文の重複（Xの自動化ルールで禁止）
- 本文に直接書いたURL

## はじめの設定

### 1. X

1. メルーソフトのXアカウント（[@meru_soft_jp](https://x.com/meru_soft_jp)、登録メールは `sns@meru-soft.com`）を作り、プロフィールに「メルーソフトの公式アカウント」とポートフォリオのURLを書きます。
2. [X Developer Console](https://console.x.com) でアプリを開き、**User authentication settings** を Set up します。App permissions は **Read and write**、Type of App は **Web App, Automated App or Bot**、Callback URI は `http://127.0.0.1:8765/callback`、Website URL は `https://meru-soft.com/`。
3. クレジットを購入します（従量課金。毎日1本なら月2ドル前後）。
4. 表示された **Client ID と Client Secret** を控え、手元の PC（`gh` に binary2-site の Secrets を書ける権限でログイン済み）で `node scripts/promo/x-auth.mjs` を実行します。表示された URL を開いて @meru_soft_jp で「許可」すると、`X_CLIENT_ID`・`X_CLIENT_SECRET`・`X_REFRESH_TOKEN` が Secrets に直接保存されます（値は画面に出ません）。

2026-12-01 以降に作った X のアプリは OAuth 1.0a（API Key・Access Token の4つのキー）が使えないため、OAuth 2.0 で投稿します。アクセストークンは2時間で切れ、リフレッシュトークンは一度使うと無効になるので、毎朝の投稿の前に取り直して `X_REFRESH_TOKEN` を保存し直します（`PROMO_PAT` を使う）。保存に失敗したときや長く止めていたときは、`x-auth.mjs` をやり直します。

- `PROMO_PAT` が期限切れになると、X のトークンを保存し直せなくなります（その日は投稿できるが、次回から止まる）。PAT の有効期限をカレンダーに入れ、切れる前に作り直してください。
- `x-auth.mjs` は毎朝 7:30 JST の投稿の実行と重ならない時間に動かします。
- `x-auth.mjs` のあとは、Actions →「X の接続確認（手動・投稿しない）」→ Run workflow で、トークンの更新・保存と @meru_soft_jp でつながることを確かめます（投稿はしません）。毎朝の投稿と同じ順番待ちに入るので、7:30 JST の前後には続けて実行しないでください。
- 以前の方式の Secrets（`X_API_KEY`・`X_API_SECRET`・`X_ACCESS_TOKEN`・`X_ACCESS_SECRET`）が残っていれば消して構いません。

### 2. Threads

1. Instagramでメルーソフトのアカウントを作り、Threadsのプロフィールを作ります。
2. [Meta for Developers](https://developers.facebook.com/) でアプリを作り、ユースケース「Threads APIにアクセス」を追加し、`threads_basic` と `threads_content_publish` を有効にします。
3. 自分のThreadsアカウントをテスターに追加し、Threads側で招待を承認します（自分のアカウントに投稿するだけなら審査は不要）。
4. ユースケース → Threads API にアクセス → 設定 → **ユーザートークン生成ツール** で meru_soft_jp の「アクセストークンを生成」を押し、表示された長期トークン（60日）をコピーします。Threads の app secret は同じ画面の右上（「表示」で Facebook のパスワードを聞かれる）。このトークンなら app secret は空でもよい。
5. 手元の PC で `node scripts/promo/threads-auth.mjs` を実行し、app secret（空でもよい）とトークンを貼ると、@meru_soft_jp のトークンか確かめてから Secret `THREADS_TOKEN` に直接保存します（値は画面に出ません）。延長は毎週月曜に自動で行います（`PROMO_ENABLED` が true のとき）。延長が止まって60日を過ぎたら、この手順をやり直します。

### 3. GitHubに登録

Settings → Secrets and variables → Actions で登録します。

| 種類 | 名前 | 値 |
| --- | --- | --- |
| Secret | `X_CLIENT_ID` `X_CLIENT_SECRET` `X_REFRESH_TOKEN` | X の OAuth 2.0。`x-auth.mjs` が保存する（手で入れなくてよい） |
| Secret | `THREADS_TOKEN` | Threads の長期アクセストークン。`threads-auth.mjs` が保存する（手で入れなくてよい） |
| Secret | `ANTHROPIC_API_KEY` | 投稿案を作るClaude APIのキー |
| Secret | `PROMO_PAT` | X のリフレッシュトークンと Threads のトークンを保存し直すための Fine-grained token（このリポジトリの Secrets: Read and write だけ） |
| Variable | `PROMO_ENABLED` | `true` で投稿開始（それまでは内容を表示するだけ） |

最後に Settings → Actions → General で「Allow GitHub Actions to create and approve pull requests」をオンにします。

### 4. 試す

Actions →「SNS投稿（毎朝7:30 JST）」→ Run workflow で日付を入れると、その日の投稿をすぐ出せます。`PROMO_ENABLED` が `true` でなければ、投稿せずに内容を表示するだけです。

## 守ること

- 自社アカウントで自社サービスを紹介するのはステマに当たりません。利用者を装った投稿、架空の体験談、別アカウントでの自作自演はしません。
- 自動リプライ、自動いいね、自動フォロー、トレンドへの便乗はしません（[Xの自動化ルール](https://help.x.com/en/rules-and-policies/x-automation)）。
