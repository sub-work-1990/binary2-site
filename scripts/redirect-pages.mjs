// 旧URL（GitHub Pages）を新しいドメインへ案内するページに置き換える。
// 使い方：node scripts/redirect-pages.mjs <dist> <新しいURL（例 https://meru-soft.com）> <旧URLの前置き（例 /binary2-site）>
// dist の中の .html をすべて、同じパスの新しいURLへ移るページにする（canonical 付き・検索には載せない）。
import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const [dist, target, base = ''] = process.argv.slice(2)
if (!dist || !target) {
  console.error('usage: node scripts/redirect-pages.mjs <dist> <target-origin> [base-path]')
  process.exit(1)
}

const page = (to) => `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<title>移転しました</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>
</head><body><p>このサイトは <a href="${to}">${to}</a> に移転しました。</p></body></html>
`

// 404.html は、開かれたURLのパスを引き継いで新しいドメインへ送る
const notFound = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><title>移転しました</title><meta name="robots" content="noindex">
<script>
  var base = ${JSON.stringify(base)};
  var path = location.pathname.indexOf(base) === 0 ? location.pathname.slice(base.length) : location.pathname;
  location.replace(${JSON.stringify(target)} + (path || '/') + location.search + location.hash);
</script></head><body><p>このサイトは <a href="${target}/">${target}/</a> に移転しました。</p></body></html>
`

let n = 0
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) { walk(p); continue }
    if (!name.endsWith('.html')) continue
    const rel = relative(dist, p).split(sep).join('/')
    if (rel === '404.html') { writeFileSync(p, notFound); n++; continue }
    const path = '/' + rel.replace(/index\.html$/, '').replace(/\.html$/, '/')
    writeFileSync(p, page(target + path))
    n++
  }
}
walk(dist)
console.log(`${n} pages now point to ${target}`)
