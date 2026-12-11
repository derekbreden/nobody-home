import {
  at,
  end,
  c,
  K,
  R,
  O,
  Y,
  W,
  oval,
  line,
  seg,
  path,
  dot,
  clip,
  ticks,
  PI,
  sin,
  unit,
  star,
} from './ink.js'
import { key, val, accent, pin, between, flight } from './motion.js'
import { shadow } from './street.js'
import { sheet } from './paper.js'
import { beats as t } from './score.js'

function burstPanels(f) {
  const n = unit(f, 1187, 1202),
    swing = n * n * (3 - 2 * n)
  at(929, 573, swing * 1.44 + 0.14 * accent(f, 1198, 10))
  path('M-2 -213L48 -237 56 -115 46 -105 57 -100 51 -14 0 0Z', '#bb7143', K, 3.25)
  path('M5 -186L34 -197 39 -131 8 -121Z', '#fbd481', K, 1.8)
  end()
  at(933, 544)
  c.transform(1, -0.045, swing * 0.72, 1 - swing * 0.75, 0, 0)
  path(
    'M-218 -196L-224 -228 -138 -222 -133 -212 -114 -224 -33 -235 38 -225 31 -19 -3 -1 -199 -3Z',
    '#d58945',
    K,
    3.2,
  )
  path('M-169 -222L-135 -222 -127 -195 -159 -187Z', '#fbd084')
  end()
  at(686, 577)
  c.transform(1, 0, 0.18, 1, 0, 0)
  path('M0 0L250 -5 296 33 206 38 198 31 180 39 -25 48 -20 25 -31 20Z', '#edab59', K, 3)
  end()
}
// The panel leaves the fists on an arc, then folds flat. Three scraps
// have their own landings rather than following the camera shake.
export function tornFace(f) {
  const [x, y] = flight(f, 1187, 1208, [689, 449], [645, 602], 128)
  const [a, h] = key(f, [
    [1187, -0.07, 1],
    [1193, -0.62, 0.85],
    [1198, -0.46, 0.33],
    [1201, -0.21, 0.026],
    [1205, -0.15, -0.225],
    [1208, -0.09, -0.12],
    [1211, -0.01, -0.21],
    [1216, 0.02, -0.107],
    [1220, 0.03, -0.145],
    [1225, 0.028, -0.13],
  ])
  at(x, y, a, 1, h)
  path(
    'M-140 -107L33 -112 49 -104 63 -114 153 -110 139 -59 151 -43 139 -25 150 -8 134 0 148 31 132 42 153 68 134 110 -10 114 -20 91 -28 113 -135 117Z',
    '#ebb060',
    K,
    3.6,
  )
  path(
    'M-118 91L-54 90 -53 84 -117 86ZM-111 79L-111 56 -120 57 -104 36 -88 56 -100 56 -100 79ZM-78 79L-78 56 -87 56 -73 37 -56 56 -67 56 -66 79Z',
    '#8b4135',
  )
  path('M-15 -110L20 -111 16 -62 7 -69 -14 -61Z', '#ffdd93')
  line('M-130 105L-127 -94 11 -101 M112 88L91 93', 2, '#af743c')
  end()
  for (const [i, finish] of t.scraps.entries()) {
    const [a, b] = flight(
      f,
      1187 + i,
      finish,
      [827, 394],
      [
        [1138, 573],
        [602, 625],
        [999, 618],
      ][i],
      [213, 161, 244][i],
    )
    at(
      a,
      b - 13 * accent(f, finish, 7),
      0.54 + i * 1.47 + unit(f, 1187, finish + 4) * PI * (3 + i),
      1,
      0.13 + 0.87 * (1 - unit(f, finish - 1, finish + 4)),
    )
    path('M-24 -6L-10 -12 19 -6 25 14 5 7 -16 13Z', '#ffcd7c', K, 2.8)
    end()
  }
}
function label() {
  path('M743 453L877 450 877 513 744 516Z', K, K, 3.3)
  path(
    'M754 464L765 464 766 495 782 495 782 504 754 505Z M789 464L800 464 801 494 817 494 817 504 789 504Z M822 503L824 462 835 462 845 480 853 461 865 461 867 502 856 502 855 481 845 495 834 481 833 503Z',
    W,
  )
}
function printer(f) {
  const run = between(f, 1236, 1420)
  const n = t.printRun.findLast((v) => v <= f)
  const buzz = run ? sin(f * 1.31) * 0.42 : 0
  const clack = n && run ? accent(f, n - 1, 8) : 0
  const power = f < 1420
  at(0, buzz)
  path(
    'M712 536Q694 527 708 506L699 387Q700 358 722 356L894 351Q927 351 930 373L939 524 916 553 728 558Z',
    '#504361',
    K,
    4,
  )
  path('M717 363L901 358 904 548 718 554Z', '#76b6b5', K, 3.8)
  path('M689 385L703 365 929 358 915 382Z', '#c5d6c6', K, 3)
  for (let i = 0; i < 5; i++) {
    seg(746 + 18 * i, 390, 746 + 18 * i, 413, 5, K)
    seg(762 + 21 * i, 525, 762 + 21 * i, 538, 4.5, K)
  }
  at(0, -clack * 6 + buzz * 2.71)
  path('M686 375Q686 367 699 366L920 359Q936 365 924 375L695 383Z', K, K, 2)
  seg(703, 371, 915, 365, 6, '#afa4ba')
  end()
  path('M745 411L851 409 852 441 746 443Z', '#2c394b', K, 2.5)
  for (let j = 0; j < 6; j++)
    dot(756 + j * 17, 426 - j * 0.35, 4.9, run && (j + Math.floor(f / 2)) % 4 < 2 ? R : '#857387')
  oval(877, 424, 13, 13, power ? Y : '#493d55', K, 3)
  if (power) dot(873, 419, 3.2, W)
  label()
  for (let i = 0; i < 5; i++) seg(911, 406 + 17 * i, 923, 402 + 17 * i, 4.3, K)
  line('M891 520C879 580 976 561 961 507Q952 488 939 503M786 558Q767 591 742 570L723 540', 7.5, K)
  line('M891 520C879 580 976 561 961 507Q952 488 939 503M786 558Q767 591 742 570L723 540', 3.2, R)
  path('M691 460L723 460 721 511 690 512Z', '#4c3c55', K, 3)
  at(power ? 0 : 9, 0)
  path('M679 464L699 466 701 506 678 505Z', '#c53c60', K, 3)
  oval(679, 485, 11, 21, power ? '#ff577e' : '#b94360', K, 3)
  line('M673 478L676 472', 3, O)
  end()
  end()
}
function copies(f) {
  for (const [j, a] of t.printRun.entries()) {
    const k = f - a
    if (a === t.printRun.at(-1) && f >= t.click) continue
    if (k < 0) continue
    if (k < 14) {
      at(811, 370, -0.023)
      clip('M-164 0L164 0 164 -262 -164 -262Z')
      const advance = val(k, [0, 7], [3, 38], [9, 207], [11, 224], [13, 224])
      c.translate(0, 224 - advance)
      c.transform(1, 0, 0.024 * sin(k * 1.2), 1, 0, 0)
      sheet(f, 'land')
      end()
    } else {
      const n = unit(k, 14, 43),
        flat = unit(k, 33, 44)
      const [x, y] = flight(k, 14, 43, [811, 258], [1070 + (j % 4) * 71, 558 - j * 3], 97 + (j % 3) * 33)
      at(x + 26 * sin(n * PI * 2), y, 0.37 * sin(n * PI * 2) + ((j % 3) - 1) * 0.095, 1, 1 - 0.86 * flat)
      c.translate(0, 112)
      sheet(f, 'land')
      end()
    }
  }
}
export function wreck(f) {
  shadow(829, 577, 190)
  burstPanels(f)
  printer(f)
  copies(f)
  if (between(f, 1187, 1195)) {
    star(633, 416, accent(f, 1186, 9) * 130, W, 12, 0.21, 0.7)
    ticks(681, 380, unit(f, 1186, 1195), 78, K, -1.79, 5)
  }
  if (between(f, 1420, 1428)) ticks(677, 488, unit(f, 1419, 1428), 32, O, -1.63)
}

export function loose(f, q) {
  if (f < t.click) return
  const [nx, ny] = pin(q.x, q.y, q.lean, 161, -179, 1, q.sy)
  const seat = () => [nx - 3, ny - 10, q.lean - 0.15, 0.134]
  let x, y, a, h
  if (f < t.nose) {
    ;[x, y, a, h] = key(f, [
      [1420, 811, 258, -0.021, 1],
      [1424, 794, 182, -0.285, 0.94],
      [1429, 729, 134, -0.26, 0.63],
      [1435, 644, 185, 0.041, 0.4],
      [1442, 626, 277, 0.274, 0.18],
      [1446, ...seat()],
    ])
  } else if (f < t.sigh) {
    ;[x, y, a, h] = seat()
    y -= 8 * accent(f, 1446, 4)
    a += 0.064 * accent(f, 1447, 7)
  } else {
    ;[x, y, a, h] = key(f, [
      [1464, 600, 257, -0.23, 0.134],
      [1467, 646, 213, -0.34, 0.29],
      [1472, 749, 131, -0.7, 0.774],
      [1478, 890, 122, -0.305, 0.912],
      [1484, 963, 184, 0.37, 0.368],
      [1490, 926, 290, -0.11, 0.142],
      [1496, 1020, 409, -0.38, 0.475],
      [1501, 1112, 480, 0.125, 0.251],
      [1504, 1118, 514, 0.04, 0.132],
      [1507, 1115, 507, 0.062, 0.149],
      [1511, 1113, 514, 0.057, 0.136],
    ])
  }
  at(x, y, a, 1, h)
  c.translate(0, 112)
  sheet(f, 'land')
  end()
}
