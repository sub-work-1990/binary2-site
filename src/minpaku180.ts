// 民泊の年180日カウンターの計算（住宅宿泊事業法2条3項・施行規則3条）。画面に依存しない部分だけを置く。
// ツールのページ（/tools/minpaku-180/）と、ほかのサイトに貼る埋め込み（/embed/minpaku-180/）が同じものを使う。
// 正解例のテスト：scripts/tools/minpaku180.test.mjs
const LIMIT = 180
const WARN = [150, 170]
// 定期報告：偶数月の15日までに、直前2か月分（例：4・5月分は6月15日まで）
const REPORT_DUE = ['2月15日', '4月15日', '6月15日', '8月15日', '10月15日', '12月15日']

// 泊まった夜（その日の正午から翌日の正午まで）の集まり。同じ夜に予約が重なっても1日
export function parse(text: string): { nights: Set<string>; errors: string[] } {
  const nights = new Set<string>()
  const errors: string[] = []
  text.split(/\r?\n/).forEach((line, i) => {
    const s = line.trim()
    if (!s) return
    const m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\s+(\d{1,3})$/.exec(s)
    if (!m || +m[4] < 1) { errors.push(`${i + 1}行目「${s}」を読めませんでした`); return }
    const start = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
    if (start.getUTCMonth() !== +m[2] - 1) { errors.push(`${i + 1}行目の日付がありません`); return }
    for (let n = 0; n < +m[4]; n++) {
      nights.add(new Date(start.getTime() + n * 86400_000).toISOString().slice(0, 10))
    }
  })
  return { nights, errors }
}

// その夜（d の正午から翌日正午）が属する年度：4月以降ならその年、1〜3月なら前の年
export const fiscalYear = (d: string) => (+d.slice(5, 7) >= 4 ? +d.slice(0, 4) : +d.slice(0, 4) - 1)
// 定期報告の期間：12・1月→2月、2・3月→4月、4・5月→6月 …
export function reportKey(d: string): string {
  const y = +d.slice(0, 4), mo = +d.slice(5, 7)
  const idx = Math.floor((mo % 12) / 2) // 12,1→0 2,3→1 4,5→2 6,7→3 8,9→4 10,11→5
  const startMonth = idx === 0 ? 12 : idx * 2
  const startYear = mo === 1 ? y - 1 : y
  const endMonth = startMonth === 12 ? 1 : startMonth + 1
  return `${startYear}年${startMonth}・${endMonth}月分（${idx === 0 ? startYear + 1 : startYear}年${REPORT_DUE[idx]}まで）`
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)

// 結果のすぐ下に出す案内を選ぶ。over＝180日を超えた年度がある、full＝ちょうど180日、low＝残り30日以下（150日以上）、ok＝まだある。
// 先の予約（次の年度）を足しても今の年度の知らせが消えないように、いちばん厳しい年度で選ぶ。終わった年度は、超えたときだけ知らせる。
// 読めない行があると少なく数えている分だけ「まだある」と見えるので、判定せず空にする
export type State = 'over' | 'full' | 'low' | 'ok' | ''
const thisYear = () => fiscalYear(new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10))
function judge(byYear: Map<number, number>, now: number): { state: State; year: number } {
  const [year, n] = [...byYear].filter(([y, c]) => y >= now || c > LIMIT).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0] ?? [now, 0]
  return { state: n > LIMIT ? 'over' : n === LIMIT ? 'full' : n >= WARN[0] ? 'low' : 'ok', year }
}

// 入力から結果の HTML を作る（years＝読めない行・年度の表、reports＝報告の期間の表）。counted は日数を1日でも数えられたか（GA4 の tool_use を送るかの判断に使う）。
// notYet は「まだ判定できません」の箱を返す関数（画面の側の window.b2NoJudge）
export function render(text: string, notYet: (reason: string) => string, now = thisYear()): { years: string; reports: string; counted: boolean; state: State; year: number } {
  const { nights, errors } = parse(text)
  const byYear = new Map<number, number>()
  const byReport = new Map<string, number>()
  for (const d of [...nights].sort()) {
    byYear.set(fiscalYear(d), (byYear.get(fiscalYear(d)) ?? 0) + 1)
    byReport.set(reportKey(d), (byReport.get(reportKey(d)) ?? 0) + 1)
  }
  let html = ''
  if (errors.length) html += `<ul class="tool-errors">${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>`
  // 読めない行があるまま「上限まであと何日」を出すと、少なく数えた日数で「まだ泊められる」と見えてしまう
  if (errors.length) html += notYet(`読めない行が${errors.length}行あるので、180日に収まっているかは判定しません。上の行を「2026-04-03 2」の形に直して、もう一度「数える」を押してください。${byYear.size ? '下は、読めた行だけの日数です。' : ''}`)
  if (!byYear.size) return { years: html || '<p class="muted">宿泊の一覧を入れてください。</p>', reports: '', counted: false, state: '', year: now }
  html += '<h2>年度ごとの日数</h2><table><tr><th>年度（4月1日正午から）</th><th>日数</th><th>上限まで</th></tr>'
  for (const [y, n] of [...byYear].sort((a, b) => a[0] - b[0])) {
    const note = n > LIMIT ? '<strong>180日を超えています</strong>' : n === LIMIT ? '<strong>上限に達しました</strong>' : n >= WARN[1] ? '残りわずか' : n >= WARN[0] ? '150日以上です' : ''
    const rest = errors.length ? (n > LIMIT ? note : '判定しません') : `${Math.max(0, LIMIT - n)}日 ${note}`
    html += `<tr><td>${y}年度</td><td>${n}日${errors.length ? '以上' : ''}</td><td>${rest}</td></tr>`
  }
  html += '</table>'
  let reports = '<h2>定期報告の期間ごとの宿泊日数</h2><table><tr><th>期間（報告の期限）</th><th>日数</th></tr>'
  for (const [k, n] of byReport) reports += `<tr><td>${esc(k)}</td><td>${n}日${errors.length ? '以上' : ''}</td></tr>`
  reports += '</table><p class="muted small">宿泊がなかった期間も、0日として報告が必要です。宿泊者数・延べ人数・国籍別の人数は、この表には入っていません。</p>'
  const { state, year } = judge(byYear, now)
  return { years: html, reports, counted: true, state: errors.length ? '' : state, year }
}
