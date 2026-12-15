// 検索エンジン向けのページ一覧（https://meru-soft.com/sitemap.xml）。robots.txt から案内する。
// 固定ページと、src/lab.ts・src/tools.ts の公開中のページから作るので、LP やツールを足せば自動で増える
import type { APIRoute } from 'astro'
import { LAB } from '../lab'
import { TOOLS } from '../tools'
import { SITE } from '../site'

export const GET: APIRoute = () => {
  const paths = [
    '/',
    '/partner/',
    '/lab/',
    '/tools/',
    '/company/',
    '/privacy/',
    ...LAB.filter((i) => !i.closed).map((i) => `/lab/${i.slug}/`),
    ...TOOLS.filter((t) => !t.closed).map((t) => `/tools/${t.slug}/`),
  ]
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(p, SITE.url).href}</loc></url>`).join('\n')}
</urlset>
`
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
