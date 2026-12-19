import type { LabItem } from '../../lab'

// メイン（大型枠）。ops#102。民泊の窓口（/minpaku/）の看板。tools の apps/minpaku-daicho で開発中（段1）
export default {
  slug: 'minpaku-daicho',
  kind: 'service',
  image: '/works/minpaku-daicho.webp',
  name: 'みんぱく台帳',
  tagline: '予約サイトのカレンダーをつなぐだけで、年180日・定期報告・今月の予約が1つの台帳にそろう',
  audience: '民泊のホストと、ホストから委託を受ける住宅宿泊管理業者・清掃業者',
  problem: [
    '予約サイトが複数あると、どの日が埋まっていて、年度（4月1日正午から）で何日泊めたかが、サイトごとにばらばらになる',
    '定期報告（偶数月の15日までに直前2か月分）・年180日の上限・清掃の手配と、予約のたびに同じ数字を手で写し直している',
    '物件が増えて管理業者や清掃に頼むと、やりとりがメール・チャット・表計算に散らばり、だれが何をしたか追えなくなる',
  ],
  features: [
    'Airbnb などの予約サイトのカレンダー（iCal）をつなぐと、予約を自動で取り込む（予約サイトにログインせず、読み取るだけ）',
    '物件ごとに、年度の宿泊日数と年180日までの残りを表示し、近づいたらメールでお知らせ（自治体の条例でさらに制限されている場合は、その決まりも確かめてください）',
    '次の定期報告の期間と締切、期間ごとの宿泊日数をダッシュボードに表示',
    '宿泊者向けのページとハウスガイド（開発中）',
    'これからの予定：予約の実績の確定、予約から清掃の予定を作る・清掃スタッフのスマホ画面、管理業者さがしと委託の記録',
  ],
  plan: '1物件は無料（予定）。2物件目から・管理業者向けの料金は、公開のときにお知らせします',
  basis: [
    { label: '観光庁「電子宿泊者名簿・定期報告方法」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/system/regular_report.html' },
    { label: '埼玉県「住宅宿泊事業法の概要」（180日・正午から翌日正午を1日）', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku01.html' },
  ],
  startedAt: '2026-12-19',
  order: 0,
} satisfies LabItem
