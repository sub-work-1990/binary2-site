import type { LabItem } from '../../lab'

export default {
  slug: 'minpaku-report',
  kind: 'service',
  live: { url: 'https://minpaku-report.meru-soft.com', free: '届出住宅1件まで・予約一覧のAI読み取りは月3回まで', paid: 'open' },
  image: '/works/minpaku-report.webp',
  name: '民泊の定期報告アシスト',
  tagline: '予約一覧を貼るだけで、定期報告の数字と年180日を自動で集計',
  audience: '届出住宅を自分で運営している民泊のホスト',
  problem: [
    '住宅宿泊事業法の定期報告は、偶数月の15日までに直前2か月分の宿泊日数・宿泊者数・延べ宿泊者数・国籍別の人数を報告する必要があり、宿泊が0件でも省けない',
    'Airbnb や Booking.com など予約サイトごとに一覧の形が違い、2か月の期間に振り分けて数え直すのに手間がかかる',
    '年度（4月1日正午から）の宿泊日数が180日に近づいていても、気づくのが遅れやすい',
  ],
  features: [
    '予約サイトの一覧（CSV の中身・画面の文字・スクリーンショット）を貼ると、チェックイン・チェックアウト・人数を読み取ってそろえる',
    '報告の期間ごとに、宿泊日数・宿泊者数・延べ宿泊者数・国籍別の人数を集計して、報告画面にそのまま写せる形で表示',
    '報告の締切が近づいたらメールでお知らせ',
    '年度の宿泊日数が150日・170日・180日に達したらメールでお知らせ（自治体の条例で日数や期間がさらに短い場合は、その自治体の決まりを確かめてください）',
  ],
  plan: '無料プランあり（届出住宅1件まで）・有料プランは月額1,980円（税込、届出住宅3件まで）',
  basis: [
    { label: '観光庁「電子宿泊者名簿・定期報告方法」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/system/regular_report.html' },
    { label: '埼玉県「定期報告について」（偶数月15日まで・0日でも報告）', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku12.html' },
    { label: '埼玉県「住宅宿泊事業法の概要」（180日・正午から翌日正午を1日）', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku01.html' },
  ],
  startedAt: '2026-12-17',
  order: 5,
  seoTitle: '民泊の定期報告の数字と年180日を自動で集計',
  faqs: [
    { q: '民泊の定期報告の締切はいつですか？', a: '偶数月の15日までに、直前2か月分の宿泊日数・宿泊者数・延べ宿泊者数・国籍別の宿泊者数を報告します。宿泊が0件の期間も報告が必要です。' },
    { q: 'Airbnb と Booking.com の予約をまとめて数えられますか？', a: '予約サイトごとに一覧の形が違っても、一覧（CSV の中身・画面の文字・スクリーンショット）を貼ると、チェックイン・チェックアウト・人数を読み取ってそろえます。国籍は一覧だけでは確かめられないので、予約ごとに選んでいただきます。' },
  ],
} satisfies LabItem
