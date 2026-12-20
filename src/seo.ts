// 検索エンジン向けの構造化データ（JSON-LD）。Base.astro が <script type="application/ld+json"> にして出す。
// - 事実だけを書く。評価（aggregateRating・review）や受賞歴など、無いものは入れない
// - URL は canonical と同じ形（https://meru-soft.com/…/ の末尾スラッシュ付き）にそろえる
import { SITE, u } from './site'

// サイト内のパス（'/tools/' など）を canonical と同じ絶対 URL にする
export const abs = (path: string) => new URL(u(path), SITE.url).href

export const ORG_ID = abs('/#organization')
export const WEBSITE_ID = abs('/#website')

// サイト全体の運営者とサイト。どのページにも出し、ほかのデータからは @id で参照する
export const siteGraph = () => [
  {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    alternateName: SITE.nameEn,
    url: abs('/'),
    ...(SITE.email ? { email: SITE.email } : {}),
    description: SITE.description,
    sameAs: [SITE.x, SITE.instagram, SITE.threads, SITE.line, SITE.github].filter(Boolean),
  },
  {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.name,
    alternateName: SITE.nameEn,
    url: abs('/'),
    inLanguage: 'ja',
    publisher: { '@id': ORG_ID },
  },
]

export interface Crumb { name: string; path: string }

// パンくず。先頭のトップは自動で足す（crumbs には2段目から渡す）
export const breadcrumbList = (crumbs: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'トップ', path: '/' }, ...crumbs].map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: abs(c.path),
  })),
})

// よくある質問（FAQPage）。AI の検索・要約が「だれに・何を・費用は」を拾いやすいように、ページに出している Q&A と同じ文を入れる
export const faqPage = (faqs: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})

// JSON-LD を <script> に埋め込むときに、</script> などで抜け出せないようにする
export const toJsonLd = (graph: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
