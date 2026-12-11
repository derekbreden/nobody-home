import { K, O, W, R, c, path, at, end, line, oval, cos, PI } from './ink.js'
import { key, hinge, pin } from './motion.js'
import { pencil } from './props.js'

const ink = 3.25
export function hat(x, y, angle, s = 1) {
  at(x, y, angle, s)
  path('M-61 -7L-55 -53Q-8 -63 39 -55L46 -4Z', '#313044', K, ink)
  path('M-60 -23Q-11 -32 43 -25L45 -10Q-18 -17 -61 -8Z', R, K, 2.5)
  path('M-100 1C-110 -7 -48 -16 -13 -16C36 -18 86 -12 90 -5Q97 4 41 5Q-75 13 -100 1Z', '#393549', K, ink)
  line('M-48 -46L-19 -50M-89 -3L-57 -7', 2.5, '#a9a0b6')
  end()
}
export function hand(x, y, a = 0, kind = 'loose', s = 1, flip = 1) {
  at(x, y, a, s, flip * s)
  if (kind === 'palm') {
    path(
      'M-16 -10Q3 -11 14 -24Q31 -43 36 -34Q40 -28 29 -13Q54 -11 75 -19C87 -24 91 -15 81 -8Q94 -7 83 3Q73 12 48 16Q15 21 -16 10Z',
      O,
      K,
      3.3,
    )
    line('M80 -8Q69 -2 50 0 M82 4Q71 9 56 9 M29 -13Q17 -12 12 -6', 2.3)
  } else if (kind === 'point') {
    path(
      'M-13 -11Q-5 -23 14 -19L65 -21Q78 -16 66 -10L30 -6Q48 0 35 9Q39 18 27 19Q21 27 3 18L-13 8Z',
      O,
      K,
      ink,
    )
    line('M14 -4Q28 -10 32 1 M19 6Q31 4 34 11', 2.4)
  } else if (kind === 'grip') {
    path('M-13 -10Q-2 -32 19 -23Q39 -21 31 -9Q43 -6 36 5Q39 16 25 19Q17 27 3 19L-14 10Z', O, K, ink)
    line('M31 -9Q18 -14 13 -6Q9 2 28 2 M36 5Q25 0 20 6Q15 13 27 14 M-1 -13Q21 -15 9 3L2 7', 2.4)
  } else if (kind === 'spread') {
    path(
      'M-14 -10L2 -20Q10 -46 20 -41Q25 -39 20 -20L43 -36C53 -41 58 -34 51 -26L34 -10L61 -14C76 -15 74 -4 63 -1L38 6L55 15Q68 24 53 27L13 19Q4 18 -13 9Z',
      O,
      K,
      ink,
    )
    line('M20 -20Q5 -8 17 3', 2.3)
  } else {
    path(
      'M-13 -10Q2 -13 14 -20Q24 -26 25 -19Q26 -14 20 -10Q44 -17 46 -6Q59 1 45 7Q47 17 30 17Q11 18 -13 9Z',
      O,
      K,
      ink,
    )
    line('M20 -10Q12 -7 12 -1M46 -6L29 -3 M45 7L30 8', 2.25)
  }
  end()
}
function shoe([x, y, a = 0], dir, far) {
  at(x, y, 0, dir, 1)
  c.rotate(a)
  path('M-13 -8L11 -11Q21 0 40 -3C73 -9 78 9 62 12Q19 18 -14 13Q-21 6 -13 -8Z', far ? '#433749' : K, K, 2.65)
  line('M25 4Q39 0 52 1 M-10 10L54 10', 2.2, far ? '#b89eaa' : '#f2d5c0')
  end()
}
function limb(a, b, d, w, far = false) {
  const [px, py] = a,
    [x, y] = b,
    [u, v] = d
  const q = `M${px} ${py}L${0.8 * x + 0.2 * px} ${0.8 * y + 0.2 * py}Q${x} ${y} ${0.8 * x + 0.2 * u} ${0.8 * y + 0.2 * v}L${u} ${v}`
  line(q, w + 5.9, K)
  line(q, w, far ? '#f3e7cd' : O)
}
function arm(q, near) {
  const { x, y, d = 1, lean = 0, sy = 1, f } = q
  const a = pin(x, y, lean, near ? -46 : 39, near ? -124 : -128, d, sy)
  const [u, v, turn, kind = 'loose', bend = 1, scale = 1, flip = 1] = near ? q.near : q.far
  const b = hinge(a, [u, v], 93, 101, d * bend, [f, near ? 'near hand' : 'far hand'])
  limb(a, b, [u, v], 14, !near)
  if (near) oval(...a, 11, 10, O)
  at(u, v, 0, d, 1)
  hand(0, 0, turn, kind, scale, flip)
  end()
}
function leg(q, i) {
  const { x, y, d = 1, f, feet } = q
  const a = [x + d * (i ? -32 : 32), y - 3],
    foot = feet[i]
  const b = hinge(a, foot, 66, 65, -d * (q.knee ?? 0.82), [f, i ? 'near shoe' : 'far shoe'])
  limb(a, b, foot, 18, !i)
  shoe(foot, d, i === 0)
}
function faceOn() {
  at(0, -252)
  pencil(-39, 75, -2.71, 0.72)
  for (const sign of [-1, 1]) {
    at(0, 0, 0, sign, 1)
    path('M49 54C69 26 81 69 54 74', O, K, 3)
    line('M10 21Q24 14 36 22', 4)
    line('M9 51Q18 60 30 49', 3.7)
    path('M0 94Q9 85 25 97Q41 104 53 98Q42 116 0 105Z', K)
    end()
  }
  oval(1, 74, 29, 23, O, K, 3.2)
  line('M-10 118Q1 113 10 118', 3.1)
  end()
}
function head(q) {
  const { look = 0, eyes = 'normal', lid = 0, brow = 0, smile = 0, mouth = 0, cheek = 0 } = q
  at(0, -252)
  if (q.pencil !== false) pencil(-27, 82, -2.69, 0.88)
  path('M-45 73C-78 72 -75 38 -55 43Q-48 44 -47 53', O, K, 3.2)
  line('M-60 53Q-50 53 -56 62', 2.3)
  const shut = eyes === 'closed'
  for (const j of [1, 0]) {
    const x = j ? 65 : 39,
      y = j ? 48 : 47
    at(x, y, j ? -0.13 : 0.06)
    if (shut) {
      line('M-11 3Q-1 12 10 3', 3.7)
    } else {
      const size = eyes === 'wide' ? 1.26 : 1
      at(0, 0, 0, size, Math.max(0.13, size * (1 - lid)))
      oval(0, 0, 12.5, 21.5, W, K, 2.7)
      oval((q.eyeX ?? 5.2) - 2 * look * look, 11.3 * look + 1.3, 4.95, 8.2, K)
      end()
    }
    end()
  }
  const raised = eyes === 'wide' ? -9 : 0
  at(38, 19 + brow * 6 + raised, brow * 0.48 - 0.08)
  path('M-23 3Q-13 -9 20 -3L20 2Q-7 -3 -23 3Z', K, K, 1.9)
  end()
  at(67, 19 + brow * 5 + raised, -brow * 0.43 + 0.1)
  path('M-8 -3Q6 -8 18 0L-7 2Z', K, K, 1.7)
  end()
  path('M65 65Q116 79 179 66Q187 68 181 76Q134 97 41 93', O, K, 3.45)
  line('M179 69L174 72', 2.1)
  at(49, 117 + cheek, 0.1)
  if (mouth > 0) {
    oval(0, 3, 7 + mouth * 8, 3 + mouth * 14, K, K, 1.8, -0.25)
    if (mouth > 0.45) oval(-1, 3 + mouth * 9, 5 + mouth * 2, 2 + mouth * 2, R)
  } else {
    line(`M-19 ${-6 * smile}Q-4 ${12 * smile + 3} 13 0`, 3.3)
    if (smile > 0.45) line('M-22 -6L-16 -10', 2.7)
  }
  end()
  at(54, 95, q.whisker || 0)
  path('M0 4Q6 -5 17 0Q35 7 47 2Q34 19 2 10Q-30 23 -50 10Q-35 14 -17 2Q-6 -4 0 4Z', K)
  end()
  end()
}
export function actor(q) {
  const { x, y, d = 1, sy = 1, lean = 0, tilt = -0.11 } = q
  if (!q.far) q.far = pin(x, y, lean, 108, 5, d, sy).concat([1.05])
  if (!q.near) q.near = pin(x, y, lean, -91, 25, d, sy).concat([1.18])
  leg(q, 0)
  leg(q, 1)
  if (!q.frontFar) arm(q, false)
  at(x, y, 0, d, 1)
  c.rotate(lean)
  c.scale(1, sy)
  path(
    'M-40 -253Q31 -290 66 -242C80 -195 49 -143 76 -89C113 -18 71 24 10 27C-47 30 -102 15 -91 -62Q-85 -113 -40 -253Z',
    O,
    K,
    ink,
  )
  if (q.turn) faceOn()
  else head(q)
  if (!q.bare) hat(0, -252 + (q.hatY || 0), tilt)
  end()
  if (q.frontFar) arm(q, false)
  if (q.beforeHand) q.beforeHand()
  arm(q, true)
}
// Contact, recoil, pass, high point. Around the planted ankle the hip
// keeps travelling. The free toe folds back before the knee carries it.
export function walk(f, x0, start, dir = 1, stride = 92) {
  const n = Math.floor((f - start) / 12),
    r = f - start - 12 * n
  const x = x0 + dir * (n + r / 12) * stride,
    plant = x0 + dir * (n + 0.5) * stride
  const [bob, lean] = key(r, [
    [0, 0, 0.034],
    [2, 9, 0.073],
    [5, -2, 0.056],
    [8, -14, 0.011],
    [10, -9, 0.012],
    [12, 0, 0.034],
  ])
  const [p, h, a] = key(r, [
    [0, -1, 0, 0],
    [2, -0.92, -7, 0.48],
    [4, -0.73, -31, 0.94],
    [6, -0.37, -50, 0.67],
    [8, 0.25, -46, 0.1],
    [10, 0.81, -23, -0.26],
    [11, 0.96, -10, -0.21],
    [12, 1, 0, 0],
  ])
  const feet = [
    [plant, 564, 0],
    [plant + dir * p * stride, 564 + h, a],
  ]
  if (Math.abs(n) % 2) feet.reverse()
  const y = 469 + bob,
    k = cos((PI * (f - start - 1.5)) / 12)
  return {
    x,
    y,
    d: dir,
    feet,
    lean,
    f,
    look: -0.22,
    smile: 0.32,
    tilt: -0.13 + 0.033 * k,
    far: [x + dir * (56 - 100 * k), y + 17 - 57 * k * k, 1.33 + 0.81 * k],
    near: [x + dir * (-45 + 107 * k), y + 27 - 50 * k * k, 1.37 - 0.85 * k],
    knee: 0.64,
  }
}
