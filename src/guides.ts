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
  tool?: GuideLink // 題材のミニツール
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
    title: '取適法とフリーランス法の違いと見分け方｜発注メール1通で両方を満たす書き方',
    description: '2026年1月に始まった取適法（旧下請法）とフリーランス法の違い。発注する側の資本金・従業員数と相手でどちらが掛かるかの見分け方、発注書の記載事項の比べ表、両方を満たす発注メールの例、支払期日の数え方をまとめました。',
    publishedAt: '2026-12-18',
    tool: { label: 'フリーランス法の支払期日チェック（60日ルール）', href: '/tools/freelance-shiharai-kijitsu/' },
    service: { label: '発注書チェック（準備中のサービス）', href: '/lab/hatchu-check/', lead: '書いた発注文に書き漏れがないかをまとめて確かめたい方へ。' },
  },
  {
    slug: 'minpaku-gaikokugo-annai',
    title: '民泊の外国語の案内は義務？法7条・9条の8項目と英語のハウスルール文例',
    description: '民泊で外国人の宿泊者に外国語で伝える義務と英語の文例。設備・交通・災害時の連絡先・騒音・ごみ・火災など8項目を観光庁のガイドラインに沿って表にし、置き方（紙・タブレット・電話）、2026年7月の技術的助言、置く前のチェックリストもまとめました。',
    publishedAt: '2026-12-19',
    service: { label: 'ハウスガイド（準備中のサービス）', href: '/lab/minpaku-guide/', lead: 'ハウスルールを日本語で書くだけで、英語・中国語・韓国語の案内ページと部屋に貼るシートを作りたい方へ。' },
  },
  {
    slug: 'minpaku-teiki-houkoku',
    title: '民泊の定期報告のやり方｜偶数月15日の締切と4項目の数え方（例つき）',
    description: '住宅宿泊事業法の定期報告（2か月ごと）の締切カレンダー、宿泊日数・宿泊者数・延べ宿泊者数・国籍別の数え方の例、0件の報告、予約サイトの一覧から数えるときにずれやすいところ、出す前のチェックリストをまとめました。',
    publishedAt: '2026-12-19',
    tool: { label: '民泊の年180日カウンター', href: '/tools/minpaku-180/' },
    service: { label: '民泊の定期報告アシスト（準備中のサービス）', href: '/lab/minpaku-report/', lead: '予約一覧を貼るだけで、定期報告の数字と年180日をまとめて集計したい方へ。' },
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
    service: { label: '求人票チェック（準備中のサービス）', href: '/lab/kyujin-check/', lead: '求人票全体の書き漏れや問題のある表現を、まとめて確かめたい方へ。' },
  },
  {
    slug: 'minpaku-shukuhakusha-meibo',
    title: '民泊の宿泊者名簿の書き方｜記入例と外国人の旅券の写し・3年保存・旅館業との違い',
    description: '住宅宿泊事業法の宿泊者名簿に書く項目（氏名・住所・職業・宿泊日、外国人は国籍・旅券番号）と旅館業との違い、全員分の記入例、本人確認（対面・ビデオ）、旅券の写しと見せてもらえないときの対応（英語の文例）、3年の保存、名簿から定期報告の国籍別を数える例、チェックリストをまとめました。',
    publishedAt: '2026-12-20',
    tool: { label: '民泊の年180日カウンター', href: '/tools/minpaku-180/' },
    service: { label: '民泊の定期報告アシスト（準備中のサービス）', href: '/lab/minpaku-report/', lead: '予約一覧を貼るだけで、定期報告の宿泊日数・宿泊者数・延べ宿泊者数をまとめて集計したい方へ。' },
  },
  {
    slug: 'minpaku-180nichi-kazoekata',
    title: '民泊の年180日の数え方｜正午から正午・4月1日から・数えない日と条例の上乗せ',
    description: '住宅宿泊事業法の年180日を正しく数える方法。「1日」は正午から翌日の正午、「1年」は4月1日の正午からという決まりと例、同じ夜の2組・年度をまたぐ予約の数え方、ノーショーなど数えない日、条例でさらに短くなる地域、180日を超えたいときの選択肢をまとめました。',
    publishedAt: '2026-12-20',
    tool: { label: '民泊の年180日カウンター', href: '/tools/minpaku-180/' },
    service: { label: 'みんぱく台帳（準備中のサービス）', href: '/lab/minpaku-daicho/', lead: '予約サイトのカレンダーをつなぐだけで、物件ごとの年180日の残りと定期報告の期間を自動でそろえたい方へ。' },
  },
  {
    slug: 'zairyu-kigen-kanri',
    title: '外国人スタッフの在留期限の管理方法｜台帳の列・特例期間・不法就労を防ぐ確認',
    description: '在留カードで確かめるところ、在留期間の更新を申請できる時期（6か月以上なら満了日のおおむね3か月前から）、満了日までに申請したときの特例期間（最長2か月）の数え方と例、雇う側の台帳の列と知らせるタイミング、不法就労助長罪をまとめました。',
    publishedAt: '2026-12-20',
    tool: { label: '在留期間更新の申請はいつから？特例期間の計算', href: '/tools/zairyu-koushin-kigen/' },
    service: { label: '在留期限リマインダー（準備中のサービス）', href: '/lab/zairyu-reminder/', lead: '在留カードを撮るだけで在留期限を登録し、90日前から担当者にメールで知らせてほしい方へ。' },
  },
  {
    slug: 'kyujin-nenrei-seigen',
    title: '求人の年齢制限はどこまでOK？6つの例外と理由の書き方・言い換えの例',
    description: '募集・採用の年齢制限は労働施策総合推進法で原則禁止。認められる6つの例外（定年を上限・法令・キャリア形成・技能の継承・芸術芸能・高年齢者など）と付けられる上限・下限、例外を使うときの理由の示し方、「35歳まで」「若い方歓迎」の言い換え、性別の表現、出す前のチェックリストをまとめました。',
    publishedAt: '2026-12-20',
    service: { label: '求人票チェック（準備中のサービス）', href: '/lab/kyujin-check/', lead: '求人原稿を貼るだけで、年齢・性別の表現と書き漏れをまとめて確かめたい方へ。' },
  },
  {
    slug: 'sekkotsuin-koukoku',
    title: '接骨院・整骨院・鍼灸院の広告ガイドラインの要点｜保険の書き方・SNSの扱い・言い換えの例',
    description: '接骨院・整骨院・鍼灸院・マッサージ院の看板やチラシに書ける事項（告示の一覧）と、厚生労働省の広告ガイドライン（令和7年2月18日）で書けない例、ホームページ・SNS の広告の扱い、保険（療養費）の書き方、言い換えの例、出す前のチェックリストをまとめました。',
    publishedAt: '2026-12-20',
    tool: { label: '接骨院・鍼灸院の広告ガイドライン チェック', href: '/tools/sejutsu-kokoku-check/' },
    service: { label: '施術所広告チェック（準備中のサービス）', href: '/lab/sejutsu-ad-check/', lead: '広告文を貼るだけで、書けない表現の指摘と言い換え案をまとめて受け取りたい方へ。' },
  },
  {
    slug: 'nyusatsu-shikaku-koushin',
    title: '入札参加資格の更新と期限の管理｜国・県・市で違う有効期間と定期受付、逃したときの扱い',
    description: '入札参加資格の更新で気にする3つの期限（有効期間・定期受付・証明書の発行日）、全省庁統一資格・国土交通省・埼玉県の日程の例、更新を逃したときの失効の例、建設工事の経審の有効期限、まとめて管理する表の列と計算の例、申請の共通化の動きをまとめました。',
    publishedAt: '2026-12-21',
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
    title: '東京都の宿泊税が民泊にも｜2027年4月から3%・13,000円未満は非課税、登録は2026年12月末までに',
    description: '東京都の宿泊税が2027年4月1日の宿泊分から民泊（住宅宿泊事業・特区民泊）にもかかります。何が変わるか、特別徴収義務者の登録などの民泊の事業者がやること、宿泊料金に含むもの・含まないもの（清掃料など）、準備のチェックリストをまとめました。',
    publishedAt: '2026-12-21',
    tool: { label: '民泊の年180日カウンター', href: '/tools/minpaku-180/' },
    service: { label: 'みんぱく台帳（準備中のサービス）', href: '/lab/minpaku-daicho/', lead: '宿泊の記録を1つの台帳にそろえて、毎月の手続きの数字を集めやすくしたい方へ。' },
  },
  {
    slug: 'minpaku-henko-todoke',
    title: '民泊の変更届の出し方｜管理業者の乗り換えは「事前」、ほかは30日以内。家主不在への切り替えの順番',
    description: '住宅宿泊事業（民泊）の届出事項が変わったときの手続きを、変えることごとに表にしました。30日以内の変更届・管理業者の乗り換えの事前の届出・報告で済むもの・新規の届出になるもの、期限の日付の例、家主居住型から不在型に切り替えるときの順番（消防・委託・届出）と罰則を、法律と自治体の案内からまとめています。',
    publishedAt: '2026-12-21',
    tool: { label: '民泊の変更届・廃業届の振り分けと期限', href: '/tools/minpaku-henko-todoke/' },
    service: { label: 'みんぱく台帳（準備中のサービス）', href: '/lab/minpaku-daicho/', lead: '物件ごとの届出の内容・委託先の管理業者・年180日を、1つの台帳で追いたい方へ。' },
  },
]
