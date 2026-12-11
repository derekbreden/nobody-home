import { at, end, c, K, rect, oval, line, seg, path, poly, clip, ticks, PI, unit, rng } from './ink.js'
import { val } from './motion.js'
import { street, shadow } from './street.js'
import { carton } from './props.js'
import { stage } from './reveal.js'
import { feed } from './paper.js'
import { beats as t } from './score.js'

function city() {
  rect(-3500, -4900, 13200, 6200, '#e6cfcc')
  oval(965, -2244, 672, 662, '#f4a9bb')
  const r = rng(401)
  for (let i = 0; i < 30; i++) {
    let x = i * 340 - 2130,
      h = 380 + r() * 1208,
      w = 360 + r() * 260
    const col = ['#b6a0b2', '#c4afbd', '#b5a4ba', '#c899ab'][i % 4]
    poly([x, 467, x + r() * 100, -h, x + w, -h + 37 - r() * 115, x + w - 23, 463], col)
    if (i % 3 === 0) {
      seg(x + 88, -h, x + 116, -h - 301, 8, col)
      seg(x + 28, -h - 251, x + 221, -h - 232, 12, col)
    }
    for (let j = 0; j < 5; j++) rect(x + 115 + j * 44, -h + 46, 25, 76, '#ffffff29')
  }
  path('M-2700 276L-2700 -782 379 -654 446 -479 1336 -438 1481 516 -2700 676Z', '#9a8399')
  path('M-2234 401L-2267 -421 1316 -297 1421 499 -2197 571Z', '#d0bfbe', '#66566d', 5.5)
  line('M-2280 -427L1317 -298 1391 68M-2271 -402L1321 -276', 7, '#645377')
  path('M-3000 523L8000 394 8000 1400 -3000 1400Z', '#ddcfc0')
  for (let j = 0; j < 7; j++) seg(-2600, 618 + j * 114, 8200, 509 + j * 80, 4, '#b0969b')
  at(0, 0)
  clip('M-463 -231L1289 -196 1368 789 -486 824Z')
  street()
  end()
  shadow(4513, 614, 3217, 89)
}
const peakX = 4310,
  peakY = 575 - 12 * 227
function mountain(f, ratio) {
  const rand = rng(29)
  for (let row = 0; row <= 12; row++) {
    for (let j = -row; j <= row; j++) {
      const x = peakX + j * 246 + (rand() - 0.5) * 19,
        y = peakY + row * 227 + (rand() - 0.5) * 9
      const a = (rand() - 0.5) * 0.067,
        s = 1 + rand() * 0.017
      if (ratio > 0.41 && (x > 3000 || y < -920)) continue
      if (ratio > 0.8 && x > 1740) continue
      carton(x, y, s, a)
      if (!row && f >= t.farPrint[0]) {
        at(x, y, a, s)
        feed(372 + f - t.farPrint[0], 149, -239, 1, 'land')
        if (f < 1680) {
          const w = unit(f, 1650, 1679)
          ticks(156, -301, w, 226, K, -1.6, 5)
        }
        end()
      }
    }
  }
}
export function hill(f) {
  const t0 = unit(f, 1500, 1644)
  const progress = t0 * t0 * (3 - 2 * t0)
  const z = Math.exp(-1.846 * progress)
  const xx = 640 - 391 * progress - 640 * z,
    yy = 374 + 206 * progress - 366 * z
  at(xx, yy, 0, z)
  city()
  stage(f, true)
  mountain(f, z)
  end()
  if (f >= 1688) {
    const r = val(f, [1688, 1320], [1697, 384], [1706, 81], [1711, 56], [1715, 51], [1719, 0])
    const u = xx + (peakX + 144) * z,
      v = yy + (peakY - 329) * z
    c.beginPath()
    c.rect(-2, -2, 1284, 724)
    c.arc(u, v, r, 0, PI * 2, true)
    c.fillStyle = K
    c.fill('evenodd')
  }
}
