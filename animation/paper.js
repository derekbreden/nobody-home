import { at, end, c, K, O, line, path, dot, poly, clip, ticks, PI, sin, cos, unit, mix } from './ink.js'
import { actor, hand } from './quill.js'
import { street } from './street.js'
import { carton, pencil } from './props.js'
import { key, val, between, flight } from './motion.js'
import { glyph } from './type.js'
import { beats as t } from './score.js'

const pink = '#d32468',
  blue = '#194ca5',
  paper = '#fff9e6'
const ring = (x, y, r) =>
  Array.from({ length: 21 }, (_, i) => [
    x + r * cos(-PI * 0.5 + (PI * i) / 10) + 0.39 * sin(i),
    y + r * 0.94 * sin(-PI * 0.5 + (PI * i) / 10) + 0.56 * cos(i * 4),
  ])
const [boxStart, boxEnd] = t.boxInInk,
  [manStart, manEnd] = t.personInInk,
  [queryStart, queryEnd] = t.queryInInk
const box = [
  [
    boxStart,
    450,
    [
      [-93, -132],
      [-71, -108],
      [-42, -125],
    ],
  ],
  [
    451,
    476,
    [
      [-71, -108],
      [-70, -69],
      [-68, -25],
      [-8, -24],
      [66, -27],
      [69, -78],
      [68, -110],
    ],
  ],
  [
    477,
    boxEnd,
    [
      [42, -128],
      [68, -110],
      [93, -135],
    ],
  ],
]
const figure = [
  [
    manStart,
    502,
    ring(26, -84, 14.5)
      .reverse()
      .map(([x, y]) => [x, -168 - y]),
  ],
  [
    503,
    507,
    [
      [26, -69],
      [25, -50],
    ],
  ],
  [
    508,
    513,
    [
      [39, -34],
      [25, -50],
      [11, -35],
    ],
  ],
  [
    515,
    521,
    [
      [8, -52],
      [25, -64],
      [46, -56],
    ],
  ],
  [
    522,
    523,
    [
      [20, -87],
      [20, -85],
    ],
  ],
  [
    524,
    525,
    [
      [32, -87],
      [32, -85],
    ],
  ],
  [
    526,
    manEnd,
    [
      [21, -78],
      [26, -80],
      [32, -78],
    ],
  ],
]
const query = [
  [
    queryStart,
    545,
    [
      [14, -175],
      [17, -182],
      [26, -186],
      [37, -184],
      [43, -177],
      [41, -168],
      [28, -157],
      [28, -150],
    ],
  ],
  [
    547,
    queryEnd,
    [
      [28, -139],
      [28, -137],
    ],
  ],
]
const rails = [
  [
    t.ladderRails[0],
    t.ladderRails[1],
    [
      [-29, -33],
      [-50, -87],
      [-73, -144],
    ],
  ],
  [
    t.ladderRails[2],
    t.ladderRails[3],
    [
      [-44, -144],
      [-22, -92],
      [0, -33],
    ],
  ],
  ...t.ladderRungs.map((start, i) => [
    start,
    start + 3,
    [
      [-35 - 9 * i, -48 - 21 * i],
      [-6 - 9 * i, -49 - 21 * i],
    ],
  ]),
]
const all = [...box, ...figure, ...query, ...rails]
function trace(pts, p = 1, draw = false, w = 3.75, col = blue) {
  let n = 0
  const dist = pts.map(([x, y], i) => {
    if (i) n += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1])
    return n
  })
  const i = Math.max(
    1,
    dist.findIndex((d) => d >= p * n),
  )
  const u = (p * n - dist[i - 1]) / (dist[i] - dist[i - 1])
  const tip = pts[i].map((v, k) => mix(pts[i - 1][k], v, u))
  if (draw) {
    poly([...pts.slice(0, i).flat(), ...tip], null, col, w, false)
    if (p > 0.03) dot(...tip, w / 2, col)
  }
  return tip
}
function strokes(f, list, width) {
  for (const [a, b, points] of list) {
    if (f >= a) trace(points, unit(f, a, b), true, width)
  }
}
function tipAt(f) {
  let prev
  for (const [a, b, pts] of all) {
    if (f < a) {
      let start = prev ? prev[1] : a - 12
      const last = prev ? prev[2].at(-1) : [-174, -72]
      if (a === 666) {
        start = 653
        last[0] = -174
        last[1] = -107
      }
      return flight(f, start, a, last, pts[0], Math.min(13, (a - start) * 1.4))
    }
    if (f <= b) return trace(pts, unit(f, a, b))
    prev = [a, b, pts.map((v) => v.slice())]
    if (b === 548 && f < 600) return flight(f, 548, 563, pts.at(-1), [-193, -170], 38)
  }
  return flight(f, 724, 735, rails.at(-1)[2].at(-1), [-185, -76], 21)
}
// The little man's face and his maker's first three strokes stay in register.
export function fellow(x, y, s = 1, pose = 'wave', col = pink) {
  at(x, y, 0, s)
  const jump = pose === 'jump',
    champ = pose === 'champ'
  trace(ring(0, 0, 14.5), 1, true, 3.45, col)
  line('M-6 -4L-6 -1M5 -4L5 -1M-6 4Q0 11 6 4M0 14L-1 34', 3.6, col)
  line(
    jump
      ? 'M-20 27L-1 20 22 10M-20 26L-26 22M-1 34L-14 39 -22 35M-1 34L4 46 1 48'
      : champ
        ? 'M-22 0L-2 21 20 1M-17 48L-2 33 15 47'
        : 'M-19 29L-1 20 18 15 22 -3M-15 49L-1 34 13 50',
    3.85,
    col,
  )
  if (!champ) {
    line(
      jump ? 'M-23 -14L-29 -19 M-17 -20L-19 -26 M9 -21L14 -27' : 'M29 -3L36 -7 M30 3L39 4 M27 -10L29 -15',
      2.65,
      col,
    )
  }
  end()
}
export function palmInk() {
  line(
    'M-91 -63Q-67 -65 -52 -82Q-34 -102 -29 -90Q-26 -84 -37 -72Q-7 -70 23 -77L63 -89Q79 -94 75 -82Q93 -83 83 -72Q91 -62 63 -50Q40 -38 -1 -33Q-35 -28 -58 -37L-86 -28M75 -82L43 -67M83 -72Q65 -61 48 -58M-37 -72L-52 -64',
    3.7,
    blue,
  )
}
export function drawing(f, phase) {
  if (phase === 'land') {
    palmInk()
    fellow(4, -142, 1.31, 'champ')
    line('M-39 -154L-57 -165M-24 -169L-30 -188M6 -176L9 -200 M32 -170L46 -186 M49 -149L69 -158', 4, pink)
    return
  }
  if (phase === 'blank') return
  strokes(f, box, 4.2)
  if (phase === 'ask') {
    strokes(f, figure, 3.45)
    strokes(f, query, 5.2)
  } else {
    strokes(f, rails, 3.6)
    if (phase === 'wave') {
      fellow(26, -84, 1)
      glyph('!', 26, -163, 1.01, 0.115, pink)
    } else {
      fellow(-64, -188, 0.925, 'jump')
      line('M-50 -157L-44 -152 M-54 -153L-54 -148 M-59 -157L-63 -151', 2.2, pink)
    }
  }
}
export function sheet(f, phase) {
  path(
    'M-104 7L-107 -224 -93 -221 -81 -225 -64 -222 -48 -225 -32 -223 -14 -225 5 -223 21 -226 35 -223 54 -225 77 -223 90 -226 105 -224 105 7Z',
    paper,
    K,
    2.6,
  )
  line('M-99 -5L-101 -216 M98 -5L99 -216', 1.15, '#e3c6ae')
  drawing(f, phase)
}
export function feed(f, x, y, s = 1, phase) {
  const rise = val(
    f,
    [371, 0],
    [373, 16],
    [378, 168],
    [381, 220],
    [385, 225],
    [564, 225],
    [566, 211],
    [571, 19],
    [573, 0],
    [587, 0],
    [589, 19],
    [596, 210],
    [599, 225],
    [733, 225],
    [735, 203],
    [740, 17],
    [742, 0],
    [756, 0],
    [758, 16],
    [765, 206],
    [768, 225],
    [910, 225],
    [916, 0],
  )
  if (!rise) return
  at(x, y, -0.017, s)
  clip('M-240 -310L240 -310 240 1 -240 1Z')
  c.translate(0, 225 - rise)
  const flex = val(
    f,
    [372, -0.02],
    [380, -0.055],
    [384, 0.043],
    [388, -0.019],
    [393, 0],
    [564, 0],
    [569, 0.051],
    [588, -0.025],
    [597, -0.052],
    [601, 0.043],
    [606, -0.015],
    [611, 0],
    [733, 0],
    [740, 0.04],
    [757, -0.05],
    [766, -0.061],
    [771, 0.04],
    [776, -0.015],
    [781, 0],
  )
  c.transform(1, 0, flex, 1, 0, 0)
  sheet(f, phase || (f < 580 ? 'ask' : f < 748 ? 'wave' : 'top'))
  end()
}
function writing(f) {
  const [x, y] = tipAt(f)
  const a =
    val(
      f,
      [431, 2.14],
      [441, 2.31],
      [451, 2.57],
      [465, 2.69],
      [478, 2.51],
      [491, 2.66],
      [511, 2.58],
      [531, 2.68],
      [546, 2.55],
      [558, 2.27],
      [657, 2.23],
      [666, 2.74],
      [678, 2.42],
      [694, 2.8],
      [710, 2.68],
      [724, 2.51],
      [733, 2.37],
    ) +
    0.032 * sin(f * 1.05)
  const px = x + 96 * cos(a),
    py = y + 96 * sin(a)
  const d = `M${px} ${py} Q${px - 40} ${py + 55} ${px - 208} ${py + 129}`
  line(d, 22, K)
  line(d, 17, O)
  pencil(x, y, a, 1.02)
  hand(px, py, -0.52, 'grip', 1.05)
}
export function insert(f) {
  at(629, 609, 0, 2.32)
  c.translate(-820, -340)
  street()
  carton()
  feed(f, 820, 340)
  at(820, 340, -0.017)
  if (between(f, 432, 565) || between(f, 653, 736)) writing(f)
  if (between(f, 601, 615) || between(f, 771, 785)) {
    const p = unit(f, f < 700 ? 600 : 770, f < 700 ? 616 : 786)
    ticks(-97, -168, p, 36, K, -2.68)
    ticks(110, -172, p, 37, O, -0.36)
  }
  end()
  end()
}
export function delighted(f) {
  at(558, 415, 0, 1.605)
  c.translate(-496, -320)
  street()
  carton()
  feed(f, 820, 340)
  const [x, y, lean, sy] = key(f, [
    [618, 456, 479, 0.205, 0.98],
    [625, 456, 479, 0.205, 0.98],
    [628, 445, 490, 0.095, 0.93],
    [632, 438, 446, -0.062, 1.03],
    [637, 445, 469, 0.053, 1],
    [644, 451, 473, 0.115, 1],
    [649, 442, 478, 0.035, 0.97],
    [655, 473, 463, 0.193, 1],
  ])
  const [a, b, turn] = key(f, [
    [618, 557, 413, -0.67],
    [626, 557, 413, -0.67],
    [630, 501, 424, -0.41],
    [634, 494, 360, -0.79],
    [643, 506, 387, -0.61],
    [649, 470, 417, -0.5],
    [655, 605, 354, -0.36],
  ])
  const q = {
    x,
    y,
    lean,
    sy,
    f,
    pencil: false,
    tilt: -0.21,
    look: -0.24,
    eyes: between(f, 626, 631) ? 'closed' : 'wide',
    mouth: between(f, 632, 640) ? 0.74 : 0,
    smile: f > 629 ? 1 : 0,
    feet: [
      [500, 564],
      [394, 564],
    ],
    near: [a, b, turn, 'grip'],
    far: [x + 99, y - 38, 0.98],
    beforeHand: () => {
      let r = turn + 2.94
      pencil(a - 83 * cos(r), b - 83 * sin(r), r, 0.89)
    },
  }
  actor(q)
  if (between(f, 630, 643)) ticks(x + 66, y - 283, unit(f, 630, 643), 53, K, -0.52)
  end()
}
