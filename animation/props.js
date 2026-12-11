import {
  c,
  at,
  end,
  path,
  line,
  seg,
  oval,
  dot,
  rect,
  poly,
  star,
  clip,
  K,
  O,
  R,
  Y,
  sin,
  cos,
  rng,
} from './ink.js'

const rim = '#843d26',
  crust = '#bd6029',
  biscuit = '#ffba48'
const seam = 'L4 -33 -4 -24 3 -16 -5 -6 4 4 -3 16 4 26 -3 36 0 44'
const left = 'M0 -44 ' + seam + ' C-23 45 -46 25 -45 -1 C-45 -26 -26 -46 0 -44Z'
const right = 'M0 -44 ' + seam + ' C25 45 46 26 45 -1 C44 -28 23 -45 0 -44Z'
const circle = 'M0 -44 C25 -45 44 -28 45 -1 C46 26 25 45 0 44 C-23 45 -46 25 -45 -1 C-45 -26 -26 -46 0 -44Z'

export function cookie(x, y, s = 1, side = 0, angle = 0, bites = 0) {
  at(x, y, angle, s)
  const d = side < 0 ? left : side > 0 ? right : circle
  if (bites) {
    clip(
      [
        '',
        'M-52 -51 H0 Q-1 -22 18 -26 Q15 -6 52 -5 V52 H-52Z',
        'M-52 -51 H-29 Q-36 -25 -12 -21 Q-16 -2 7 0 Q0 22 32 20 L50 53 H-52Z',
        'M-52 54 L-50 -24 Q-40 -8 -29 -11 Q-35 10 -13 11 Q-21 28 6 29 L15 55Z',
      ][bites],
    )
  }
  at(0, 4)
  path(d, crust, K, 3.3)
  end()
  path(d, biscuit, rim, 2.8)
  at(0, 0)
  clip(d)
  line('M-38 -5 C-31 -39 10 -51 32 -21', 4, '#ffdf82')
  line('M-36 13 Q-16 45 19 34', 2.6, '#ec8a31')
  for (const [u, v, r] of [
    [-23, -17, 5],
    [-15, 10, 6],
    [6, -31, 4],
    [23, -9, 6],
    [15, 19, 5],
    [-6, 31, 4],
    [-33, 5, 3],
    [8, -3, 4],
    [34, 9, 3],
  ]) {
    at(u, v, 0.7 * cos(u), r / 5)
    path('M-5 0 Q-3 -7 3 -5 L6 1 Q4 6 -2 5Z', '#67392b')
    line('M-3 -2L1 -3', 1.8, '#bb6840')
    end()
  }
  const rnd = rng(19)
  for (let i = 0; i < 70; i++)
    dot(rnd() * 88 - 44, rnd() * 88 - 44, 0.5 + rnd(), i % 2 ? '#f19335' : '#ffe48c')
  end()
  end()
}

export function crumbs(x, y, p, size = 1, n = 12) {
  if (p <= 0 || p >= 1) return
  const rand = rng(3)
  at(x, y, 0, size)
  for (let i = 0; i < n; i++) {
    const vx = (rand() - 0.5) * 140,
      vy = -110 * rand()
    star(
      vx * p,
      vy * p + 196 * p * p,
      (2 + rand() * 3) * (1 - p ** 4),
      i % 2 ? crust : biscuit,
      5,
      0.67,
      p * 8,
    )
  }
  end()
}

function arrows(x, y, s, col) {
  at(x, y, 0, s)
  path('M0 1L7 -10L14 1L10 1L10 14H4V1Z M18 1L25 -10L32 1L28 1L28 14H22V1Z M0 18H32V21H0Z', col)
  end()
}

export function slot(open = 0) {
  const h = open * 18
  path(`M22 -130 L155 -134 L154 ${-118 + h} L22 ${-115 + h}Z`, K, '#713e29', 2)
  line('M23 -129 L155 -133', 3, '#ffe094')
  seg(25, -112 + h, 151, -116 + h, 3, '#ec9d52')
}

// The front is also drawn independently on the tearing shot.
export function face(open = 0) {
  path('M0 -188 L220 -195 L217 -5 L-1 0Z', '#dda05c', K, 4.4)
  path('M3 -184 L217 -191 L215 -154 L2 -148Z', '#efb569')
  path('M2 -26 L216 -51 L215 -7 L2 -2Z', '#d49151')
  path(
    'M83 -190 L129 -191 L129 -142 L120 -146 115 -142 108 -145 99 -141 92 -145 83 -141Z',
    '#f7d68b',
    '#bd7b42',
    1.6,
  )
  line('M105 -188L105 -152', 1.6, '#d6a153')
  line('M6 -182L75 -184M133 -186L216 -189 M9 -160L11 -78 M6 -54L6 -27 M14 -8L64 -10', 2.6, '#ffcf83')
  line('M209 -164L208 -126 M212 -35L212 -16L193 -16 M4 -48 L17 -55 M5 -43L19 -50', 2.2, '#ae643c')
  arrows(18, -45, 1.27, '#713d2a')
  at(155, -41, -0.103)
  path('M-31 -19L39 -17L37 18L-32 16Z', O)
  let x = -24
  for (const w of [2, 3, 1, 1, 4, 1, 2, 4, 2, 2, 1, 3, 4, 1]) {
    rect(x, -12, w, 17, K)
    x += w + 1.8
  }
  seg(-24, 10, 2, 10, 2.4, K)
  end()
  slot(open)
}

function lid() {
  path('M0 -188 L49 -212 L264 -218 L220 -195Z', '#f4c37b', K, 4)
  path('M83 -190 L127 -211 L172 -214 L129 -191Z', '#ffe6a1')
  line('M8 -190L49 -209L111 -210 M144 -193L216 -196', 2.1, '#ffe5a0')
  line('M106 -191L151 -213', 2, '#ba7843')
}
function side() {
  path('M220 -195 L264 -218 L262 -23 L217 -5Z', '#aa5c38', K, 4)
  line('M228 -187 L228 -23 M257 -200L256 -55', 2.2, '#7b452f')
  path('M222 -138 L262 -163 L262 -125 L222 -99Z', '#ba6a3d')
  line('M244 -201L252 -205M244 -194L252 -198M244 -187L252 -191', 2.5, '#663d2e')
}

export function parcel(x, y, p = {}) {
  const { pulse = 0, tilt = 0, open = 0, scale = 1 } = p
  at(x + 129 * scale, y, tilt, scale * (1 - pulse * 0.041), scale * (1 + pulse * 0.066))
  c.translate(-129, 0)
  oval(111, -4, 165, 9, '#88462d4b', null, 0, -0.04)
  side()
  lid()
  face(open)
  end()
}

export function smallBox(x, y, s, angle, shade = 0) {
  at(x, y, angle, s)
  const f = ['#e4a05e', '#f5ba6d', '#dc8650', '#e39457', '#f2ab60'][shade % 5]
  path('M-49 0V-76L-33 -84H48V-8L34 0Z', f, K, 1.7)
  path('M34 0V-76L48 -84V-8Z', '#a95435', K, 1.5)
  path('M-49 -76H34L48 -84H-33Z', '#ffcf83', K, 1.5)
  path('M-17 -59V-76L-3 -84H13L-1 -76V-59Z', '#ffdf93')
  seg(-36, -45, 12, -45, 5, K)
  arrows(-40, -19, 0.48, '#723b2a')
  rect(4, -23, 21, 14, O)
  seg(7, -18, 18, -18, 1.8, K)
  end()
}

export function machine(t, off, voice, press) {
  const live = 1 - off
  at(8, -4)
  // A cream enamel cabinet, speaker cone, stack of language cards and a toggle.
  path('M15 -107L37 -121H199L223 -104V-21L199 -3H15Z', DARK, K, 4)
  path('M9 -103Q9 -112 23 -112H185Q202 -112 202 -96V-20Q202 -7 188 -7H20Q9 -7 9 -20Z', '#63ac9e', K, 4.2)
  path(
    'M16 -98 Q16 -105 26 -105H181 Q193 -105 193 -94 V-23 Q193 -15 182 -15 H25Q16 -15 16 -25Z',
    '#ffdf9d',
    K,
    2.8,
  )
  rect(24, -87, 69, 44, K)
  line('M32 -78V-52H44M52 -78V-52H63 M71 -52V-78L78 -65L85 -78V-52', 4.7, live > 0.4 ? '#8afad4' : '#72887a')
  for (let i = 0; i < 3; i++) {
    dot(34 + i * 21, -31, 6, K)
    dot(34 + i * 21, -31, 4, live > 0.4 && Math.floor(t * 5) % 3 === i ? Y : '#984335')
  }
  for (const u of [22, 185]) for (const v of [-98, -21]) dot(u, v, 2, K)
  at(144, -60, 0, 1 + voice * 0.089)
  dot(0, 0, 43, K)
  dot(0, 0, 38, '#417c77')
  dot(0, 0, 34, K)
  for (let i = -3; i <= 3; i++) {
    const len = Math.sqrt(30 ** 2 - (8 * i) ** 2)
    seg(-len, i * 8, len, i * 8, 3.7, '#c69f6c')
  }
  dot(0, 0, 13, K)
  dot(0, 0, 8, live > 0.4 ? R : '#68524c')
  end()
  at(16, -117)
  path('M7 -4L-17 -6 L-18 51L7 51Z', DARK, K, 3)
  dot(-5, 25, 10, K)
  const v = -1.08 + 2.02 * press
  seg(-5, 25, -5 - 32 * cos(v), 25 + 32 * sin(v), 9, K)
  seg(-5, 25, -5 - 32 * cos(v), 25 + 32 * sin(v), 4, O)
  dot(-5 - 32 * cos(v), 25 + 32 * sin(v), 11, K)
  dot(-5 - 32 * cos(v), 25 + 32 * sin(v), 8, R)
  end()
  for (let i = 0; i < 2; i++) rect(26 + 133 * i, -8, 28, 9, K)
  end()
}
const DARK = '#194957'

export function ruins(x, y, t, p) {
  const { rip, off = 0, voice = 0, press = 0 } = p
  at(x, y)
  oval(115, -3, 220, 14, '#75472849')
  at(220 + 5 * rip, -5 - 10 * rip, rip * 1.7, 1, 0.99)
  c.translate(-220, 5)
  side()
  end()
  at(62, -17, -rip * 1.72, 1, 0.76)
  path('M0 0V-231H105L112 -95 92 -60 101 -28 92 2Z', '#b77244', K, 3)
  path('M4 -132L96 -136 89 -101 5 -95Z', '#dfab62')
  end()
  machine(t, off, voice, press)
  cookie(88, -161, 0.93, 1, 0)
  at(264 - 19 * rip, -218 + 194 * rip, rip * 2.87, 1 - rip * 0.31, 1)
  c.translate(-264, 218)
  lid()
  end()
  for (const side of [-1, 1]) {
    const pivot = side < 0 ? 0 : 218
    at(pivot, -3, side * rip * 1.53, 1 - rip * 0.67, 1 - rip * 0.34)
    c.translate(-pivot, 0)
    clip(
      side < 0
        ? 'M-10 -205H105L92 -163L115 -151 96 -126 112 -93 96 -81 118 -47 108 6H-10Z'
        : 'M105 -205H227V6H108L118 -47 96 -81 112 -93 96 -126 115 -151 92 -163Z',
    )
    face()
    end()
  }
  if (rip > 0.83) {
    for (let i = 0; i < 9; i++) {
      const px = -43 + sin(i * 32) * 173 + 161,
        py = 4 + cos(i * 19) * 13
      poly([px, py, px - 3, py - 7 - (i % 5), px + 17, py - 5], i % 2 ? '#d4874a' : '#ffca73', '#713d2a', 1.4)
    }
  }
  end()
}
