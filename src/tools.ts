// 無料のミニツール（ブラウザの中だけで動く小さな計算・チェック）。毎日の「試作」の置き場所。
// - 入力はブラウザの外に送らない（サーバー・AI を使わない）。個人情報を入れさせる作りにしない
// - 「参考の計算」であることと、根拠の公的情報を必ず書く。判断を言い切らない
// - 使われたら GA4 に tool_use（label = slug）を1回送る（ToolFrame が用意する window.b2ToolUse を呼ぶ）
// - 判定できない場合（outOfScope）を入力の前に出し、入力が足りない・境目にあるときは window.b2NoJudge() で「判定しない」と確かめ先（ask）を出す。黙って「問題なし」にしない
// - 関係する本サービス・準備中ページへの案内を1つ付ける（cta_click で数える）
// - 検索に出すのは品質チェック（scripts/check-prototypes.mjs）を通ったものだけ。closed にしたら noindex
// 判定のルール（伸びたら本作り、伸びなければ宣伝をやめる）は ops の strategy/README.md「成功の基準」
export interface ToolItem {
  slug: string // URL（/tools/<slug>/）と GA4 の label に使う
  name: string
  seoTitle?: string // ページの題名と見出しを、一覧で使う name と変えるとき（検索される言葉から始める）
  seoDescription?: string // 検索結果に出る説明を、tagline から作る文と変えるとき（答えから始める）
  answer?: string // 見出しのすぐ下に出す、検索した人への短い答え（題名が質問の形のとき）
  tagline: string
  audience: string
  related?: { label: string; href: string } // 案内先。label の {brand} は屋号に置き換わる（屋号を直書きしない）。サイト内は '/lab/<slug>/' のように書く（u() で前置きを付ける）
  template?: { label: string; href: string } // 関係する有料の Excel テンプレート（/templates/#<名前>）への小さな案内。related とは別に、根拠の上に1行で出す
  notes: string[] // 知っておきたいこと（2つ以上・合わせて120字以上）。計算機だけの薄いページにしないため
  basis: { label: string; url: string }[] // 根拠。1つ以上は公的機関（go.jp・lg.jp・都道府県・市区町村）のページ
  outOfScope: string // このツールでは判定できない人・場合。入力の前に箇条書きで出す（「／」で区切る。文末の「。」は付けない）
  scopeNote?: string // 対象外ではないが、このツールが見ないこと・言葉の説明。チェックの対象にしない（どの利用者にも当てはまる論点を outOfScope に入れると、使える人まで閉じてしまう）
  ask: string // 判定できないときの確かめ先（窓口・専門家）。「〜で確かめてください」につながる名詞で書く
  checkedAt: string // 根拠を一次情報で最後に確かめた日 YYYY-MM-DD（根拠を読み直したときだけ直す。180日より古いと check-prototypes が一覧に出す）
  startedAt: string // 公開（計測の開始）日 YYYY-MM-DD
  closed?: boolean // 宣伝をやめたら true（一覧から外し、検索にも出さない＝noindex。ページは残す）
  note?: string // 冒頭の注意書きを差し替えるとき（法令の計算でないツールなど）
  embed?: boolean // ほかのサイトに貼れる（/embed/<slug>/ がある。案内は /embed/）。ops#206
  order?: number // 一覧での並び（無ければ新しい順で後ろ）
}

// 1件ごとに src/data/tools/<slug>.ts に置く（export default { ... } satisfies ToolItem）。
// 1つの配列に足していくと、同じ夜に作った試作の PR 同士がぶつかるため。
// 並び：order（小さい順、無いものは後ろ）→ startedAt の新しい順 → slug
const modules = import.meta.glob<{ default: ToolItem }>('./data/tools/*.ts', { eager: true })
export const TOOLS: ToolItem[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || b.startedAt.localeCompare(a.startedAt) || a.slug.localeCompare(b.slug))
