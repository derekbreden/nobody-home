import {
  at,
  c,
  end,
  path,
  line,
  oval,
  star,
  seg,
  ticks,
  PI,
  K,
  O,
  W,
  Y,
  R,
  unit,
  clamp,
  sin,
  cos,
  ramp,
} from './ink.js'
import { cookie } from './props.js'

const letters = {
  T: 'M0 0L88 1 87 27 59 26 61 115 27 115 28 26 0 28Z',
  H: 'M0 0L30 0 31 42 57 41 56 0 89 0 88 115 57 115 57 68 32 69 33 115 0 115Z',
  E: 'M1 0L77 0 77 25 32 26 32 44 68 44 67 67 32 68 32 89 78 88 78 115 0 115Z',
  O: 'M46 -3C80 -4 95 13 95 55C95 99 78 119 46 118C12 118 -1 96 0 55C1 14 14 -3 46 -3Z M47 23C36 23 32 30 32 56C31 84 37 92 47 92C60 92 62 81 62 56C62 33 60 23 47 23Z',
  R: 'M1 0L47 0C77 0 88 13 88 35Q88 58 69 65L95 115 58 115 40 73 32 73 33 115 0 115Z M32 23L32 49H42C61 49 60 23 45 23Z',
  A: 'M-1 115L25 0 69 0 97 115 63 115 59 94 34 94 30 115Z M37 69L55 69 46 24Z',
  L: 'M1 0L34 0 32 88 78 87 77 115 0 115Z',
  F: 'M0 0L79 0 79 26 32 26 32 46 70 46 69 72 31 72 32 115 0 115Z',
}
function row(word, x, y, s, col, p) {
  at(x, y, -0.046, s)
  let i = 0
  for (const a of word) {
    const w = { O: 95, T: 88, H: 89, E: 78, R: 95, A: 97, L: 78, F: 79 }[a]
    const n = clamp(p - i * 0.047)
    const k = n === 1 ? 1 : n < 0.72 ? 1.09 * ramp(n, 0, 0.72) : 1 + 0.09 * (1 - ramp(n, 0.72, 1))
    if (k > 0) {
      at(w * 0.5, 58 + 4 * sin(i * 41 + word.length), 0.039 * sin(37 * i + 1), k)
      c.translate(-w * 0.5, -58)
      at(4, 6)
      path(letters[a], K)
      end()
      path(letters[a], col, K, 2.4)
      end()
    }
    c.translate(w + 9, 0)
    i++
  }
  end()
}

export function title(x, y, size = 1, t = 3) {
  at(x, y, 0, size)
  row('THE', 115, 0, 0.69, O, unit(t, 0.02, 0.45) * 1.2)
  row('OTHER', 0, 99, 1, R, unit(t, 0.23, 0.67) * 1.24)
  row('HALF', 24, 236, 1.18, Y, unit(t, 0.48, 0.93) * 1.2)
  if (t > 0.77) {
    const k = ramp(t, 0.77, 1.11)
    for (const [u, v, f] of [
      [62, 54, -1],
      [407, 36, 1],
    ]) {
      at(u, v, 0, f * k, k)
      path('M-4 -10L29 -32L37 -21Z M3 0L54 -6L55 6Z M-3 8L36 16L32 28Z', R)
      end()
    }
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

export function say(x, y, tipX, tipY, words, p, box = false, s = 1, angle = 0) {
  if (p <= 0) return
  const scale = s * (1 + 0.08 * sin(PI * p)) * p,
    w = words.length * 21 + 23
  at(x, y, angle, scale)
  if (p > 0.15) {
    const dx = tipX - x,
      dy = tipY - y
    const u = (dx * cos(angle) + dy * sin(angle)) / s,
      v = (dy * cos(angle) - dx * sin(angle)) / s
    const z = clamp(u * 0.6, -w * 0.55, w * 0.55)
    const fill = box ? K : W
    const d = `M${-w} -2 Q${-w - 2} -50 -4 -47 Q${w + 6} -53 ${w} 0 Q${w + 3} 43 ${z + 13} 43 L${u} ${v} L${z - 15} 43 Q${-w - 3} 39 ${-w} -2Z`
    path(d, fill, K, 3.7)
    for (let i = 0; i < words.length; i++) {
      glyph(
        words[i],
        (i - (words.length - 1) / 2) * 41,
        -2,
        words[i] === '.' ? 0.87 : 1,
        box ? 0 : 0.14 * sin(31 + i * 5),
        box ? O : K,
      )
    }
  }
  end()
}

export function note(x, y, s, angle = 0, col = K, pair = false) {
  if (s <= 0) return
  at(x, y, angle, s)
  oval(-5, 1, 11, 7, col, null, 0, -0.36)
  seg(4, 0, 4, -39, 5.2, col)
  if (pair) {
    path('M2 -40L34 -48L33 -36L2 -30Z', col)
    seg(31, -43, 31, -6, 5, col)
    oval(23, -5, 11, 7, col, null, 0, -0.36)
  } else path('M2 -40Q24 -36 19 -16 Q17 -26 3 -26Z', col)
  end()
}

export function burst(x, y, k, angle = 0, bites = 1, s = 1) {
  if (k <= 0) return
  at(x, y, angle, s * k)
  star(4, 6, 91, K, 13, 0.73, 0.1)
  star(0, 0, 91, R, 13, 0.73, 0.1)
  star(0, 1, 74, O, 13, 0.77, 0.14)
  cookie(-2, 0, 0.94, 0, 0, bites)
  ticks(21, -12, 0.44, 18, K, -0.68)
  end()
}
