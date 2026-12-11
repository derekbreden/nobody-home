import { createCanvas } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { bind, printGrain } from './ink.js'
import { expose, poster, measurePoses } from './reel.js'
import { length, fps, frames, steps, beats, flipbook } from './score.js'
import { walk } from './quill.js'

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'))
const [mode = 'frame', ...args] = process.argv.slice(2)
const out = 'animation/out/three'
mkdirSync(out, { recursive: true })
const w = { flipbook: 576, boards: 480, audit: 160 }[mode] || +(process.env.WIDTH || 1920),
  h = (w * 9) / 16
const canvas = createCanvas(w, h)
const ctx = canvas.getContext('2d')
bind(ctx)
function draw(time, grain = true) {
  ctx.resetTransform()
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.scale(w / 1280, w / 1280)
  if (time === 'poster') poster()
  else expose(Number(time))
  ctx.restore()
  if (grain) printGrain(w, h)
}
function still(time, file) {
  draw(time)
  writeFileSync(
    file,
    file.endsWith('.jpg') ? canvas.toBuffer('image/jpeg', 94) : canvas.toBuffer('image/png'),
  )
}
function name(t) {
  return t === 'poster'
    ? t
    : Math.round(t * fps)
        .toString()
        .padStart(4, '0')
}
if (mode === 'frame') {
  for (const t of args.length ? args : ['poster']) still(t, `${out}/${name(t)}.png`)
} else if (mode === 'press') {
  still('poster', 'docs/assets/in-good-hands.jpg')
  for (const [name, f] of [
    ['reply', 219],
    ['sketch', 540],
    ['up', 775],
  ])
    still(f / fps, 'docs/assets/' + name + '.jpg')
} else if (mode === 'flipbook') {
  const grid = createCanvas(7 * w, 7 * h)
  const panel = grid.getContext('2d')
  for (const [id, start] of Object.entries(flipbook)) {
    for (let i = 0; i < 49; i++) {
      draw((start + i) / fps)
      panel.drawImage(canvas, (i % 7) * w, Math.floor(i / 7) * h)
    }
    writeFileSync('docs/assets/' + id + '-strip.jpg', grid.toBuffer('image/jpeg', 86))
  }
} else if (mode === 'boards') {
  const board = (file, cols, times) => {
    const grid = createCanvas(cols * w + (cols - 1) * 6, (h + 6) * Math.ceil(times.length / cols) - 6)
    const page = grid.getContext('2d')
    page.fillStyle = '#282031'
    page.fillRect(0, 0, grid.width, grid.height)
    for (const [i, t] of times.entries()) {
      draw(t / fps)
      page.drawImage(canvas, (i % cols) * (w + 6), Math.floor(i / cols) * (h + 6))
    }
    writeFileSync(file, grid.toBuffer('image/jpeg', 91))
  }
  board(
    'writers-room/board.jpg',
    4,
    [104, 138, 216, 336, 542, 609, 635, 721, 773, 901, 959, 1037, 1186, 1265, 1452, 1667],
  )
  board('art-director/contacts.jpg', 3, [132, 147, 164, 912, 926, 947, 1446, 1467, 1486])
} else if (mode === 'audit') {
  for (const [i, start] of steps.entries()) {
    const x = 8 + 92 * (i + 0.5)
    for (let f = start; f <= start + 12; f++) {
      const [u, v, r] = walk(f, 8, steps[0]).feet[i % 2]
      if (Math.abs(x - u) > 1e-5 || Math.abs(v - 564) > 1e-5 || Math.abs(r) > 1e-5)
        throw new Error('Sliding support foot on frame ' + f)
    }
  }
  const [toe] = walk(beats.toe, 8, steps[0]).feet[0]
  if (toe + 66 !== 672) throw new Error('Missed the box')
  for (let i = 0; i < frames; i++) draw(i / fps, false)
  const report = measurePoses()
  if (report.length)
    throw new Error('Limb out of reach (frame, limb, excess): ' + JSON.stringify(report.slice(0, 12)))
  console.log(
    'Six fixed foot plants, toe at the carton, and all articulated poses within reach over ' +
      frames +
      ' frames.',
  )
} else if (mode === 'film') {
  const file = args[0] || out + '/picture.mp4'
  const ff = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      w + 'x' + h,
      '-r',
      String(fps),
      '-i',
      '-',
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      w < 1000 ? 'veryfast' : 'medium',
      '-crf',
      '20',
      '-tune',
      'animation',
      '-maxrate',
      '4800k',
      '-bufsize',
      '7200k',
      '-g',
      '48',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-movflags',
      '+faststart',
      file,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(ff, 'close')
  for (let i = 0; i < fps * length; i++) {
    draw(i / fps)
    if (!ff.stdin.write(Buffer.from(canvas.data()))) await once(ff.stdin, 'drain')
    if (i % 120 === 0) console.log(i / fps + ' s of ' + length)
  }
  ff.stdin.end()
  const [code] = await done
  process.exitCode = code
} else throw new Error('Expected frame, press, flipbook, boards, audit or film')
