import {
  at,
  end,
  path,
  line,
  seg,
  dot,
  oval,
  poly,
  K,
  W,
  R,
  O,
  Y,
  PI,
  TAU,
  mix,
  sqrt,
  sin,
  cos,
  abs,
  max,
} from './ink.js'
import { shadow } from './street.js'

const FACE = '#ffc28d',
  BLUSH = '#f78362',
  DARK = '#0d404e',
  SUIT = '#146878'

export function cap(raise = 0, tilt = 0) {
  at(-15, -59 - raise, tilt - 0.095)
  path('M-19 -24 C-22 -39 -14 -47 -3 -47 Q4 -45 1 -40 Q-11 -40 -10 -24Z', K)
  path('M-54 16 Q-85 17 -83 -2 C-81 -21 -40 -36 -14 -36 Q26 -40 60 -22 Q87 -9 73 4 L49 14Z', R, K, 4)
  path('M-79 0 Q-61 10 -27 4 Q30 -9 64 0 L46 11 -53 16 Q-75 12 -79 0Z', '#be3029')
  path('M-55 -20 Q-39 -30 -12 -30 Q-33 -25 -46 -16Z', '#ff9963')
  path('M-55 12 Q-12 -3 63 0 L63 10 Q-4 8 -51 24Z', K)
  line('M-35 12Q-6 6 30 6', 2, '#555753')
  end()
}

function eye(x, y, r, lid, dx, dy, sleep) {
  at(x, y, -0.08, r)
  if (lid < 0.14) {
    line(sleep ? 'M-14 -1Q-2 10 13 -1' : 'M-14 3Q-3 -8 14 1', 4.5)
  } else {
    at(0, 0, 0, 1, lid)
    oval(0, 0, 17.5, 26, W, K, 3)
    const u = dx * 8,
      v = dy * 11
    oval(u, v, 6, 10, K)
    dot(u + 1.6, v - 4.1, 1.8, W)
    end()
  }
  end()
}

export function head(t, p = {}) {
  const { mood = 'mild', gaze = [0.84, 0.21], blink = 1, hat = 0, hatTilt = 0, jaw = 0 } = p
  const surprise = ['shock', 'idea', 'what'].includes(mood)
  const happy = ['joy', 'beam', 'proud', 'yum', 'relief'].includes(mood)
  const sad = ['sad', 'plead', 'sorry'].includes(mood)
  const cross = ['cross', 'doubt'].includes(mood)
  const whistle = mood === 'sing'
  const breath = sin(t * 4.5)
  const lift = surprise ? -9 : happy ? -3 : sad ? -1 : cross ? 4 : 0
  at(0, 0)
  path(
    'M-58 -7 C-68 -57 -29 -77 15 -68 C53 -62 56 -37 57 -7 C59 16 77 34 52 52 C34 71 -12 65 -31 39 Q-69 38 -58 -7Z',
    FACE,
    K,
    4.2,
  )
  path('M-23 22 Q-26 41 14 54 Q29 61 49 52 Q34 69 4 59 Q-19 51 -29 37Z', '#e69a70')
  path(
    'M-55 31 Q-77 36 -77 20 Q-72 25 -65 17 C-94 17 -85 -10 -74 -12 Q-86 -17 -81 -29 Q-76 -22 -68 -30 C-76 -55 -53 -64 -28 -62 L-7 -60 Q-40 -47 -35 -14 L-41 17Z',
    K,
  )
  path('M-63 0 C-81 -5 -81 26 -62 27 Q-43 29 -46 9', FACE, K, 3.5)
  line('M-67 14Q-67 4 -58 10L-61 15', 3, '#c7694e')
  oval(-24, 15, 17, 11, '#f49b70', null, 0, -0.17)
  line('M-35 17L-29 10 M-27 18L-21 10 M-19 18L-14 11', 1.9, '#d96855')
  // The far eye belongs to the same head turn, with a shorter upper lid.
  const [gx, gy] = gaze
  let lid = blink * (surprise ? 1.11 : cross ? 0.68 : happy ? 0.87 : sad ? 0.89 : 1)
  eye(40, -22, 0.87, lid, gx, gy, sad)
  eye(11, -22, 1, lid, gx, gy, sad)
  at(8, -51 + lift, sad ? -0.42 : cross ? 0.38 : 0.06)
  path('M-22 5 Q-11 -11 8 -4 Q17 -1 13 4 Q-5 0 -22 5Z', K)
  end()
  at(44, -49 + lift + (mood === 'doubt' ? -11 : 1), sad ? 0.37 : cross ? -0.38 : 0.14)
  path('M-12 -2 Q0 -10 15 2 L18 7 Q2 0 -12 4Z', K)
  end()
  // The chin can drop for a sung vowel without moving the nose or eyes.
  at(41, 38 + jaw * 0.22, 0.02)
  if (whistle) {
    path('M-3 -3 Q14 -9 20 -6 Q26 -1 20 4 Q16 8 3 3', FACE, K, 3)
    oval(18, 0, 3.8, 5.2 + jaw, K)
  } else if (surprise || jaw > 2 || mood === 'talk' || mood === 'beam') {
    const wide = mood === 'beam'
    const ry = (wide ? 10 : surprise ? 9 : 4) + jaw * 0.75
    at(0, 0, wide ? -0.16 : 0.13, wide ? 1.26 : 0.85, ry / 11)
    path('M-13 -6 Q-2 -12 12 -7 C17 2 9 13 0 13 Q-13 10 -13 -6Z', K, K, 2)
    path('M-9 6 Q-4 -1 7 6 Q0 14 -9 6Z', R)
    if (wide) path('M-10 -5 Q0 -10 10 -6 L8 -1 -8 0Z', W)
    end()
  } else if (happy) {
    line('M-17 -4 Q-2 15 14 -2 M-20 -2L-15 -7', 3.6)
  } else if (sad || cross) line('M-12 6Q1 -5 12 4', 3.9)
  else line('M-7 2Q2 5 9 1', 3.2)
  end()
  const wiggle = (happy ? -4 : sad ? 6 : 0) - jaw * 0.32
  at(39, 20 + wiggle, 0.03 + breath * 0.021)
  path(
    'M-2 -5 C-9 -19 -30 -4 -39 -3 Q-48 -1 -50 -9 C-52 12 -23 18 -2 5 Q18 14 31 4 Q38 -2 34 -8 Q31 -1 25 -2 Q9 -12 -2 -5Z',
    K,
  )
  line('M-38 4Q-32 8 -24 6', 1.7, '#5d5e57')
  end()
  path('M37 -4 C48 -20 86 -27 99 -12 C117 8 88 22 56 17 Q36 14 33 5', BLUSH, K, 3.9)
  oval(83, -10, 10, 3.8, '#ffc697', null, 0, -0.17)
  cap(hat, hatTilt)
  end()
}

function shoe(x, y, a, near) {
  at(x, y, a)
  path(
    'M-19 3 Q-23 -6 -16 -18 Q-6 -23 8 -17 C23 -5 35 -31 52 -20 Q62 -15 58 -3 Q57 5 24 5 L-20 5Z',
    K,
    K,
    2.5,
  )
  path('M-17 -3 Q20 1 58 -6 Q62 4 43 6 L-18 5Z', near ? '#473935' : '#27323a')
  line('M-18 3Q28 6 56 1', 2.1, '#d58454')
  line('M35 -18Q46 -23 50 -15', 2.7, '#899992')
  line('M6 -16L12 -11 M14 -17L20 -12', 2.5, O)
  end()
}

function leg(hip, foot, near, reach) {
  const [x, y, a = 0] = foot
  const ax = x + 2,
    ay = y - 14,
    vx = ax - hip[0],
    vy = ay - hip[1]
  const d = Math.hypot(vx, vy)
  if (reach) reach({ d, near, limb: 'leg' })
  const bend = sqrt(max(0, 73 ** 2 - (d * d) / 4))
  const kx = (ax + hip[0]) / 2 + (vy * bend) / d,
    ky = (ay + hip[1]) / 2 - (vx * bend) / d
  const col = near ? '#143d4b' : K
  poly([hip[0], hip[1], kx, ky, ax, ay], null, K, 26, false)
  poly([hip[0], hip[1], kx, ky, ax, ay], null, col, 19, false)
  seg(ax, ay, mix(ax, kx, 0.29), mix(ay, ky, 0.29), 16, Y)
  seg(mix(ax, kx, 0.15), mix(ay, ky, 0.15), mix(ax, kx, 0.19), mix(ay, ky, 0.19), 16, R)
  seg(mix(ax, kx, 0.35) - 7, mix(ay, ky, 0.35), mix(ax, kx, 0.35) + 8, mix(ay, ky, 0.35), 13, col)
  shoe(x, y, a, near)
}

// The local wrist is on the left. A grasp, finger or open palm changes only
// the silhouette beyond that joint.
export function glove(x, y, angle = 0, pose = 'fist', size = 1, flip = 1) {
  at(x, y, angle, size, size * flip)
  if (pose === 'palm') {
    path(
      'M-13 -9 Q-11 -25 -21 -31 C-24 -44 -8 -40 -1 -20 L18 -29 C26 -34 34 -28 26 -21 L16 -14 33 -17 C45 -16 41 -6 32 -3 L20 1 Q45 1 31 10 C25 15 3 24 -11 11Z',
      W,
      K,
      3.5,
    )
    line('M-7 -15Q1 -13 4 -4 M11 -9L22 -17 M13 3L25 -1', 2.2)
  } else if (pose === 'point') {
    path(
      'M-16 -10 Q-9 -23 6 -17 L34 -18 C49 -18 49 -5 34 -4 L17 -3 Q26 1 17 8 Q18 17 4 18 L-15 11Z',
      W,
      K,
      3.5,
    )
    line('M-3 -4 Q13 -10 13 -2 L6 4 M4 10L16 8', 2.5)
  } else {
    path(
      'M-16 -12 Q-13 -20 -3 -17 C5 -24 18 -20 18 -12 Q25 -8 21 1 Q24 10 15 12 Q11 22 -5 16 L-17 10Z',
      W,
      K,
      3.5,
    )
    line('M-13 -6 Q-4 -16 7 -9 Q12 -2 1 0 L-1 4 M9 -8L16 -11 M10 1L20 -1 M8 9L16 9', 2.4)
  }
  path('M-23 -13 Q-16 -17 -12 -11 L-13 12 Q-18 18 -24 13Z', O, K, 3)
  end()
}

function arm(sx, sy, hand, near, reach) {
  const [x, y, rot = 0, pose = 'fist', bend = 1] = hand

  const length = 76
  // Solve for the wrist, then put the glove centre one cuff farther out.
  const wx = x - 18 * cos(rot),
    wy = y - 18 * sin(rot)
  const vx = wx - sx,
    vy = wy - sy,
    d = max(1, Math.hypot(vx, vy))
  const h = bend * sqrt(max(0, length * length - (d * d) / 4))
  const ex = (sx + wx) / 2 - (vy / d) * h,
    ey = (sy + wy) / 2 + (vx / d) * h
  if (reach) reach({ d, near, limb: 'arm' })
  const col = near ? SUIT : DARK
  const stroke = `M${sx} ${sy} L${ex} ${ey} L${wx} ${wy}`
  line(stroke, 35, K)
  line(stroke, 28, col)
  seg(
    mix(ex, wx, 0.16),
    mix(ey, wy, 0.16),
    mix(ex, wx, 0.55),
    mix(ey, wy, 0.55),
    4,
    near ? '#388a8a' : '#235360',
  )
  dot(mix(wx, ex, 0.23), mix(wy, ey, 0.23), 3, Y)
  if (pose !== 'hidden') glove(x, y, rot, pose)
}

function jacket(t, wind) {
  at(-33, -98)
  const v = sin(t * 11) * 5 * wind
  path(
    `M6 -12 Q-41 ${-11 + v} ${-93 - wind * 25} ${22 + v - 24 * wind} L${-81 - wind * 25} ${30 + v - 24 * wind} L${-88 - wind * 25} ${44 + v - 24 * wind} Q-51 ${22 + v} 8 18Z`,
    R,
    K,
    3.2,
  )
  line(`M${-74 - wind * 20} ${17 + v - 24 * wind}l7 17`, 4, Y)
  end()
  path('M-24 -124 C-92 -95 -94 -7 -60 9 Q9 28 68 3 C83 -40 56 -103 28 -119Z', SUIT, K, 4.5)
  path('M-70 -59 Q-72 -7 -21 10 L33 10 Q-63 37 -72 -9Z', DARK)
  path('M-14 -108 L15 -29 38 -106Z', O, K, 3)
  path('M3 -94L22 -98 21 -83 25 -63 15 -38 8 -68 14 -82Z', Y)
  path('M-33 -104 L-11 -69 -23 -66 17 -24 -6 -108 M38 -106L15 -26 49 -77 40 -80 51 -95', DARK, K, 3)
  line('M16 -23L25 11 M-55 -24 L-22 -23 M-52 -18L-28 -17', 3, K)
  dot(26, -21, 4, Y)
  dot(29, -4, 4, Y)
  path('M-38 -126 Q-2 -113 34 -127 L39 -107 Q7 -92 -36 -104Z', R, K, 3.7)
  path('M-30 -116 Q-7 -106 27 -115 Q10 -101 -28 -108Z', '#bf3426')
  oval(-35, -107, 14, 12, R, K, 3)
}

// One step traverses 112 units. The support ankle moves backwards in actor
// space by the exact distance the hip travels in street space.
export function walk(distance) {
  const step = 112,
    u = distance / step
  function foot(phase) {
    const p = (((u + phase) % 2) + 2) % 2
    if (p < 1) return [(0.5 - p) * step, -6, 0]
    const v = p - 1
    return [step * (-0.5 + v - sin(TAU * v) / TAU), -6 - 44 * sin(PI * v), 0.34 * sin(TAU * v)]
  }
  return {
    feet: [foot(0), foot(1)],
    lift: 9 * abs(sin(PI * u)),
    lean: 0.055 + 0.025 * sin(TAU * u),
    far: [25 - 64 * cos(PI * u), -113 - 19 * abs(cos(PI * u)), 1.38 + 0.58 * cos(PI * u)],
    near: [-26 + 75 * cos(PI * u), -108 - 20 * abs(cos(PI * u)), 1.45 - 0.76 * cos(PI * u)],
    wind: 1,
    hat: 3 * abs(sin(PI * (u - 0.2))),
  }
}

export function pip(t, x, y, p = {}) {
  const {
    dir = 1,
    headDir = 1,
    lean = 0,
    lift = 0,
    feet = [
      [37, -6],
      [-35, -6],
    ],
    nod = 0,
    wind = 0.28,
    far = [66, -132, 0.85],
    near = [-45, -121, 1.66],
    size = 1,
    noShadow = false,
    reach,
  } = p
  at(x, y, 0, dir * size, size)
  if (!noShadow) shadow(0, 0, 110)
  const hip = -137 - lift
  const local = (u, v) => [cos(lean) * u - sin(lean) * v, hip + sin(lean) * u + cos(lean) * v]
  leg(local(12, -8), feet[0], false, reach)
  leg(local(-12, -8), feet[1], true, reach)
  arm(...local(36, -82), far, false, reach)
  at(0, hip, lean)
  jacket(t, wind)
  end()
  const [hx, hy] = local(4, -170)
  at(hx, hy, lean + nod, headDir || 1, 1)
  if (headDir) head(t, p)
  else {
    oval(-64, 2, 13, 17, FACE, K, 3.4)
    oval(64, 2, 13, 17, FACE, K, 3.4)
    oval(0, -3, 62, 68, FACE, K, 4)
    for (const sign of [-1, 1]) {
      eye(sign * 18, -18, 1, p.blink ?? 1, 0, 0.14)
      oval(sign * 38, 10, 12, 9, '#f49b70')
      at(0, 0, 0, sign, 1)
      path('M6 25Q35 7 43 16Q29 38 0 30Z', K)
      end()
    }
    oval(0, 43, 7, 4, K)
    oval(0, 6, 30, 17, BLUSH, K, 3.5)
    oval(10, 0, 8, 3, '#ffc697')
    at(9, 0, 0.04)
    cap(p.hat, p.hatTilt)
    end()
  }
  end()
  arm(...local(-40, -82), near, true, reach)
  end()
}
