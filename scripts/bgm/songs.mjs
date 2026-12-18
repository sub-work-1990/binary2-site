// BGM の曲の定義。1曲＝1つのオブジェクト。足したら make-bgm.mjs で音と MIDI を作り、src/extra.ts の BGM 一覧にも足す。
// - progression：1小節に1つのコード（Bbmaj7・Am7・C7・Gsus・F6・Dadd9 など。synth.mjs の QUALITY）。足りない小節は頭から繰り返す
// - scale：旋律に使う音（5音音階にすると外れにくい）。seed を変えると旋律とリズムの細部が変わる
// - style：lofi（ゆったり・スウィング）か pop（4つ打ち寄りで明るい）
// 既存の曲を真似た進行・旋律は入れない（進行はよくある型、旋律は乱数）
export const SONGS = [
  {
    id: 'asa-no-tsukue',
    title: 'Asa no Tsukue',
    bpm: 80,
    bars: 16,
    style: 'lofi',
    swing: 0.12,
    progression: ['Bbmaj7', 'Am7', 'Gm7', 'Csus', 'Bbmaj7', 'Am7', 'Dm7', 'C7'],
    scale: ['F', 'G', 'A', 'C', 'D'],
    seed: 20261218,
    levels: { bell: 1.2 },
    lowpass: 6000,
    reverb: 0.8,
  },
  {
    id: 'aoi-memo',
    title: 'Aoi Memo',
    bpm: 100,
    bars: 16,
    style: 'pop',
    swing: 0,
    strum: 0.5,
    progression: ['Fmaj7', 'Em7', 'Am7', 'Gsus', 'Fmaj7', 'Em7', 'Dm7', 'G7'],
    scale: ['C', 'D', 'E', 'G', 'A'],
    seed: 1560,
    levels: { bell: 1, hat: 1.2 },
    lowpass: 9000,
    reverb: 0.6,
  },
]
