// 無料のミニツール（ブラウザの中だけで動く小さな計算・チェック）。毎日の「試作」の置き場所。
// - 入力はブラウザの外に送らない（サーバー・AI を使わない）。個人情報を入れさせる作りにしない
// - 「参考の計算」であることと、根拠の公的情報を必ず書く。判断を言い切らない
// - 使われたら GA4 に tool_use（label = slug）を1回送る（ToolFrame が用意する window.b2ToolUse を呼ぶ）
// - 関係する本サービス・準備中ページへの案内を1つ付ける（cta_click で数える）
// - 検索に出すのは品質チェック（scripts/check-prototypes.mjs）を通ったものだけ。closed にしたら noindex
// 判定のルール（伸びたら本作り、伸びなければ宣伝をやめる）は ops の strategy/README.md「成功の基準」
export interface ToolItem {
  slug: string // URL（/tools/<slug>/）と GA4 の label に使う
  name: string
  tagline: string
  audience: string
  related?: { label: string; href: string } // 案内先。サイト内は '/lab/<slug>/' のように書く（u() で前置きを付ける）
  notes: string[] // 数え方・考え方のポイント（2つ以上・合わせて120字以上）。計算機だけの薄いページにしないため
  basis: { label: string; url: string }[] // 根拠。1つ以上は公的機関（go.jp・lg.jp・都道府県・市区町村）のページ
  startedAt: string // 公開（計測の開始）日 YYYY-MM-DD
  closed?: boolean // 宣伝をやめたら true（一覧から外し、検索にも出さない＝noindex。ページは残す）
}

// 1件ごとに src/data/tools/<slug>.ts に置く（export default { ... } satisfies ToolItem）。
// 1つの配列に足していくと、同じ夜に作った試作の PR 同士がぶつかるため。並びは startedAt の新しい順
const modules = import.meta.glob<{ default: ToolItem }>('./data/tools/*.ts', { eager: true })
export const TOOLS: ToolItem[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => b.startedAt.localeCompare(a.startedAt) || a.slug.localeCompare(b.slug))
