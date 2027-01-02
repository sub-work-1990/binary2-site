// 読みもの（解説記事）。検索から来た人を、題材のミニツールと有料のサービス（準備中の紹介ページ・テンプレ）へ案内する入口。
// - 中身は一般的な考え方に留め、法律の判断を言い切らない。数字は根拠を示せるものだけ書く
// - 「最安」「必ず」などの言い方はしない（promo/config.json の bannedPhrases と同じ考え方）
// - 記事の最後の案内（cta_click で数える）は、service があれば「ミニツール（tool）＋サービス（service）」を1つずつ、
//   無ければ /partner の相談へ1つだけ（サービスを作りたい方向けの記事）
export interface GuideLink {
  label: string // リンクの文言
  href: string // サイト内のパス（/tools/<slug>/・/lab/<slug>/ など。u() で BASE_PATH を付ける）
  lead?: string // service のボタンの前に出す一文（読んだ人が次にやりたいこと）
}

export interface GuideItem {
  slug: string // URL（/guides/<slug>/）と GA4 の label に使う
  title: string
  description: string
  publishedAt: string // YYYY-MM-DD
  updatedAt?: string // 事実や中身を直した日（YYYY-MM-DD）。誤字・リンクだけの直しでは変えない。記事の日付・構造化データ・sitemap の lastmod に出る
  tool?: GuideLink // 題材のミニツール
  hideTools?: string[] // 「あわせて読む」に自動で出さないツールの slug（記事の人が対象外になるツールなど）
  toolHash?: string // ツールを開いたときの選び方（例 '#period=overdue'）。href に付けると、同じツールの記事を探す比べ方が合わなくなるので分ける
  ctaTitle?: string // 記事の最後の案内の見出し（無ければ「自分の場合で確かめる」）。案内先が記事の題材と別の用事のときに変える
  service?: GuideLink // 案内先の有料サービスの紹介ページかテンプレ（あると /partner の案内の代わりになる）
}

export const GUIDES: GuideItem[] = [
  {
    slug: 'mitsumori-mikurabe',
    title: 'Webサービス・アプリ開発の見積もりの見比べ方',
    description: '開発会社やフリーランスから届いた見積もりを、作る範囲・3年間の総額・抜けやすい項目の3つで見比べる方法をまとめました。',
    publishedAt: '2026-12-16',
  },
  {
    slug: 'revenue-share',
    title: 'レベニューシェアで開発を頼むときに決めておくこと',
    description: '開発費の代わりに売上を分け合う「レベニューシェア」で開発を頼むときに、あとでもめないよう最初に決めておきたいことをまとめました。',
    publishedAt: '2026-12-16',
  },
  {
    slug: 'toriteki-freelance-hatchu',
    title: '下請法（取適法）とフリーランス新法の違い【比較表】どちらが掛かるかと発注メールの例',
    description: '下請法は2026年1月から取適法に。フリーランス新法との違いを、守られる相手・発注する側の規模・支払期日・禁止行為の比較表にしました。資本金と従業員数でどちらが掛かるかの見分け方、両方を満たす発注メールの例、支払期日の数え方もまとめています。',
    updatedAt: '2026-12-28',
    publishedAt: '2026-12-18',
    tool: { label: 'フリーランス法の支払期日チェック（60日ルール）', href: '/tools/freelance-shiharai-kijitsu/' },
    service: { label: '発注書チェック（準備中のサービス）', href: '/lab/hatchu-check/', lead: '書いた発注文に書き漏れがないかをまとめて確かめたい方へ。' },
  },
  {
    slug: 'minpaku-gaikokugo-annai',
    title: '民泊の外国語の案内は義務？法7条・9条の8項目と英語のハウスルール文例',
    description: '民泊で外国人の宿泊者に外国語で伝える義務と英語の文例。設備・交通・災害時の連絡先・騒音・ごみ・火災など8項目を観光庁のガイドラインに沿って表にし、置き方（紙・タブレット・電話）、2026年7月の技術的助言、置く前のチェックリストもまとめました。',
    publishedAt: '2026-12-19',
    service: { label: 'ハウスガイド（無料プランあり）', href: '/lab/minpaku-guide/', lead: 'ハウスルールを日本語で書くだけで、英語・中国語・韓国語の案内ページと部屋に貼るシートを作りたい方へ。' },
  },
  {
    slug: 'minpaku-teiki-houkoku',
    title: '民泊の定期報告のやり方｜偶数月15日の締切と4項目の数え方（例つき）',
    description: '住宅宿泊事業法の定期報告（2か月ごと）の締切カレンダー、宿泊日数・宿泊者数・延べ宿泊者数・国籍別の数え方の例、月をまたぐ予約の分け方、0件の報告、予約サイトの一覧から数えるときにずれやすいところ、出す前のチェックリストをまとめました。',
    publishedAt: '2026-12-19',
    updatedAt: '2026-12-27',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（無料プランあり）', href: '/lab/minpaku-report/', lead: '予約一覧を貼るだけで、定期報告の数字と年180日をまとめて集計したい方へ。' },
  },
  {
    slug: 'nyusatsu-sagashikata',
    title: '国・自治体の入札情報の探し方｜官公需情報ポータルサイトの使い方と見落とさないコツ',
    description: '中小企業・個人事業主が国や自治体の入札に参加するまでの流れ、全省庁統一資格と自治体の資格、官公需情報ポータルサイト・調達ポータルの使い分け、毎日の探し方、公告で最初に見るところをまとめました。',
    publishedAt: '2026-12-19',
    service: { label: '入札アラートAI（準備中のサービス）', href: '/lab/nyusatsu-alert/', lead: '自社に合う入札案件を、毎朝メールで受け取りたい方へ。' },
  },
  {
    slug: 'kotei-zangyou-kyujin-kakikata',
    title: '固定残業代の求人票の書き方｜明示3項目の例文と割増・最低賃金の計算例',
    description: '固定残業代（みなし残業）付きで求人を出すときに指針が求める明示の3項目、そのまま直して使える書き方の例、自社の数字で割増と最低賃金を確かめる計算例、出す前のチェックリストをまとめました。',
    publishedAt: '2026-12-19',
    tool: { label: '固定残業代の求人票チェック', href: '/tools/kotei-zangyou-kyujin/' },
    service: { label: '求人票チェック（無料プランあり）', href: '/lab/kyujin-check/', lead: '求人票全体の書き漏れや問題のある表現を、まとめて確かめたい方へ。' },
  },
  {
    slug: 'minpaku-shukuhakusha-meibo',
    title: '民泊の宿泊者名簿テンプレート（無料Excel）｜定期報告の人数も自動・書き方と記入例',
    description: '民泊（住宅宿泊事業法）の宿泊者名簿を、登録なしで使える無料の Excel で。書くと定期報告の宿泊日数・宿泊者数・延べ人数・国籍別も自動で出ます。書く項目と旅館業との違い、記入例、本人確認、外国人の旅券の写し、3年の保存も解説します。',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-25',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（無料プランあり）', href: '/lab/minpaku-report/', lead: '名簿に書き写す前の予約一覧から、AIで日付と人数を読み取って集計し、締切の前にメールで知らせてほしい方へ。' },
  },
  {
    slug: 'minpaku-180nichi-kazoekata',
    title: '民泊の年180日の数え方｜正午から正午・4月1日から・数えない日と条例の上乗せ',
    description: '住宅宿泊事業法の年180日を正しく数える方法。「1日」は正午から翌日の正午、「1年」は4月1日の正午からという決まりと例、同じ夜の2組・年度をまたぐ予約の数え方、ノーショーなど数えない日、条例でさらに短くなる地域、180日を超えたいときの選択肢をまとめました。',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-31',
    tool: { label: '民泊の年180日カウンター', href: '/tools/minpaku-180/' },
    service: { label: '民泊の定期報告アシスト（無料プランあり）', href: '/lab/minpaku-report/', lead: '予約一覧を貼るだけで、年度の宿泊日数と定期報告の数字をまとめて集計し、180日に近づいたらメールで知りたい方へ。' },
  },
  {
    slug: 'zairyu-kigen-kanri',
    title: '外国人スタッフの在留期限の管理方法｜新しい在留カードの見方・台帳の列・特例期間',
    description: '2026年6月14日からの在留カードには在留期間（1年・3年）が書かれていません。どこで確かめて台帳に何を書くか、在留期間の更新を申請できる時期（6か月以上なら満了日のおおむね3か月前から）、満了日までに申請したときの特例期間（最長2か月）の数え方と例、雇う側の台帳の列と知らせるタイミング、不法就労助長罪をまとめました。',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-29',
    tool: { label: '在留期間更新の申請はいつから？特例期間の計算', href: '/tools/zairyu-koushin-kigen/' },
    service: { label: '在留期限リマインダー（無料プランあり）', href: '/lab/zairyu-reminder/', lead: '在留カードを撮るだけで在留期限を登録し、90日前から担当者にメールで知らせてほしい方へ。' },
  },
  {
    slug: 'kyujin-nenrei-seigen',
    title: '求人の年齢制限はどこまでOK？6つの例外と理由の書き方・言い換えの例',
    description: '募集・採用の年齢制限は労働施策総合推進法で原則禁止。認められる6つの例外（定年を上限・法令・キャリア形成・技能の継承・芸術芸能・高年齢者など）と付けられる上限・下限、例外を使うときの理由の示し方、「35歳まで」「若い方歓迎」の言い換え、性別の表現、出す前のチェックリストをまとめました。',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-24',
    tool: { label: '求人の年齢制限 例外に当たるかのチェック', href: '/tools/kyujin-nenrei-reigai/' },
    service: { label: '求人票チェック（無料プランあり）', href: '/lab/kyujin-check/', lead: '求人原稿を貼るだけで、年齢・性別の表現と書き漏れをまとめて確かめたい方へ。' },
  },
  {
    slug: 'sekkotsuin-koukoku',
    title: '接骨院・整骨院・鍼灸院の広告ガイドラインの要点｜保険の書き方・SNSの扱い・言い換えの例',
    description: '接骨院・整骨院・鍼灸院・マッサージ院の看板やチラシに書ける事項（告示の一覧）と、厚生労働省の広告ガイドライン（令和7年2月18日）で書けない例、ホームページ・SNS の広告の扱い、保険（療養費）の書き方、言い換えの例、出す前のチェックリストをまとめました。',
    publishedAt: '2026-12-20',
    tool: { label: '接骨院・鍼灸院の広告ガイドライン チェック', href: '/tools/sejutsu-kokoku-check/' },
    service: { label: '施術所広告チェック（無料プランあり）', href: '/lab/sejutsu-ad-check/', lead: '広告文を貼るだけで、書けない表現の指摘と言い換え案をまとめて受け取りたい方へ。' },
  },
  {
    slug: 'nyusatsu-shikaku-koushin',
    title: '入札参加資格の更新と期限の管理｜国・県・市で違う有効期間と定期受付、逃したときの扱い',
    description: '入札参加資格の更新で気にする3つの期限（有効期間・定期受付・証明書の発行日）、全省庁統一資格・国土交通省・埼玉県の日程の例、更新を逃したときの失効の例、建設工事の経審の有効期限、まとめて管理する表の列と計算の例、自治体の有効期間を2年にそろえる案をまとめました。',
    publishedAt: '2026-12-21',
    updatedAt: '2026-12-24',
    tool: { label: '経審の有効期限の計算（建設工事）', href: '/tools/keishin-yuko-kigen/' },
    service: { label: '入札アラートAI（準備中のサービス）', href: '/lab/nyusatsu-alert/', lead: '資格を取ったあと、自社に合う入札案件を毎朝メールで受け取りたい方へ。' },
  },
  {
    slug: 'hojokin-sagashikata',
    title: '補助金の探し方｜ミラサポplus・jGrants・自治体の使い分けと、申請前に用意すること',
    description: '中小企業・個人事業主が補助金を探すサイトの使い分け（ミラサポplus・jGrants・自治体）、申請の前に用意するgBizIDプライム、交付決定前の発注は対象外・入金は事業のあとという流れ、公募要領で最初に見るところをまとめました。',
    publishedAt: '2026-12-21',
    service: { label: '補助金アラート（準備中のサービス）', href: '/lab/hojokin-alert/', lead: '自社に合う補助金だけを、毎朝メールで受け取りたい方へ。' },
  },
  {
    slug: 'minpaku-shukuhakuzei-tokyo',
    title: '東京都の宿泊税はいくら？2027年4月から3%・民泊も対象【早見表】登録と申告の期限',
    description: '東京都の宿泊税は、2027年3月までは1人1泊100円か200円、4月1日の宿泊分からは3%（13,000円未満は0円）で、民泊も対象に。1人1泊の税額と、1棟貸しの料金×人数の早見表、清掃料を入れた計算例、民泊の登録はいつまでか、4月からの申告と定期報告の予定表をまとめました。',
    publishedAt: '2026-12-21',
    updatedAt: '2026-12-28',
    tool: { label: '東京都の宿泊税の計算（1棟貸し・清掃料・連泊に対応）', href: '/tools/minpaku-shukuhakuzei/' },
    ctaTitle: '自分の民泊の宿泊税を計算する',
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '住宅宿泊事業法の民泊は、宿泊税とは別に定期報告も必要です。予約サイトの一覧を貼るだけで報告の数字を出し、締切をメールで知らせます（宿泊税の計算と申告には対応していません）。' },
  },
  {
    slug: 'minpaku-henko-todoke',
    title: '民泊の変更届の必要書類と期限【早見表】管理業者の変更は事前、ほかは30日以内',
    description: '民泊（住宅宿泊事業）の変更届は変わった日から30日以内、管理業者の変更だけは事前に出します。住所・役員・間取り・管理業者など、変えることごとの必要書類の早見表と、民泊制度運営システムでの出し方、契約の更新・法人化・引っ越しの扱い、家主不在への切り替えの順番をまとめました。',
    publishedAt: '2026-12-21',
    updatedAt: '2026-12-31',
    tool: { label: '民泊の変更届・廃業届の振り分けと期限', href: '/tools/minpaku-henko-todoke/' },
    ctaTitle: '期限を確かめて、次の定期報告に備える',
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '管理業者や体制が変わっても、2か月ごとの定期報告は続きます。予約サイトの一覧を貼って、報告の数字と年180日をまとめて集計したい方へ。' },
  },
  {
    slug: 'nyusatsu-service-ryokin',
    title: 'NJSSの料金はいくら？入札情報サービス7つの料金比較【早見表】',
    description: 'NJSSの料金は非公開の見積もり制で、1契約あたりの売上の平均は年51万5,000円（月約4.3万円、代行などを含む）。nSearch・bidscopeなど入札情報サービス7つの月額・無料の範囲・解約の条件の比較表と、元が取れる応札の件数、無料で集める方法をまとめました。',
    publishedAt: '2026-12-22',
    updatedAt: '2026-12-31',
    service: { label: '入札アラートAIの先行版を見る（無料・2週間）', href: '/lab/nyusatsu-alert/', lead: '会社のプロフィールとの合い具合で案件を選び、公告の要約まで毎朝メールで届く形を試したい方へ。先行版は2週間無料で、自動で有料に切り替わりません（始まりは2027年1月後半から、有料版は月2,980円・税込の予定）。' },
  },
  {
    slug: 'minpaku-teiki-houkoku-daiko',
    title: '民泊の定期報告の代行料金はいくら？行政書士・ツール・自分で出す場合の比較',
    description: '民泊（住宅宿泊事業）の定期報告を行政書士に頼む料金（1施設1回4,000円〜22,000円ほど）と、無料〜月額のツールを公式ページで確かめた表（2026年12月22日）。件数ごとの年間の費用、代行の元が取れる作業時間の計算、頼む前に聞くことをまとめました。',
    publishedAt: '2026-12-22',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: 'ゲストに入力を頼まず、予約サイトの一覧を貼るだけで定期報告の数字を出したい方へ。宿泊者の氏名や旅券番号は保存せず、締切はメールでお知らせします。' },
  },
  {
    slug: 'minpaku-fukusu-kanri-system',
    title: '民泊の複数物件の管理システムの料金｜2件・3件・5件・10件の月額の早見表',
    description: '民泊の複数物件の管理システム（PMS）は、予約サイト2つとつなぐ場合、2件で月約1,600〜8,100円、3件で月約3,400〜10,200円（安いほうは年払い）。5つのPMSと、名簿・定期報告だけの道具の月額を、2件・3件・5件・10件の早見表にしました（2027年1月に公式の料金を確認）。表計算や無料の道具で足りる場合、管理業者への委託が必要になる場合も。',
    publishedAt: '2026-12-23',
    updatedAt: '2027-01-02',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（1件は無料・3件まで月1,980円）', href: '/lab/minpaku-report/', lead: '予約サイトの同期はもう足りていて、2〜3件分の定期報告の数字と年180日だけをまとめて出したい方へ。予約サイトの一覧を貼るだけで、届出住宅ごとに集計します。' },
  },
  {
    slug: 'nyusatsu-shikaku-daiko',
    title: '入札参加資格の申請を行政書士に頼む費用と相場｜9事務所の料金表と、自分で出す場合の計算',
    description: '入札参加資格の申請を行政書士に頼む費用を、全国の報酬額調査（平均37,075円・物品や役務）と9つの事務所の公開料金で確かめました（2026年12月24日）。県と市町村の共同受付で10団体が1件になる例、自分で出す実費と元が取れる作業時間の計算、頼む前に聞くことをまとめています。',
    publishedAt: '2026-12-24',
    updatedAt: '2026-12-28',
    service: { label: '入札参加資格の更新・提出書類管理表を見る（Excel・有料 980円）', href: '/templates/#nyusatsu-shikaku', lead: '申請は自分で出し、期限と書類の見落としだけを防ぎたい方へ。機関ごとの有効期間と受付の日程を入れると、次にやることと、取り直しが要る証明書が分かる表です（50機関まで）。' },
  },
  {
    slug: 'minpaku-house-manual-hiyou',
    title: '民泊のハウスマニュアルの作成費用｜自作・外注・ツールの比較と直す手間',
    description: '民泊のハウスマニュアルを日本語・英語・中国語・韓国語で用意する費用を、自作0円・外注55,000円〜の例・無料や月額のツールで比較。Wi-Fiやごみの出し方が変わったときに直す費用、0円で作る手順、外注の前に聞く質問もまとめました。',
    publishedAt: '2026-12-25',
    service: { label: '日本語から多言語の案内を作る（ハウスガイド・1件まで無料）', href: '/lab/minpaku-guide/', lead: '日本語で書いたルールから、英語・中国語・韓国語などの案内ページと、部屋に貼るQRコードのシートを作りたい方へ。ルールが変わったら日本語を直して訳し直せます（無料プランは月3回まで）。' },
  },
  {
    slug: 'minpaku-unei-daiko-hiyou',
    title: '民泊施設の運営代行の費用相場と手数料｜売上の15〜20%＋清掃費【売上別の早見表】',
    description: '民泊の運営代行の手数料は売上の15〜20%が多く、清掃費は別。月の売上10万〜50万円で、代行・清掃・予約サイトの手数料を引いて手元にいくら残るかの早見表と、費用の内訳を最初にまとめました。管理業者への委託だけで自分で回す場合（月990円〜22,000円の7プラン）との比べ方、契約の前に聞くことも。',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-29',
    tool: { label: '管理業者への委託が必要かのチェック', href: '/tools/minpaku-kanri-itaku/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '委託だけにして自分で回す方・報告の数字を自分で作る契約の方へ。予約サイトの一覧を貼るだけで、2か月ごとの定期報告の数字と年180日を集計し、締切の前にメールでお知らせします。' },
  },
  {
    slug: 'zairyu-koushin-hiyou',
    title: '就労ビザ更新の費用は会社負担？2026年10月からの新手数料と代行込みの早見表',
    description: '就労ビザの更新（在留期間更新）の料金は、1年の許可で窓口33,000円・オンライン27,330円、行政書士に頼むと平均で約8.4万円（2026年10月1日からの額）。会社と本人のどちらが払うかの決め方と社内の決まりの文例、1人・3人・5人・10人の総額、足立区など東京23区の窓口をまとめました。',
    publishedAt: '2026-12-26',
    updatedAt: '2026-12-31',
    ctaTitle: '次の更新がいつ来るかを先につかむ',
    tool: { label: '在留期間更新の申請はいつから？特例期間の計算', href: '/tools/zairyu-koushin-kigen/' },
    service: { label: '在留期限リマインダー（スタッフ2人まで無料）', href: '/lab/zairyu-reminder/', lead: '在留カードを撮るだけで在留期限を登録し、90日前から担当者にメールで知らせます。急いで代行を探す前に、更新の準備を始めたい方へ（費用の計算と申請の代行はしません）。' },
  },
  {
    slug: 'minpaku-teiki-houkoku-wasure',
    title: '民泊の定期報告を忘れた・期限を過ぎたときにやること｜届出先への連絡の文例と業務停止の実例',
    description: '民泊（住宅宿泊事業）の定期報告を忘れて15日の締切を過ぎたとき、最初にやることを状況別の表にしました。届出先の自治体への連絡の文例、京都市・豊島区・新宿区で業務停止や廃止命令に進んだ実例と日数、たまった期間の数字の作り直し方、0件・ログインできないときの扱いもまとめています。',
    publishedAt: '2026-12-27',
    ctaTitle: 'たまった期間の数字をそろえる',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    toolHash: '#period=overdue', // 締切を過ぎた期間を選んだ形で開く
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '次の締切を忘れたくない方へ。予約サイトの一覧を貼るだけで報告の数字を集計し、偶数月の1日と10日にメールでお知らせします。終わった期間の分も、さかのぼって数えられます（無料プランのAI読み取りは月3回まで。提出はご自身で行います）。' },
  },
  {
    slug: 'gaikokujin-todokede-wasure',
    title: '外国人雇用状況の届出を忘れた・期限を過ぎたときの対処法｜ほかの漏れの探し方と連絡の文例',
    description: '外国人を雇ったとき・辞めたときのハローワークへの届出を忘れて期限を過ぎたら、最初にやることを状況別の表にしました。届出済みの人の一覧（写し）と名簿を突き合わせて漏れを探す方法、雇用保険の手続きも遅れていたときの遅延理由書などの書類、連絡の文例、罰則をまとめています。',
    publishedAt: '2026-12-28',
    ctaTitle: '期限を確かめて、次は在留期限も',
    tool: { label: '外国人雇用状況の届出の期限計算（雇入れ・離職）', href: '/tools/gaikokujin-todokede-kigen/' },
    service: { label: '在留期限リマインダー（スタッフ2人まで無料）', href: '/lab/zairyu-reminder/', lead: '届出のために全員の在留カードを見直すなら、在留期限も一緒に登録しておきたい方へ。カードを撮るだけで登録し、90日前から担当者にメールで知らせます（ハローワークへの届出の作成・提出はしません）。' },
  },
  {
    slug: 'nyusatsu-shushu-jidouka',
    title: '入札情報の収集を自動化する方法｜無料で新着を毎朝メールに（コードつき）',
    description: '国・自治体の入札情報の収集は、中小企業庁の官公需情報ポータルサイトとGoogleスプレッドシートで、費用をかけずに自動にできます。関数1行で一覧にする方法と、公式の検索APIから新着だけを毎朝メールで受け取るコード、止まったときの直し方、有料のサービスに替える目安をまとめました。',
    publishedAt: '2026-12-29',
    ctaTitle: '選ぶ手間と、公告を読む手間も減らしたいとき',
    service: { label: '入札アラートAIの先行版を見る（無料・2週間）', href: '/lab/nyusatsu-alert/', lead: '届いた新着から自社に合うものを選び、公告を読む手間も減らしたい方へ。会社のプロフィールとの合い具合で案件を選び、公告の要約をつけて毎朝メールで届けます。先行版は2週間無料で、自動で有料に切り替わりません（始まりは2027年1月後半から、有料版は月2,980円・税込の予定）。' },
  },
  {
    slug: 'minpaku-system-login',
    title: '民泊制度運営システムにログインできない・パスワードを忘れたとき｜ユーザ名は末尾に「.jj」',
    description: '民泊制度運営システムのユーザ名は、登録したメールアドレスの末尾に「.jj」を付けたものです。パスワードを忘れた、メールが変わった、紙で届け出た、自分の住宅が出てこないときの直し方と聞く先を表にしました。定期報告の締切から逆算した申込みの日と、書面で出す方法、問い合わせの文例もあります。',
    publishedAt: '2026-12-29',
    ctaTitle: 'ログインを待つあいだに、報告の数字をそろえる',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: 'ログインできたらすぐ入れられるように、数字を先に作っておきたい方へ。予約の一覧を貼ると報告の数字を集計し、偶数月の1日と10日にメールでお知らせします（無料プランのAI読み取りは月3回まで。システムへの入力と提出はご自身で行います）。' },
  },
  {
    slug: 'minpaku-airbnb-csv',
    title: 'Airbnbの予約一覧のCSVをダウンロードできないとき｜収入のCSVで代わりの表を作る手順',
    description: 'Airbnbで予約一覧のCSVが出せないときは、「ホスティング収入」のCSVから日付と泊数を取れます。日本語の画面での出し方、月末の予約が抜けない期間の選び方、入っていない人数の足し方、2か月ごとの定期報告の宿泊日数・延べ人数を出すExcelの式を、計算例つきでまとめました。',
    publishedAt: '2026-12-30',
    ctaTitle: 'CSVから、定期報告の数字を出す',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '2か月ごとに表を作り直すのを減らしたい方へ。Airbnbの収入のCSVを選び、人数と国籍を入れると、報告の数字と年180日の残りを集計します（システムへの入力と提出はご自身で行います）。' },
  },
  {
    slug: 'minpaku-180nichi-monthly',
    title: '民泊の180日とマンスリー賃貸の併用｜日数に数えない条件とAirbnbの30泊以上の扱い',
    description: '民泊の年180日を使い切りそうなとき、残りをマンスリー賃貸で貸すと日数に数えない扱いになる条件は、1か月以上・泊まる前の賃貸借契約・自治体が認めること。清掃を貸主が続けると旅館業と見られる場合や、Airbnbの30泊以上の扱い、切り替える日の計算例、届出先への文例もあります。',
    publishedAt: '2026-12-31',
    ctaTitle: '今年度に使った日数を数える',
    tool: { label: '民泊の年180日カウンター', href: '/tools/minpaku-180/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '賃貸で貸している間の「0日の報告」も忘れたくない方へ。偶数月の1日と10日に締切をメールでお知らせし、民泊の予約の一覧を貼ると、年180日に近づいたこともお知らせします。2〜3件お持ちの方の有料プラン（月1,980円・税込）は、住宅ごとに分けて集計します（数えない扱いになった賃貸の期間は予約に入れないでください。提出はご自身で行います）。' },
  },
  {
    slug: 'minpaku-teiki-houkoku-csv',
    title: '民泊の定期報告をCSVで出す方法｜項目の早見表・Excelの式と、画面入力で足りる場合',
    description: '民泊の定期報告は、住宅が1〜3件なら画面入力、件数が多いならCSVのアップロードが目安です。観光庁の2つの説明書で違うCSVの書き方（香港の列・報告期間・宿泊日）を表で並べ、電子宿泊者名簿からの出し方、Macで使えないときの代わり、宿泊日を作るExcelの式、エラーのときに見るところをまとめました。',
    publishedAt: '2027-01-01',
    ctaTitle: '報告に入れる数字を、先にそろえる',
    tool: { label: '民泊の定期報告の計算（2か月分の一覧から4つの数字を出す）', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '2か月ごとに数え直すのを減らしたい方へ。予約サイトの一覧を貼ると、画面に入れる日数・人数・国籍別の人数を集計し、偶数月の1日と10日にメールでお知らせします（アップロード用のCSVは作りません。無料プランのAI読み取りは月3回まで。入力と提出はご自身で行います）。' },
  },
  {
    slug: 'minpaku-airbnb-180nichi',
    title: 'Airbnbの180日の残り日数は？民泊の複数サイトの合算のしかた【Excelの式】',
    description: 'Airbnbの180泊の表示は掲載ごとの数で、同じ届出番号の掲載どうしも合算しません。Booking.comや直接の予約を足して、民泊の年180日の本当の残りを出す手順を、計算例とExcelの式でまとめました。閉じる夜の決め方、超えそうなときの取り消しの手数料、国への日数の報告の仕組みも載せています。',
    publishedAt: '2027-01-01',
    ctaTitle: '全部の予約サイトを合わせて数える',
    tool: { label: '民泊の年180日カウンター', href: '/tools/minpaku-180/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '予約サイトが2つ以上あり、数え直しを減らしたい方へ。それぞれの予約一覧を貼ると、同じ夜を1日にまとめて年度の日数を出し、150日・170日・180日に達したらメールでお知らせします。2か月ごとの定期報告の数字も一緒に出ます（入力と提出はご自身で行います）。' },
  },
  {
    slug: 'minpaku-toshima-jorei',
    title: '豊島区の民泊条例、既存の住宅も年120日｜いつからいつまで泊められる？予約の直し方',
    description: '豊島区の民泊は2026年12月16日から、既存の届出住宅も3月15日〜4月11日・7月1日〜9月1日・12月15日〜1月15日（正午から正午）しか泊められません。区切りをまたぐ予約の直し方、ゲストへの文例（日本語・英語）、閉じている間の0日の定期報告、年120日で続けるかの計算をまとめました。',
    publishedAt: '2027-01-02',
    ctaTitle: '泊められない夜にかかる予約を確かめる',
    hideTools: ['minpaku-180'],
    tool: { label: '定期報告の4つの数字だけを出す計算ツール', href: '/tools/minpaku-teiki-keisan/' },
    service: { label: '民泊の定期報告アシスト（1件まで無料）', href: '/lab/minpaku-report/', lead: '豊島区の住宅をお持ちの方へ。予約の一覧を貼って「豊島区の住宅」を選ぶと、次に泊められなくなる日と、その期間にかかる予約が管理画面に出ます。2か月ごとの定期報告の数字も集計し、0日の期間も締切の前にメールでお知らせします（入力と提出はご自身で行います）。' },
  },
]

// トップに出す読みもの。検索でまだ見つけてもらいにくい記事のうち、サービスの入口になるものを分野が偏らないように選ぶ。
// 一覧（/guides/）でも、ここに並べた順で各分野の先頭に出す。name はリンクの文言（長い title の代わり。記事の主な語を入れる）
export const HOME_GUIDES: { slug: string; name: string; note: string }[] = [
  { slug: 'minpaku-teiki-houkoku', name: '民泊の定期報告のやり方', note: '2か月ごと・偶数月15日の締切と、4つの数字の数え方' },
  { slug: 'minpaku-180nichi-kazoekata', name: '民泊の年180日の数え方', note: '正午から正午・4月1日から。数えない日と条例の上乗せ' },
  { slug: 'zairyu-kigen-kanri', name: '外国人スタッフの在留期限の管理', note: '台帳に要る列と、不法就労を防ぐ確認のしかた' },
  { slug: 'kyujin-nenrei-seigen', name: '求人の年齢制限はどこまでOK？', note: '6つの例外と理由の書き方、言い換えの例' },
  { slug: 'nyusatsu-sagashikata', name: '国・自治体の入札情報の探し方', note: '官公需情報ポータルサイトの使い方と、見落とさないコツ' },
  { slug: 'sekkotsuin-koukoku', name: '接骨院・鍼灸院の広告ガイドライン', note: '保険の書き方・SNSの扱い・言い換えの例' },
]
for (const h of HOME_GUIDES) if (!GUIDES.some((g) => g.slug === h.slug)) throw new Error(`HOME_GUIDES の ${h.slug} が GUIDES にありません`)

// 一覧（/guides/）の分け方（読む人ごと）。slug の頭で決める。どれにも当たらない記事は「そのほか」に出る
export interface GuideGroup { id: string; name: string; lead: string; prefixes: string[]; area?: { label: string; href: string } }
const GUIDE_GROUPS: GuideGroup[] = [
  { id: 'minpaku', name: '民泊のホスト・管理業者の方へ', lead: '定期報告・年180日・宿泊者名簿・宿泊税・外国語の案内と、代行や道具の費用です。', prefixes: ['minpaku'], area: { label: '民泊の方へ（無料ツールとサービス）', href: '/minpaku/' } },
  { id: 'koyou', name: '人を雇う会社の方へ', lead: '外国人スタッフの在留期限とハローワークへの届出、求人票の書き方です。', prefixes: ['zairyu', 'gaikokujin', 'kyujin', 'kotei-zangyou'], area: { label: '外国人を雇う会社の方へ（無料ツールとサービス）', href: '/gaikokujin-koyou/' } },
  { id: 'torihiki', name: '入札・補助金・発注の担当の方へ', lead: '入札の探し方と参加資格、補助金の探し方、フリーランスへの発注の決まりです。', prefixes: ['nyusatsu', 'hojokin', 'toriteki', 'freelance'] },
  { id: 'omise', name: 'お店・施術所の方へ', lead: '接骨院・鍼灸院の広告の決まりです。', prefixes: ['sekkotsuin', 'sejutsu'] },
  { id: 'kaihatsu', name: 'サービスを作りたい方へ', lead: '開発の頼み方と、見積もりの見方です。', prefixes: ['mitsumori', 'revenue-share'] },
]
const OTHER_GROUP: GuideGroup = { id: 'other', name: 'そのほか', lead: '', prefixes: [] }
export const groupOf = (slug: string) => GUIDE_GROUPS.find((x) => x.prefixes.some((p) => slug === p || slug.startsWith(`${p}-`))) ?? OTHER_GROUP
// トップに出す記事と、その続きの記事（slug の頭が同じもの。定期報告のやり方 → 忘れたとき・代行料金）→ 新しい順
const homeRank = (slug: string) => { const i = HOME_GUIDES.findIndex((h) => slug === h.slug || slug.startsWith(`${h.slug}-`)); return i < 0 ? HOME_GUIDES.length : i }
export const GUIDES_BY_GROUP = [...GUIDE_GROUPS, OTHER_GROUP]
  .map((group) => ({
    group,
    items: GUIDES.map((g, i) => ({ g, i }))
      .filter((x) => groupOf(x.g.slug) === group)
      .sort((a, b) => homeRank(a.g.slug) - homeRank(b.g.slug) || Number(HOME_GUIDES.some((h) => h.slug === b.g.slug)) - Number(HOME_GUIDES.some((h) => h.slug === a.g.slug)) || b.i - a.i)
      .map((x) => x.g),
  }))
  .filter((x) => x.items.length > 0)
