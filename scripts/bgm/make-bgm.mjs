// BGM をコードだけで作る（Claude が手元で動かす。CI では動かさない。ffmpeg が要る）。
//   node scripts/bgm/make-bgm.mjs            … songs.mjs の全曲
//   node scripts/bgm/make-bgm.mjs <id>       … 1曲だけ
// 出力：public/extra/bgm/<id>.mp3（-16 LUFS にそろえる）と <id>.mid（DAW で編曲し直せる）
// 解説漫画のショート動画に付けるときは make-video.mjs の --bgm <id>
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { SONGS } from './songs.mjs'
import { render, wav, midi } from './synth.mjs'

const ROOT = path.resolve(import.meta.dirname, '../..')
const outDir = path.join(ROOT, 'public/extra/bgm')
fs.mkdirSync(outDir, { recursive: true })
const want = process.argv[2]
const list = want ? SONGS.filter((s) => s.id === want) : SONGS
if (!list.length) {
  console.error(`曲「${want}」は songs.mjs にありません（${SONGS.map((s) => s.id).join('・')}）`)
  process.exit(1)
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bgm-'))
for (const song of list) {
  const t = Date.now()
  const { channels, notes, seconds } = render(song)
  const w = path.join(tmp, `${song.id}.wav`)
  fs.writeFileSync(w, wav(channels))
  const mp3 = path.join(outDir, `${song.id}.mp3`)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', w,
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-ar', '48000', '-c:a', 'libmp3lame', '-b:a', '192k',
    '-metadata', `title=${song.title}`, '-metadata', 'artist=MeruSoft', mp3])
  fs.writeFileSync(path.join(outDir, `${song.id}.mid`), midi(song, notes))
  console.log(`${path.relative(ROOT, mp3)}（${seconds.toFixed(1)}秒・音符 ${notes.length}・${((Date.now() - t) / 1000).toFixed(1)}秒で作成）`)
}
fs.rmSync(tmp, { recursive: true, force: true })
