import { K, O, W, B, R, c, path, at, end, line, sin, cos, clamp } from './ink.js'
import { pop } from './motion.js'

// Cut-paper letterforms. The uneven counters keep their centres in a whip-pan.
const caps = {
  I: [45, 'M3 0L43 2 42 17 33 17 36 85 46 84 46 100 2 101 0 87 11 86 10 17 2 17Z'],
  N: [78, 'M0 100L4 -4 25 -3 55 60 50 1 76 -2 74 97 53 103 22 44 26 101Z'],
  G: [
    85,
    'M80 28L55 33Q54 16 43 17C17 17 19 86 44 84Q62 85 60 60L42 63 41 44 82 41Q93 103 41 103C-14 105 -11 -3 44 -3Q75 -3 80 28Z',
  ],
  O: [80, 'M44 -2C98 -2 88 104 40 103C-16 101 -9 0 44 -2ZM43 17C21 18 21 86 39 84C56 85 64 16 43 17Z'],
  D: [79, 'M0 1Q80 -13 78 46Q80 109 4 101ZM27 20L28 82Q54 81 53 46Q53 19 27 20Z'],
  H: [77, 'M0 -1L26 1 25 38 52 34 50 -1 77 -3 75 101 49 99 50 57 25 59 29 100 5 102Z'],
  A: [88, 'M0 103L22 1 57 -4 88 98 59 102 54 81 29 82 25 102ZM31 61L48 60 38 21Z'],
  S: [
    75,
    'M71 24L48 30Q48 14 35 17Q14 25 44 39C98 57 72 108 34 103Q5 104 0 77L24 70Q31 94 46 80Q55 68 30 59C-22 38 8 -7 43 -3Q64 -3 71 24Z',
  ],
}
function word(s, x, y, size, color, f) {
  at(x, y, -0.046, size)
  for (const [j, l] of Array.from(s).entries()) {
    const [w, p] = caps[l],
      k = pop(f - j * 0.7, 0, 3000)
    if (k) {
      at(w / 2, 55 + 4 * sin(24 * j + s.length), 0.058 * sin(j * 37 + s.length * 2), k)
      c.translate(-w / 2, -52)
      at(2.6, 3.1)
      path(p, K)
      end()
      path(p, color)
      end()
    }
    c.translate(w + 5, 0)
  }
  end()
}
export function title(x, y, scale, f = 44) {
  at(x, y, -0.045, scale)
  word('IN', 173, -9, 0.73, K, f)
  word('GOOD', 4, 86, 1.37, B, f - 9)
  word('HANDS', 0, 248, 1.21, O, f - 18)
  for (const sign of [-1, 1]) {
    const t = pop(f, 1, 3000)
    if (!t) continue
    at(219 + sign * 69, 23, 0, sign * t, t)
    path('M0 -5L65 -30 52 -11ZM6 8L45 10 42 18Z', R)
    end()
  }
  end()
}
const glyphs = {
  '?': 'M-13 -12C-15 -32 16 -31 15 -12Q15 -3 5 1Q-2 4 -1 10M-1 21L-1 22',
  '!': 'M0 -25L0 9 M0 20L0 22',
  '#': 'M-8 -19L-13 18 M11 -19L6 18 M-18 -7L19 -9 M-18 8L18 6',
  $: 'M11 -13C8 -21 -13 -20 -12 -8C-11 1 14 -3 11 10C9 20 -9 20 -14 13M2 -24L-2 23',
  '%': 'M-15 20L14 -21 M-9 -17C-21 -18 -19 -4 -10 -4C-3 -5 -2 -16 -9 -17M10 4C2 4 1 18 10 18C20 18 19 4 10 4',
  '&': 'M16 17C8 13 -15 -6 -10 -16Q-4 -24 4 -18Q12 -11 -4 -1C-25 13 -6 25 6 14Q12 10 15 0',
  '*': 'M-1 -17L1 17 M-15 -9L15 8 M-15 9L15 -10',
  '~': 'M-16 4Q-9 -9 0 -1Q10 7 16 -4',
  '+': 'M0 -14V14M-14 0H14',
  '.': 'M0 14V16',
}
export function glyph(a, x, y, size = 1, angle = 0, col = K) {
  at(x, y, angle, size)
  line(glyphs[a], a === '!' || a === '?' ? 7.1 : 5.1, col)
  end()
}

export function talk(f, a, b, x, y, u, v, s, box = false, k = 1, theta = 0) {
  const z = pop(f, a, b)
  if (!z) return
  const w = s.length * 21 + 20
  at(x, y, theta, k * z)
  const dx = (u - x) / k,
    dy = (v - y) / k
  const tx = dx * cos(theta) + dy * sin(theta),
    ty = dy * cos(theta) - dx * sin(theta)
  const n = clamp(tx * 0.52, -w * 0.67, w * 0.67)
  const d = `M${-w} 1C${-w - 6} -65 ${w - 4} -65 ${w} -3Q${w + 6} 32 ${n + 14} 42L${tx} ${ty}L${n - 12} 43Q${-w} 44 ${-w} 1Z`
  path(d, box ? B : W, K, 3.2)
  for (let i = 0; i < s.length; i++) {
    const p = pop(f, a + Math.floor(1.8 * i), b + 2)
    if (p)
      glyph(s[i], (i - (s.length - 1) / 2) * 41, 3 + 3 * sin(i * 27), p, 0.13 * cos(i * 5 + 1), box ? W : K)
  }
  end()
}
