// 無料のミニツール（ブラウザの中だけで動く小さな計算・チェック）。毎日の「試作」の置き場所。
// - 入力はブラウザの外に送らない（サーバー・AI を使わない）。個人情報を入れさせる作りにしない
// - 「参考の計算」であることと、根拠の公的情報を必ず書く。判断を言い切らない
// - 使われたら GA4 に tool_use（label = slug）を1回送る（ToolFrame が用意する window.b2ToolUse を呼ぶ）
// - 関係する本サービス・準備中ページへの案内を1つ付ける（cta_click で数える）
// 判定のルール（伸びたら本作り、伸びなければ宣伝をやめる）は ops の strategy/README.md「成功の基準」
import { SITE } from './site'

export interface ToolItem {
  slug: string // URL（/tools/<slug>/）と GA4 の label に使う
  name: string
  tagline: string
  audience: string
  related?: { label: string; href: string } // 案内先。サイト内は '/lab/<slug>/' のように書く（u() で前置きを付ける）
  basis: { label: string; url: string }[]
  startedAt: string // 公開（計測の開始）日 YYYY-MM-DD
  closed?: boolean // 宣伝をやめたら true（一覧から外す。ページは残す）
  note?: string // 冒頭の注意書きを差し替えるとき（法令の計算でないツールなど）
}

export const TOOLS: ToolItem[] = [
  {
    slug: 'minpaku-180',
    name: '民泊の年180日カウンター',
    tagline: '宿泊させた日数を、年度（4月1日正午から）ごとに数えて残りを出す',
    audience: '住宅宿泊事業法で届け出た民泊のホスト',
    related: { label: '民泊ホスト向けのサービスを見る', href: '/#services' },
    basis: [
      { label: '埼玉県「住宅宿泊事業法の概要」（180日・正午から翌日正午を1日）', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku01.html' },
      { label: '世田谷区「定期報告の留意事項」', url: 'https://www.city.setagaya.lg.jp/documents/3247/teikihokokuryuuijikou.pdf' },
      { label: '観光庁「定期報告方法」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/system/regular_report.html' },
    ],
    startedAt: '2026-12-16',
  },
  {
    slug: 'mitsumori-hikaku',
    name: '開発の見積もり見比べシート',
    tagline: '3社までの開発の見積もりを、3年間の総額と抜けている項目で見比べる',
    audience: 'Webサービスやアプリの開発を頼みたい個人・小さな会社',
    related: { label: `${SITE.name}に相談する（相見積もりのいちばん低い金額で）`, href: '/partner' },
    basis: [
      { label: 'IPA「情報システム・モデル取引・契約書」', url: 'https://www.ipa.go.jp/digital/model/model20201222.html' },
    ],
    startedAt: '2026-12-16',
    note: '無料・登録不要。入力した内容はこの画面の中だけで計算し、どこにも送りません。結果は見比べのための目安です。作る範囲や条件は、各社の見積書と契約書で確かめてください。',
  },
]
