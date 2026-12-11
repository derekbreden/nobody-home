import { clamp, unit, mix, PI, sin, cos, sqrt } from './ink.js'

// A row is [exposure, ...drawing coordinates]. Share a velocity across an
// in-between only when both sides are travelling in the same direction.
function velocity(a, b, c, k) {
  if (!a || !c) return 0
  const l = (b[k] - a[k]) / (b[0] - a[0]),
    r = (c[k] - b[k]) / (c[0] - b[0])
  return l * r <= 0 ? 0 : (2 * l * r) / (l + r)
}
export function key(f, rows) {
  if (f <= rows[0][0]) return rows[0].slice(1)
  const i = rows.findIndex((r) => r[0] >= f)
  if (i < 0) return rows.at(-1).slice(1)
  const a = rows[i - 1],
    b = rows[i],
    h = b[0] - a[0],
    p = (f - a[0]) / h
  return b.slice(1).map((v, j) => {
    const k = j + 1
    const u = velocity(rows[i - 2], a, b, k),
      w = velocity(a, b, rows[i + 1], k)
    return a[k] + p * (h * u + p * (3 * (v - a[k]) - h * (w + 2 * u) + p * (2 * (a[k] - v) + h * (u + w))))
  })
}
export const val = (f, ...rows) => key(f, rows)[0]
export const between = (n, a, b) => n >= a && n < b
export function flight(f, a, b, start, finish, rise) {
  const t = unit(f, a, b)
  return [mix(start[0], finish[0], t), mix(start[1], finish[1], t) - 4 * rise * t * (1 - t)]
}
export function pin(x, y, angle, u, v, dir = 1, sy = 1) {
  return [x + dir * (cos(angle) * u - sin(angle) * v * sy), y + sin(angle) * u + cos(angle) * v * sy]
}
export const misses = []
// Solve the bend in the drawing plane. A turn towards camera is foreshortened.
export function hinge([x, y], [u, v], a, b, side, note) {
  const dx = u - x,
    dy = v - y,
    d = Math.hypot(dx, dy) || 0.001
  if (d > a + b + 0.25) misses.push([note, Math.round(d - a - b)])
  const along = clamp((a * a - b * b + d * d) / (2 * d), 0, Math.min(a, d))
  const depth = sqrt(Math.max(0, a * a - along * along)) * side
  const elbow = [x + (dx * along - dy * depth) / d, y + (dy * along + dx * depth) / d]
  if (a < 90 || d >= 125) return elbow
  // When the hand passes in front of the shoulder, the bend in the flat
  // triangle becomes ambiguous. Swing through depth with a low elbow.
  const t = unit(d, 19, 125),
    blend = t * t * (3 - 2 * t)
  const free = Math.max(0, Math.min(a, b) - d * 0.5)
  const dir = note[1] === 'near hand' ? -1 : 1
  return [
    mix(x + 0.5 * dx + dir * free * 0.69, elbow[0], blend),
    mix(y + 0.5 * dy + free * 0.71, elbow[1], blend),
  ]
}
export const accent = (f, start, n = 9) => sin(PI * unit(f, start, start + n))
export function pop(f, a, b) {
  if (f < a || f >= b) return 0
  return Math.min(val(f - a, [0, 0.32], [2, 1.17], [5, 0.96], [7, 1]), val(b - f, [0, 0], [2, 1]))
}
