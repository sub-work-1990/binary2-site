import type { LabItem } from '../../lab'

export default {
  slug: 'nyusatsu-alert',
  kind: 'service',
  image: '/works/nyusatsu-alert.webp',
  name: '入札アラートAI',
  tagline: '国・自治体の入札案件を、AIが選んで毎朝メールで',
  audience: '国や自治体の入札に参加したい中小企業・個人事業主',
  problem: [
    '国・自治体の入札情報は毎日たくさん出ていて、自社に合う案件を探すだけで時間がかかる',
    '公告や仕様書のPDFが長く、参加できるか・何を求められているかを読み取るのが大変',
    '見落としているうちに締切が過ぎてしまう',
  ],
  features: [
    '業種・地域・得意分野などの会社プロフィールを一度登録',
    '中小企業庁の「官公需情報ポータルサイト」から新着の入札案件を毎朝取得',
    'AIが会社プロフィールとの合い具合を0〜100で採点し、有望な案件は公告・仕様書まで読んで要約',
    '1通のメールにまとめて毎朝お届け',
  ],
  plan: '月額2,980円（税込・予定）・14日間無料（予定）',
  basis: [{ label: '中小企業庁「官公需情報ポータルサイト」', url: 'https://www.kkj.go.jp/' }],
  startedAt: '2026-12-16',
  order: 1,
} satisfies LabItem
