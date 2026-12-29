import type { LabItem } from '../../lab'

export default {
  slug: 'minpaku-guide',
  kind: 'service',
  live: { url: 'https://minpaku-guide.meru-soft.com', free: '物件1件・翻訳は月3回まで', paid: 'soon' },
  image: '/works/minpaku-guide.webp',
  name: 'ハウスガイド',
  tagline: '民泊・小さな宿のハウスルールを、多言語の案内に',
  audience: '民泊・小さな宿のホスト',
  problem: [
    '住宅宿泊事業法で、騒音・ゴミ・火災防止などの説明や設備の使い方の案内を、外国人の宿泊者には外国語で行うことが求められている',
    'ルールを変えるたびに、何か国語も訳し直すのが大変',
    '紙の案内は読まれにくく、宿泊者からの同じ質問に何度も答えている',
  ],
  features: [
    'ハウスルールを日本語で書くだけで、英語・中国語・韓国語などの案内ページを作成',
    '宿泊者はQRコードやURLからスマホで見られる',
    '部屋に貼るA4の印刷用シート',
  ],
  plan: '無料プランあり（1物件まで）・有料プランは準備中（月額1,980円・税込の予定）',
  examples: {
    title: '民泊のハウスルールの例文（英語・中国語・韓国語）',
    lead: '騒音・ごみ・禁煙・火の元・緊急時・靴・チェックアウトなどの8文です。例文の下のボタンで、言語ごとにまとめてコピーできます。時刻と〔　〕の中、ごみの捨て方は、自分の物件に合わせて直してください。中国語は簡体字です。訳は当サイトで付けたもので、母語の人の確認は受けていません。緊急時など大事な文は、使う前に言葉の分かる人に確かめてください。',
    jaLabel: '日本語',
    copy: true,
    rows: [
      { ja: '22時から翌朝8時までは、室内でも大きな声や音楽を控えてください。', tr: [{ lang: 'en', label: '英語', text: 'Please keep voices and music low from 10 p.m. to 8 a.m., even inside the room.' }, { lang: 'zh-Hans', label: '中国語', text: '晚上10点至早上8点，即使在室内，也请不要大声说话或大声播放音乐。' }, { lang: 'ko', label: '韓国語', text: '밤 10시부터 아침 8시까지는 실내에서도 큰 소리로 말하거나 음악을 크게 틀지 말아 주세요.' }] },
      { ja: 'ベランダや廊下では、話をしたり集まったりしないでください。', tr: [{ lang: 'en', label: '英語', text: 'Please do not talk or gather on the balcony or in the hallway.' }, { lang: 'zh-Hans', label: '中国語', text: '请不要在阳台或走廊交谈、聚集。' }, { lang: 'ko', label: '韓国語', text: '베란다나 복도에서 대화하거나 모여 있지 말아 주세요.' }] },
      { ja: 'ごみは分けて、キッチンのごみ箱に入れてください。建物の外のごみ置き場には出さないでください。', tr: [{ lang: 'en', label: '英語', text: 'Please sort your trash and put it in the bins in the kitchen. Do not take it to the collection point outside.' }, { lang: 'zh-Hans', label: '中国語', text: '请将垃圾分类后放入厨房的垃圾桶。请不要放到建筑物外的垃圾收集点。' }, { lang: 'ko', label: '韓国語', text: '쓰레기는 분리해서 주방의 쓰레기통에 넣어 주세요. 건물 밖 쓰레기장에는 버리지 말아 주세요.' }] },
      { ja: '室内もベランダも禁煙です。', tr: [{ lang: 'en', label: '英語', text: 'Smoking is not allowed anywhere inside or on the balcony.' }, { lang: 'zh-Hans', label: '中国語', text: '室内和阳台均禁止吸烟。' }, { lang: 'ko', label: '韓国語', text: '실내와 베란다 모두 금연입니다.' }] },
      { ja: '料理中はコンロから離れないでください。使い終わったら、火が消えたか確かめてください。', tr: [{ lang: 'en', label: '英語', text: 'Do not leave the stove while cooking. When you finish, make sure it is off.' }, { lang: 'zh-Hans', label: '中国語', text: '做饭时请不要离开炉灶。用完后，请确认火已关闭。' }, { lang: 'ko', label: '韓国語', text: '요리 중에는 가스레인지(인덕션) 곁을 떠나지 마세요. 사용 후에는 불이 꺼졌는지 확인해 주세요.' }] },
      { ja: '火事・救急は119、警察は110に電話してください。そのあと、〔電話番号〕に知らせてください。', tr: [{ lang: 'en', label: '英語', text: 'Call 119 for fire or an ambulance, and 110 for the police. Then call us at 〔電話番号〕.' }, { lang: 'zh-Hans', label: '中国語', text: '发生火灾或需要救护车时，请拨打119；需要报警时，请拨打110。然后请拨打〔電話番号〕联系我们。' }, { lang: 'ko', label: '韓国語', text: '화재나 구급 상황에는 119, 경찰 신고는 110으로 전화하세요. 그다음 〔電話番号〕로 저희에게 알려 주세요.' }] },
      { ja: '玄関で靴を脱いでください。', tr: [{ lang: 'en', label: '英語', text: 'Please take off your shoes at the entrance.' }, { lang: 'zh-Hans', label: '中国語', text: '请在玄关处脱鞋。' }, { lang: 'ko', label: '韓国語', text: '현관에서 신발을 벗어 주세요.' }] },
      { ja: 'チェックアウトは10時までです。鍵はキーボックスに戻してください。', tr: [{ lang: 'en', label: '英語', text: 'Check-out is by 10 a.m. Please put the key back in the key box.' }, { lang: 'zh-Hans', label: '中国語', text: '请在上午10点前退房，并将钥匙放回钥匙盒。' }, { lang: 'ko', label: '韓国語', text: '체크아웃은 오전 10시까지입니다. 열쇠는 키 박스에 다시 넣어 주세요.' }] },
    ],
    note: 'この8文だけでは、住宅宿泊事業法で求められる案内には足りません。設備の使い方、駅などからの交通手段、医療機関や管理業者の連絡先、消火器の使い方と避難経路、市町村のごみの分け方なども要ります。物件ごとに違うので、例文には入れていません。',
    cta: '自分の物件のルールで作ってみる（無料）',
    free: {
      title: '例文や無料の資料で足りるとき・足りないとき',
      rows: [
        { want: '決まった注意を、紙で部屋に置きたい', use: '東京都が、日本語・英語・中国語（簡体字・繁体字）・韓国語の文例集を公開しています。設備の使い方・交通・騒音・ごみ・火災・避難経路・緊急時の連絡先の文例と、掲示の例があります（2018年6月の資料）。', link: { href: 'https://www.sangyo-rodo.metro.tokyo.lg.jp/sinsei/tourism/5a459677ebe2dbe6ba65d998f4da839d.pdf', label: '東京都の多言語文例集（PDF）を見る' } },
        { want: '法律で何を書けばよいかを知りたい・予約のときに見せた言語が英語だけ', use: '法律で求められる8項目の表と、英語の文例、置く前のチェックリストを記事にまとめています。', link: { href: '/guides/minpaku-gaikokugo-annai/', label: '外国語の案内の8項目と英語の文例を読む' } },
        { want: 'ごみの分け方・設備・行き方など、自分の物件だけの説明も何か国語かで見せたい。ルールが変わるたびに直したい', use: 'ハウスガイドが向いています。日本語で書くと、10言語から最大6つを選んで案内ページにし、部屋に貼るQRコードのシートも作れます。日本語を直して訳し直しても、QRコードはそのまま使えます（無料プランは物件1件・翻訳は月3回まで）。', link: { href: 'https://minpaku-guide.meru-soft.com/', label: 'ハウスガイドの画面の見本を見る' } },
      ],
    },
  },
  basis: [
    { label: '観光庁 民泊制度ポータルサイト「住宅宿泊事業者の責務」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/host/responsibility01.html' },
    { label: '観光庁「住宅宿泊事業法施行要領（ガイドライン）」2-2.(3)・(5)', url: 'https://www.mlit.go.jp/kankocho/minpaku/content/001622384.pdf' },
    { label: '東京都「住宅宿泊事業届出住宅のための外国人観光旅客向け多言語文例集」（2018年6月）', url: 'https://www.sangyo-rodo.metro.tokyo.lg.jp/sinsei/tourism/5a459677ebe2dbe6ba65d998f4da839d.pdf' },
  ],
  startedAt: '2026-12-16',
  updatedAt: '2026-12-30',
  order: 6,
  seoTitle: '民泊のハウスルールの例文（英語・中国語・韓国語）と案内の作成',
  seoDescription: '「22時から静かに」「ごみはキッチンへ」「室内もベランダも禁煙」など、民泊のハウスルール8つの例文を英語・中国語・韓国語で並べました。そのままコピーできます。自分の物件のルールは、日本語で書くだけで多言語の案内ページとQRコードにできます（1件まで無料）。',
  faqs: [
    { q: '民泊で外国語の案内は必要ですか？', a: '住宅宿泊事業法の民泊では、外国人の宿泊者に、設備の使い方・交通手段・災害時の通報連絡先の案内と、騒音・ごみ・火災の防止などの説明を、外国語で行うことが求められています。観光庁の施行要領では、この外国語は、予約のときに日本語以外で示した言語のことで、宿泊者が日本語を指定したときは要らないとされています。詳しくは観光庁の民泊制度ポータルサイトと、届出先の自治体の案内で確かめてください。', link: { href: '/guides/minpaku-gaikokugo-annai/', label: '求められる8項目と書く中身を読む' } },
    { q: '何語に対応していますか？', a: '英語・中国語（簡体字・繁体字）・韓国語・タイ語・ベトナム語・インドネシア語・フランス語・スペイン語・ドイツ語の10言語です。1つの物件で6言語まで選べ、日本語の原文も表示されます。' },
    { q: 'AIの訳をそのまま使っても大丈夫ですか？', a: '誤りが含まれることがあります。案内ページには、日本語の原文を機械翻訳したものだと表示されます。緊急時の連絡先や火の元の注意など大事な所は、言葉の分かる人に確かめてもらうことをおすすめします。' },
  ],
} satisfies LabItem
