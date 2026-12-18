// サイト全体の設定。公開前にここだけ書き換えればOK。
export const SITE = {
  name: 'メルーソフト',
  // 英字表記（ロゴ・英語の場面で使う）
  nameEn: 'MeruSoft',
  // 公開URL。ビルド時の SITE_URL があればそちらが優先
  url: process.env.SITE_URL || 'https://meru-soft.com',
  email: 'contact@meru-soft.com', // 公開用の連絡先（Cloudflare Email Routing で転送。個人のアドレスは出さない）
  // Formspree のフォームID（https://formspree.io/f/xxxxxxx の xxxxxxx）。入れるとサイト内フォームが有効になる
  formspreeId: 'xrpkgkan',
  // 外部のお問い合わせフォームURL（Googleフォームなど）。formspreeId が空のときのボタン先
  contactFormUrl: '',
  github: 'https://github.com/sub-work-1990',
  x: 'https://x.com/meru_soft_jp', // 公式の X アカウント（SNS 自動投稿の投稿先）
  instagram: 'https://www.instagram.com/meru_soft_jp/',
  threads: 'https://www.threads.com/@meru_soft_jp',
  // GA4 の測定ID（G-XXXXXXXXXX）。空なら計測タグを出さない。ワークフローの PUBLIC_GA_ID が優先
  gaId: process.env.PUBLIC_GA_ID || 'G-KYCBMDQWPR',
  description:
    'メルーソフトは、AIとWebで小さな業務課題を解くサービスをつくる個人の開発スタジオです。',
}

export const SERVICES = [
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
    lab: 'sejutsu-ad-check', // 公開前の説明・事前登録ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '接骨院・鍼灸院・整体院の広告文をAIがチェック',
    body: '広告文を貼るだけで、厚労省の広告ガイドラインで使えない表現をAIが洗い出し、そのまま使える言い換え案まで作ります。',
    price: '月額980円（税込・予定）・無料プランあり（予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/sejutsu-ad-check.webp',
    url: '',
    status: '近日公開',
  },
  {
    name: '求人票チェック',
    lab: 'kyujin-check', // 公開前の説明・事前登録ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '求人票の法令違反・書き漏れをAIが指摘',
    body: '求人原稿を貼るだけで、年齢・性別の制限や固定残業代の書き方、2024年4月の労働条件明示ルールで必要な項目の漏れを指摘し、直した原稿を作ります。',
    price: '月額980円（税込・予定）・無料プランあり（予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/kyujin-check.webp',
    url: '',
    status: '近日公開',
  },
  {
    name: 'やさしい掲示',
    lab: 'tagengo-keiji', // 公開前の説明・事前登録ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '外国人スタッフに伝わる職場の掲示物を作成',
    body: '貼り紙や作業手順を撮影するだけで、ふりがな付きの「やさしい日本語」とベトナム語・英語などの母語を並べたA4の掲示物を作ります。',
    price: '月額980円（税込・予定）・無料プランあり（予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/tagengo-keiji.webp',
    url: '',
    status: '近日公開',
  },
  {
    name: 'ハウスガイド',
    lab: 'minpaku-guide', // 公開前の説明・事前登録ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '民泊・小さな宿のハウスルールを多言語に',
    body: '騒音・ゴミ・設備・緊急時のルールを日本語で書くだけで、英語・中国語・韓国語などの案内ページと、部屋に貼るQRコードの印刷シートを作ります。',
    price: '月額980円（税込・予定）・無料プランあり（予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/minpaku-guide.webp',
    url: '',
    status: '近日公開',
  },
  {
    name: 'パブコメウォッチ',
    lab: 'pubcome-watch', // 公開前の説明・事前登録ページ（/lab/<slug>/、中身は src/lab.ts）
    tagline: '関係するパブリックコメントだけを毎朝メールで',
    body: '業界のキーワードを登録しておくと、e-Govに出た意見募集・結果公示から一致するものを毎朝届け、何が変わるのかをAIが3文で要約します。',
    price: '月額980円（税込・予定）・無料プランあり（予定）',
    tags: ['Nuxt 4', 'Claude API', 'Stripe'],
    image: '/works/pubcome-watch.webp',
    url: '',
    status: '近日公開',
  },
]

// これまでの歩み（実績として見せる。個人の経歴紹介にはしない）
export const TRACK = [
  { stage: 'SIer', body: '業務システムの要件定義・設計・開発・運用を経験。お客様の業務を理解して、仕様に落とし込む力を身につけました。' },
  { stage: 'データサイエンス', body: 'データ分析と業務のDX推進に携わり、数字をもとに改善を回す考え方を身につけました。' },
  { stage: '副業でSaaSを立ち上げ', body: '副業として業務向けSaaSを一つ立ち上げ、有料のお客様を獲得し、現在も運用を続けています。' },
  { stage: 'メルーソフト', body: 'その経験をもとに、AIを使った小さなSaaSを自社で企画・開発・運営しながら、サービスを作りたい方の立ち上げを支援しています。' },
]

// メルーソフトに頼む理由
export const STRENGTHS = [
  { title: '作って終わりにしない', body: '自分でもサービスを立ち上げ、売上を立てて運用しています。集客、課金、解約、問い合わせ対応まで、公開後に起きることを前提に設計します。' },
  { title: '相見積もりのいちばん低い金額で', body: '一人で企画から運用まで担当し、営業や管理のコストがかからないため、他社のお見積もりのうちいちばん低い金額で、同じ内容をお受けできます。' },
  { title: '初期費用0円も選べる', body: '開発費をいただく代わりに、公開後の売上の一部を分け合う形も選べます。うまくいくほど、こちらも報われる関係です。' },
]

export const SKILLS = [
  { area: 'Web開発', items: ['Vue.js / Nuxt', 'TypeScript / Node.js', 'Next.js / React', 'スマホ対応の画面設計'] },
  { area: 'AI・データ', items: ['生成AI（Claude API）の組み込み', '画像・PDFの読み取り', 'データ分析（Python）', 'ダッシュボード（Tableau）'] },
  { area: '業務・DX', items: ['要件定義・業務フロー整理', '業務アプリ（FileMaker）', 'Google Apps Script', '既存業務の自動化'] },
  { area: '公開・運用', items: ['AWS / クラウド', 'データベース設計', 'Stripe（サブスク決済）', 'アクセス解析と改善'] },
]

// サブパス配信（BASE_PATH を付けたとき）でもリンクが壊れないようにする
export const u = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path

// お問い合わせ先（フォーム → メール の順で使う。どちらも空なら null）
export const contactHref = () =>
  SITE.contactFormUrl || (SITE.email ? `mailto:${SITE.email}` : null)

// お問い合わせの「ご用件」のうち、アイデアの持ち込み・共同事業の相談（/ideas/ のフォームの既定。GA4 の contact_submit の label になる）
export const IDEA_TOPIC = 'アイデアを一緒に形にしたい（持ち込み・共同事業）'
