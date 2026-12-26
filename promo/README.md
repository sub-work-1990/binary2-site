# SNS自動投稿（X・Threads）

メルーソフトの公式アカウントで、各サービスの対象者に役立つ短い投稿を毎朝1本出す仕組みです。

## 毎週やること（5分）

1. 金曜の朝に「SNS投稿案：〇〇の週」というPRが届きます（AIが翌週7本を作成）。
2. 読んで問題なければマージします。直したい文は PR の Files changed から編集できます。
3. あとは毎朝7:30（日本時間）にXとThreadsへ自動で投稿されます。

同じ日に2本以上あるとき（毎週の投稿・漫画・告知が重なる日）は、続けて出さずに `postGapMinutes`（10）分ずつ間をあけます。

マージしなかった週は投稿されません。止めたいときは、リポジトリの Variables で `PROMO_ENABLED` を `false` にします。

## ファイル

| ファイル | 中身 |
| --- | --- |
| `promo/config.json` | サービスごとの対象者・紹介文・話題、使わない表現、リンク付き投稿の上限 |
| `promo/queue/<月曜の日付>.json` | その週の投稿。`date`・`service`・`text`・`link`（Xでリンクの返信を出すか）・`path`（任意。リンク先のページ）・`images`（任意。画像）・`tags`（任意。サービスのタグの代わり） |
| `promo/queue/manga-<slug>.json` | 解説漫画の画像付き投稿（下の「画像付きの投稿」） |
| `promo/queue/booth-templates.json` | BOOTH の Excel テンプレートの告知（決まった文。`service` は `templates`、リンク先は `/templates/`） |
| `promo/posted.json` | 投稿済みの記録（自動で更新） |
| `promo/stats.json` | フォロワー・ビュー等の数字の記録（自動で更新。下の「数字の記録」） |
| `promo/news-posted.json` | 新着の自動投稿で出した案件の記録（自動で更新。下の「新着の自動投稿」） |
| `scripts/promo/` | 検査・投稿・投稿案作成・トークン延長のスクリプト |

## SNS の戦略（2026-12-26 改定）

### いまの数字（12/26 朝）

- フォロワーは X・Threads とも0。サイトへの SNS からの訪問も0（GA4 の 12/21 の週に Social の流入なし）。
- X：12/17〜21 の8本は1本1〜9ビュー。**12/22 以降の14本はすべて0**。X の画面でも 12/22 以降の投稿には表示回数が出ず、`from:meru_soft_jp` や本文そのままで検索しても0件＝**アカウントの投稿が X の検索から外されている**（数字の取り方の不具合ではない）。X は理由を出さないので原因は確かめられない。新しいアカウントが API から毎日3本を10分おきに、ハッシュタグとリンクの返信付きで出したことが、機械的な投稿と見られた可能性が高い。12/21 より前から検索に出ていなかったかは分からない。
- Threads：20本で計17ビュー（1本0〜5）。トピックタグ（民泊・接骨院など）は付いている。
- 比べると、検索（Search Console）は同じ週に表示が出始め、3〜10位のページもある。**訪問と売上への効き目は、当面 SNS より検索のほうが大きい**。SNS は「記事・漫画・無料ツールを配る場所」と割り切り、手間とお金をかけすぎない。

### だれに何のアカウントとして見せるか

民泊のホスト（副業で1〜数軒）と小さな管理業者に向けた「民泊の届出・報告・案内の実務メモ」。週7本のうち4本を民泊、残りでほかの業種（`config.focus`）。漫画も合わせて、その週の投稿の6割くらいが民泊になるように日付を置く（民泊以外の漫画は週1〜2本まで。12/28〜2/10 の分は 12/26 に並べ直した）。1行目のフック → 2〜3点 → 保存か問いかけ、の型は続ける。

### X と Threads

- **主力は Threads**：無料、リンクを本文に付けられる、トピックタグがフォロワー以外への入口になる。毎日の投稿（週の投稿・漫画・告知）はすべて Threads に出す。
- **X は最低限**（`config.x`）：1日1本まで（キューの先頭＝その日の週の投稿）、ハッシュタグなし、リンクの返信なし（リンクはプロフィールの URL）。検索から外れた状態が戻るかを見る。
- 自動の返信・いいね・フォローはしない。X プレミアムは使わない（2026-12-22 決定）。

### 人の手での返信

1日15分、民泊ホストの投稿に Threads で手で返信すると、見込みはフォロワー週5〜15人・サイト訪問週1〜5人。有料1件にLP訪問およそ400が要るので、1月の売上への効き目はほぼ0で、検索より小さい。**いまは頼まない**。Threads の1本あたりの平均ビューが10を超えて、反応が出る題材が分かってから考え直す。

### 毎週見る数字（月曜の週次の見直し）

`promo/stats.json` と GA4 から：フォロワー（X・Threads）、1本あたりの平均ビュー、いいね・返信が付いた本数、SNS からのサイト訪問（`utm_source=threads`・`x`）、X の検索に出るか（`from:meru_soft_jp`）。

### 続ける・やめるの線

- **X**：2027-01-18 の時点で、まだ検索に出ずビューが0なら、X への投稿を止める（`platforms` から外す。アカウントは残す）。ビューが戻っていれば1日1本で続ける。
- **Threads**：2027-01-31 の時点で、1本あたりの平均ビューが10以上・フォロワー10人以上・SNS からの訪問が月5以上のどれかに届けば続けて、反応の良い題材を増やす。どれも届かなければ週3本に減らし、浮いた分を検索の記事に回す。

## リンク

投稿の末尾（X は本文のすぐ下の返信）には、サイト（meru-soft.com）へのリンクが自動で付きます。本文にURLは書きません。

- **Threads**：無料なので毎回本文に付けます（本文で「詳しく」と案内していなければ「詳しくは」を添えます）。
- **X**：いまは出しません（`config.x.linkReply` が false）。出すときは、URL付き投稿が1本0.2ドルのため、`link: true` の投稿だけ、本文への返信でリンクを出します。週 `xLinkPostsPerWeek`（2）本までで、**全部のファイルを合わせて**数えます。週の中で一番サイトに合う投稿を `link: true` にします。告知など別のファイルで `link: true` を使った週は、金曜の投稿案はその分を引いた本数だけ `link: true` にします。
- **リンク先**：投稿に `path`（例 `/tools/roudou-joken-meiji/`）があれば `https://meru-soft.com` + path、なければ `config.json` のサービスの `url`。話題に合う無料ツール（`/tools/<slug>/`）や準備中ページ（`/lab/<slug>/`）に向けると、読んだ人がそのまま使えます。path は `/` で始まり `/` で終わる形で書き、サイトに無いページだと検査で落ちます。投稿案のPRで、話題に合う path を書き足してください。
- **計測**：リンクには `utm_source=x|threads`、`utm_medium=social`、`utm_campaign=<サービスID>` が付き、GA4で投稿からの流入を見られます（path を変えても campaign はサービスID）。

## 画像付きの投稿（解説漫画）

8コマの解説漫画（作画は ChatGPT で人が手作業、台本と確認は Claude）を、画像付きで出せます。

- 投稿は `promo/queue/manga-<slug>.json` に、毎週の投稿案とは別に足します（`service` は `manga`。毎週の投稿案の対象外で、`utm_campaign=manga` で数えられます）。
- `images` に public/ からの .jpg のパスを1〜4枚書きます（例 `["/manga/<slug>/manga.jpg", "/manga/<slug>/card.jpg"]`）。画像は `node scripts/manga/make-images.mjs <slug> <漫画の画像>` で作ります（漫画を4:5にそろえる・まとめカード・OGP画像）。
- `path` はサイトの漫画ページ `/manga/<slug>/`（漫画と詳しい解説。中身は `src/data/manga/<slug>.ts` と `src/pages/manga/<slug>.astro`）。
- **X**：画像をアップロードして添付します。Xのリンク代を使わないよう `link: false` を基本にします。`x-auth.mjs` に `media.write` の許可を足したので、**以前に認可したトークンでは画像が付きません**（その日は文字だけで投稿し、ログに warn を出します）。画像を付けるには `x-auth.mjs` をやり直します。
- **Threads**：画像1枚は画像投稿、2枚以上はカルーセル。Threads はサイトの画像を取りに来るので、PR がマージされて meru-soft.com に出たあとの日付にします。
- **Instagram**：まだ投稿の仕組みがありません（プロアカウント・Meta のアプリ・トークンの準備が要る）。

### 縦型のショート動画（Threads は自動、リール・ショート・TikTok は今は手で）

- 漫画を1コマずつ見せる縦型の動画（1080×1920・約23秒・音なし）を `node scripts/manga/make-video.mjs <slug> <漫画の画像>` で `public/manga/<slug>/short.mp4` に作ります（make-images.mjs のあと。card.jpg を最後に出す）。
- 投稿に `"video": "/manga/<slug>/short.mp4"` を書くと、**Threads だけ**動画で出します。取り込みに失敗したら images（無ければ文字）で出し直します。X は動画を使わず、images のままです（動画のアップロードは別の作り）。
- 動画と画像のどちらが見られるかを比べるため、はじめの4話は動画と画像を交互にしています（12/19・12/26 が動画、12/23・12/30 が画像）。ビューは `promo/stats.json` で比べます。
- Instagram のリール・YouTube ショート・TikTok には、同じ mp4 をスマホから手で上げられます（API での自動投稿は、Instagram はトークンの準備、YouTube・TikTok は審査が要る）。

## 数字の記録（フォロワー・ビュー）

毎朝の投稿のあとに `scripts/promo/stats.mjs` が X と Threads の数字を取り、`promo/stats.json` に日ごとに積みます。tools の数字のスプレッドシート（SNS タブと推移のグラフ）がこのファイルを読みます。

- **X**：フォロワー・フォロー・投稿数と、直近14日の自分の投稿ごとのビュー（impression_count）・いいね・返信・リポスト・引用。読み取りも従量課金（自分のユーザー1回と投稿1件ごと。1日数円）なので、14日より前の投稿は最後に取った値のまま合計します。
- **Threads**：フォロワー、プロフィールの閲覧（直近24時間）と、直近14日の投稿ごとのビュー・いいね・返信・リポスト・引用。無料。Meta のアプリで `threads_manage_insights` を有効にし、その許可を含むトークンを `threads-auth.mjs` で入れ直す必要があります（無いと `status: error` として残り、スプシは空欄）。
- **Instagram**：まだありません（投稿の仕組みと一緒に準備する）。
- 片方が失敗しても、もう片方は記録します。ビューの「その日の分」は前の日の累計との差です。

## 自動で弾くもの

- 「最安」「No.1」「今だけ」「お客様の声」などの誇大表現・煽り（`bannedPhrases`）
- Xの文字数（全角は1文字2で数えて280まで）、Threadsの500文字（どちらも付くリンク込みで数える）
- サイトに無いページを指す `path`、public/ に無い `images`、Xのリンク付き投稿が週の上限を超えること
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
2. [Meta for Developers](https://developers.facebook.com/) でアプリを作り、ユースケース「Threads APIにアクセス」を追加し、`threads_basic`・`threads_content_publish`・`threads_manage_insights`（数字の記録用）を有効にします。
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
| Variable | `NEWS_ENABLED` | `true` で新着の自動投稿を開始（下の「新着の自動投稿」。それまでは予約の実行をしない） |

最後に Settings → Actions → General で「Allow GitHub Actions to create and approve pull requests」をオンにします。

### 4. 試す

Actions →「SNS投稿（毎朝7:30 JST）」→ Run workflow で日付を入れると、その日の投稿をすぐ出せます。`PROMO_ENABLED` が `true` でなければ、投稿せずに内容を表示するだけです。

## 新着の自動投稿（実験枠 ops#53）

e-Gov パブリック・コメントの**意見募集の新着**を、毎日 12:10（日本時間）に X と Threads へ自動で出します（`scripts/promo/news.mjs`、`.github/workflows/promo-news.yml`）。毎週の投稿案と違い、人が PR で読む手順はありません。そのかわり、事実は元のデータのまま組み立て、決まった検査に通ったものだけを出します。

- **本文**：見出し（【意見募集の新着】）・題名・AI の1文（誰に関係するか。無くても出す）・締切・所管・案件番号・出典（「出典：e-Gov パブリック・コメント（メルーソフトが編集）」。公共データ利用規約 PDL1.0 の出典と編集の表示）。
  X は URL を付けません（URL 付きは1本0.2ドル）。Threads には e-Gov の案件ページと、準備中ページ（`/lab/pubcome-watch/`、`utm_content=news`）のリンクを付けます。
- **締切**：公式の日時のまま出します（23:59 は時刻を省き、0:00・12:00・17:00 などは時刻も出す）。0:00 締切は前の日が最後の日として数え、「（前の日まで）」を添えます。所管は問合せ先から電話番号を外した部局名です。
- **自動で弾くもの**：締切まで `minDaysLeft`（5）日未満、公示から `lookbackDays`（3）日より前、出典の URL が公式のホストでないもの、X の280字・Threads の500字に入らないもの。AI の1文は、40字超・URL やドメイン・使わない表現・元のデータに無い数字（算用数字・漢数字）・元のデータに無い言い切り（義務・禁止・罰則など）があれば外して出します。
- **件数と費用**：1日に意見募集2件まで（`promo/config.json` の `news.perDay`）。X は1本0.015ドルで月およそ0.9ドル、AI の1文は1件1円前後で月70円ほど。
- **補助金（jGrants）**：作ってありますが止めています（`news.sources.hojokin: false`）。jGrants API の利用条件の本文をまだ確かめられていないためです。確かめたら `true` にします。
- **始め方**：まず Actions →「新着の自動投稿」→ Run workflow（「ドライラン」にチェックのまま）で、実際の新着から作った本文をログで確かめます。よければ Variables に `NEWS_ENABLED` = `true` を足します。止めたいときは `false` にします。X・Threads のキーは毎朝の投稿と同じものを使います。
- **確かめる**：Slack に投稿と失敗が届きます。RSS の形が変わって締切が読めなくなったときも警告が出ます。

## 守ること

- 自社アカウントで自社サービスを紹介するのはステマに当たりません。利用者を装った投稿、架空の体験談、別アカウントでの自作自演はしません。
- 自動リプライ、自動いいね、自動フォロー、トレンドへの便乗はしません（[Xの自動化ルール](https://help.x.com/en/rules-and-policies/x-automation)）。
