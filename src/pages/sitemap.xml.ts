// 検索エンジン向けのページ一覧（https://meru-soft.com/sitemap.xml）。robots.txt から案内する。
// 固定ページと、LP・ツール・読みもの・解説漫画・別枠から作るので、足せば自動で増える。
// 検索に出さないページ（アイデア段階の LP、宣伝をやめたツール）は載せない（Base の noindex と同じ条件）
// lastmod は根拠のある日付（ツールの startedAt、LP の updatedAt か startedAt、読みものの updatedAt か publishedAt）だけ付ける。固定ページには付けない
// （ビルドした日や git の日付は使わない。CI の checkout は履歴1件なので、どのページも同じ日付になり、Google に無視されるため）
import type { APIRoute } from 'astro'
import { LAB } from '../lab'
import { TOOLS } from '../tools'
import { GUIDES } from '../guides'
import { MANGA } from '../manga'
import { EXTRA } from '../extra'
import { AREAS } from '../areas'
import { abs } from '../seo'

export const GET: APIRoute = () => {
  const pages: { path: string; lastmod?: string }[] = [
    ...['/', '/ideas/', '/partner/', '/lab/', '/tools/', '/embed/', '/guides/', '/templates/', '/company/', '/privacy/'].map((path) => ({ path })),
    // 業界別の窓口
    ...AREAS.map((a) => ({ path: `/${a.slug}/` })),
    ...LAB.filter((i) => i.kind === 'service' && !i.closed).map((i) => ({ path: `/lab/${i.slug}/`, lastmod: i.updatedAt ?? i.startedAt })),
    ...TOOLS.filter((t) => !t.closed).map((t) => ({ path: `/tools/${t.slug}/`, lastmod: t.checkedAt > t.startedAt ? t.checkedAt : t.startedAt })),
    ...GUIDES.map((g) => ({ path: `/guides/${g.slug}/`, lastmod: g.updatedAt ?? g.publishedAt })),
    // 解説漫画は1話目ができてから一覧ごと載せる
    ...(MANGA.length ? [{ path: '/manga/' }] : []),
    ...MANGA.map((m) => ({ path: `/manga/${m.slug}/`, lastmod: m.publishedAt })),
    // 別枠（コンセプト外の孤立ページ）はサイト内からリンクしないが、検索から来るかを見るので載せる
    ...EXTRA.filter((e) => !e.closed).map((e) => ({ path: `/extra/${e.slug}/`, lastmod: e.startedAt })),
  ]
  // 公開したサービスの本体のトップ（<slug>.meru-soft.com/）。サブドメインは別のホストなので自分のサイトマップが無く、
  // Search Console に一度も出ていなかった（2026-12-26 確認）。ドメインプロパティ（sc-domain:meru-soft.com）で全ホストの持ち主が
  // 確かめてあるので、ここに一緒に載せてよい（Google のサイトマップの決まり：複数ホストの URL は、両方の持ち主確認が済んでいれば可）
  const services = LAB.filter((i) => i.live && !i.closed).map((i) => ({ loc: `${i.live!.url.replace(/\/+$/, '')}/` }))
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${abs(p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`).join('\n')}
${services.map((s) => `  <url><loc>${s.loc}</loc></url>`).join('\n')}
</urlset>
`
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
