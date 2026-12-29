import type { LabItem } from '../../lab'

export default {
  slug: 'tagengo-keiji',
  kind: 'service',
  live: { url: 'https://tagengo-keiji.meru-soft.com', free: '掲示物の作成は月2枚まで', paid: 'soon' },
  image: '/works/tagengo-keiji.webp',
  name: 'やさしい掲示',
  tagline: '外国人スタッフに伝わる、職場の掲示物を作る',
  audience: '外国人スタッフのいる工場・倉庫・介護・飲食・建設の現場',
  problem: [
    '日本語だけの貼り紙では、職場のルールや危険が外国人スタッフに伝わらない',
    '翻訳会社に頼むと1枚ごとに見積もりと日数がかかる',
    '翻訳アプリの訳文だけでは、掲示物の形にならない',
  ],
  features: [
    '貼り紙や作業手順を撮影するか、文章を貼るだけ',
    'ふりがな付きの「やさしい日本語」と、ベトナム語・英語など母語の訳を並べて表示',
    'そのまま貼れるA4の掲示物として印刷',
  ],
  plan: '無料プランあり（月2枚まで）・有料プランは準備中（月額1,980円・税込の予定）',
  examples: {
    title: '外国人スタッフに伝わる貼り紙の例文',
    lead: '1つの文に1つのことだけを書き、漢字にふりがなを付けて、母語の訳を並べます。職場でよく貼る8つを、書きかえの見本にしました。そのまま書き写して使えます。',
    rows: [
      { ja: '回転している部分に手を入れない', easy: '{回|まわ}っている ところに {手|て}を {入|い}れないで ください。', en: 'Never put your hands into moving parts.', vi: 'Không được đưa tay vào bộ phận đang quay.' },
      { ja: '機械の電源を切ってから清掃する', easy: '{機械|きかい}を そうじする ときは、{先|さき}に スイッチを {切|き}ります。', en: 'Turn off the machine before cleaning it.', vi: 'Tắt máy trước khi vệ sinh.' },
      { ja: 'ヘルメットと安全靴を必ず着用する', easy: 'ヘルメットと {安全靴|あんぜんぐつ}を かならず つけます。', en: 'Always wear a helmet and safety shoes.', vi: 'Luôn đội mũ bảo hộ và mang giày bảo hộ.' },
      { ja: '異常があれば、すぐにリーダーに伝える', easy: 'おかしい ことが あったら、すぐ リーダーに {言|い}って ください。', en: 'If something is wrong, tell your leader right away.', vi: 'Nếu có điều gì bất thường, hãy báo ngay cho trưởng nhóm.' },
      { ja: '関係者以外立入禁止', easy: 'ここに {入|はい}らないで ください。{入|はい}って いい {人|ひと}は {決|き}まって います。', en: 'Do not enter. Authorized personnel only.', vi: 'Không phận sự miễn vào.' },
      { ja: '入室前の手洗い・消毒の徹底', easy: '{部屋|へや}に {入|はい}る {前|まえ}に、{手|て}を {洗|あら}います。それから、{手|て}を {消毒|しょうどく}します。', en: 'Before entering, wash your hands. Then disinfect them.', vi: 'Trước khi vào phòng, hãy rửa tay. Sau đó khử trùng tay.' },
      { ja: '欠勤の際は始業前に電話連絡のこと', easy: '{仕事|しごと}を {休|やす}む ときは、{仕事|しごと}が {始|はじ}まる {前|まえ}に {電話|でんわ}して ください。', en: 'If you cannot come to work, call before your shift starts.', vi: 'Nếu phải nghỉ làm, hãy gọi điện trước giờ bắt đầu làm việc.' },
      { ja: '可燃ごみは所定の箱へ', easy: '{燃|も}える ごみは、この {箱|はこ}に {入|い}れて ください。', en: 'Put burnable trash in this box.', vi: 'Bỏ rác cháy được vào thùng này.' },
    ],
    note: '英語とベトナム語の訳は当サイトの見本で、母語の人の確認は受けていません。安全に関わる掲示は、貼る前に母語の分かる人に見てもらい、本人に意味が伝わったかも確かめてください。',
    cta: '自分の職場の貼り紙で作ってみる（無料）',
    free: {
      title: '無料の素材で足りるとき・足りないとき',
      rows: [
        { want: '「はさまれる」「手を入れるな」など、決まった危険の注意', use: '厚生労働省が、注意の文17種類（やさしい日本語・英語・中国語・ベトナム語など）とイラストの画像を公開しています。まずこちらを使ってください。食料品製造業などに向けた素材です。', link: { href: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000186714_00006.html', label: '厚生労働省の表示の素材を見る' } },
        { want: '貼り紙が1〜2枚で、書きかえを自分でできる', use: '上の例文と、国のガイドラインの書きかえ方で作れます。', link: { href: 'https://www.moj.go.jp/isa/support/portal/plainjapanese_guideline.html', label: '在留支援のためのやさしい日本語ガイドラインを見る' } },
        { want: 'ごみの置き場・連絡先・機械の手順など、自分の職場だけの決まり', use: 'やさしい掲示が向いています。いまの貼り紙を撮るか文章を貼ると、12言語から最大3つを選んで、ふりがな付きのやさしい日本語と並べたA4の1枚にします。' },
      ],
    },
  },
  basis: [
    { label: '厚生労働省「外国人労働者の雇用管理の改善等に関して事業主が適切に対処するための指針」', url: 'https://www.mhlw.go.jp/web/t_doc?dataId=00005370' },
    { label: '厚生労働省「外国人労働者の労働災害防止のための表示」（食料品製造業等向け）', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000186714_00006.html' },
    { label: '出入国在留管理庁・文化庁「在留支援のためのやさしい日本語ガイドライン」', url: 'https://www.moj.go.jp/isa/support/portal/plainjapanese_guideline.html' },
    { label: '厚生労働省「外国人雇用対策」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/gaikokujin/index.html' },
  ],
  startedAt: '2026-12-16',
  order: 5,
  seoTitle: '外国人スタッフ向けの貼り紙・掲示物の例文と作成ツール（やさしい日本語・多言語）',
  seoDescription: '「回転部に手を入れない」「休むときは始業前に電話」など、職場の貼り紙8つの例文を、ふりがな付きのやさしい日本語・英語・ベトナム語で並べました。自分の職場の貼り紙は、写真か文章から掲示物にできます（月2枚まで無料）。',
  faqs: [
    { q: 'どんな掲示物が作れますか？', a: '貼り紙や作業手順を撮影するか文章を貼ると、ふりがな付きの「やさしい日本語」と、ベトナム語・英語などの母語の訳を並べた A4 の掲示物を作れます。' },
    { q: '何語に対応していますか？', a: 'ベトナム語・英語・インドネシア語・中国語（簡体字・繁体字）・ネパール語・ミャンマー語・タガログ語・ポルトガル語・スペイン語・タイ語・韓国語の12言語です。1枚に最大3言語と、ふりがな付きのやさしい日本語を並べられます。' },
    { q: 'AIの訳をそのまま貼っても大丈夫ですか？', a: '誤りが含まれることがあるので、貼る前に見直してください。安全に関わる掲示は、母語の分かる人に確かめてもらうことをおすすめします。文章は画面の上で手直しできます。' },
    { q: '外国人スタッフ向けの掲示に、国の決まりはありますか？', a: '厚生労働省の指針は、労働災害を防ぐための標識や掲示について、図解を使うなど外国人労働者が内容を理解できる方法で行うよう努めることとしています。安全衛生教育も、母国語や視聴覚教材を使うなど、理解できる方法で行うこととされています。貼り紙だけで済ませず、口頭や実演でも伝えてください。' },
  ],
} satisfies LabItem
