// All staging is in a 1280 × 720 field. The printer scales these coordinates once.
import { createCanvas, Path2D } from '@napi-rs/canvas'

export const PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, sqrt, abs, floor, min, max } = Math
export const K = '#182934',
  O = '#fff3d6',
  W = '#fff9e5',
  R = '#ed4934',
  B = '#126873',
  Y = '#ffb438'
export const clamp = (x, a = 0, b = 1) => max(a, min(x, b))
export const mix = (a, b, p) => a + (b - a) * p
export const unit = (t, a, b) => clamp((t - a) / (b - a))
export const ease = (p) => p * p * (3 - 2 * p)
export const ramp = (t, a, b) => ease(unit(t, a, b))
export const arc = (t, a, b) => sin(PI * unit(t, a, b))
export const hold = (t, a, b, inTime = 0.11, outTime = 0.12) =>
  ramp(t, a, a + inTime) * (1 - ramp(t, b - outTime, b))
export function track(t, ...points) {
  let i = 2
  while (i < points.length && t > points[i]) i += 2
  return i === points.length
    ? points[i - 1]
    : mix(points[i - 1], points[i + 1], ramp(t, points[i - 2], points[i]))
}
export function rng(n) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
export let c
export function bind(ctx) {
  c = ctx
  c.lineCap = 'round'
  c.lineJoin = 'round'
}
export function at(x, y, angle = 0, sx = 1, sy = sx) {
  c.save()
  c.translate(x, y)
  if (angle) c.rotate(angle)
  if (sx !== 1 || sy !== 1) c.scale(sx, sy)
}
export function end() {
  c.restore()
}
export function alpha(a) {
  c.globalAlpha *= clamp(a)
}
export function rect(x, y, w, h, fill) {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
}
function paint(p, fill, stroke, w) {
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke && w > 0) {
    c.lineWidth = w
    c.strokeStyle = stroke
    c.stroke(p)
  }
}
const paths = new Map()
export function path(d, fill, stroke = null, w = 3) {
  let p = paths.get(d)
  if (!p) {
    p = new Path2D(d)
    if (paths.size < 2600) paths.set(d, p)
  }
  paint(p, fill, stroke, w)
}
export function clip(d) {
  c.clip(new Path2D(d))
}
export function line(d, w = 3, col = K) {
  path(d, null, col, w)
}
export function seg(x, y, x1, y1, w = 3, col = K) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x1, y1)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
export function oval(x, y, rx, ry, col, stroke = null, w = 3, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, max(0, rx), max(0, ry), angle, 0, TAU)
  if (col) {
    c.fillStyle = col
    c.fill()
  }
  if (stroke) {
    c.lineWidth = w
    c.strokeStyle = stroke
    c.stroke()
  }
}
export function dot(x, y, r, col = K) {
  oval(x, y, r, r, col)
}
export function poly(a, col, stroke = null, w = 3, close = true) {
  c.beginPath()
  c.moveTo(a[0], a[1])
  for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1])
  if (close) c.closePath()
  if (col) {
    c.fillStyle = col
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = w
    c.stroke()
  }
}
export function star(x, y, r, fill = R, n = 7, ratio = 0.44, angle = 0) {
  const a = []
  for (let i = 0; i < n * 2; i++) {
    const b = (PI * i) / n + angle,
      s = (i % 2 ? ratio : 1) * r * (1 + 0.08 * sin(9 * i))
    a.push(x + s * cos(b), y + s * sin(b))
  }
  poly(a, fill)
}
export function ticks(x, y, t, r = 32, color = K, rotation = 0, count = 3) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < count; i++) {
    const a = rotation + (i - (count - 1) / 2) * 0.46
    const s = r * (0.5 + 0.72 * t),
      e = s + r * (0.62 + 0.28 * (i % 2)) * sin(PI * t)
    seg(x + cos(a) * s, y + sin(a) * s, x + cos(a) * e, y + sin(a) * e, 4.7 * sin(PI * t), color)
  }
}
export function dots(x, y, w, h, spacing, color, r = 1.3) {
  for (let j = 0; j < h / spacing; j++)
    for (let i = 0; i < w / spacing; i++) dot(x + (i + 0.5 * (j % 2)) * spacing, y + j * spacing, r, color)
}

// A single still plate of coarse pulp, dry pigment and fine fibres. No frame noise.
let grain
export function printGrain(width, height) {
  if (!grain || grain.width !== width) {
    grain = createCanvas(width, height)
    const g = grain.getContext('2d'),
      img = g.createImageData(width, height),
      rand = rng(37)
    const coarse = Array.from({ length: 256 * 256 }, () => rand() - 0.5)
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        let n =
          (rand() + rand() - 1) * 0.88 +
          coarse[(floor(y / 3) % 256) * 256 + (floor(x / 3) % 256)] * 0.38 +
          coarse[(floor(y / 13) % 256) * 256 + (floor(x / 13) % 256)] * 0.13
        const i = (y * width + x) * 4
        img.data[i] = n < 0 ? 55 : 255
        img.data[i + 1] = n < 0 ? 29 : 246
        img.data[i + 2] = n < 0 ? 28 : 219
        img.data[i + 3] = abs(n) * (n > 0 ? 23 : 21)
      }
    g.putImageData(img, 0, 0)
    for (let i = 0; i < width * 2.4; i++) {
      let x = rand() * width,
        y = rand() * height
      g.fillStyle = i % 2 ? '#40110716' : '#fff8dc33'
      g.fillRect(x, y, 0.4 + rand() * 3, 0.6 + rand() * 0.9)
    }
  }
  c.drawImage(grain, 0, 0)
}
