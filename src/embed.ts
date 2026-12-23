// ほかのサイトに貼る無料ツール（/embed/<slug>/、ops#206）の計測。layouts/Embed.astro のスクリプトから使う。
// テスト：scripts/tools/embed.test.mjs
// - 数えるのは、ほかのサイトに貼られて開かれたときだけ（自分のサイトの見本・直接開いたときは数えない）
// - 置いた先はドメイン名だけを使う（ページの URL は取らない）
const OWN = /(^|\.)meru-soft\.com$|^localhost$|^127\.0\.0\.1$/
export const UNKNOWN_HOST = 'unknown'

function hostOf(url: string | undefined): string {
  if (!url || !/^https?:\/\//.test(url)) return ''
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, '').slice(0, 100) } catch { return '' } // www あり・なしは同じサイト。GA4 の値は100文字まで
}

/** 置いた先のドメイン。数えない場合（自分のサイト・直接開いた）は null、分からなければ 'unknown'。
 *  ancestors は location.ancestorOrigins（外側ほど後ろ。Firefox には無いことがある）。
 *  ブログのサービスが別ドメインの枠に入れることがあるので、いちばん外側のページを優先する */
export function placedHost(framed: boolean, referrer: string, ancestors: readonly string[] = [], own: RegExp = OWN): string | null {
  if (!framed) return null
  const host = hostOf(ancestors[ancestors.length - 1]) || hostOf(referrer)
  if (!host) return UNKNOWN_HOST
  return own.test(host) ? null : host
}

/** 提供元・紹介ページへのリンクに、置いた先が分かる印（utm）を付ける */
export function withUtm(href: string, host: string): string {
  const url = new URL(href)
  url.searchParams.set('utm_source', 'embed')
  url.searchParams.set('utm_medium', host)
  return url.href
}

/** 案内ページに出す、貼るコード。宣伝のリンクは入れない（検索エンジンに不自然なリンクと見られないように、リンクは枠の中だけ）。
 *  referrerpolicy は、置いた先のページの URL ではなくドメインだけを受け取るため */
export function embedCode(src: string, title: string, height: number): string {
  return `<iframe src="${src}" title="${title}" width="100%" height="${height}" style="border:1px solid #dde7f4;border-radius:8px" loading="lazy" referrerpolicy="strict-origin"></iframe>`
}
