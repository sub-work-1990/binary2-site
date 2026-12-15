// meru-soft.com の入口。wrangler.jsonc の run_worker_first で、静的ファイル（dist/）より先にここを通る。
// - www.meru-soft.com へのアクセスは meru-soft.com へ恒久的に転送する
// - それ以外は静的ファイルを返し、ブラウザ側の基本の守りのヘッダーを付ける
//   （Worker を先に通すと public/_headers は効かないので、ここで付ける）
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000',
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === 'www.meru-soft.com') {
      url.hostname = 'meru-soft.com'
      return Response.redirect(url.toString(), 301)
    }
    const res = await env.ASSETS.fetch(request)
    const out = new Response(res.body, res)
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) out.headers.set(k, v)
    // ビルドごとにファイル名が変わる CSS・JS は長くキャッシュしてよい
    if (url.pathname.startsWith('/_astro/') && res.ok) out.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    return out
  },
}
