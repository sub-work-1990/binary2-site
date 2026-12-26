// SNS自動投稿の共通処理（設定・キューの読み込み、リンク生成、文字数チェック）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const PROMO_DIR = path.join(ROOT, 'promo')
export const QUEUE_DIR = path.join(PROMO_DIR, 'queue')
export const POSTED_FILE = path.join(PROMO_DIR, 'posted.json')

export function loadConfig() {
  return JSON.parse(fs.readFileSync(path.join(PROMO_DIR, 'config.json'), 'utf8'))
}

/**
 * キューは promo/queue/<週の初日>.json（毎週の投稿案）と promo/queue/manga-<slug>.json（解説漫画など、別に足す投稿）。
 * 各ファイルは { posts: [{ date, service, text, link, path?, images?, video? }] }
 * video（public/ からの .mp4。例 /manga/<slug>/short.mp4）は Threads だけ動画で出す（X は images か文字のまま）
 * id は posted.json のキー。週のファイルは以前からの形（日付-サービス-順番）のまま、それ以外はファイル名も入れて重ならないようにする
 */
export function loadQueue() {
  if (!fs.existsSync(QUEUE_DIR)) return []
  const files = fs.readdirSync(QUEUE_DIR).filter((f) => f.endsWith('.json')).sort()
  const posts = []
  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(QUEUE_DIR, file), 'utf8'))
    const weekly = /^\d{4}-\d{2}-\d{2}\.json$/.test(file)
    for (const [i, p] of (data.posts ?? []).entries()) {
      const id = weekly ? `${p.date}-${p.service}-${i}` : `${p.date}-${p.service}-${file.replace(/\.json$/, '')}-${i}`
      posts.push({ ...p, id, file })
    }
  }
  return posts
}

/** 画像付き投稿の画像（public/ からのパス）。X は4枚まで、Instagram は JPEG だけなので jpg にそろえる */
export const MAX_IMAGES = 4
export const imageUrl = (config, p) => new URL(p, config.portfolio).toString()
export const imageFile = (p) => path.join(ROOT, 'public', p)

export function loadPosted() {
  return fs.existsSync(POSTED_FILE) ? JSON.parse(fs.readFileSync(POSTED_FILE, 'utf8')) : {}
}

export function savePosted(posted) {
  fs.writeFileSync(POSTED_FILE, JSON.stringify(posted, null, 2) + '\n')
}

/** 日本時間の日付（YYYY-MM-DD） */
export function todayJst(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

/**
 * UTM付きのリンク。post.path（例 /tools/roudou-joken-meiji/）があればサイト内のそのページ、
 * なければサービスの url、それも無ければポートフォリオのサービス一覧へ。utm_campaign はいつもサービスID
 */
export function buildLink(config, post, platform) {
  const svc = config.services[post.service]
  const base = post.path ? new URL(post.path, config.portfolio).toString() : svc?.url || `${config.portfolio}#services`
  const u = new URL(base)
  u.searchParams.set('utm_source', platform)
  u.searchParams.set('utm_medium', 'social')
  u.searchParams.set('utm_campaign', post.service)
  // ハッシュはクエリの後ろに残す
  return u.toString()
}

/**
 * リンクを付けるか。X は本文に URL を入れず、link: true の投稿だけ自分への返信でリンクを出す（xReplyText）。
 * 無料のアカウントでは URL 付きの投稿がほぼ表示されない（Buffer の調べ：2025-03 以降、リンク付き投稿のエンゲージメント率が0%）ため、
 * 本文は URL なしで広く見てもらい、リンクは返信に回す。返信も URL 付きなので1本0.2ドル（週 xLinkPostsPerWeek 本まで）。
 * Threads は無料なので、リンク先（path かサービスの url）があれば毎回本文に付ける
 */
export function hasLink(config, post, platform) {
  if (platform === 'threads') return Boolean(post.path || config.services[post.service]?.url)
  return false
}

/**
 * タグ。X はハッシュタグ（本文の後ろに1〜2個）、Threads はトピックタグ（API の topic_tag。1投稿に1つ）。
 * 投稿に tags があればそれを、無ければサービスの tags を使う。どちらも、対象者が実際に検索・フォローする語にする
 */
export function tagsFor(config, post) {
  const t = post.tags ?? config.services[post.service]?.tags ?? {}
  return { x: t.x ?? [], threads: t.threads ?? '' }
}

export function composeText(config, post, platform) {
  if (platform === 'x') {
    // config.x.hashtags が false なら付けない（2026-12-26：X で投稿が検索に出なくなったため、機械的に見える要素を減らす）
    const tags = config.x?.hashtags === false ? [] : tagsFor(config, post).x
    return tags.length ? `${post.text}\n\n${tags.join(' ')}` : post.text
  }
  if (!hasLink(config, post, platform)) return post.text
  // 本文で「詳しくは〜」と案内していなければ、URLの前に「詳しくは」を添えて唐突にならないようにする
  // 見るのは最後の一文だけ（途中の「詳しく書く」などに反応しないように）
  const last = post.text.trim().split(/(?<=[。！？])/).filter((x) => x.trim()).pop() ?? ''
  const lead = /詳しく/.test(last) ? '' : '詳しくは '
  return `${post.text}\n${lead}${buildLink(config, post, platform)}`
}

/** X で本文のすぐ下に出す、自分への返信（リンク）。link: true の投稿だけ。無ければ null */
export function xReplyText(config, post) {
  // config.x.linkReply が false なら出さない（リンクはプロフィールの URL に任せる）
  if (config.x?.linkReply === false) return null
  return post.link ? `詳しくはこちら\n${buildLink(config, post, 'x')}` : null
}

/**
 * サイトに実在するページのパス（/ 始まり・/ 終わり）。src/pages の .astro と、動的ページ（/lab/<slug>/）の元データから集める。
 * CI は npm を入れずに node だけで動かすので、Astro や TypeScript は読まずにファイル名から作る
 */
export function sitePages() {
  const pagesDir = path.join(ROOT, 'src/pages')
  const pages = new Set()
  const walk = (dir, prefix) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.isDirectory()) walk(path.join(dir, ent.name), `${prefix}${ent.name}/`)
      else if (ent.name.endsWith('.astro') && !ent.name.startsWith('[') && ent.name !== '404.astro') {
        pages.add(ent.name === 'index.astro' ? prefix : `${prefix}${ent.name.replace(/\.astro$/, '')}/`)
      }
    }
  }
  walk(pagesDir, '/')
  const labDir = path.join(ROOT, 'src/data/lab')
  if (fs.existsSync(labDir)) {
    for (const f of fs.readdirSync(labDir)) {
      if (!f.endsWith('.ts')) continue
      const slug = fs.readFileSync(path.join(labDir, f), 'utf8').match(/\bslug:\s*['"]([a-z0-9-]+)['"]/)?.[1]
      if (slug) pages.add(`/lab/${slug}/`)
    }
  }
  return pages
}

/**
 * Xの文字数（重み付き）。日本語など全角は2、半角は1、URLは一律23。上限280。
 * https://docs.x.com/fundamentals/counting-characters
 */
export function xLength(text) {
  let n = 0
  const urlRe = /https?:\/\/\S+/g
  const withoutUrls = text.replace(urlRe, () => {
    n += 23
    return ''
  })
  for (const ch of withoutUrls) {
    const cp = ch.codePointAt(0)
    const light =
      (cp >= 0x0000 && cp <= 0x10ff) ||
      (cp >= 0x2000 && cp <= 0x200d) ||
      (cp >= 0x2010 && cp <= 0x201f) ||
      (cp >= 0x2032 && cp <= 0x2037)
    n += light ? 1 : 2
  }
  return n
}

/** ISO週（月曜始まり）のキー。リンク付き投稿の週あたり上限に使う */
export function weekKey(date) {
  const d = new Date(`${date}T00:00:00Z`)
  const day = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - day)
  return d.toISOString().slice(0, 10)
}

/** タグの形の検査。X は #で始まる空白なしの語を2つまで、Threads のトピックタグは1〜50文字で . と & を含まない（Threads API の決まり） */
export function tagErrors(tags) {
  const errors = []
  if (!Array.isArray(tags.x) || tags.x.length > 2) errors.push('tags.x はハッシュタグ2つまでの配列で書く')
  else for (const t of tags.x) if (typeof t !== 'string' || !/^#[^\s#＃.&]+$/.test(t)) errors.push(`ハッシュタグ「${t}」は # で始まり空白を含まない語で書く`)
  const th = tags.threads
  if (typeof th !== 'string' || [...th].length > 50 || /[.&#＃]/.test(th)) errors.push(`Threads のトピックタグ「${th}」は # を付けず、50文字以内で . と & を含まない語で書く`)
  return errors
}

/** キュー全体の検査。問題があればメッセージの配列を返す */
export function validate(config, posts, today = todayJst()) {
  const errors = []
  const seen = new Map()
  const linksPerWeek = new Map()
  let pages
  for (const p of posts) {
    const where = `${p.file} ${p.date} ${p.service}`
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date ?? '')) errors.push(`${where}: date は YYYY-MM-DD で書く`)
    if (!config.services[p.service]) errors.push(`${where}: service「${p.service}」は config.json にない`)
    if (typeof p.text !== 'string' || !p.text.trim()) errors.push(`${where}: text が空`)
    if (typeof p.link !== 'boolean') errors.push(`${where}: link は true か false`)
    if (p.path !== undefined) {
      pages ??= sitePages()
      if (typeof p.path !== 'string' || !/^\/([a-z0-9-]+\/)*$/.test(p.path)) {
        errors.push(`${where}: path は / で始まり / で終わるサイト内のパスで書く（例 /tools/roudou-joken-meiji/。? や # は付けない）`)
      } else if (p.date >= today && !pages.has(p.path)) {
        // 投稿済みの過去分は見ない（lab のダミーページを消しても、毎朝の投稿が止まらないように）
        errors.push(`${where}: path「${p.path}」のページがサイトにない（src/pages か src/data/lab を確認）`)
      }
    }
    if (p.images !== undefined) {
      if (!Array.isArray(p.images) || !p.images.length || p.images.length > MAX_IMAGES) {
        errors.push(`${where}: images は1〜${MAX_IMAGES}枚の配列で書く`)
      } else {
        for (const img of p.images) {
          if (typeof img !== 'string' || !/^\/([a-z0-9-]+\/)*[a-z0-9-]+\.jpg$/.test(img)) errors.push(`${where}: images「${img}」は public/ からの .jpg のパスで書く（例 /manga/<slug>/manga.jpg）`)
          else if (p.date >= today && !fs.existsSync(imageFile(img))) errors.push(`${where}: images「${img}」のファイルが public/ にない`)
        }
      }
    }
    if (p.video !== undefined) {
      if (typeof p.video !== 'string' || !/^\/([a-z0-9-]+\/)*[a-z0-9-]+\.mp4$/.test(p.video)) errors.push(`${where}: video「${p.video}」は public/ からの .mp4 のパスで書く（例 /manga/<slug>/short.mp4）`)
      else if (p.date >= today && !fs.existsSync(imageFile(p.video))) errors.push(`${where}: video「${p.video}」のファイルが public/ にない`)
    }
    if (p.tags !== undefined && (typeof p.tags !== 'object' || Array.isArray(p.tags))) errors.push(`${where}: tags は { x: ["#…"], threads: "…" } の形で書く`)
    if (typeof p.text !== 'string') continue
    if (/[#＃][^\s#＃]/.test(p.text)) errors.push(`${where}: ハッシュタグは本文に書かず tags に書く（X の本文の後ろに自動で付く）`)
    errors.push(...tagErrors(tagsFor(config, p)).map((e) => `${where}: ${e}`))
    if (/https?:\/\//.test(p.text)) errors.push(`${where}: URLは本文に書かず link: true にする（UTMを自動で付けるため）`)
    for (const w of config.bannedPhrases) {
      if (p.text.includes(w)) errors.push(`${where}: 使わない表現「${w}」が入っている`)
    }
    const xl = xLength(composeText(config, p, 'x'))
    if (xl > 280) errors.push(`${where}: Xの文字数オーバー（${xl}/280。ハッシュタグ込み・全角は1文字2で数える）`)
    const tl = [...composeText(config, p, 'threads')].length
    if (tl > 500) errors.push(`${where}: Threadsの文字数オーバー（${tl}/500）`)
    const key = p.text.replace(/\s/g, '')
    if (seen.has(key)) errors.push(`${where}: ${seen.get(key)} と同じ文（Xは重複投稿が規約違反）`)
    seen.set(key, where)
    if (p.link) {
      const wk = weekKey(p.date)
      linksPerWeek.set(wk, (linksPerWeek.get(wk) ?? 0) + 1)
    }
  }
  for (const [wk, n] of linksPerWeek) {
    if (n > config.xLinkPostsPerWeek) {
      errors.push(`${wk}の週: Xのリンク付き投稿（link: true）が${n}本（上限${config.xLinkPostsPerWeek}本。XはURL付きが1本0.2ドル。Threadsは本数に数えない）`)
    }
  }
  return errors
}
