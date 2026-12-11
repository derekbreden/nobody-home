import {
  c,
  at,
  end,
  alpha,
  path,
  line,
  oval,
  dot,
  star,
  rect,
  poly,
  ticks,
  PI,
  TAU,
  K,
  B,
  O,
  W,
  R,
  Y,
  unit,
  clamp,
  mix,
  ramp,
  arc,
  hold,
  track,
  sin,
  cos,
  abs,
  min,
  max,
  floor,
  rng,
} from './ink.js'
import { street, backdrop } from './street.js'
import { pip, walk, glove } from './pip.js'
import { cookie, crumbs, parcel, smallBox, ruins } from './props.js'
import { title, glyph, say, note, burst } from './type.js'
import { tune, crunches, length } from './score.js'

const ground = 582,
  box = 650
const blink = (t, ...times) => 1 - times.reduce((v, s) => max(v, arc(t, s, s + 0.165) ** 0.7), 0)
const beat = (t, ...times) => times.reduce((v, s) => max(v, arc(t, s, s + 0.185)), 0)
const sing = (t, who) =>
  tune.reduce((v, [s, , d, i]) => (who === i ? max(v, hold(t, s - 0.06, s + d + 0.07, 0.112, 0.095)) : v), 0)
const fizz = (t, start, end) => hold(t, start, end) * (0.6 + 0.28 * sin(16 * t) + 0.1 * cos(7 * t))
const pop = (t, a, b) => track(t, a, 0, a + 0.124, 1.11, a + 0.21, 1, b - 0.115, 1, b, 0)
const active = (t, a, b) => t >= a && t < b
const pose = (t, props) => ({ lift: 1.8 * sin(t * 3.5), nod: 0.018 * sin(4 * t), ...props })
const reachLog = []
let record = false
export function measurePoses() {
  reachLog.length = 0
  record = true
  return reachLog
}
function actor(t, x, p) {
  if (record)
    p.reach = ({ d, near, limb }) => {
      if (d > (limb === 'leg' ? 146 : 152) + 0.001) reachLog.push([t, d, near, limb])
    }
  pip(t, x, ground, pose(t, p))
}
function view(x, y, s) {
  at(640, 360, 0, s)
  c.translate(-x, -y)
}
function iris(x, y, p, col = K) {
  if (p >= 1) return
  if (p <= 0) {
    rect(-1, -1, 1282, 722, col)
    return
  }
  const r = p * Math.hypot(max(x, 1280 - x), max(y, 720 - y))
  c.beginPath()
  c.rect(-2, -2, 1284, 724)
  c.moveTo(x + r, y)
  c.arc(x, y, r, 0, TAU, true)
  c.fillStyle = col
  c.fill('evenodd')
}
function melody(t, who, x, y, dir = 1, s = 1, from = 0, to = length) {
  for (const [a, pitch, d, id] of tune) {
    if (a < from || a >= to || id !== who || !active(t, a, a + d + 0.74)) continue
    const v = unit(t, a, a + d + 0.74)
    const h = (pitch - 72) * 5
    note(
      x + dir * (16 + 184 * v),
      y - 8 - h * 0.57 - 114 * v - 17 * sin(v * PI),
      s * pop(t, a, a + d + 0.74) * 0.94,
      sin(v * 5 + a) * 0.21,
      who ? B : K,
      d > 0.31,
    )
  }
}

export function opening(t) {
  backdrop('#18767b', '#217f80', 11)
  for (let i = 0; i < 14; i++) {
    let a = (i * TAU) / 14
    star(640 + sin(a) * 559, 366 + cos(a) * 302, 6 + 4 * sin(i + t * 3), i % 2 ? O : Y, 4, 0.23, 0.18)
  }
  at(640, 350, -0.09 + 0.04 * sin(2 * t))
  const split = track(t, 0.3, 0, 0.5, -6, 0.66, 31, 0.83, 20, 1.31, 20, 2.33, 37, 3.1, 15)
  for (let i of [-1, 1])
    cookie(i * (384 + split), 56 + 23 * i * sin(2.2 * t), 2.42, i, -i * 0.13 + sin(t * 4) * 0.06)
  note(-399, -100, 1.25, -0.26, O, true)
  note(380, -113, 1.45, 0.29, Y)
  end()
  title(355, 138, 1.24, t - 0.07)
}

export function poster(t = 1) {
  street(7)
  // The negative space at left is reserved for the lettering.
  at(0, 0)
  const wash = c.createLinearGradient(0, 0, 711, 0)
  wash.addColorStop(0, '#ffeacaef')
  wash.addColorStop(0.65, '#ffe8bee3')
  wash.addColorStop(1, '#ffe6b900')
  rect(0, 0, 720, 720, wash)
  end()
  title(72, 94, 1.12, 3)
  parcel(950, 589, { scale: 1.02, tilt: -0.036 })
  pip(t, 754, 587, {
    size: 1.16,
    mood: 'joy',
    lean: 0.11,
    nod: 0.18,
    gaze: [1, 0.69],
    near: [63, -190, -0.54, 'palm'],
    far: [128, -209, -0.57, 'fist'],
  })
  cookie(917, 304, 1.25, 0, -0.16)
  note(974, 209, 1.12, -0.17, K, true)
  note(1047, 154, 0.9, 0.21, B)
  ticks(1092, 332, 0.51, 40, K, -1.47)
}

function stumble(t) {
  const dist = 672 * unit(t, 3.5, 6.5)
  const travel = 110 * ramp(t, 3.36, 6.5)
  street(t, travel - 110)
  const hit = arc(t, 6.5, 6.76),
    air = arc(t, 6.5, 7.48)
  const x = 516 + dist - 672 + 110 - travel
  const a = track(
    t,
    6.5,
    0,
    6.79,
    0.49,
    7.05,
    0.31,
    7.37,
    -0.17,
    7.63,
    0.07,
    7.96,
    -0.038,
    8.65,
    0.06,
    9,
    -0.1,
    9.9,
    0,
    10.54,
    0.22,
    11.15,
    0.04,
    11.52,
    -0.05,
  )
  const q = track(t, 6.5, 0, 6.65, 1, 7.12, 1, 7.52, 0)
  const impact = 1 - ramp(t, 6.5, 6.69)
  const back = track(t, 6.5, -56, 6.94, -99, 7.48, -35)
  const flail = unit(t, 6.5, 7.42) * TAU
  const hat = track(t, 6.51, 0, 6.91, 62, 7.43, -17, 7.55, -8, 7.67, -16, 8.72, -16, 8.9, 22, 9.15, 0)
  const retort = fizz(t, 8.98, 9.85),
    sorry = hold(t, 10.18, 11.21)
  const talk = fizz(t, 7.78, 8.74)
  const foot = track(t, 6.5, 56, 7.41, 56, 7.63, 36)
  const bx = 630 + 110 - travel + 20 * ramp(t, 6.5, 6.83)
  parcel(bx, ground, { tilt: 0.067 * hit - 0.028 * arc(t, 6.76, 7.06), pulse: retort * 0.81 - hit * 0.6 })
  if (t < 6.5) {
    actor(t, x, {
      ...walk(dist),
      mood: t < 5.55 ? 'sing' : 'proud',
      gaze: [0.8, -0.35],
      blink: blink(t, 5.58),
      jaw: sing(t, 0) * 3,
    })
    melody(t, 0, x + 71, ground - 270, 1, 0.78, 3.5, 6)
  } else {
    const apology = hold(t, 10, 11.57, 0.28, 0.27)
    const shoo = hold(t, 7.68, 8.9, 0.22, 0.24)
    actor(t, x, {
      lean: a + 0.055 * impact,
      headDir: t >= 11.45 ? 0 : 1,
      lift: -16 * hit + 8 * air - 10 * arc(t, 7.25, 7.61) - 7 * sorry,
      hat,
      hatTilt: 0.24 * air - 0.04 * retort,
      feet: [
        [foot, -6 - 9 * arc(t, 7.41, 7.63)],
        [back, -6 - 82 * air, 0.85 * air],
      ],
      near: [
        -39 + 88 * impact + q * (-48 + 54 * cos(flail)) + 54 * shoo + 91 * apology,
        -123 + q * (-97 + 58 * sin(flail)) - 41 * shoo - 94 * apology,
        1.59 + q * 1.46 - 1.91 * apology - 1.45 * shoo,
        q > 0.22 || shoo > 0.32 ? 'palm' : 'fist',
        1,
      ],
      far: [
        73 - 112 * impact + 103 * q + 39 * shoo + 29 * apology,
        -124 - 95 * q - 76 * shoo - 47 * apology,
        0.9 - 1.25 * q - 1.4 * shoo - 0.7 * apology,
        q + shoo + apology > 0.1 ? 'palm' : 'fist',
      ],
      gaze: t < 6.65 ? [0.93, 0.16] : [0.85, 0.91],
      blink: blink(t, 6.52, 7.38, 8.75, 10.47, 11.3),
      mood: t < 7.68 ? 'shock' : talk ? 'talk' : t < 8.92 ? 'cross' : t < 10 ? 'what' : 'sorry',
      jaw: 4 * talk + 4 * sorry,
      nod: t < 7.5 ? -0.18 * air : t < 9 ? 0.23 : 0.19 + 0.097 * sorry,
      wind: 1.26 * air + 0.22,
    })
  }
  if (t >= 6.5 && t < 6.91) {
    const k = pop(t, 6.5, 6.91)
    star(635, 555, 65 * k, R, 10, 0.49, t)
    star(635, 555, 42 * k, Y, 9, 0.5, -t)
  }
  ticks(630, 545, unit(t, 6.52, 7.04), 54, R, -1.51, 5)
  say(741, 155, 603, 289, '#*&%!', pop(t, 7.73, 8.84), false, 1.02, -0.06)
  say(881, 257, 759, 353, '#*&%!', pop(t, 8.98, 9.94), true, 0.88, 0.04)
  say(759, 196, 666, 327, '~&..', pop(t, 10.11, 11.32), false, 0.85, 0.03)
  iris(290, 371, ramp(t, 3.17, 3.79))
}

function turn(t) {
  const d = 224 * unit(t, 11.58, 12.58)
  const x = 515 - d
  const s = hold(t, 12.84, 13.83)
  view(543, 359, 1.15)
  street(t)
  parcel(box, ground, { pulse: fizz(t, 12.87, 13.82) * 0.69 })
  const p = walk(d)
  const halt = ramp(t, 12.58, 12.93)
  actor(t, x, {
    ...p,
    dir: -1,
    mood: t < 12.84 ? 'mild' : 'what',
    hat: arc(t, 12.91, 13.4) * 22,
    feet: [p.feet[0], [-56, -6 - 39 * halt, 0.49 * halt]],
    lean: p.lean - 0.17 * halt,
    nod: -0.13 * s,
    gaze: [1, -0.1 - 0.43 * s],
    blink: blink(t, 12.18, 13.03),
    wind: 1 - 0.73 * halt,
  })
  say(788, 263, 770, 352, '~&..', pop(t, 12.81, 13.96), true, 0.79, -0.04)
  ticks(x + 51, 257, unit(t, 12.87, 13.47), 40, K, -0.23)
  end()
}

function scratch(t) {
  view(339, 291, 2.28)
  street(t)
  const k = hold(t, 14.05, 15.97, 0.38, 0.32),
    v = k * sin(15 * t)
  const turn = track(t, 13.98, -1, 14.23, 1, 15.76, 1, 16.04, -1)
  const sign = abs(turn) < 0.62 ? 0 : turn < 0 ? 1 : -1
  actor(t, 291, {
    dir: -1,
    headDir: sign,
    lean: 0.045,
    nod: -0.07 + v * 0.036,
    mood: t < 15.68 ? 'doubt' : 'mild',
    gaze: [0.94, 0.66],
    blink: blink(t, 14.05, 15.53, 15.91),
    hat: 10 * k + 3 * v,
    hatTilt: -0.11 * k,
    far: [
      66 + 10 * k + 55 * sin(k * PI),
      -127 - 185 * k + 5 * v,
      1.42 - 3.2 * k,
      k > 0.43 ? 'point' : 'fist',
    ],
  })
  if (k > 0.79)
    glove(
      291 - 66 - 10 * k - 55 * sin(k * PI),
      ground - 127 - 185 * k + 5 * v,
      -1.42 + 3.2 * k - PI,
      'point',
      1,
      -1,
    )
  const a = pop(t, 14.32, 15.82)
  if (a > 0.03) glyph('?', 413, 217, 1.75 * a, 0.14 + 0.062 * sin(t * 9), R)
  end()
}

function answer(t) {
  view(509, 358, 1.16)
  street(t)
  const d = 112 * unit(t, 17.67, 18.17),
    p = walk(112 + d)
  const stop = ramp(t, 18.17, 18.48),
    look = ramp(t, 18.64, 18.83)
  const x = 291 - d
  parcel(box, ground, { pulse: sing(t, 1) })
  actor(t, x, {
    ...p,
    dir: -1,
    headDir: look < 0.23 ? 1 : look > 0.77 ? -1 : 0,
    feet: [p.feet[0], p.feet[1]],
    lean: 0.02 - 0.13 * stop,
    mood: t < 18.18 ? 'sing' : 'shock',
    blink: blink(t, 16.41, 18.66),
    hat: arc(t, 18.19, 18.8) * 28,
    jaw: sing(t, 0) * 3,
    gaze: [0.91, look * 0.77],
    nod: 0.07 * look,
    wind: 1 - 0.84 * stop,
  })
  melody(t, 0, x - 68, 310, -1, 0.88, 16, 18)
  melody(t, 1, 759, 354, -1, 1.04, 18, 19)
  ticks(x + 34, 251, unit(t, 18.19, 18.68), 33, R, -0.3, 4)
  end()
}

function duet(t) {
  const z = 1.24 + 0.11 * ramp(t, 19.6, 24.88)
  view(549, 342, z)
  street(t)
  const voice = sing(t, 0),
    echo = sing(t, 1)
  const bow = hold(t, 19.7, 21.68, 0.35, 0.33) + hold(t, 22.55, 23.84, 0.27, 0.24)
  const k = sin(t * 10) * voice
  const joy = ramp(t, 21.72, 22.4)
  const arm = hold(t, 22.34, 24.6, 0.39, 0.32)
  parcel(box, ground, { pulse: echo * 1.23, tilt: -0.042 * echo })
  const d = 112 * unit(t, 19.6, 20.1),
    step = walk(112 + d)
  actor(t, 179 + d, {
    feet: step.feet,
    lean: 0.05 + 0.19 * bow - 0.057 * echo,
    lift: step.lift + 3 * sin(5 * t) + 7 * voice + 4 * echo,
    nod: 0.23 - 0.16 * voice,
    hat: 4 * echo,
    gaze: [0.96, 0.75],
    blink: blink(t, 19.91, 21.7, 22.58, 23.98),
    mood: bow > 0.32 ? 'sing' : joy > 0.4 ? 'beam' : 'what',
    jaw: voice * 4 + joy * 1.8,
    near: [-53 + 99 * arm, -122 - 76 * arm + 14 * k, 1.56 - arm * 2.18, arm > 0.4 ? 'point' : 'fist'],
    far: [78 + 67 * bow, -129 - 101 * bow - 21 * k, 0.88 - bow * 1.39, bow > 0.3 ? 'palm' : 'fist'],
  })
  melody(t, 0, 403, 305, 1, 1.03, 19.6, 24.8)
  melody(t, 1, 758, 356, -1, 1.06, 19.6, 24.8)
  end()
}

function dream(t) {
  // The voice in his head gets its own little stage and a curtain call.
  backdrop('#fcbb60', '#ffc875', 7)
  const bow = arc(t, 27.36, 28.31)
  for (let i = 0; i < 18; i++) {
    const a = (TAU * i) / 18
    dot(640 + 393 * cos(a), 350 + 258 * sin(a), 80 + 9 * sin(i + 3 * t), O)
  }
  oval(640, 350, 414, 272, O)
  const q = sing(t, 1),
    v = sing(t, 0)
  const jump = ramp(t, 25.78, 26.63),
    inAir = arc(t, 25.78, 26.63)
  const lid = ramp(t, 25.67, 25.91)
  const bounce = arc(t, 26.63, 26.95)
  const palmY = 401 + 9 * bounce
  pip(t, 427, 579, {
    mood: t < 26.61 ? 'sing' : 'beam',
    gaze: [0.97, 0.51 - inAir * 0.91],
    jaw: v * 4,
    lean: 0.11,
    nod: 0.11 - inAir * 0.25,
    blink: blink(t, 25.82, 27.54),
    far: [163, palmY - 579, -0.31, 'hidden'],
  })
  at(588, palmY)
  path('M-29 -9 Q-12 -21 4 -15 L62 -21 C76 -24 83 -11 67 -8 Q75 1 53 8 Q14 24 -25 13Z', W, K, 3.8)
  line('M30 -6L64 -8 M34 5L58 2', 2.5)
  path('M-33 -9L-16 -18L-9 16L-29 20Z', W, K, 3)
  end()
  parcel(755, 527, { scale: 0.72, pulse: 0.62 * arc(t, 25.6, 25.88) })
  if (lid > 0) {
    at(755, 392, -lid * 1.92, 0.72)
    path('M0 0L109 -3L147 -26L47 -24Z', '#f4c37b', K, 4)
    end()
    at(914, 387, lid * 1.76, 0.72)
    path('M0 0L-109 3L-72 -19L43 -22Z', '#f4c37b', K, 4)
    end()
  }
  if (t >= 25.78) {
    at(0, 0)
    if (t < 26.09) {
      c.beginPath()
      c.rect(0, 0, 1280, 382)
      c.clip()
    }
    const x = mix(850, 618, jump),
      y = mix(519, palmY - 17, jump) - 210 * inAir
    pip(t, x, y, {
      dir: -1,
      noShadow: true,
      size: 0.365,
      mood: t < 26.62 ? 'joy' : 'sing',
      lean: 0.06 + 0.56 * bow,
      nod: 0.11 * bow,
      gaze: [0.89, -0.17],
      blink: blink(t, 26.62, 27.68),
      lift: q * 6,
      hat: 17 * bow + 14 * inAir,
      wind: 0.43,
      near: [-115 + 145 * bow, -151 - 46 * bow, 2.88 - 3.52 * bow, 'palm', -1],
      far: [136 - 38 * bow, -217 + 71 * bow, -0.69 + bow, 'palm'],
      jaw: 5 * q,
    })
    end()
  }
  melody(t, 0, 518, 312, 1, 0.82, 25, 28)
  melody(t, 1, 575, 296, -1, 0.69, 25, 28)
  for (const [x, y] of [
    [863, 251],
    [531, 169],
    [987, 388],
    [661, 485],
  ])
    star(x, y, 12 + 5 * sin(t * 6 + x), R, 4, 0.27)
  iris(679, 374, min(ramp(t, 24.78, 25.06), 1 - ramp(t, 28.15, 28.47)), '#ffda89')
}

function present(t) {
  view(496, 338, 1.48)
  street(t)
  const start = 29.23,
    d = 224 * unit(t, start, 30.23),
    x = 291 + d
  const think = arc(t, 28.77, 29.41)
  const f = walk(d)
  const grab = ramp(t, 30.18, 30.52)
  const pull = ramp(t, 30.55, 31.17)
  const hand = [
    mix(f.near[0], -32 + 100 * pull, grab),
    mix(f.near[1], -156 - 52 * pull, grab),
    mix(f.near[2], -0.91 * pull, grab),
    'fist',
  ]
  parcel(box, ground)
  actor(t, x, {
    ...f,
    lean: 0.08 + 0.14 * arc(t, 30.2, 31.05),
    lift: f.lift + think * 7,
    wind: 0.37,
    mood: t < 29.1 ? 'joy' : t < 29.4 ? 'idea' : 'proud',
    gaze: [1, 0.8],
    blink: blink(t, 29.09, 30.37),
    nod: 0.16,
    near: hand,
  })
  if (pull > 0.03) {
    const s = ramp(t, 30.55, 30.76)
    cookie(x + hand[0] + 36 * s, ground + hand[1] - 12 * s, 0.93 * s, 0, 0.63 * (1 - pull))
    glove(x + hand[0], ground + hand[1], hand[2])
    ticks(x + hand[0] + 57, ground + hand[1] - 28, unit(t, 31.02, 31.5), 38, R, -1.04, 4)
  }
  if (think > 0.02) glyph('!', 422, 190, 1.35 * think, 0.18, R)
  end()
  iris(471, 345, ramp(t, 28.46, 28.81), '#ffda89')
}

function breakBread(t) {
  backdrop('#166872', '#1c7479', 2)
  const pull = track(
    t,
    31.42,
    0.8,
    31.94,
    0,
    32.41,
    0,
    32.68,
    -0.12,
    32.85,
    1.22,
    33.24,
    0.82,
    33.94,
    1,
    34.41,
    1.55,
  )
  const broken = t >= 32.71
  const strain = hold(t, 32, 32.73) * sin(t * 21)
  const fall = unit(t, 33.82, 34.45)
  at(640, 354 + 11 * sin(t * 5) + 322 * fall * fall, 0.025 * strain, 3.78)
  const moveHalf = (side) => {
    const offset = !broken && side < 0 ? min(0, pull) : pull
    at(
      side * offset * 51,
      abs(offset) * 3 + side * 8 * sin(5 * t) * max(0, offset),
      side * (-0.15 * offset + 0.024 * strain),
    )
  }
  for (const side of [-1, 1]) {
    moveHalf(side)
    at(0, 0, 0, -side, 1)
    path('M-245 -3 L-63 -12 L-58 22 L-245 58Z', B, K, 4)
    path('M-74 -19L-58 -18L-58 23L-74 25Z', O, K, 3)
    dot(-84, 8, 3.2, Y)
    path('M-65 -9 C-59 -17 -49 -36 -37 -30 Q-18 -27 -24 7 Q-25 34 -62 21Z', W, K, 3.5)
    end()
    if (broken) cookie(0, 0, 1, side)
    end()
  }
  if (!broken) cookie(0, 0)
  for (const side of [-1, 1]) {
    moveHalf(side)
    c.scale(-side, 1)
    path(
      'M-62 -10 Q-51 -27 -35 -21 L-21 -11 Q-16 0 -31 1 L-44 -3 C-26 0 -27 9 -34 11 Q-26 25 -48 24 Q-57 24 -64 17',
      W,
      K,
      3.3,
    )
    line('M-46 8L-35 11 M-57 -12L-52 -16', 2, K)
    end()
  }
  crumbs(0, -1, unit(t, 32.71, 33.34), 0.83, 24)
  ticks(0, -26, unit(t, 32.7, 33.13), 35, Y, -1.6, 5)
  ticks(0, 17, unit(t, 32.7, 33.13), 32, Y, 1.57, 3)
  end()
}

// Insert shots use the same forearm length. The elbow leads the retreat.
function sleeve(x, y, a, bend = 0.55, col = B) {
  const wx = x - 18 * cos(a),
    wy = y - 18 * sin(a)
  const ex = wx - 76 * cos(bend),
    ey = wy + 76 * sin(bend)
  const d = [ex - 71, ey - 26, ex, ey, wx, wy]
  poly(d, null, K, 36, false)
  poly(d, null, col, 29, false)
  dot(wx - 13, wy + 17, 3, Y)
}

function knock(t) {
  view(690, 454, 3.66)
  street(t)
  const rap = beat(t, 34.85, 35.1)
  const reply = beat(t, 35.62, 35.86)
  const offer = ramp(t, 36.12, 36.72)
  const open = ramp(t, 35.95, 36.32) * (1 - ramp(t, 37.91, 38.1))
  const push = track(t, 36.48, 0, 37.07, 0.62, 37.21, 0.5, 37.53, 0.5, 37.78, 1)
  const kick = track(
    t,
    34.4,
    0,
    34.69,
    0.79,
    34.8,
    0.69,
    34.93,
    1,
    35.04,
    0.79,
    35.18,
    1,
    35.39,
    0.86,
    35.7,
    0.69,
    36.14,
    0,
  )
  parcel(box, ground, { open, pulse: reply * 0.28, tilt: 0.013 * rap })
  if (t < 36.24) {
    const x = 449 + 180 * kick,
      y = 451 + 53 * (1 - kick)
    sleeve(x, y, -0.25, 0.91 - 0.38 * kick)
    glove(x, y, -0.25)
    ticks(646, 441, unit(t, 34.92, 35.14), 20, R, -1.78)
    ticks(646, 441, unit(t, 35.17, 35.41), 20, R, -1.78)
    for (let a of [35.63, 35.88]) ticks(681, 435, unit(t, a, a + 0.31), 26, K, -2.14)
  }
  if (t >= 36.12) {
    const x = mix(439, 673, offer) + 76 * push,
      y = 471 + 7 * offer - 13 * push
    const exit = 228 * ramp(t, 37.81, 38.26)
    // The half turns edge-on and passes behind the front lip of the slot.
    at(x, y, 0, 1, 1 - 0.59 * ramp(t, 36.55, 37.07))
    const p = 1 - ramp(t, 37.58, 37.86)
    if (p > 0) {
      at(0, 0)
      c.beginPath()
      c.rect(-52, -56, 102 * p, 112)
      c.clip()
      cookie(-6, 0, 0.89, 1, -1.57)
      end()
    }
    end()
    const hx = x - 39 - 19 * push - exit,
      hy = y + 17 + exit * 0.21
    sleeve(hx, hy, -0.26, 0.36 - 0.17 * push)
    glove(hx, hy, -0.26, push > 0.45 ? 'point' : 'fist')
    ticks(743, 448, unit(t, 37.72, 38.07), 26, R, -1.32)
  }
  end()
}

function crunch(t) {
  for (const [i, a] of crunches.entries()) {
    if (t < a || t >= a + 0.86) continue
    const k = pop(t, a, a + (i > 4 ? 0.58 : 0.84))
    const v = unit(t, a, a + 0.84)
    const spread = i > 4 ? 69 * sin(i * 77) : 0
    burst(
      776 + spread + 52 * v,
      318 - v * 92,
      k,
      -0.17 + 0.38 * v + (i % 3) * 0.06,
      1 + (i % 3),
      i > 4 ? 0.8 : 1.02,
    )
  }
}

function preempt(t) {
  const zoom =
    1.31 + 0.17 * ramp(t, 39.67, 41.2) + 0.24 * ramp(t, 42.51, 44.31) - 0.38 * ramp(t, 46.29, 47.19)
  view(649, 349 - 32 * ramp(t, 42.51, 44.31) + 32 * ramp(t, 46.29, 47.19), zoom)
  street(t)
  const x = 515
  const raise = track(
    t,
    38.26,
    0,
    39.5,
    0.12,
    39.84,
    0.02,
    40.64,
    0.84,
    41.13,
    0.93,
    41.34,
    0.7,
    41.83,
    0.29,
    42.56,
    0.28,
    43.06,
    0.34,
    43.36,
    0.19,
    43.86,
    0.85,
    44.08,
    0.12,
    44.37,
    0.22,
    44.94,
    0.18,
    45.35,
    0.05,
    45.93,
    0.12,
    46.4,
    0.08,
    47.06,
    0,
  )
  const fake = arc(t, 43.76, 44.14)
  const hide = hold(t, 46.59, 49.78, 0.54, 0.4)
  const jolt = arc(t, 41.22, 41.84) + arc(t, 43.95, 44.42) + arc(t, 45.12, 45.61)
  const sigh = hold(t, 38.91, 40.54, 0.32, 0.37)
  const danger = ramp(t, 46.16, 47.4)
  const lean = 0.035 - 0.116 * raise - 0.126 * jolt + 0.15 * danger
  const u = mix(92 + 8 * raise, -109, hide),
    v = mix(-165 - 77 * raise, -134, hide) + fake * 14
  const rot = mix(-0.65, -1.31, raise) + hide * 3.41
  const chat = crunches.reduce((v, a) => max(v, arc(t, a, a + 0.195)), 0)
  const glance = hold(t, 42.02, 42.63) + hold(t, 43.19, 43.88) + hold(t, 44.63, 45.11)
  const eye = t < 39.35 ? [0.9, 0.76] : t < 41.26 ? [0.51, 0.97] : [1 - 0.57 * glance, 0.63 + 0.37 * glance]
  parcel(box, ground, { pulse: chat * 1.12, tilt: 0.032 * chat })
  actor(t, x, {
    lean,
    nod: 0.24 - 0.38 * raise + 0.16 * danger,
    hat: 21 * jolt,
    hatTilt: 0.14 * danger,
    mood:
      t < 39.65
        ? 'beam'
        : t < 41.26
          ? 'yum'
          : t < 41.8
            ? 'shock'
            : t < 43.64
              ? 'doubt'
              : t < 44
                ? 'yum'
                : t < 45.14
                  ? 'cross'
                  : t < 45.69
                    ? 'what'
                    : t < 47.32
                      ? 'cross'
                      : 'shock',
    gaze: eye,
    jaw: raise > 0.56 ? (12 * (raise - 0.55)) / 0.45 : danger * 2.6,
    blink: blink(t, 39.37, 40.83, 41.3, 42.76, 44.03, 46.37, 48.34),
    lift: 2 * sin(t * 4.3) + 8 * jolt + 6 * sigh,
    wind: 0.28 + 0.43 * hide,
    near: [u - 25, v + 17, rot, 'fist', 1],
    far: [84 + 42 * danger, -137 - 66 * danger, 0.89 - 1.21 * danger, danger > 0.4 ? 'palm' : 'fist'],
  })
  cookie(x + u, ground + v, 0.9, -1, -0.18 - raise * 0.31 + hide * 0.43)
  glove(x + u - 25, ground + v + 17, rot)
  crunch(t)
  if (t > 41.35 && t < 42.8) glyph('?', 651, 211, 1.16 * pop(t, 41.39, 42.78), -0.19, R)
  if (t > 47.09) say(946, 245, 892, 369, '%*&~!', pop(t, 47.16, 49.5), true, 0.73 + 0.03 * sin(t * 25), 0.12)
  end()
}

function tear(t) {
  view(751, 429, 2.22 - 0.42 * ramp(t, 51.21, 52.7))
  street(t)
  const p = ramp(t, 51.16, 51.64)
  const grip = track(t, 49.5, 0, 49.97, 0.85, 50.22, 1, 50.44, 1, 50.66, 0.89, 50.88, 1, 51.12, 0.91, 51.3, 1)
  const tension = hold(t, 50.1, 51.27) * sin(44 * t)
  const fly = ramp(t, 51.22, 51.69)
  if (t < 51.16) {
    parcel(box - 4 * tension, ground, { open: grip, pulse: 0.26 * abs(sin(t * 17)) })
    crunch(t)
  } else {
    ruins(box, ground, t, { rip: p, voice: 0.76 })
    crumbs(741, 459, unit(t, 51.13, 51.99), 1.45, 35)
    ticks(723, 446, unit(t, 51.18, 51.73), 78, Y, -1.82, 6)
  }
  for (const dir of [1, -1]) {
    const x = 747 + dir * (43 + 145 * p) + 2 * tension - (1 - grip) * 360 - 67 * fly
    const y = 467 + dir * 9 + (1 - grip) * 155 + p * 94 + 190 * fly
    const a = dir > 0 ? -0.63 : -0.21
    const col = dir > 0 ? '#115360' : B
    const length = dir > 0 ? 1.23 : 1.08
    const ex = x - 77 * cos(length),
      ey = y + 77 * sin(length)
    const d = [ex - 60, ey + 59, ex, ey, x - 15, y + 11]
    poly(d, null, K, 38, false)
    poly(d, null, col, 31, false)
    glove(x, y, a + p * 0.68, 'fist', 1.18)
  }
  end()
}

function machineChat(t, off = 0) {
  if (off >= 1) return
  const phrases = ['#*~!', '~&%.', '&$%!', '*#~?', '!!!']
  for (let i = 0; i < 3; i++) {
    const a = (t - 51.65) * 1.53 - i * 0.68
    if (a < 0) continue
    const u = a % 2.04,
      k = hold(u, 0, 1.91, 0.17, 0.29) * (1 - off)
    const s = 0.61 + 0.08 * i
    const x = 883 + 24 * i + u * 19,
      y = 439 - i * 27 - u * 79
    say(x, y, x - 38, y + 57, phrases[(floor(a / 2.04) + i) % phrases.length], k, true, s, (i - 1) * 0.17)
  }
}

function talking(t) {
  return fizz(t, 51.86, 54.63) + fizz(t, 55.81, 60.25) + fizz(t, 61.82, 63.245)
}

function match(t) {
  const z = 2.39 + 0.64 * ramp(t, 52.66, 54.03)
  view(766, 453, z)
  street(t)
  ruins(box, ground, t, { rip: 1, voice: talking(t) })
  if (talking(t)) ticks(840, 522, ((t - 52.66) * 3) % 1, 21, K, -0.1)
  const p = track(t, 53.25, 0, 54, 0.72, 54.31, 0.68, 54.86, 1, 55.83, 1, 56.65, 0)
  if (p > 0) {
    const x = mix(463, 738, p),
      y = 421 + 61 * (1 - p) - 44 * sin(p * PI)
    const a = -0.58 * (1 - p)
    sleeve(x - 37, y + 18, -0.3, 0.23)
    cookie(x, y, 0.93, -1, a)
    glove(x - 37, y + 18, -0.3, 'fist', 0.9)
    ticks(738, 381, unit(t, 54.78, 55.25), 20, R, -1.55, 3)
  }
  end()
}

function heart(t) {
  const down = ramp(t, 57.03, 58.44),
    breath = arc(t, 58.11, 59.73)
  view(548, 286, 2.41 + 0.21 * ramp(t, 56.53, 59.33))
  street(t)
  actor(t, 515, {
    mood: t < 57.22 ? 'what' : 'sad',
    gaze: [0.96 - down * 0.54, 0.42 + down * 0.56],
    nod: down * 0.32 + 0.054 * breath,
    hat: -8 * down,
    hatTilt: 0.09 * down,
    lean: 0.015,
    blink: blink(t, 57.11, 57.57, 59.37),
    lift: -9 * down - 7 * breath,
    near: [36, -160 - 38 * (1 - down), -0.81],
  })
  cookie(589, ground - 182 - 38 * (1 - down), 0.92, -1, -0.31)
  glove(551, ground - 160 - 38 * (1 - down), -0.81)
  for (let i = 0; i < 3; i++) {
    const a = t - 56.58 - 0.41 * i
    if (a > 0)
      say(
        758 + sin(a * 4) * 19,
        213 + i * 63,
        833,
        402,
        ['#&~!', '*%?.', '&!%'][i],
        pop(t, 56.58 + 0.41 * i, 60.04),
        true,
        0.79,
        -0.12 + i * 0.1,
      )
  }
  end()
}

function heap(t, reply) {
  const rand = rng(9184)
  for (let j = 0; j <= 20; j++) {
    const count = j === 20 ? 0 : Math.ceil(14.5 * (1 - j / 20))
    for (let i = -count; i <= count; i++) {
      const top = j === 20
      const x = -1570 + i * 105 + (top ? 0 : 32 * sin(2 * j) + 13 * (rand() - 0.5))
      const y = ground - 86 * j + (top ? 0 : rand() * 10)
      const a = top ? -0.062 * (1 + reply) : 0.24 * (rand() - 0.5)
      smallBox(x, y, 1.17 + (top ? 0.13 * reply : rand() * 0.12), a, floor(rand() * 5))
    }
  }
  for (let i = 0; i < 58; i++) {
    let u = rand(),
      x = -3100 + u * 3030
    smallBox(x, ground + 40 + rand() * 62, 1.01 + rand() * 0.46, (rand() - 0.5) * 0.66, floor(rand() * 5))
  }
}

function finale(t) {
  const v = unit(t, 68.38, 73.66)
  const pull = ramp(t, 68.38, 73.66)
  const z = 1.4 * (0.245 / 1.4) ** pull
  const px = mix(430, 1040, pull),
    py = mix(664, 590, pull)
  const env = max(1, z)
  at(clamp(px - 515 * env, 1280 * (1 - env), 0), py - ground * env, 0, env)
  street(t)
  end()
  at(px, py, 0, z)
  c.translate(-515, -ground)
  const reply = sing(t, 2)
  if (v > 0.03) heap(t, reply)
  const press = ramp(t, 63.08, 63.31)
  const off = ramp(t, 63.24, 63.36)
  const reach = hold(t, 62.32, 64.04, 0.65, 0.54)
  const relief = hold(t, 63.67, 66.51, 0.51, 0.6)
  const voice = sing(t, 0)
  const sag = ramp(t, 64.12, 64.85)
  const lean = 0.1 + 0.32 * reach - 0.14 * relief
  const stretch = sin(t * 4) * 1.8
  const cy = -153 + 16 * sag - 14 * voice
  const palmX = 85 - 22 * reach
  const armX = mix(70, 155 - 32 * cos(-1.08 + 2.02 * press), reach)
  const armY = mix(-135, -96 + 32 * sin(-1.08 + 2.02 * press), reach)
  // The camera, body and lever all move independently. The glove is in the
  // same world space as the switch for the entire contact part of the throw.
  ruins(box, ground, t, { rip: 1, off, voice: talking(t), press })
  actor(t, 515, {
    lean,
    nod: 0.23 + 0.14 * reach - 0.27 * voice + 0.08 * sag - 0.31 * relief,
    wind: 0.16,
    mood:
      t < 60.5
        ? 'sad'
        : t < 61.87
          ? 'sing'
          : t < 63.46
            ? 'cross'
            : t < 66.36
              ? 'relief'
              : t < 68.3
                ? 'sing'
                : 'mild',
    gaze: t < 62.46 ? [0.95, 0.77] : t < 63.8 ? [0.9, 1] : [0.62, 0.63],
    blink: blink(t, 60.49, 62.01, 63.31, 65.99, 68.58, 71.4) * (1 - relief),
    lift: stretch + 11 * arc(t, 63.41, 64.37) - 7 * sag - 21 * reach,
    hat: -4 * sag + 3 * voice,
    near: [palmX - 30, cy + 15, -0.57],
    far: [armX, armY, 0.48, 'fist'],
    jaw: 3 * voice,
  })
  cookie(515 + palmX, ground + cy, 0.92, -1, -0.32)
  glove(515 + palmX - 30, ground + cy + 15, -0.57)
  if (reach > 0) glove(515 + armX, ground + armY, 0.48)
  machineChat(t, max(off, hold(t, 60.14, 61.93)))
  melody(t, 0, 611, 323, 1, 0.83, 60, 69)
  ticks(651, 515, unit(t, 63.25, 63.65), 30, R, -0.48)
  if (t > 64 && t < 65.25) {
    const u = unit(t, 64, 65.25)
    at(577 + 94 * u, 311 - 34 * u, 0, 0.5 + u)
    alpha(arc(t, 64, 65.25))
    line('M0 0 Q42 3 34 -12 Q26 -23 17 -10 M1 7 Q30 24 26 11', 3, W)
    end()
  }
  end()
  const tx = px + (-1570 - 515) * z,
    ty = py - (86 * 20 + 85) * z
  if (t > 74.14) {
    const q = pop(t, 74.21, 75.93)
    ticks(tx, ty, unit(t, 74.26, 74.98), 25, K, -1.46, 5)
    note(tx + 32 + 38 * unit(t, 74.23, 75.82), ty - 22 - 37 * unit(t, 74.23, 75.82), q * 0.83, 0.1, K, true)
    note(
      tx + 95 + 24 * unit(t, 74.64, 75.93),
      ty - 8 - 42 * unit(t, 74.64, 75.93),
      pop(t, 74.64, 75.93) * 0.76,
      0.17,
      B,
    )
  }
  iris(tx, ty + 9, track(t, 75.54, 1, 76.37, 0.052, 76.58, 0.052, 76.82, 0))
}

export const cuts = [
  [0, opening],
  [3.17, stumble],
  [11.58, turn],
  [13.98, scratch],
  [16.05, answer],
  [19.6, duet],
  [24.78, dream],
  [28.47, present],
  [31.42, breakBread],
  [34.4, knock],
  [38.26, preempt],
  [49.5, tear],
  [52.66, match],
  [56.58, heart],
  [60, finale],
]
export function expose(time) {
  const [start, draw] = cuts.findLast(([s]) => s <= time)
  at(0, 0)
  draw(time)
  if (start === 0) iris(640, 362, 1 - ramp(time, 2.93, 3.17))
  end()
}
