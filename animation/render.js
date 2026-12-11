import { createCanvas } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { bind, printGrain } from './ink.js'
import { expose, poster, measurePoses, cuts } from './reel.js'
import { length } from './score.js'
import { walk } from './pip.js'

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'))
const [mode = 'frame', ...args] = process.argv.slice(2)
const out = 'animation/out/two'
mkdirSync(out, { recursive: true })
const fps = 24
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
  still('poster', 'docs/assets/cover.jpg')
  for (const [s, t] of [
    ['whistle', 20.72],
    ['biscuit', 33.36],
    ['company', 26.96],
  ])
    still(t, 'docs/assets/' + s + '.jpg')
} else if (mode === 'flipbook') {
  const grid = createCanvas(7 * w, 7 * h)
  const panel = grid.getContext('2d')
  for (let i = 0; i < 49; i++) {
    draw((138 + i) / fps)
    panel.drawImage(canvas, (i % 7) * w, Math.floor(i / 7) * h)
  }
  writeFileSync('docs/assets/steps.jpg', grid.toBuffer('image/jpeg', 86))
} else if (mode === 'boards') {
  const board = (file, cols, times) => {
    const grid = createCanvas(cols * w + (cols - 1) * 6, (h + 6) * Math.ceil(times.length / cols) - 6)
    const page = grid.getContext('2d')
    page.fillStyle = '#182934'
    page.fillRect(0, 0, grid.width, grid.height)
    for (const [i, t] of times.entries()) {
      draw(Math.round(t * fps) / fps)
      page.drawImage(canvas, (i % cols) * (w + 6), Math.floor(i / cols) * (h + 6))
    }
    writeFileSync(file, grid.toBuffer('image/jpeg', 91))
  }
  board(
    'writers-room/board.jpg',
    4,
    [
      4.82, 6.76, 8.13, 13.4, 14.91, 20.66, 26.95, 31.14, 33.23, 37.23, 41.52, 48.32, 51.34, 55.23, 58.63,
      74.93,
    ],
  )
  board('art-director/contacts.jpg', 3, [6.32, 6.54, 6.92, 34.79, 34.93, 35.05, 37.01, 37.55, 37.95])
} else if (mode === 'audit') {
  // Both supporting ankles must stay still relative to the pavement.
  for (let step = 0; step < 6; step++) {
    const plant = step % 2
    for (let sample = 0; sample <= 12; sample++) {
      const distance = 112 * (step + sample / 12)
      const [x, y, rotation] = walk(distance).feet[plant]
      if (
        Math.abs(distance + x - 112 * (step + 0.5)) > 1e-5 ||
        Math.abs(y + 6) > 1e-5 ||
        Math.abs(rotation) > 1e-5
      )
        throw new Error('Sliding support foot at distance ' + distance)
    }
  }
  const report = measurePoses()
  for (let i = 0; i < length * fps; i++) draw(i / fps, false)
  for (const [start, fn] of cuts) {
    const next = cuts.find(([t]) => t > start)?.[0] ?? length
    for (const near of [false, true]) {
      const a = report.filter(([t, d, n]) => t >= start && t < next && n === near)
      if (a.length)
        console.log(
          fn.name,
          near ? 'near' : 'far',
          a[0][3],
          a.length,
          a[0][0],
          a.at(-1)[0],
          Math.max(...a.map((p) => p[1])),
        )
    }
  }
  if (report.length) process.exitCode = 1
  else console.log('Planted ankles stayed fixed. All staged street poses fit the limb lengths.')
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
