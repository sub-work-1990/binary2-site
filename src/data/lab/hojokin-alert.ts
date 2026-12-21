import type { LabItem } from '../../lab'

export default {
  slug: 'hojokin-alert',
  name: '補助金アラート',
  tagline: '自社に合う補助金だけを、毎朝メールで',
  audience: '中小企業・個人事業主の経営者、総務・経理の担当者',
  problem: [
    '補助金は国・都道府県・市区町村から次々に出ていて、自社に関係するものを探すだけで時間がかかる',
    '公募要領が長く、対象になるか・いくら出るか・締切はいつかを読み取るのが大変',
    '気づいたときには締切が近く、準備が間に合わない',
  ],
  features: [
    '業種・所在地・従業員数・やりたいこと（設備投資・IT導入・販路開拓など）を一度登録',
    '補助金の電子申請システム「jGrants」の公開データから、新しく出た補助金を毎朝取得',
    'AI が会社の情報と照らして合いそうなものだけを選び、対象・補助率・上限額・締切を短く要約してメール',
    '締切の2週間前にもう一度お知らせ',
  ],
  plan: '月額1,980円（予定）・無料プランあり（予定）',
  basis: [
    { label: 'デジタル庁「jGrants API」', url: 'https://developers.digital.go.jp/documents/jgrants/api/' },
  ],
  startedAt: '2026-12-14',
  order: 8,
} satisfies LabItem
