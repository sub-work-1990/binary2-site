// AI の検索・要約向けのサイトの案内（https://meru-soft.com/llms.txt。llmstxt.org の形）。
// サイトマップと同じデータ（LP・ツール・読みもの・解説漫画）から作るので、足せば自動で増える。
// 検索に出さないページ（アイデア段階の LP、宣伝をやめたツール、別枠の孤立ページ）は載せない。
// 効きは測れないので、中身はサイトの説明と一覧だけに留める（2026-12-19、ops#81 の先回り）
import type { APIRoute } from 'astro'
import { SITE } from '../site'
import { LAB } from '../lab'
import { TOOLS } from '../tools'
import { GUIDES } from '../guides'
import { MANGA_BY_GROUP } from '../manga'
import { AREAS } from '../areas'
import { abs } from '../seo'

const line = (name: string, path: string, note: string) => `- [${name}](${abs(path)}): ${note}`

export const GET: APIRoute = () => {
  const services = LAB.filter((i) => i.kind === 'service' && !i.closed)
  const tools = TOOLS.filter((t) => !t.closed)
  const body = [
    `# ${SITE.name}（${SITE.nameEn}）`,
    '',
    `> ${SITE.description}小さな会社・お店・民泊のホスト向けに、法令や手続きで決まっている作業（期限の計算・書類の書き漏れの確認・届出の準備）を手早く済ませる道具を作っています。`,
    '',
    '無料ツールは登録なしで使え、入力した内容は画面の外に送りません。結果は参考の計算で、法律の判断の代わりではありません。根拠の公的情報は各ページに載せています。',
    '',
    '## 業界別の窓口（道具のまとめと、業務に合わせた仕組みの相談）',
    '',
    ...AREAS.map((a) => line(a.name.replace(/の方へ$|方へ$/, ''), `/${a.slug}/`, a.description)),
    '',
    '## 公開中のサービス（メールアドレスだけの登録で、無料プランから使えます）',
    '',
    ...services.filter((i) => i.live).map((i) => line(i.name, `/lab/${i.slug}/`, `${i.tagline}（${i.audience}向け）。${i.plan}`)),
    '',
    '## 準備中のサービス（事前登録を受け付けています）',
    '',
    ...services.filter((i) => !i.live).map((i) => line(i.name, `/lab/${i.slug}/`, `${i.tagline}（${i.audience}向け）`)),
    '',
    '## 無料ツール',
    '',
    ...tools.map((t) => line(t.name, `/tools/${t.slug}/`, `${t.tagline}（${t.audience}向け）`)),
    line('無料ツールを自分のサイトに貼る', '/embed/', '「民泊の年180日カウンター」を、民泊のブログ・管理会社・行政書士のサイトに無料で貼るためのコードと、送られる情報の説明'),
    '',
    '## 読みもの',
    '',
    ...GUIDES.map((g) => line(g.title, `/guides/${g.slug}/`, g.description)),
    '',
    '## 解説漫画',
    '',
    ...MANGA_BY_GROUP.flatMap(({ group, items }) => [`### ${group.name}`, '', ...items.map((m) => line(`${m.title}｜${m.topic}`, `/manga/${m.slug}/`, m.description)), '']),
    '## そのほか',
    '',
    line('Excel テンプレート', '/templates/', '入札参加資格の更新・提出書類管理表と、外国人スタッフの在留期限・届出管理表（各980円・BOOTH で販売）'),
    line('一緒に作る', '/ideas/', '現場の知恵の持ち込み・初期費用0円（売上の10%）での共同開発の相談'),
    line('開発のご相談', '/partner/', 'Webサービス・業務の自動化の開発の依頼。料金は固定の目安を出さず、他社の相見積もりのうちいちばん低い金額でお受けする'),
    line('運営者', '/company/', `${SITE.name}の運営者情報`),
    '',
  ].join('\n')
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
