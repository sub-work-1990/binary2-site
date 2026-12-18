// BGM をコードだけで作る小さなシンセ（依存パッケージなし）。songs.mjs の曲の定義 → 音符の列 → 48kHz ステレオの波形と MIDI。
// 音色は4つ：エレピ（FM 合成）・ベース・やわらかいベル（旋律）・ドラム（キック・リム・ハイハット）。仕上げに残響と軽い高域カット。
// 同じ定義と seed からは毎回同じ音ができる（乱数は seed 付き）。既存の曲の旋律は使わない（コード進行と音階から乱数で作る）。
export const SR = 48000

// ---- 乱数（seed 付き） ----
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const QUALITY = {
  maj7: [0, 4, 7, 11, 14],
  m7: [0, 3, 7, 10, 12], // 9度は入れない（短調の iii・vi で調の外の音になりやすい）
  7: [0, 4, 7, 10, 14],
  sus: [0, 5, 7, 10, 14],
  6: [0, 4, 7, 9, 14],
  m9: [0, 3, 7, 10, 14],
  add9: [0, 4, 7, 14],
}
const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 }
const parseChord = (s) => {
  const m = /^([A-G][b#]?)(.*)$/.exec(s)
  if (!m || !(m[2] in QUALITY)) throw new Error(`コード「${s}」は読めません（例 Bbmaj7・Am7・C7・Gsus・F6・Dadd9）`)
  return { root: NOTE[m[1]], tones: QUALITY[m[2]] }
}
const mtof = (n) => 440 * 2 ** ((n - 69) / 12)

// ---- 曲の定義 → 音符の列（beat 単位） ----
// 音符：{ inst, beat, len, note, vel }
export function arrange(song) {
  const r = rng(song.seed)
  const notes = []
  const add = (inst, beat, len, note, vel) => notes.push({ inst, beat, len, note, vel })
  const bars = song.bars
  const prog = song.progression.map(parseChord)
  const scale = song.scale.map((s) => NOTE[s])
  let prev = null
  // 旋律の動機（2小節）を先に作り、繰り返しながら少しずつ変える
  const motif = []
  for (let s = 0; s < 16; s++) {
    const strong = s % 4 === 0
    if (r() < (strong ? 0.85 : 0.5)) motif.push({ step: s, len: r() < 0.5 ? 1 : 2, deg: Math.floor(r() * scale.length), jump: r() < 0.2 ? 12 : 0 })
  }
  for (let bar = 0; bar < bars; bar++) {
    const ch = prog[bar % prog.length]
    const b0 = bar * 4
    const section = Math.floor(bar / 4) // 4小節ごとに少し変える
    // エレピ：声部の動きが小さくなるように、各音を前の和音の中心に近い高さへ
    const center = 62
    const pcs = ch.tones.slice(1).map((t) => (ch.root + t) % 12)
    let voicing = pcs.map((pc) => {
      let n = pc + 12 * Math.round((center - pc) / 12)
      while (n < 55) n += 12
      while (n > 74) n -= 12
      return n
    }).sort((a, b) => a - b)
    if (prev) voicing = voicing.map((n) => [n - 12, n, n + 12].filter((x) => x >= 53 && x <= 76).reduce((a, b) => (Math.abs(b - center) < Math.abs(a - center) ? b : a)))
    voicing = [...new Set(voicing)].sort((a, b) => a - b)
    prev = voicing
    const hits = song.style === 'pop' ? [[0, 1.5], [1.5, 1], [2.5, 1.5]] : r() < 0.5 ? [[0, 2.5], [2.5, 1.5]] : [[0, 3.5]]
    for (const [o, len] of hits) voicing.forEach((n, i) => add('keys', b0 + o + i * 0.012 * (song.strum ?? 1), len, n, 0.55 + 0.1 * r()))
    // ベース：1拍目に根音、3拍目は根音か5度
    const bassRoot = 36 + ((ch.root - 0 + 12) % 12)
    const bassNote = bassRoot > 45 ? bassRoot - 12 : bassRoot
    add('bass', b0, 1.8, bassNote, 0.8)
    add('bass', b0 + 2, song.style === 'pop' ? 0.9 : 1.6, r() < 0.6 ? bassNote : bassNote + 7, 0.7)
    if (song.style === 'pop') add('bass', b0 + 3, 0.9, bassNote + 12, 0.55)
    // ドラム（最初の1小節はエレピだけ、最後の小節はキックだけ）
    const intro = bar === 0
    if (!intro) {
      add('kick', b0, 0.5, 36, 0.9)
      if (song.style === 'pop') { add('kick', b0 + 1, 0.5, 36, 0.65); add('kick', b0 + 2, 0.5, 36, 0.85); add('kick', b0 + 3, 0.5, 36, 0.65) }
      else { add('kick', b0 + 2.5, 0.5, 36, 0.7); if (r() < 0.3) add('kick', b0 + 1.75, 0.5, 36, 0.5) }
      if (bar < bars - 1) {
        add('rim', b0 + 1, 0.3, 37, 0.7)
        add('rim', b0 + 3, 0.3, 37, 0.75)
        for (let e = 0; e < 8; e++) {
          const off = e % 2 === 1 ? song.swing ?? 0 : 0 // 裏拍を少し遅らせる（スウィング）
          add('hat', b0 + e * 0.5 + off * 0.5, 0.1, 42, e % 2 ? 0.35 + 0.1 * r() : 0.5)
        }
      }
    }
    // 旋律：5小節目から（2回目は1オクターブ上を混ぜる）。和音に合う音へ寄せる
    if (bar >= (song.melodyFrom ?? 4)) {
      const half = bar % 2
      for (const m of motif) {
        if (Math.floor(m.step / 8) !== half) continue
        if (section % 2 === 1 && r() < 0.25) continue // 繰り返しで少し間引く
        const beat = b0 + (m.step % 8) * 0.5
        let pc = scale[(m.deg + (section % 2 === 1 && r() < 0.3 ? 1 : 0)) % scale.length]
        const chordPcs = ch.tones.map((t) => (ch.root + t) % 12)
        if (m.step % 4 === 0 && !chordPcs.includes(pc)) pc = chordPcs.reduce((a, b) => (Math.abs(((b - pc + 18) % 12) - 6) < Math.abs(((a - pc + 18) % 12) - 6) ? b : a))
        let n = 72 + pc + (section >= 3 ? m.jump : 0) // 最後の4小節は動機の一部を1オクターブ上げる
        while (n > 84) n -= 12
        add('bell', beat, m.len * 0.5 + 0.25, n, 0.5 + 0.15 * r())
      }
    }
  }
  return notes
}

// ---- 音色 ----
// buf：add(サンプル番号, 左, 右) を持つ書き込み先。t0 は秒
const addSample = (buf, i, l, r) => buf.add(i, l, r)
const TWO_PI = Math.PI * 2

function keys(buf, t0, dur, note, vel) {
  const f = mtof(note)
  const rel = 0.7
  const n = Math.floor((dur + rel) * SR)
  const s0 = Math.floor(t0 * SR)
  const decay = 0.9 + f / 900
  for (let i = 0; i < n; i++) {
    const t = i / SR
    let env = Math.exp(-t * decay) * Math.min(1, t / 0.004)
    if (t > dur) env *= Math.exp(-(t - dur) * 7)
    const idx = 1.4 * Math.exp(-t * 5) + 0.2 * vel
    const mod = Math.sin(TWO_PI * f * t)
    let s = Math.sin(TWO_PI * f * t + idx * mod) * env
    s += 0.05 * Math.sin(TWO_PI * f * 7.02 * t) * Math.exp(-t * 35) // 叩いた瞬間の金属っぽさ（小さく）
    s *= vel * 0.26
    const trem = 0.5 + 0.18 * Math.sin(TWO_PI * 3.2 * (t0 + t)) // 左右に揺れるトレモロ
    addSample(buf, s0 + i, s * (1 - trem) * 1.2, s * trem * 1.2)
  }
}

function bass(buf, t0, dur, note, vel) {
  const f = mtof(note)
  const n = Math.floor((dur + 0.15) * SR)
  const s0 = Math.floor(t0 * SR)
  for (let i = 0; i < n; i++) {
    const t = i / SR
    let env = Math.min(1, t / 0.008) * (0.65 + 0.35 * Math.exp(-t * 4))
    if (t > dur) env *= Math.exp(-(t - dur) * 30)
    const s = (Math.sin(TWO_PI * f * t) + 0.4 * Math.sin(TWO_PI * 2 * f * t) + 0.12 * Math.sin(TWO_PI * 3 * f * t)) * env * vel * 0.22
    addSample(buf, s0 + i, s, s)
  }
}

function bell(buf, t0, dur, note, vel, pan = 0.6) {
  const f = mtof(note)
  const n = Math.floor((dur + 1.2) * SR)
  const s0 = Math.floor(t0 * SR)
  for (let i = 0; i < n; i++) {
    const t = i / SR
    let env = Math.min(1, t / 0.006) * Math.exp(-t * 2.6)
    if (t > dur) env *= Math.exp(-(t - dur) * 3)
    const idx = 0.9 * Math.exp(-t * 9)
    const vib = 1 + 0.003 * Math.sin(TWO_PI * 5 * t) * Math.min(1, t / 0.3)
    const s = Math.sin(TWO_PI * f * vib * t + idx * Math.sin(TWO_PI * f * 3 * t)) * env * vel * 0.22
    addSample(buf, s0 + i, s * (1 - pan) * 1.4, s * pan * 1.4)
  }
}

function makeNoise(seed) {
  const r = rng(seed)
  return () => r() * 2 - 1
}
const noise = makeNoise(7)

function kick(buf, t0, _d, _n, vel) {
  const n = Math.floor(0.45 * SR)
  const s0 = Math.floor(t0 * SR)
  let ph = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR
    const f = 46 + 80 * Math.exp(-t * 32)
    ph += (TWO_PI * f) / SR
    const s = (Math.sin(ph) * Math.exp(-t * 8) + 0.15 * noise() * Math.exp(-t * 300)) * vel * 0.5
    addSample(buf, s0 + i, s, s)
  }
}

function rim(buf, t0, _d, _n, vel) {
  const n = Math.floor(0.25 * SR)
  const s0 = Math.floor(t0 * SR)
  let lp = 0
  let prevLp = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR
    const x = noise()
    lp += 0.25 * (x - lp)
    const bp = lp - prevLp * 0.6 // ざっくりした帯域通過（こもったスネア）
    prevLp = lp
    const s = (bp * 0.9 * Math.exp(-t * 22) + 0.35 * Math.sin(TWO_PI * 210 * t) * Math.exp(-t * 45)) * vel * 0.42
    addSample(buf, s0 + i, s * 0.9, s * 1.1)
  }
}

function hat(buf, t0, _d, _n, vel) {
  const n = Math.floor(0.06 * SR)
  const s0 = Math.floor(t0 * SR)
  let prev = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR
    const x = noise()
    const hp = x - prev // 高い音だけ残す
    prev = x
    const s = hp * Math.exp(-t * 70) * vel * 0.06
    addSample(buf, s0 + i, s * 1.2, s * 0.8)
  }
}

const VOICES = { keys, bass, bell, kick, rim, hat }

// ---- 残響（Schroeder 型：くし形4本＋全域通過2本） ----
function reverb(input, mix, roomSec = 1) {
  const out = [new Float32Array(input[0].length), new Float32Array(input[0].length)]
  const combs = [1557, 1617, 1491, 1422].map((d) => Math.round((d * SR) / 44100 * roomSec))
  const aps = [556, 225].map((d) => Math.round((d * SR) / 44100))
  for (let ch = 0; ch < 2; ch++) {
    const x = input[ch]
    const spread = ch ? 23 : 0
    const y = new Float32Array(x.length)
    for (const d0 of combs) {
      const d = d0 + spread
      const line = new Float32Array(d)
      let idx = 0
      let store = 0
      for (let i = 0; i < x.length; i++) {
        const o = line[idx]
        store = o * 0.7 + store * 0.3 // 高い音ほど早く消える
        line[idx] = x[i] + store * 0.8
        idx = (idx + 1) % d
        y[i] += o * 0.25
      }
    }
    for (const d0 of aps) {
      const d = d0 + spread
      const line = new Float32Array(d)
      let idx = 0
      for (let i = 0; i < y.length; i++) {
        const b = line[idx]
        const v = y[i] + b * 0.5
        line[idx] = v
        y[i] = b - v * 0.5
        idx = (idx + 1) % d
      }
    }
    for (let i = 0; i < x.length; i++) out[ch][i] = y[i] * mix
  }
  return out
}

// ---- 曲の定義 → 波形 ----
export function render(song) {
  const notes = arrange(song)
  const spb = 60 / song.bpm
  const seconds = song.bars * 4 * spb + 2.5 // 最後の残響の分
  const len = Math.ceil(seconds * SR)
  const dry = [new Float32Array(len), new Float32Array(len)]
  const wet = [new Float32Array(len), new Float32Array(len)] // 残響に送る分
  const level = { keys: 1, bass: 1, bell: 1, kick: 1, rim: 1, hat: 1, ...song.levels }
  const send = { keys: 0.35, bell: 0.6, rim: 0.2 }
  for (const nt of notes) {
    const s = send[nt.inst] ?? 0
    const sink = {
      add(i, l, r) {
        if (i < 0 || i >= len) return
        dry[0][i] += l
        dry[1][i] += r
        if (s) { wet[0][i] += l * s; wet[1][i] += r * s }
      },
    }
    VOICES[nt.inst](sink, nt.beat * spb, nt.len * spb, nt.note, nt.vel * level[nt.inst])
  }
  const rv = reverb(wet, song.reverb ?? 0.8, 1)
  // 仕上げ：足して、少し高域を落とし（ローファイ）、やわらかく飽和させ、ピークを -1dBFS に
  const cutoff = song.lowpass ?? 7000
  const a = 1 - Math.exp((-TWO_PI * cutoff) / SR)
  let peak = 0
  for (let ch = 0; ch < 2; ch++) {
    let lp = 0
    const d = dry[ch]
    for (let i = 0; i < len; i++) {
      const x = d[i] + rv[ch][i]
      lp += a * (x - lp)
      const y = Math.tanh(lp * 1.4) / 1.4
      d[i] = y
      if (Math.abs(y) > peak) peak = Math.abs(y)
    }
  }
  const g = peak > 0 && song.normalize !== false ? 0.89 / peak : 1
  for (let ch = 0; ch < 2; ch++) for (let i = 0; i < len; i++) dry[ch][i] *= g
  return { channels: dry, notes, seconds }
}

// ---- WAV（16bit） ----
export function wav(channels) {
  const n = channels[0].length
  const buf = Buffer.alloc(44 + n * 4)
  buf.write('RIFF', 0)
  buf.writeUInt32LE(36 + n * 4, 4)
  buf.write('WAVEfmt ', 8)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(2, 22)
  buf.writeUInt32LE(SR, 24)
  buf.writeUInt32LE(SR * 4, 28)
  buf.writeUInt16LE(4, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(n * 4, 40)
  for (let i = 0; i < n; i++) {
    for (let ch = 0; ch < 2; ch++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(channels[ch][i] * 32767))), 44 + i * 4 + ch * 2)
  }
  return buf
}

// ---- MIDI（SMF 形式1。楽器ごとに1トラック、ドラムは10ch） ----
export function midi(song, notes) {
  const PPQ = 480
  const vlq = (v) => {
    const out = [v & 0x7f]
    while ((v >>= 7)) out.unshift((v & 0x7f) | 0x80)
    return out
  }
  const track = (events) => {
    events.sort((a, b) => a.tick - b.tick || a.order - b.order)
    const bytes = []
    let last = 0
    for (const e of events) {
      bytes.push(...vlq(e.tick - last), ...e.data)
      last = e.tick
    }
    bytes.push(0, 0xff, 0x2f, 0)
    const len = Buffer.alloc(4)
    len.writeUInt32BE(bytes.length)
    return Buffer.concat([Buffer.from('MTrk'), len, Buffer.from(bytes)])
  }
  const name = (s) => { const b = Buffer.from(s, 'utf8'); return [0xff, 0x03, ...vlq(b.length), ...b] }
  const tempo = Math.round(60000000 / song.bpm)
  const tracks = [track([
    { tick: 0, order: 0, data: name(song.title) },
    { tick: 0, order: 1, data: [0xff, 0x51, 0x03, (tempo >> 16) & 0xff, (tempo >> 8) & 0xff, tempo & 0xff] },
    { tick: 0, order: 2, data: [0xff, 0x58, 0x04, 4, 2, 24, 8] },
  ])]
  const parts = [
    { inst: 'keys', ch: 0, program: 4, label: 'Electric Piano' },
    { inst: 'bass', ch: 1, program: 33, label: 'Bass' },
    { inst: 'bell', ch: 2, program: 11, label: 'Bell' },
    { inst: ['kick', 'rim', 'hat'], ch: 9, label: 'Drums' },
  ]
  for (const p of parts) {
    const insts = [p.inst].flat()
    const ev = [{ tick: 0, order: 0, data: name(p.label) }]
    if (p.program !== undefined) ev.push({ tick: 0, order: 1, data: [0xc0 | p.ch, p.program] })
    for (const nt of notes.filter((x) => insts.includes(x.inst))) {
      const on = Math.round(nt.beat * PPQ)
      const off = Math.max(on + 1, Math.round((nt.beat + nt.len) * PPQ))
      const vel = Math.max(1, Math.min(127, Math.round(nt.vel * 127)))
      ev.push({ tick: on, order: 3, data: [0x90 | p.ch, nt.note, vel] }, { tick: off, order: 2, data: [0x80 | p.ch, nt.note, 0] })
    }
    tracks.push(track(ev))
  }
  const head = Buffer.alloc(14)
  head.write('MThd', 0)
  head.writeUInt32BE(6, 4)
  head.writeUInt16BE(1, 8)
  head.writeUInt16BE(tracks.length, 10)
  head.writeUInt16BE(PPQ, 12)
  return Buffer.concat([head, ...tracks])
}
