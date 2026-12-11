import { at, end, c, rect, path, line, seg, oval, dot, poly, dots, rng, Y, sin, cos, PI } from './ink.js'

function cloud(x, y, size) {
  at(x, y, 0, size)
  path(
    'M-138 13 Q-130 -3 -90 -1 Q-70 -34 -39 -22 C-23 -80 41 -68 51 -24 Q87 -40 103 -4 Q159 -3 169 4 L124 9 L-95 18Z',
    '#fff5d9',
  )
  line('M-33 25L71 19 M134 14L200 9', 2.3, '#fff8df')
  end()
}

function roofline(y, first, last, seed, far) {
  const rand = rng(seed)
  const colors = far
    ? ['#c1cfc0', '#bdcdbf', '#cbd4be', '#d8d8bb']
    : ['#edb180', '#e6b384', '#f6c188', '#85b3ab', '#9abfb1', '#ec9b75']
  let x = first
  while (x < last) {
    const w = 58 + rand() * 123,
      h = 40 + rand() * 123
    const col = colors[Math.floor(rand() * colors.length)]
    at(x, y - h, rand() * 0.06 - 0.03)
    poly([0, 0, w, -7, w + 2, h + 170, -2, h + 170], col)
    if (rand() < 0.47) {
      poly([-4, 1, 16, -29, w - 22, -34, w + 5, -6], far ? col : '#52969a')
      rect(w * 0.72, -49, 12, 31, col)
      rect(w * 0.72 - 2, -50, 16, 5, far ? col : '#57949a')
    } else {
      poly([-6, 1, -6, -7, w + 4, -15, w + 4, -6], far ? col : '#c67457')
      rect(9, -38, 10, 31, col)
      rect(26, -30, 12, 24, col)
    }
    if (!far) {
      for (let v = 18; v < h; v += 42)
        for (let u = 14; u < w - 16; u += 32) {
          if (rand() < 0.2) continue
          rect(u, v - (6 * u) / w, rand() * 7 + 6, rand() * 9 + 12, '#4e696d55')
          if (rand() > 0.62) rect(u, v - (6 * u) / w, 4, 14, '#ffdd99')
        }
    }
    end()
    x += w - 2
  }
}
function bird(x, y, size, a) {
  at(x, y, 0, size)
  path(
    `M-19 ${-8 * a} Q-8 ${-6 * a - 3} 0 1 Q8 ${-10 * a - 2} 22 ${-9 * a} Q7 ${-4 * a} 0 6 Q-4 ${-3 * a} -19 ${-8 * a}Z`,
    '#344b4b',
  )
  end()
}
function lamp(x, y, s) {
  at(x, y, 0, s)
  oval(-33, 0, 69, 5, '#41717855')
  path(
    'M-27 1 L-26 -7 Q-14 -14 -13 -35 L-11 -76 -8 -82 -6 -315 -13 -325 8 -325 4 -313 6 -82 10 -76 11 -28 Q11 -12 23 -5 L23 0Z',
    '#215360',
  )
  path('M-8 -314 L-33 -380 L24 -381 L4 -315Z', '#ffd067', '#215360', 5)
  path('M-8 -319 L-21 -373 L6 -371 L0 -320Z', '#ffedb4')
  line('M-10 -324L-16 -375 M2 -323L7 -379', 3, '#215360')
  path('M-46 -376 L-18 -398 -6 -413 11 -398 36 -378Z', '#215360')
  dot(-6, -413, 5, '#215360')
  seg(-17, -79, 14, -79, 6, '#215360')
  seg(-15, -316, 11, -316, 7, '#215360')
  seg(-4, -300, -6, -95, 1.8, '#83b2a4')
  end()
}

function tree(x, y, s, seed) {
  at(x, y, 0, s)
  const rand = rng(seed)
  path('M-9 0 Q3 -108 -6 -251 L3 -257 8 -2Z', '#28616a')
  for (let i = 0; i < 7; i++) {
    const a = i % 2 ? 1 : -1,
      X = (33 + rand() * 69) * a,
      Y = -153 - 28 * i
    seg(0, Y + 89, X, Y, 5, '#28616a')
    oval(
      X,
      Y - 43,
      36 + rand() * 22,
      88 + rand() * 42,
      ['#237b7b', '#50a08c', '#359587', '#207782'][i % 4],
      null,
      0,
      0.28 * a,
    )
    line(`M${X * 0.79} ${Y + 26} q${X * 0.13} -38 ${X * 0.31} -88`, 2.4, '#16485489')
    for (let j = 0; j < 10; j++) {
      const u = X + (rand() - 0.5) * 64,
        v = Y - 6 - rand() * 99
      seg(u, v, u + rand() * 8 * a, v - 11, 2, '#fff1ba56')
    }
  }
  end()
}

export function street(t, travel = 0) {
  rect(-100, -80, 1500, 1000, '#ffedc7')
  const sky = c.createLinearGradient(0, 0, 0, 510)
  sky.addColorStop(0, '#fbd49d')
  sky.addColorStop(0.8, '#ffedc7')
  rect(-30, -60, 1440, 570, sky)
  at(-travel * 0.16, 0)
  dot(1033, 159, 86, '#ff8454')
  at(1033, 159)
  c.beginPath()
  c.arc(0, 0, 86, 0, Math.PI * 2)
  c.clip()
  dots(-88, 14, 178, 86, 5, '#f46543', 1)
  end()
  cloud(857 - 16 * sin(t * 0.08), 190, 0.71)
  cloud(177 + 18 * sin(t * 0.08), 107, 1.15)
  cloud(1190 - 12 * sin(0.14 * t), 87, 0.54)
  roofline(466, -70, 1610, 32, true)
  roofline(506, -190, 1670, 17, false)
  for (let i = 0; i < 3; i++)
    bird(
      776 + ((t * 12 + 36 * i) % 510),
      89 + sin(i * 4 + t * 0.35) * 16 - i * 12,
      0.44 + 0.064 * i,
      0.86 * cos(t * 4 + i),
    )
  end()
  at(-travel * 0.44, 0)
  path('M-70 457L1690 423 1684 515 -80 538Z', '#f9ce94')
  path('M-70 460L1690 428 1684 439 -80 471Z', '#b47053')
  line('M-50 448L1610 418', 7, '#f8daa8')
  line('M-30 517L1650 485', 2.5, '#d09066')
  for (let i = -1; i < 13; i++) seg(i * 149, 464 - i * 3, i * 149 + 4, 486 - i * 3, 2, '#e8ad74')
  tree(25, 524, 1.25, 57)
  tree(1244, 504, 1.11, 72)
  lamp(1110, 515, 1.04)
  line('M-65 36 Q165 149 348 -18 M-45 63 Q189 186 399 -26 M1063 -38 Q1194 84 1600 87', 2.6, '#355460')
  end()
  // The curb stays well below the actors' eyes even in the closer framings.
  path('M-70 510 L1572 480 1569 786 -56 805Z', '#f8d8a4')
  path('M-56 612 L1511 562 1450 605 -50 654Z', '#edbc82')
  path('M-54 647 L1402 596 1474 610 -51 667Z', '#e1a572')
  path('M-57 667 L1446 610 1441 799 -55 790Z', '#7db5ac')
  line('M-47 611L1500 564', 5, '#ffe4ab')
  at(-travel, 0)
  for (let i = -1; i < 9; i++) {
    let x = i * 228
    seg(x, 610 - x * 0.032, x + 2, 645 - x * 0.033, 2, '#cf9262')
    seg(x + 61, 527 - x * 0.024, x, 610 - x * 0.032, 2, '#e6b67f')
  }
  const rand = rng(30)
  for (let i = 0; i < 137; i++) {
    const x = rand() * 1520,
      y = 530 + rand() * 178 - x * 0.036
    seg(x, y, x + rand() * 19, y - 0.7, 1 + rand() * 1.3, y > 653 - x * 0.034 ? '#588e89' : '#cd8b5b6b')
  }
  path(
    'M-71 559 L132 538 219 545 64 554 32 561 -55 567Z M979 539L1412 507 1429 546 1102 552 1218 535Z',
    '#42817d46',
  )
  end()
}

export function backdrop(col, light, seed = 1) {
  rect(-10, -10, 1300, 740, col)
  const rand = rng(seed)
  at(640, 360)
  for (let i = 0; i < 28; i++) {
    at(0, 0, ((i + rand() * 0.4) * PI) / 14)
    poly([80, 0, 900, rand() * 137 + 11, 900, -13], light)
    end()
  }
  end()
}
export function shadow(x, y, w, scale = 1) {
  oval(x - 17, y - 1, w, 10 * scale, '#88462d3b', null, 0, -0.026)
  oval(x - 9, y - 1, w * 0.67, 5 * scale, '#573a3135', null, 0, -0.026)
}
