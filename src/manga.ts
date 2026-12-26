// 解説漫画（SNS で出す8コマ漫画と、その詳しい解説のページ /manga/<slug>/）。
// 流れ：Claude が台本を書く → 人が ChatGPT で作画 → Claude が文字と中身を確かめ、scripts/manga/make-images.mjs で
// public/manga/<slug>/ に manga.jpg（4:5）・card.jpg（まとめ 4:5）・og.jpg（1200×630）を作り、ここと本文のページと
// promo/queue/manga-<slug>.json（images 付きの投稿）を足す PR を出す。
// - 法令の正確な言い回しは、崩れやすい漫画の吹き出しではなく、まとめカードとこのページの本文に書く
// - 登場人物はオリジナル。既存の作品・作家の名前や画風に触れない
// - 根拠の1つ以上は公的機関のページ（scripts/check-prototypes.mjs が見る）
// - 関係する無料ツールか準備中ページへ案内を1つ付ける（cta_click で数える）。ツールに案内するときは、題材のサービス（/lab/）があるときだけ service も付ける
import { MANGA_GROUPS, type MangaGroup, type MangaGroupId } from './mangaGroups'

export interface MangaItem {
  slug: string // URL（/manga/<slug>/）・画像の置き場（public/manga/<slug>/）・GA4 の label
  no: number // 話の番号（組の中の並びにも使う）
  group: MangaGroupId // だれ向けの話か（src/mangaGroups.ts）
  title: string // 例：そのひな形、古いかも
  topic: string // 何の話か。例：労働条件の明示（2024年4月の変更）
  description: string // 検索結果・一覧に出す1〜2文
  transcript: string[] // 漫画のセリフを順に（画像の代わりのテキスト。読み上げ・検索用）
  related: { label: string; href: string } // 案内先（サイト内は '/tools/<slug>/' のように書く）
  // 有料のサービス（準備中ページ）への2つ目の案内。related が無料ツールで、題材のサービスがあるときだけ付ける
  // （SNS から来た人を、ツールを経ずにサービスの紹介ページへも運ぶ。lead はボタンの上の一文）
  service?: { lead: string; label: string; href: string }
  basis: { label: string; url: string }[]
  // まとめカード（card.jpg）の中身。scripts/manga/make-images.mjs が読む。points は3つ前後、1つ60字くらいまで
  card: { heading: string; points: string[]; cta: string; source: string }
  publishedAt: string // YYYY-MM-DD
}

// 1話ごとに src/data/manga/<slug>.ts に置く（export default { ... } satisfies MangaItem）
const modules = import.meta.glob<{ default: MangaItem }>('./data/manga/*.ts', { eager: true })
export const MANGA: MangaItem[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => b.no - a.no)

export const mangaGroup = (m: MangaItem) => MANGA_GROUPS.find((g) => g.id === m.group) as MangaGroup

// 組ごとの漫画（組は MANGA_GROUPS の順、組の中は番号の小さい順＝基本の話から）。話の無い組は出さない
export const MANGA_BY_GROUP: { group: MangaGroup; items: MangaItem[] }[] = MANGA_GROUPS
  .map((group) => ({ group, items: MANGA.filter((m) => m.group === group.id).sort((a, b) => a.no - b.no) }))
  .filter((g) => g.items.length > 0)

export const mangaImage = (slug: string, name: 'manga' | 'card' | 'og') => `/manga/${slug}/${name}.jpg`
