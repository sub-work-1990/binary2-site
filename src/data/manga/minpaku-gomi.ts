import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/016-minpaku-gomi/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'minpaku-gomi',
  no: 16,
  group: 'minpaku',
  title: '家のゴミと一緒でいい？',
  topic: '民泊のごみ',
  description: '民泊で宿泊者が出したごみは「事業活動に伴って生じた廃棄物」。ホストが責任をもって処理し、家庭ごみとしては出せないのが基本です。許可業者への委託と宿泊者への案内まで、漫画と解説でまとめました。',
  transcript: [
    '緑川さん「ゲストのゴミ、多くて」',
    '緑川さん「朝の集積所に出します」',
    '白石さん「それは事業のゴミなの」',
    '緑川さん「えっ、家のと違うんですか？」',
    '白石さん「家庭ごみの所には」「出せないのが基本」',
    'ミオ「じゃあ、どうします？」',
    '白石さん「許可業者に頼むの」',
    '白石さん「出し方は自治体で」「確かめてね」',
    'ミオ「分け方もゲストに」「案内しましょう！」',
  ],
  related: { label: 'ハウスガイド（無料プランあり）を見る', href: '/lab/minpaku-guide/' },
  basis: [
    { label: '観光庁「住宅宿泊事業法施行要領（ガイドライン）」（令和6年12月24日改正。宿泊者のごみは事業活動に伴って生じた廃棄物）', url: 'https://www.mlit.go.jp/kankocho/minpaku/content/001622384.pdf' },
    { label: '堺市「住宅宿泊事業で発生する廃棄物の処理について」（家庭系としては出せない・許可業者への委託）', url: 'https://www.city.sakai.lg.jp/kenko/kankyoeisei/shinsei/jyuutakusyukuhakujigyou.files/haikibutu.pdf' },
  ],
  card: {
    heading: '民泊のごみは、事業のごみ',
    points: [
      '宿泊者が出したごみは、事業活動に伴って生じた廃棄物。ホストが責任をもって処理する',
      '家庭ごみとしては出せないのが基本。許可業者への委託など、出し方は住宅のある自治体の案内で確かめる',
      '宿泊者には、その市町村の分別と捨て方を前もって説明しておく',
    ],
    cta: '分別と捨て方を宿泊者の言葉で案内する →「ハウスガイド」（無料プランあり）',
    source: '観光庁 住宅宿泊事業法施行要領（ガイドライン）、堺市の案内',
  },
  publishedAt: '2026-12-21',
} satisfies MangaItem
