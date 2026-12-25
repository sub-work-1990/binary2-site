// サイト全体の設定。公開前にここだけ書き換えればOK。
export const SITE = {
  name: 'メルーソフト',
  // 英字表記（ロゴ・英語の場面で使う）
  nameEn: 'MeruSoft',
  // 公開URL。ビルド時の SITE_URL があればそちらが優先
  url: process.env.SITE_URL || 'https://meru-soft.com',
  email: 'contact@meru-soft.com', // 公開用の連絡先（Cloudflare Email Routing で転送。個人のアドレスは出さない）
  // Formspree のフォームID（フォームのURL formspree.io/f/〈ID〉 の〈ID〉の部分）。入れるとサイト内フォームが有効になる
  formspreeId: 'xrpkgkan',
  // 外部のお問い合わせフォームURL（Googleフォームなど）。formspreeId が空のときのボタン先
  contactFormUrl: '',
  github: 'https://github.com/sub-work-1990',
  x: 'https://x.com/meru_soft_jp', // 公式の X アカウント（SNS 自動投稿の投稿先）
  instagram: 'https://www.instagram.com/meru_soft_jp/',
  threads: 'https://www.threads.com/@meru_soft_jp',
  // LINE 公式アカウント（ops#95。無料のコミュニケーションプラン、ベーシック ID @594cdnoq）。lineAdd は友だち追加の URL、line は sameAs 用の変わらない URL
  lineAdd: 'https://lin.ee/TsW96sm',
  line: 'https://line.me/R/ti/p/@594cdnoq',
  // GA4 の測定ID（G-XXXXXXXXXX）。空なら計測タグを出さない。ワークフローの PUBLIC_GA_ID が優先
  gaId: process.env.PUBLIC_GA_ID || 'G-KYCBMDQWPR',
  description:
    'メルーソフトは、AIとWebで小さな業務課題を解くサービスをつくる少人数の開発スタジオです。',
}

export const SERVICES = [
  {
    // メイン（大型枠、ops#102）。民泊の窓口（/minpaku/）の看板なので先頭に置く
    name: 'みんぱく台帳',
    lab: 'minpaku-daicho',
    tagline: '民泊のホストと管理業者・清掃業者のための運営の基盤',
    body: '予約サイトのカレンダーをつなぐだけで、年度の宿泊日数と年180日までの残り、次の定期報告の締切、今月の予約が1つの台帳にそろいます。これから清掃スタッフのスマホ画面と、管理業者さがし・委託の記録を足していきます。',
    price: '1物件は無料（予定）・2物件目からの料金は公開時にお知らせ',
    tags: ['Nuxt 4', 'TypeScript', 'Cloudflare D1', 'iCal'],
    image: '/works/minpaku-daicho.webp',
    url: '',
    status: '開発中',
  },
  {
    name: '民泊の定期報告アシスト',
    lab: 'minpaku-report', // 紹介ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '予約一覧を貼るだけで、2か月ごとの定期報告の数字を集計',
    body: 'Airbnb や Booking.com などの予約一覧を貼ると、AIが日付と人数を読み取り、宿泊日数・宿泊者数・延べ宿泊者数・国籍別の人数を報告の期間ごとに集計します。締切と年180日の上限が近いこともメールでお知らせします。',
    price: '無料プランあり（届出住宅1件まで）・月額1,980円（税込、3件まで）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/minpaku-report.webp',
    url: 'https://minpaku-report.meru-soft.com/',
    status: '公開中',
  },
  {
    name: '在留期限リマインダー',
    lab: 'zairyu-reminder', // 紹介ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '外国人スタッフの在留期限を、期限の前にメールで',
    body: '在留カードを撮るだけで在留資格と在留期限を登録し、90日・60日・30日・14日前と当日に担当者へメールでお知らせします。カードの写真と番号は保存しません。',
    price: '無料プランあり（スタッフ2人まで）・有料プランは準備中（月額2,980円・税込の予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/zairyu-reminder.webp',
    url: 'https://zairyu-reminder.meru-soft.com/',
    status: '公開中',
  },
  {
    name: 'Yoru Menu',
    lab: 'yoru-menu', // 公開前の説明・事前登録ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '夜のお店向け 多言語メニュー＆料金ページ',
    body: '料金表の写真をアップするだけで、AIがセット料金・延長・指名料・TAXまで読み取り、英語・中国語（繁体／簡体）・韓国語・タイ語の料金ページとお会計シミュレーター、QR付き卓上POPを自動生成します。',
    price: '月額1,980円（税込・予定）・14日間無料（予定）',
    tags: ['Nuxt 4', 'TypeScript', 'PostgreSQL', 'Claude API', 'Stripe'],
    image: '/works/yoru-menu.webp',
    url: '', // 公開URLが決まったら入れる（空ならボタン非表示）
    status: '近日公開',
  },
  {
    name: '入札アラートAI',
    lab: 'nyusatsu-alert', // 公開前の説明・事前登録ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '国・自治体の入札案件をAIが選んで毎朝メール',
    body: '官公需情報ポータルから新着の入札案件を毎朝取得し、AIが会社プロフィールとの適合度を0〜100で採点。有望な案件は公告・仕様書PDFまで読んで要約し、1通のメールにまとめて届けます。',
    price: '月額2,980円（税込・予定）・14日間無料（予定）',
    tags: ['Nuxt 4', 'TypeScript', 'PostgreSQL', 'Claude API', 'Stripe'],
    image: '/works/nyusatsu-alert.webp',
    url: '',
    status: '近日公開',
  },
  {
    name: '施術所広告チェック',
    lab: 'sejutsu-ad-check', // 紹介ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '接骨院・鍼灸院・整体院の広告文をAIがチェック',
    body: '広告文を貼るだけで、厚労省の広告ガイドラインで使えない表現をAIが洗い出し、そのまま使える言い換え案まで作ります。',
    price: '無料プランあり・有料プランは準備中（月額2,980円・税込の予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/sejutsu-ad-check.webp',
    url: 'https://sejutsu-ad-check.meru-soft.com/',
    status: '公開中',
  },
  {
    name: '求人票チェック',
    lab: 'kyujin-check', // 紹介ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '求人票の法令違反・書き漏れをAIが指摘',
    body: '求人原稿を貼るだけで、年齢・性別の制限や固定残業代の書き方、2024年4月の労働条件明示ルールで必要な項目の漏れを指摘し、直した原稿を作ります。',
    price: '無料プランあり・有料プランは準備中（月額1,980円・税込の予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/kyujin-check.webp',
    url: 'https://kyujin-check.meru-soft.com/',
    status: '公開中',
  },
  {
    name: 'やさしい掲示',
    lab: 'tagengo-keiji', // 紹介ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '外国人スタッフに伝わる職場の掲示物を作成',
    body: '貼り紙や作業手順を撮影するだけで、ふりがな付きの「やさしい日本語」とベトナム語・英語などの母語を並べたA4の掲示物を作ります。',
    price: '無料プランあり・有料プランは準備中（月額1,980円・税込の予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/tagengo-keiji.webp',
    url: 'https://tagengo-keiji.meru-soft.com/',
    status: '公開中',
  },
  {
    name: 'ハウスガイド',
    lab: 'minpaku-guide', // 紹介ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '民泊・小さな宿のハウスルールを多言語に',
    body: '騒音・ゴミ・設備・緊急時のルールを日本語で書くだけで、英語・中国語・韓国語などの案内ページと、部屋に貼るQRコードの印刷シートを作ります。',
    price: '無料プランあり・有料プランは準備中（月額1,980円・税込の予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/minpaku-guide.webp',
    url: 'https://minpaku-guide.meru-soft.com/',
    status: '公開中',
  },
  {
    name: 'パブコメウォッチ',
    lab: 'pubcome-watch', // 紹介ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '関係するパブリックコメントだけをメールで',
    body: '業界のキーワードを登録しておくと、e-Govに出た意見募集・結果公示から一致するものだけをメールで届けます。毎朝の配信と、何が変わるのかのAIの3文要約は有料プランで予定しています。',
    price: '無料プランあり（週1回配信）・有料プランは準備中（月額2,980円・税込の予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/pubcome-watch.webp',
    url: 'https://pubcome-watch.meru-soft.com/',
    status: '公開中',
  },
]

// 実績（経歴ではなく「何をやっていて、何が動いているか」を見せる。数字は事実と言える範囲で、ぼかして書く）
// 「20年以上・10件以上」はつくる人の個人の経験（ops#143）。勤め先の名前・サービス名・業種・利用者数は書かない
export const RESULTS = [
  { title: 'Webの開発・運用 20年以上', body: 'つくる人の個人の経験として、Webサービスの開発・運用に20年以上たずさわり、10件以上のサービスに関わってきました。企画・設計・開発・運用までひととおり経験したフルスタックエンジニアで、得意はインフラ・バックエンド・データベースの設計です。' },
  { title: '業務向けSaaSを運用中', body: '自分たちで立ち上げた業務向けSaaSを、約40ユーザーにお使いいただきながら、約半年運用しています（サービス名は控えています）。' },
  { title: '自社サービスと無料ツール', body: '法令の確認や書類づくりを手伝う小さなサービスと無料ツールを、企画から開発・公開まで自分たちで手がけています。' },
  { title: 'このサイトも自動で回る', body: '無料ツールの追加、解説記事、SNSへの投稿、アクセスの集計まで、このサイトの運営そのものを自動の仕組みで毎日回しています。' },
]

// メルーソフトに頼む理由（最安値の保証はしない。景表法に注意）
export const STRENGTHS = [
  { title: 'たいていの手作業は、自動にできる', body: '転記、集計、チェック、通知、書類づくり。毎回同じ手順でやっている作業なら、スプレッドシートでも業務システムでも、たいていは仕組みに置き換えられます。' },
  { title: '作って終わりにしない', body: '自分たちでもサービスを立ち上げ、運用しています。集客、課金、解約、問い合わせ対応まで、公開後に起きることを前提に設計します。' },
  { title: 'お見積もりを低くできる理由', body: '少人数でAIを使って速く作り、大きな利益を求めていないため、他社の相見積もりのうちいちばん低い金額でお受けしています。初期費用0円（公開後の売上を分け合う形）も選べます。' },
  { title: '新しいものほど歓迎です', body: 'いろいろなことに挑戦したいので、前例のない仕組みや、どこにも売っていない道具のご相談も歓迎です。お話をうかがって、新しいものを作ります。' },
]

// 小さなご依頼の例（About の最後の「まずは無料で相談」の上に出す）
export const SMALL_REQUESTS = [
  'スプレッドシートの集計・転記を自動に',
  '毎朝のチェックや期限の通知を自動に',
  '紙やPDFの内容を読み取って入力',
  '問い合わせ・予約の整理と返信の下書き',
]

export const SKILLS = [
  { area: '業務の自動化', items: ['Google Apps Script', 'スプレッドシート・Excelの自動化', '定期実行と通知（Slack・メール）', '業務アプリ（FileMaker）'] },
  { area: 'Web開発', items: ['Vue.js / Nuxt', 'TypeScript / Node.js', 'Next.js / React', 'スマホ対応の画面設計'] },
  { area: 'AI・データ', items: ['生成AI（Claude API）の組み込み', '画像・PDFの読み取り', 'データ分析（Python）・ダッシュボード', '要件定義・業務フロー整理'] },
  { area: '公開・運用', items: ['AWS / クラウド', 'データベース設計', 'Stripe（サブスク決済）', 'アクセス解析と改善'] },
]

// サブパス配信（BASE_PATH を付けたとき）でもリンクが壊れないようにする
export const u = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path

// お問い合わせ先（フォーム → メール の順で使う。どちらも空なら null）
export const contactHref = () =>
  SITE.contactFormUrl || (SITE.email ? `mailto:${SITE.email}` : null)
