import { at, end, c, K, W, line, path, ticks, sin, unit } from './ink.js'
import { actor } from './quill.js'
import { street, shadow } from './street.js'
import { carton } from './props.js'
import { key, val, accent, between } from './motion.js'
import { sheet } from './paper.js'
import { floorPencil } from './catch.js'
import { beats as t } from './score.js'

// Positive rotation puts a corner below the wrist. The trailing corner follows
// each stroke late, and sags towards gravity as the wrist stops.
function shake(f) {
  const beats = t.shake
  const snap = beats.reduce((v, n) => v + val(f - n, [-6, 0], [-3, -21], [0, 27], [2, 37], [6, 0]), 0)
  const [x, y, tilt] = key(f, [
    [1043, 343, 252, 0.281],
    [1049, 306, 293, 0.12],
    [1055, 316, 333, -0.154],
    [1063, 311, 340, -0.055],
    [1075, 322, 299, 0.061],
    [1083, 322, 302, -0.03],
    [1112, 336, 310, -0.08],
    [1117, 358, 349, -0.03],
  ])
  return [x + snap * 0.91, y + snap * 0.35 - 26 * accent(f, 1071, 46), tilt - 0.009 * snap]
}
export function discarded(f) {
  const [u, v, w] = shake(1117)
  const [x, y, theta, s] = key(f, [
    [1117, u, v, w, 1],
    [1122, 333, 373, 0.31, 0.91],
    [1128, 305, 432, 0.12, 0.68],
    [1133, 309, 476, -0.15, 0.33],
    [1138, 314, 527, -0.074, 0.17],
    [1143, 318, 582, -0.08, 0.14],
    [1146, 318, 592, -0.045, 0.12],
    [1151, 318, 589, -0.05, 0.106],
  ])
  at(x, y, theta, -0.99, -s)
  c.translate(104, 0)
  sheet(f, 'land')
  end()
}
function underneath(f) {
  const [x, y, lean, sy] = key(f, [
    [1044, 490, 486, 0.08, 0.98],
    [1050, 484, 510, 0.12, 0.9],
    [1055, 481, 511, 0.13, 0.83],
    [1062, 481, 511, 0.155, 0.835],
    [1068, 484, 489, 0.07, 0.961],
    [1075, 476, 476, -0.08, 1],
    [1086, 483, 478, 0.01, 1],
    [1110, 483, 478, 0.01, 1],
    [1117, 497, 486, 0.137, 0.96],
    [1122, 502, 477, 0.214, 1],
  ])
  const [a, b, ang] = shake(f)
  const near = key(f, [
    [1117, a, b, -2.94],
    [1121, 407, 418, -4.35],
    [1125, 497, 437, -5.74],
  ])
  const far = key(f, [
    [1044, 651, 388, -0.09],
    [1049, 640, 279, -0.1],
    [1054, 626, 257, -0.045],
    [1063, 639, 269, -0.08],
    [1068, 661, 368, -0.04],
    [1077, 619, 446, 0.72],
    [1095, 604, 448, 1.15],
    [1113, 614, 448, 0.85],
    [1123, 655, 390, -0.7],
  ])
  const r = val(
    f,
    [1076, 0],
    [1084, 0.065],
    [1089, -0.037],
    [1095, 0.058],
    [1100, -0.03],
    [1106, 0.052],
    [1111, 0],
  )
  const q = {
    x,
    y,
    lean: lean - r,
    sy,
    feet: [
      [576, 564],
      [391, 564],
    ],
    f,
    pencil: false,
    near: f <= 1117 ? [a, b, -2.94, 'grip'] : [...near, 'spread'],
    far: [...far, f < 1073 ? 'palm' : f < 1114 ? 'loose' : 'spread', 1, 1.12],
    beforeHand:
      f >= 1117
        ? undefined
        : () => {
            at(a, b, ang, -1, -1)
            c.translate(104, 0)
            sheet(f, 'land')
            end()
          },
    look: val(f, [1044, 0.5], [1051, -0.95], [1063, -0.95], [1074, 0.69], [1107, 0.68], [1116, 0.54]),
    eyeX: between(f, 1072, 1113) ? -6 : 5,
    tilt: -0.18 + r * 0.77,
    eyes:
      between(f, 1049, 1052) || between(f, 1067, 1071) || between(f, 1112, 1117)
        ? 'closed'
        : between(f, 1052, 1067)
          ? 'wide'
          : 'normal',
    brow: f > 1113 ? 0.86 : 0.27,
    smile: -0.7,
    mouth: between(f, 1053, 1064) ? 0.28 : 0,
  }
  actor(q)
  for (const n of t.shake)
    if (between(f, n - 2, n + 6)) {
      ticks(a - 198, b + 123, unit(f, n - 2, n + 6), 41, K, Math.PI)
      ticks(a - 100, b + 218, unit(f, n - 2, n + 6), 28, K, 1.57)
    }
}
function strain(f) {
  const [x, y, lean, sy] = key(f, [
    [1123, 502, 477, 0.214, 1],
    [1129, 495, 496, 0.08, 0.93],
    [1136, 538, 479, 0.13, 0.974],
    [1145, 546, 480, 0.098, 0.991],
    [1150, 540, 481, 0.1, 0.989],
    [1158, 528, 477, 0.092, 0.99],
    [1161, 513, 478, -0.018, 1],
    [1167, 509, 480, -0.106, 1.01],
    [1172, 526, 485, 0.075, 0.99],
    [1183, 492, 471, -0.148, 1.036],
    [1187, 471, 477, -0.225, 1],
  ])
  const pull = val(
    f,
    [1148, 0],
    [1155, 6],
    [1162, 25],
    [1167, 43],
    [1172, 15],
    [1178, 48],
    [1184, 87],
    [1187, 117],
  )
  const v = val(f, [1150, 0], [1167, -8], [1172, 0], [1187, -21])
  const far = key(f, [
    [1123, 655, 390, -0.7],
    [1132, 632, 359, -1],
    [1141, 672, 333, -0.7],
    [1145, 685, 359, 0.18],
  ])
  const near = key(f, [
    [1123, 461, 433, 0.74],
    [1129, 415, 459, 1.182],
    [1136, 570, 406, -0.37],
    [1141, 642, 395, -0.27],
    [1145, 658, 432, -0.1],
  ])
  const tremor = between(f, 1156, 1187) ? 2.6 * sin(f * 2.3) : 0
  if (f >= 1145) {
    far[0] -= pull
    far[1] += v + tremor
    near[0] -= pull
    near[1] += v + tremor
  }
  // The left fold moves with both fists. The glued right edge stays put.
  at(927, 578)
  c.transform(1 + pull / 255, -v / 255, 0, 1, 0, 0)
  carton(-255, 0)
  end()
  if (f >= 1156) {
    line(`M${693 - pull} ${369 + v}l15 8 -6 17 9 1 -7 17 5 10 -10 18`, 2.5, '#8f4d28')
    if (f > 1175) line(`M${695 - pull} ${447 + v}l21 16 -8 7 9 10 -10 10 3 35 -11 23`, 3.1, K)
  }
  const feet = [
    [576, 564],
    key(f, [
      [1124, 391, 564, 0],
      [1131, 435, 545, -0.2],
      [1138, 468, 564, 0],
      [1150, 468, 564, 0],
      [1156, 445, 540, 0.31],
      [1161, 412, 564, 0],
    ]),
  ]
  const q = {
    x,
    y,
    lean,
    sy,
    f,
    feet,
    pencil: false,
    frontFar: false,
    far: [...far, f < 1143 ? 'spread' : 'grip', 1],
    near: [...near, f < 1143 ? 'spread' : 'grip', 1],
    look: 0.6,
    tilt: -0.207 + 0.0025 * pull,
    eyes: between(f, 1157, 1170) || f >= 1176 ? 'closed' : 'normal',
    brow: 0.94,
    smile: -0.95,
    mouth: between(f, 1160, 1169) ? 0.38 : f >= 1181 ? 0.66 : 0,
    whisker: tremor * 0.074,
  }
  actor(q)
  if (f > 1158) {
    for (const [j, y] of [220, 243, 265].entries()) {
      const p = ((f - 1158 + 5 * j) % 14) / 14
      at(x - 77 + lean * 230 - 77 * p, y - 42 * 4 * p * (1 - p), -0.61, 1 - p)
      path('M0 0Q-24 3 -21 -8Q-18 -17 0 0Z', W, K, 2)
      end()
    }
  }
}
export function tear(f) {
  const zoom = val(f, [1044, 1.28], [1071, 1.22], [1114, 1.16], [1142, 1.25], [1178, 1.31], [1187, 1.16])
  const follow = val(f, [1044, 511], [1107, 511], [1141, 625], [1173, 638], [1187, 584])
  at(640, 374, 0, zoom)
  c.translate(-follow, -366)
  street()
  shadow(818, 575, 178)
  shadow(f < 1123 ? 480 : 509, 578, 131)
  floorPencil(f)
  if (f >= 1117) discarded(f)
  if (f < 1123) {
    carton()
    underneath(f)
  } else strain(f)
  end()
}
