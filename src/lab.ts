// 需要検証ダミー（準備中のサービスの事前登録ページ）。
// まだ作っていないサービスの説明ページを出し、訪問数と事前登録数で「作る価値があるか」を確かめる。
// - 存在しないものを「使える」と見せない。どのページも「準備中」「料金は予定」と明記し、お金は受け取らない
// - 他社の名前・ロゴ・デザイン・文章は使わない（同じジャンルの独自ページとして作る）
// - 事前登録のメールアドレスは「公開時のお知らせ1通」だけに使う（同意のチェック必須）
// - アイデアの段階（kind が 'service' でないもの）は検索に出さない（noindex）。訪問は SNS・ツールからの案内で集める
//   （中身の薄いページを量産すると、サイト全体の検索の評価が下がるため）。作ってある service の LP は検索に出す
// 判定のルールは ops の README「実験枠」を参照。期限が来たページは closed: true にして登録を止める
export interface LabItem {
  slug: string // URL（/lab/<slug>/）と GA4 の label に使う
  name: string
  tagline: string
  audience: string
  problem: string[] // 誰の、どんな面倒を解くか
  features: string[] // 予定している機能
  plan: string // 予定の料金（必ず「予定」と書く）
  basis: { label: string; url: string }[] // 根拠の法律・公的情報（無ければ空）
  startedAt: string // 計測の開始日（YYYY-MM-DD）
  kind?: 'service' | 'idea' // service＝作ってあり公開準備中（トップのサービス一覧から来る）、idea＝アイデア段階（既定）
  image?: string // 画面のイメージ（public/ からのパス）
  closed?: boolean // 計測を終えたら true（フォームを閉じる）
  order?: number // 一覧での並び（無ければ新しい順で後ろ）
}

// 1件ごとに src/data/lab/<slug>.ts に置く（export default { ... } satisfies LabItem）。
// 1つの配列に足していくと、同じ夜に作った試作の PR 同士がぶつかるため。
// 並び：order（小さい順、無いものは後ろ）→ startedAt の新しい順 → slug
const modules = import.meta.glob<{ default: LabItem }>('./data/lab/*.ts', { eager: true })
export const LAB: LabItem[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || b.startedAt.localeCompare(a.startedAt) || a.slug.localeCompare(b.slug))
