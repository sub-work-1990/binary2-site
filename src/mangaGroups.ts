// 解説漫画の分け方（読む人ごと）。一覧（/manga/）の見出しと並び、各話の「ほかの漫画」、トップの案内、llms.txt に使う。
// 民泊のホスト向けと会社向けが番号順に混ざって、だれ向けか分からない並びだったため（2026-12-26）。
// - 各話は src/data/manga/<slug>.ts の group に下の id を1つ書く（scripts/check-prototypes.mjs が見る）。slug が minpaku- で始まる話は minpaku
// - 1話だけの組は作らない。新しい分野は、近い組に入れて3話たまったら分ける
export type MangaGroupId = 'minpaku' | 'koyou' | 'torihiki' | 'omise'
export interface MangaGroup {
  id: MangaGroupId // 一覧の見出しの id（/manga/#<id>）
  name: string // だれ向けか
  lead: string // 何の話か
  area?: { label: string; href: string } // その業界の窓口（あれば見出しの下から案内する）
}
export const MANGA_GROUPS: MangaGroup[] = [
  { id: 'minpaku', name: '民泊のホスト向け', lead: '年180日・宿泊者名簿・定期報告・ごみなど、届出をして民泊を営む人の決まりです。', area: { label: '民泊の方へ（無料ツールとサービス）', href: '/minpaku/' } },
  { id: 'koyou', name: '人を雇う会社向け', lead: '求人の書き方・労働条件・外国人の雇用・カスハラ対策など、採用と労務の決まりです。' },
  { id: 'torihiki', name: '仕事を頼む・補助金を使う会社向け', lead: 'フリーランスや運送への発注と支払い、補助金の順番など、取引とお金の決まりです。' },
  { id: 'omise', name: 'お店・施術所向け', lead: '夜のお店の料金表示と届出、接骨院・鍼灸院の広告の決まりです。' },
]
