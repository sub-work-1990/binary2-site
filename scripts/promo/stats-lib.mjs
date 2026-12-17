// SNS の数字（フォロワー・ビュー・いいね等）を promo/stats.json に積み上げる計算（通信はしない。stats.mjs が使う）
//
// promo/stats.json の形
//   daily: { "<YYYY-MM-DD（日本時間）>": { x: {...}, threads: {...} } }   … その日の朝の時点の累計（tools の数字のスプシが読む）
//   posts: { x: { "<投稿ID>": { at, views, likes, replies, reposts, quotes } }, threads: {...} }
// 投稿ごとの数字は、投稿から WINDOW_DAYS 日以内のものだけ毎朝取り直し、それより古い投稿は最後に取った値のまま残す
// （X の読み取りは1件ごとに課金されるため。古い投稿のビューはほとんど増えないので、累計の誤差は小さい）。
// 日ごとの累計 = 記録にある全投稿の合計。日ごとの増え方は前の日との差（tools 側で計算する）

export const WINDOW_DAYS = 14
export const METRICS = ['views', 'likes', 'replies', 'reposts', 'quotes']

/** 日本時間の日付（YYYY-MM-DD） */
export function jstDate(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

/** 投稿を取り直す期間の始まり */
export function windowStart(now = new Date(), days = WINDOW_DAYS) {
  return new Date(now.getTime() - days * 86400 * 1000)
}

const n = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/**
 * 1つの SNS の結果を記録に足す（元の記録は変えずに新しい記録を返す）
 * @param {object} prev 今までの promo/stats.json（空なら {}）
 * @param {string} date 日本時間の日付
 * @param {'x'|'threads'} platform
 * @param {{ account?: object, posts?: {id:string, at:string, views?:number, likes?:number, replies?:number, reposts?:number, quotes?:number}[], error?: string }} got
 */
export function mergeStats(prev, date, platform, got) {
  const out = {
    daily: { ...(prev.daily ?? {}) },
    posts: { ...(prev.posts ?? {}) },
  }
  const day = { ...(out.daily[date] ?? {}) }
  if (got.error) {
    if (day[platform]?.status === 'ok') return out // 同じ日に取れていれば、後の失敗で消さない
    day[platform] = { status: 'error', message: String(got.error).slice(0, 200) }
    out.daily[date] = day
    return out
  }
  const posts = { ...(out.posts[platform] ?? {}) }
  for (const p of got.posts ?? []) {
    const row = { at: p.at }
    for (const k of METRICS) row[k] = n(p[k]) ?? posts[p.id]?.[k] ?? null
    posts[p.id] = row
  }
  out.posts[platform] = posts
  const all = Object.values(posts)
  const sum = (k) => (all.some((p) => n(p[k]) !== null) ? all.reduce((a, p) => a + (n(p[k]) ?? 0), 0) : null)
  const totals = { status: 'ok', posts_tracked: all.length }
  for (const k of METRICS) totals[k] = sum(k)
  for (const [k, v] of Object.entries(got.account ?? {})) totals[k] = n(v)
  day[platform] = totals
  out.daily[date] = day
  return out
}

/** 日付順に並べ直す（差分を読みやすくするため） */
export function sortStats(s) {
  const daily = Object.fromEntries(Object.entries(s.daily ?? {}).sort(([a], [b]) => a.localeCompare(b)))
  const posts = {}
  for (const [pf, list] of Object.entries(s.posts ?? {})) {
    posts[pf] = Object.fromEntries(Object.entries(list).sort(([, a], [, b]) => String(a.at).localeCompare(String(b.at))))
  }
  return { daily, posts }
}
