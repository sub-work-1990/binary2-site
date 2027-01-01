// 業界別の窓口ページ（/<slug>/。src/pages/[area].astro）。その業界の人が業界の言葉で探して、準備中のサービス・無料ツール・
// 解説漫画・相談窓口に1か所で行き着けるようにする。小さな会社のサイトが広告なしで問い合わせを得ている形
// （1業界・買える物・相談窓口）を、いまのドメインの中で作るためのもの。
// - どの窓口に並ぶかは slug の頭で決める（prefixes。例：minpaku で始まる LP・ツール・漫画は民泊の窓口に並ぶ）。
//   新しく作る LP・ツール・漫画は、業界の頭をそろえて slug を付ける
// - 法令の中身は窓口に書き足さず、根拠つきで確かめてある各ページ（漫画の説明文・ツール・LP）から引く。
//   例外は duties（やることの早見表）だけ。根拠の一次情報と確認日を必ず付け、詳しい説明は各ページへ送る
// - 相談フォームの source は area_<slug>（GA4 の contact_submit で数える）
type AreaLink = { href: string; label: string }
export interface Area {
  slug: string // 窓口ページの URL（/<slug>/）
  name: string // 業界の呼び名（パンくず・フッター・各ページからの案内に出す。例：民泊の方へ）
  prefixes: string[] // この頭で始まる slug（またはちょうど同じ slug）が窓口に並ぶ
  title: string // <title>
  description: string // 検索結果に出す説明
  eyebrow: string // 見出しの上の英字
  heading: string // h1（改行は \n）
  lead: string // h1 の下の文。{brand} は屋号に置き換わる
  consultHeading: string // 相談の節の見出し
  consultLead: string // 相談の節の書き出し（「たとえば：」まで）
  examples: string[] // 作れる仕組みの例
  experts: string // 代行・法律の判断の相談先（FAQ に入る）
  faqs: { q: string; a: string }[] // 業界ごとの FAQ（相談の費用・金額・代行の3つはページが足す）
  // やることの早見表（検索から来た人の答え。最初の節に出す）
  duties?: {
    heading: string // h2
    lead: string // 表の前の答え（1〜2文）
    note: string // 表の前に出す、どちらの列を見るかの説明
    noteLink: AreaLink
    columns: [string, string, string]
    rows: { when: string; what: string; body: string; who: string; links: AreaLink[] }[]
    next: { text: string; href: string; label: string } // 表のすぐ下の案内（公開中のサービス）
    scope: string // この表に入れていないこと・確かめ先
    scopeLink?: AreaLink
    basis: { label: string; url: string }[]
    checkedAt: string // 根拠を読んだ日（写しで読んだものはその旨も）
  }
  // 看板のプロダクト（窓口の中心に置く大きな構想）。小さな道具の寄せ集めに見せず、何を目指しているかを先に見せる
  flagship?: {
    lab: string // 看板の準備中ページの slug（/lab/<slug>/。画像・名前・説明はそこから引く）
    heading: string // 目指すこと（h2）
    body: string // その説明
    pillars: { title: string; body: string }[] // 柱（3つ前後）
    roadmap: { when: string; title: string; body: string; done?: boolean }[] // 作る順番（予定）。done はできたもの
  }
  order: number // フッターでの並び
}

// 1業界ごとに src/data/areas/<slug>.ts に置く（export default { ... } satisfies Area）
const modules = import.meta.glob<{ default: Area }>('./data/areas/*.ts', { eager: true })
export const AREAS: Area[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order)

export const areaOf = (slug: string): Area | undefined =>
  AREAS.find((a) => a.prefixes.some((p) => slug === p || slug.startsWith(`${p}-`)))
