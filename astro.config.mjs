import { defineConfig } from 'astro/config'

// 本番は Cloudflare Workers（https://meru-soft.com/）。SITE_URL・BASE_PATH は未設定でOK
// サブパスで配信するときだけ BASE_PATH を付ける（例：/preview）
export default defineConfig({
  site: process.env.SITE_URL || 'https://meru-soft.com',
  base: process.env.BASE_PATH || '/',
})
