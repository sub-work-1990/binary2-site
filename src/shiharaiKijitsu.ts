// フリーランス法の支払期日の計算（/tools/freelance-shiharai-kijitsu/ が使う）。テストは scripts/tools/shiharaiKijitsu.test.mjs
// 第4条第1項：受領日を1日目として60日目まで。月単位の締切は受領日から2か月以内として運用（Q48）
// 第4条第3項：再委託で3つの事項を明示したときは、元の支払期日を1日目として30日目まで。
//   ただし、その30日が第1項の期間より前に終わるときは、第1項の期間の中で定めれば足りる（「考え方」第2部第2の1(2)イ）
//   → 上限は、2つのうち遅いほう
const DAY = 86400_000
export const LIMIT_DAYS = 60
export const RE_LIMIT_DAYS = 30
const CYCLE_MONTHS = 2
export const LAST = 99 // 締め日・支払日の「末日」

export const parse = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T00:00:00Z') : null)
export const add = (d: Date, n: number) => new Date(d.getTime() + n * DAY)
/** from を1日目として to が何日目か */
export const nth = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / DAY) + 1
const later = (a: Date, b: Date) => (a.getTime() >= b.getTime() ? a : b)
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
// y年m月（0始まり、繰り上がり可）の day 日。末日や存在しない日はその月の末日にする
const dayOf = (y: number, m: number, day: number) => {
  const first = new Date(Date.UTC(y, m, 1))
  const yy = first.getUTCFullYear(), mm = first.getUTCMonth()
  return new Date(Date.UTC(yy, mm, Math.min(day, lastDay(yy, mm))))
}

// 受領日から「2か月以内」の最後の日：2か月後の同じ日の前日。同じ日が無い月（例：12月31日→2月）はその月の末日
export function twoMonths(r: Date) {
  const y = r.getUTCFullYear(), m = r.getUTCMonth() + CYCLE_MONTHS, d = r.getUTCDate()
  const first = new Date(Date.UTC(y, m, 1))
  if (d > lastDay(first.getUTCFullYear(), first.getUTCMonth())) return dayOf(y, m, LAST)
  return add(new Date(Date.UTC(y, m, d)), -1)
}

// 締め日・支払日から、この受領日の分を払う日
export function cyclePay(r: Date, close: number, months: number, payday: number) {
  const y = r.getUTCFullYear(), m = r.getUTCMonth()
  const thisClose = dayOf(y, m, close)
  const closeMonth = r.getTime() <= thisClose.getTime() ? m : m + 1
  return { closeDate: dayOf(y, closeMonth, close), pay: dayOf(y, closeMonth + months, payday) }
}

/** 守る上限。origin は、3つの事項を明示した再委託のときの元の支払期日（それ以外は null） */
export function limits(r: Date, cycle: boolean, origin: Date | null) {
  const d60 = add(r, LIMIT_DAYS - 1)
  const general = cycle ? later(d60, twoMonths(r)) : d60
  const d30 = origin ? add(origin, RE_LIMIT_DAYS - 1) : null
  const limit = d30 ? later(general, d30) : general
  /** 再委託の30日の期間のほうが遅く、上限になっているか */
  const byOrigin = !!d30 && d30.getTime() > general.getTime()
  return { d60, general, d30, limit, byOrigin }
}

/** 同じ種類の役務を続けて頼み、月単位の締切で払うときに認められうる最後の日（締切の末日に提供を受けたとみなす例外） */
export const serviceCycleLimit = (closeDate: Date) => later(add(closeDate, LIMIT_DAYS - 1), twoMonths(closeDate))

/**
 * 締め日と支払日の組み合わせを、受領日を1日ずつずらして4年分（うるう年を含む）見る（早見表用）。
 * worst は受領日から支払日までがいちばん長い日、over は月単位の締切の上限（2か月以内）を超える受領日があるか
 */
export function cycleWorst(close: number, months: number, payday: number, fromYear = 2027) {
  const end = Date.UTC(fromYear + 4, 0, 1)
  let worst = { days: 0, received: new Date(0), pay: new Date(0) }
  let over = false
  for (let r = new Date(Date.UTC(fromYear, 0, 1)); r.getTime() < end; r = add(r, 1)) {
    const { pay } = cyclePay(r, close, months, payday)
    const days = nth(r, pay)
    if (days > worst.days) worst = { days, received: r, pay }
    if (pay.getTime() > limits(r, true, null).limit.getTime()) over = true
  }
  return { ...worst, over }
}
