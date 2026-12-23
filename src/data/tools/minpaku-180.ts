import type { ToolItem } from '../../tools'

export default {
  slug: 'minpaku-180',
  name: '民泊の年180日カウンター',
  tagline: '宿泊させた日数を、年度（4月1日正午から）ごとに数えて残りを出す',
  audience: '住宅宿泊事業法で届け出た民泊のホスト',
  related: { label: '予約一覧から定期報告の数字を集計する（無料プランあり）', href: '/lab/minpaku-report/' },
  notes: [
    '「1日」は正午から翌日の正午まで。チェックイン日と泊数から泊まった夜を数え、同じ夜に予約が重なっていても1日として数えます。日付をまたがない短い宿泊も1日です（施行要領）。正午より前に入る・正午を過ぎて出る予約は、泊数より1日多くなるかを自治体の窓口で確かめてください。',
    '「1年」は毎年4月1日の正午から翌年4月1日の正午まで。3月31日の夜までは前の年度、4月1日の夜からは次の年度に入ります。',
    '180日は届け出た住宅ごとの上限です。年度の途中で事業者が変わっても、日数は通算します（前の実績は届出先の自治体で確かめられます）。自治体の条例で、区域や期間をさらに絞っている場合があるので、住宅のある自治体の案内も確かめてください。',
    '定期報告は偶数月の15日までに、直前2か月分の宿泊日数などを報告します。このツールの「報告の期間ごと」の数をそのまま使えます。',
  ],
  basis: [
    { label: '埼玉県「住宅宿泊事業法の概要」（法第2条第3項・施行規則第3条：180日、正午から翌日正午を1日）', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku01.html' },
    { label: '国土交通省・厚生労働省「住宅宿泊事業法施行要領」（1-1.(2)① 住宅ごとの日数・日数の通算・日付をまたがない宿泊も1日）', url: 'https://www.mlit.go.jp/kankocho/minpaku/content/001622384.pdf' },
    { label: '世田谷区「定期報告の留意事項」', url: 'https://www.city.setagaya.lg.jp/documents/3247/teikihokokuryuuijikou.pdf' },
    { label: '観光庁「定期報告方法」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/system/regular_report.html' },
  ],
  outOfScope: '旅館業の許可や特区民泊で泊めている分／条例で、泊められる区域や期間がさらに絞られている住宅／年度の途中でほかの事業者から引き継いだ住宅（前の事業者が泊めた日数も、足して数えます）',
  ask: '住宅のある自治体の民泊の窓口（保健所など）',
  checkedAt: '2026-12-23',
  startedAt: '2026-12-16',
  embed: true,
  order: 1,
} satisfies ToolItem
