// 別枠 /extra/baken/（馬券の点数・合成オッズ計算機）の計算だけを集めたもの。ページ（src/pages/extra/baken.astro）とテスト（scripts/extra/baken.test.mjs）が読む。
// 予想はしない。組み合わせの数と、オッズからの金額の配分を数えるだけ。
// 払戻率は JRA「馬券の種類」（https://www.jra.go.jp/kouza/baken/index.html、平成26年6月7日以降の設定払戻率）による。

export type BetType = 'umaren' | 'wide' | 'umatan' | 'sanrenpuku' | 'sanrentan' | 'wakuren'

export interface BetInfo {
  name: string
  size: 2 | 3 // 何頭（何枠）の組み合わせか
  ordered: boolean // 着順どおりか（馬単・3連単）
  waku?: boolean // 枠番で買う（枠連。同じ枠どうしの「ゾロ目」がありうる）
  rate: number // 設定払戻率（％）
}

export const BETS: Record<BetType, BetInfo> = {
  wakuren: { name: '枠連', size: 2, ordered: false, waku: true, rate: 77.5 },
  umaren: { name: '馬連', size: 2, ordered: false, rate: 77.5 },
  wide: { name: 'ワイド', size: 2, ordered: false, rate: 77.5 },
  umatan: { name: '馬単', size: 2, ordered: true, rate: 75 },
  sanrenpuku: { name: '3連複', size: 3, ordered: false, rate: 75 },
  sanrentan: { name: '3連単', size: 3, ordered: true, rate: 72.5 },
}

// 単勝・複勝・WIN5 は組み合わせの計算が要らないので、払戻率の表にだけ出す
export const RATES: { name: string; rate: number }[] = [
  { name: '単勝・複勝', rate: 80 },
  { name: '枠連・馬連・ワイド', rate: 77.5 },
  { name: '馬単・3連複', rate: 75 },
  { name: '3連単', rate: 72.5 },
  { name: 'WIN5', rate: 70 },
]

const uniq = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b)

// フォーメーション：1頭目（1着）・2頭目（2着）・3頭目（3着）の候補の列から、買い目を数える。ボックス・ながしもこれに直して数える。
// zorome：枠連で同じ枠どうし（1-1 など）を入れるか
export function formation(type: BetType, rows: number[][], zorome = false): number[][] {
  const bet = BETS[type]
  if (rows.length !== bet.size) throw new Error(`${bet.name}は${bet.size}列です`)
  const allowSame = !!bet.waku && zorome
  const out: number[][] = []
  const seen = new Set<string>()
  const walk = (i: number, cur: number[]) => {
    if (i === rows.length) {
      const combo = bet.ordered ? cur : [...cur].sort((a, b) => a - b)
      const key = combo.join('-')
      if (!seen.has(key)) { seen.add(key); out.push(combo) }
      return
    }
    for (const n of uniq(rows[i])) {
      if (!allowSame && cur.includes(n)) continue
      walk(i + 1, [...cur, n])
    }
  }
  walk(0, [])
  return sortCombos(out)
}

export function box(type: BetType, picks: number[], zorome = false): number[][] {
  return formation(type, Array.from({ length: BETS[type].size }, () => picks), zorome)
}

// ながし：軸（1頭、3連系は2頭まで）と相手から。
// 着順のある券種（馬単・3連単）は positions で軸の着順（1始まり、軸と同じ順）を決める。multi＝マルチ（軸を含む組み合わせを全部の着順で買う）
export function nagashi(type: BetType, axes: number[], partners: number[], opts: { positions?: number[]; multi?: boolean; zorome?: boolean } = {}): number[][] {
  const bet = BETS[type]
  if (axes.length < 1 || axes.length > bet.size - 1) throw new Error(`${bet.name}の軸は${bet.size - 1 === 1 ? '1頭' : '1〜2頭'}です`)
  if (new Set(axes).size !== axes.length) throw new Error('軸に同じ番号が入っています')
  const others = bet.waku && opts.zorome ? uniq(partners) : uniq(partners).filter((p) => !axes.includes(p))
  if (bet.ordered && !opts.multi) {
    const positions = opts.positions ?? axes.map((_, i) => i + 1)
    if (positions.length !== axes.length || new Set(positions).size !== positions.length || positions.some((p) => p < 1 || p > bet.size)) throw new Error('軸の着順がそろっていません')
    const rows: number[][] = Array.from({ length: bet.size }, () => others)
    axes.forEach((a, i) => { rows[positions[i] - 1] = [a] })
    return formation(type, rows, opts.zorome)
  }
  const rows: number[][] = [...axes.map((a) => [a]), ...Array.from({ length: bet.size - axes.length }, () => others)]
  const plain = formation(bet.ordered ? unorderedOf(type) : type, rows, opts.zorome)
  if (!bet.ordered) return plain
  const out = new Map<string, number[]>()
  for (const c of plain) for (const p of permutations(c)) out.set(p.join('-'), p)
  return sortCombos([...out.values()])
}

const unorderedOf = (type: BetType): BetType => (type === 'umatan' ? 'umaren' : type === 'sanrentan' ? 'sanrenpuku' : type)

function permutations(xs: number[]): number[][] {
  if (xs.length <= 1) return [xs]
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]))
}

function sortCombos(cs: number[][]): number[][] {
  return cs.sort((a, b) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]
    return 0
  })
}

export const comboLabel = (type: BetType, c: number[]) => c.join(BETS[type].ordered ? '→' : '-')

// ---- オッズから金額を配分する（均等払い戻し） ----

// 100円あたりの払戻金（円）。オッズは払戻金÷100 を小数1桁で出したものなので、10円単位に直す（浮動小数の誤差を避ける）
export const payoutPer100 = (odds: number) => Math.round(odds * 10) * 10

// 合成オッズ：全部の買い目にどれが当たっても同じ払戻になるよう配分したときの、全体を1点とみなしたオッズ。1 ÷ Σ(1 ÷ オッズ)
export function syntheticOdds(odds: number[]): number {
  return 1 / odds.reduce((s, o) => s + 1 / o, 0)
}

export interface Split {
  stakes: number[] // 買い目ごとの金額（unit の倍数）
  payouts: number[] // その買い目が当たったときの払戻金
  total: number // 使う合計（予算以下）
  minPayout: number // いちばん少ない払戻
  synthetic: number // 合成オッズ（配分前の理論値）
}

// 予算の中で、どれが当たってもいちばん少ない払戻ができるだけ多くなる配分（unit 円単位）。
// 目標の払戻 T を決めると、買い目ごとに T 以上になる最小の金額が決まる。合計が予算に収まる最大の T を二分探索で探す。
export function split(odds: number[], budget: number, unit = 100): Split {
  if (!odds.length) throw new Error('オッズを1つ以上入れてください')
  if (odds.some((o) => !(o >= 1))) throw new Error('オッズは1.0以上の数にしてください')
  if (!Number.isInteger(unit) || unit <= 0 || unit % 100 !== 0) throw new Error('金額の単位は100円単位です')
  if (budget < unit * odds.length) throw new Error(`予算が足りません（${odds.length}点を${unit}円ずつでも${(unit * odds.length).toLocaleString()}円）`)
  const per = odds.map((o) => (payoutPer100(o) * unit) / 100) // unit 円あたりの払戻
  const stakesFor = (t: number) => per.map((p) => unit * Math.max(1, Math.ceil(t / p)))
  const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0)
  let lo = 0
  let hi = Math.max(...per) * Math.floor(budget / unit)
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2)
    if (sum(stakesFor(mid)) <= budget) lo = mid
    else hi = mid - 1
  }
  const stakes = stakesFor(lo)
  const payouts = stakes.map((s, i) => (s / unit) * per[i])
  return { stakes, payouts, total: sum(stakes), minPayout: Math.min(...payouts), synthetic: syntheticOdds(odds) }
}

// 「1-2 12.5」「12.5」のような行を読む。最後の数がオッズ、その前は買い目の名前
export function parseOddsLines(text: string): { items: { label: string; odds: number }[]; errors: string[] } {
  const items: { label: string; odds: number }[] = []
  const errors: string[] = []
  text.normalize('NFKC').split(/\r?\n/).forEach((line, i) => {
    const s = line.trim()
    if (!s) return
    const m = /^(.*?)[\s,、]*(\d+(?:\.\d+)?)\s*倍?$/.exec(s)
    if (!m || !(+m[2] >= 1)) { errors.push(`${i + 1}行目「${s}」のオッズを読めませんでした`); return }
    items.push({ label: m[1].trim() || `${items.length + 1}点目`, odds: +m[2] })
  })
  return { items, errors }
}
