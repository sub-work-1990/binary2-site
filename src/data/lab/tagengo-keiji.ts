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
    lead: '1つの文に1つのことだけを書き、漢字にふりがなを付けて、母語の訳を並べます。職場でよく貼る8つを、書きかえの見本にしました。英語とベトナム語は当サイトの訳で、母語の人の確認は受けていません。安全に関わるものは、貼る前に母語の分かる人に確かめてください。',
    jaLabel: '元の貼り紙',
    rows: [
      { ja: '欠勤の際は始業前に電話連絡のこと', easy: '{仕事|しごと}を {休|やす}む ときは、{仕事|しごと}が {始|はじ}まる {前|まえ}に {電話|でんわ}して ください。', tr: [{ lang: 'en', label: '英語', text: 'If you cannot come to work, call before your shift starts.' }, { lang: 'vi', label: 'ベトナム語', text: 'Nếu phải nghỉ làm, hãy gọi điện trước giờ bắt đầu làm việc.' }] },
      { ja: '可燃ごみは所定の箱へ', easy: '{燃|も}える ごみは、この {箱|はこ}に {入|い}れて ください。', tr: [{ lang: 'en', label: '英語', text: 'Put burnable trash in this box.' }, { lang: 'vi', label: 'ベトナム語', text: 'Bỏ rác cháy được vào thùng này.' }] },
      { ja: '入室前の手洗い・消毒の徹底', easy: '{部屋|へや}に {入|はい}る {前|まえ}に、{手|て}を {洗|あら}って ください。それから、{手|て}を {消毒|しょうどく}して ください。', tr: [{ lang: 'en', label: '英語', text: 'Before entering, wash your hands. Then disinfect them.' }, { lang: 'vi', label: 'ベトナム語', text: 'Trước khi vào phòng, hãy rửa tay. Sau đó khử trùng tay.' }] },
      { ja: '異常があれば、すぐにリーダーに伝える', easy: 'おかしい ことが あったら、すぐ リーダーに {言|い}って ください。', tr: [{ lang: 'en', label: '英語', text: 'If something is wrong, tell your leader right away.' }, { lang: 'vi', label: 'ベトナム語', text: 'Nếu có điều gì bất thường, hãy báo ngay cho trưởng nhóm.' }] },
      { ja: '関係者以外立入禁止', easy: 'ここに {入|はい}らないで ください。{入|はい}って いい {人|ひと}は {決|き}まって います。', tr: [{ lang: 'en', label: '英語', text: 'Do not enter. Authorized personnel only.' }, { lang: 'vi', label: 'ベトナム語', text: 'Không phận sự miễn vào.' }] },
      { ja: 'ヘルメットと安全靴を必ず着用する', easy: 'かならず ヘルメットを かぶって ください。かならず {安全靴|あんぜんぐつ}を はいて ください。', tr: [{ lang: 'en', label: '英語', text: 'Always wear a helmet. Always wear safety shoes.' }, { lang: 'vi', label: 'ベトナム語', text: 'Luôn đội mũ bảo hộ. Luôn mang giày bảo hộ.' }] },
      { ja: '機械の電源を切り、止まってから清掃する', easy: '{機械|きかい}の {電源|でんげん}を {切|き}って ください。{機械|きかい}が {止|と}まってから、そうじして ください。', tr: [{ lang: 'en', label: '英語', text: 'Turn off the power. Wait until the machine stops completely, then clean it.' }, { lang: 'vi', label: 'ベトナム語', text: 'Tắt nguồn điện của máy. Đợi máy dừng hẳn rồi mới vệ sinh máy.' }] },
      { ja: '回転している部分に手を入れない', easy: '{回|まわ}っている ところに {手|て}を {入|い}れないで ください。', tr: [{ lang: 'en', label: '英語', text: 'Never put your hands into moving parts.' }, { lang: 'vi', label: 'ベトナム語', text: 'Không được đưa tay vào bộ phận đang quay.' }] },
    ],
    note: '貼ったあとは、読んだ本人に「どういう意味ですか」と聞いて、伝わったかを確かめてください。',
    cta: '自分の職場の貼り紙で作ってみる（無料）',
    free: {
      title: '無料の素材で足りるとき・足りないとき',
      rows: [
        { want: '「はさまれる」「手を入れるな」など、決まった危険の注意', use: '厚生労働省が、注意の文17種類（やさしい日本語・英語・中国語・ベトナム語など）とイラストの画像を公開しています。まずこちらを使ってください。食料品製造業などに向けた素材で、機械の覆いなどの対策をしたうえで、残る危険を知らせるためのものです。', link: { href: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000186714_00006.html', label: '厚生労働省の表示の素材を見る' } },
        { want: '貼り紙が1〜2枚で、書きかえを自分でできる', use: '上の例文と、国のガイドラインの書きかえ方で作れます。', link: { href: 'https://www.moj.go.jp/isa/support/portal/plainjapanese_guideline.html', label: '在留支援のためのやさしい日本語ガイドラインを見る' } },
        { want: 'ごみの置き場・休むときの連絡先・休憩室の使い方など、自分の職場だけの決まり', use: 'やさしい掲示が向いています。いまの貼り紙を撮るか文章を貼ると、12言語から最大3つを選んで、ふりがな付きのやさしい日本語と並べたA4の掲示物にします。' },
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
    { q: 'AIの訳をそのまま貼っても大丈夫ですか？', a: '誤りや抜けが含まれることがあります。元の貼り紙と見比べて、抜けた項目が無いかを確かめてから貼ってください。1枚に入るのは30項目までです。入りきらなかった文や、読み取れなかった所は画面でお知らせしますが、すべての抜けに気づけるわけではありません。安全に関わる掲示は、母語の分かる人に確かめてもらうことをおすすめします。文章は画面の上で手直しできます。' },
    { q: '外国人スタッフ向けの掲示に、国の決まりはありますか？', a: '厚生労働省の指針は、労働災害を防ぐための標識や掲示について、図解を使うなど外国人労働者が内容を理解できる方法で行うよう、事業主に努力を求めています。法律で定められた安全衛生教育も、母国語や視聴覚教材を使うなど、理解できる方法で行うこととされています。やさしい掲示で作れるのは文字だけの掲示なので、図や写真は別に添え、口頭や実演でも伝えてください。自分の職場で何が要るかは、労働基準監督署に確かめてください。' },
  ],
} satisfies LabItem
