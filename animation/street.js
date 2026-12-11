import { path, at, end, line, poly, seg, oval, rng, rect, sin } from './ink.js'
const wall = '#d0bfbe'
const rose = '#e973aa',
  blue = '#235ab5'
export function wash(x, y, w, h, color, seed, tilt = 0) {
  const rand = rng(seed)
  at(x, y, tilt)
  const rim = [0, 0, w * 0.89, -5]
  for (let i = 0; i <= 26; i++) rim.push(w * (0.979 + 0.014 * rand() + 0.011 * sin(i * 0.43)), (h * i) / 26)
  rim.push(w * 0.9, h - 3, w * 0.31, h + 4, 0, h - 3)
  for (let i = 27; i >= 0; i--) rim.push((rand() - 0.5) * 4 + 14 * sin(i * 0.24), (h * i) / 27)
  poly(rim, color)
  for (let i = 0; i < Math.max(55, w * 0.13); i++) {
    let X = (rand() - 0.03) * w,
      V = rand() * h
    let q = rand() * w * 0.29 + 3
    if (i % 3 === 0) {
      X = w * (0.86 + rand() * 0.13)
      q = w * 0.08 * rand()
    }
    poly(
      [X, V, X + q, V + rand() * 3 - 1, X + q * 0.42, V + 0.2 + rand() * 1.8],
      i % 3 ? '#f9e6c83a' : '#34193720',
    )
  }
  for (let j = 0; j < 85; j++) {
    const y = rand() * h
    seg(w * 0.89, y, w * (0.975 + rand() * 0.041), y + rand() * 2, rand() * 2.1 + 0.2, color)
  }
  end()
}
export function street() {
  rect(-3000, -4000, 12000, 5000, wall)
  path('M-270 -170L176 -120 141 550 -250 550Z', '#b0a7b4')
  path('M-55 -30L-27 441 133 437 154 -38Z', '#a296aa', '#56485f', 2.6)
  line('M-4 388L100 382 113 15 1 21M142 -20L119 442 64 450', 1.8, '#625361')
  oval(81, 216, 9, 11, '#66526c')
  path('M79 221L76 237 85 236 83 221Z', '#66526c')
  wash(201, -44, 853, 501, rose, 11, -0.018)
  wash(548, -47, 733, 295, blue, 482, -0.04)
  wash(922, 212, 466, 162, blue, 1001, -0.022)
  path('M1084 363L1088 421Q1094 438 1099 416L1097 368M1117 363L1121 393Q1128 401 1130 390L1128 364', blue)
  path('M-500 469L1450 447 1450 472 -500 492Z', '#b69da2')
  path('M-500 487L1450 466 1450 482 -500 507Z', '#f0cdbe')
  path('M-3000 523L8000 394 8000 1400 -3000 1400Z', '#ddcfc0')
  for (let j = 0; j < 5; j++) {
    const y = 489 + 37 * j + 8 * j * j
    seg(-160, y + 6, 1700, y - 23, 1.4, '#736068')
    if (j % 2) seg(722 - j * 85, y - 5, 520 - j * 105, y - 2, 1.4, '#f9e8d3')
  }
  const rr = rng(73)
  for (let i = 0; i < 80; i++) {
    let x = rr() * 1470,
      y = 490 + rr() * 250
    seg(x, y, x + rr() * 80, y - rr(), rr() * 1.6 + 0.2, i % 2 ? '#a5827659' : '#f9ebd883')
  }
  line('M17 486L-37 524M257 576L179 648M1005 565L1077 637M735 637L749 713', 1.65, '#86716b')
}
export function shadow(x, y, w, h = 7) {
  oval(x, y, w, h, '#52355532', null, 0, -0.022)
}
export function flatStage(color = '#dac7c1') {
  rect(-50, -50, 1380, 820, color)
  wash(-55, -98, 549, 920, rose, 32, 0.095)
  wash(974, 12, 495, 784, blue, 13, -0.17)
}
