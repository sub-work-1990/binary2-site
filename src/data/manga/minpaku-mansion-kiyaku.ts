import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/018-minpaku-mansion/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'minpaku-mansion-kiyaku',
  no: 18,
  group: 'minpaku',
  title: '規約に書いてなければOK？',
  topic: 'マンションで民泊',
  description: '分譲マンションで民泊を届け出るときは管理規約の写しを付け、規約に定めがなければ管理組合に事前に報告して誓約書（様式C）なども付けます。届出の前にすることを、漫画と解説でまとめました。',
  transcript: [
    '緑川さん「空き部屋で民泊します！」',
    '緑川さん「規約に禁止とは」「書いてないですし」',
    '白石さん「管理組合にも」「確かめるの」',
    '緑川さん「えっ、書いてないのに？」',
    '白石さん「届出のときに」「書類が要るの」',
    'ミオ「どんな書類ですか？」',
    '白石さん「禁止の決議がない誓約書」',
    '白石さん「先に管理組合へ」「報告してからね」',
    '緑川さん「理事長さんに」「連絡します！」',
  ],
  related: { label: '泊めた日数と残りを数える（無料ツール）', href: '/tools/minpaku-180/' },
  service: {
    lead: '始めたあとの年180日・定期報告・予約を1か所で。予約サイトのカレンダーをつなぐだけの台帳を準備しています。',
    label: 'みんぱく台帳（準備中）を見る',
    href: '/lab/minpaku-daicho/',
  },
  basis: [
    { label: '観光庁 民泊制度ポータルサイト「住宅宿泊事業者の届出に必要な情報、手続きについて」（区分所有の建物の規約の写し・誓約書）', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/host/procedure_doc.html' },
    { label: '観光庁「住宅宿泊事業法施行要領（ガイドライン）」（令和6年12月24日改正。管理組合に禁止の意思がないことを確認した書類）', url: 'https://www.mlit.go.jp/kankocho/minpaku/content/001622384.pdf' },
    { label: '観光庁「誓約書（管理組合）（様式C）」', url: 'https://www.mlit.go.jp/kankocho/minpaku/content/001387305.pdf' },
    { label: '国土交通省「分譲マンションにおける民泊トラブル対応に関するガイドブック」（管理組合・区分所有者向け）', url: 'https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk5_000052.html' },
  ],
  card: {
    heading: 'マンションで民泊は、管理組合に先に',
    points: [
      '届出には管理規約（専有部分の用途）の写しを付ける。規約で民泊が禁止されていれば届け出られない',
      '規約に定めがないときは、管理組合に事前に報告し、禁止の決議がないと確かめた誓約書（様式C）を付ける',
      '誓約書の代わりに、総会・理事会の議事録など禁止の意思がないと分かる書類でもよい',
    ],
    cta: '始めたら、泊めた日数と年180日の残りを数える →「民泊の年180日カウンター」（無料）',
    source: '観光庁 民泊制度ポータルサイト「届出に必要な情報」、住宅宿泊事業法施行要領（ガイドライン）',
  },
  publishedAt: '2026-12-21',
} satisfies MangaItem
