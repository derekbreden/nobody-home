/**
 * Mid-century ink, off-register gouache, and cotton-paper rendering primitives
 * for "Nobody Home" (DePatie-Freleng x NFB Canada aesthetic — Hot Seat Pass 2).
 */

export const PALETTE = {
  paper: '#F4EDDE',
  paperWarm: '#EDE2CC',
  paperCool: '#E5E1D6',
  // Disciplined UPA value ladder: sky Y≈204, ground Y≈194 so chalk-white head/cap & #FFFFFF UI cards pop ΔY >= 42!
  skyWash: '#C2D2D8',
  skyWashTop: '#B5C8D0',
  skyWashHorizon: '#D8DFD9',
  groundWash: '#DACAA8',
  groundWashDeep: '#CEBC97',
  hillWash: '#B9C4BC',
  ink: '#1C1B19',
  inkSoft: '#444039',
  face: '#FFFDF8',
  cap: '#FFFFFF',
  capShadow: '#CFC8B8',
  smock: '#386476',
  smockSleeve: '#2E5566', // -7% luminance so hanging foreground arm reads cleanly against coat!
  smockDark: '#264755',
  trousers: '#272C34',
  shoe: '#784E33',
  brushHandle: '#C48F58',
  brushTip: '#D84B36',
  boxFront: '#CC9A60',
  boxSide: '#AE7D47',
  boxTop: '#DDB076',
  boxInside: '#78532E',
  boxFlute: '#916538',
  tape: '#E9D3A6',
  wafer: '#26343B',
  waferBezel: '#8FA1AB',
  waferRim: '#41555F',
  ledCyan: '#3ED8C6',
  ledAmber: '#F0B340',
  ledDead: '#4B5B63',
  metal: '#DDE4E6',
  metalDark: '#96A4AC',
  plugRed: '#D9422E',
  boltGold: '#F4C542',
  angryFill: '#FCE6DF',
  angryInk: '#C73422',
  uiBg: '#FFFFFF',
  uiBorder: '#283842',
  uiText: '#19262E',
  uiShadow: 'rgba(28, 42, 50, 0.16)',
  uiGold: '#C67A0D',   // Deepened amber for crisp contrast on pure white!
  uiGreen: '#1E825E',
  sweat: '#6FB4CA',
  bulbGlow: '#F5C43D',
};

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function segT(t, t0, t1) {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp((t - t0) / (t1 - t0), 0, 1);
}

export function smoothstep(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function easeInOutCubic(t) {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t) {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInCubic(t) {
  const c = clamp(t, 0, 1);
  return c * c * c;
}

export function easeOutBack(t, s = 1.70158) {
  const c = clamp(t, 0, 1);
  return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashInt(n) {
  let x = (n | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

/**
 * Deterministic 8fps boil offset (updates every 3 frames at 24fps).
 */
export function boilJitter(seed, boilTick, amp = 1.15) {
  const h1 = hashInt(seed * 374761 + boilTick * 668265263);
  const h2 = hashInt(seed * 1274126177 + boilTick * 2246822519);
  const dx = ((h1 & 0xffff) / 65535 - 0.5) * 2 * amp;
  const dy = ((h2 & 0xffff) / 65535 - 0.5) * 2 * amp;
  return [dx, dy];
}

/**
 * Screen-space minimum stroke width clamping (prevents line shimmer on pull-back).
 */
export function inkWidth(base, zoom = 1.0) {
  return Math.max(base, 1.7 / Math.max(zoom, 0.18));
}

/**
 * Create a cached 1920x1080 warm cotton-paper texture canvas once at startup.
 */
export function createPaperTexture(width = 1920, height = 1080) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');

  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, width, height);

  const rad = ctx.createRadialGradient(
    width * 0.48, height * 0.44, width * 0.14,
    width * 0.5, height * 0.5, width * 0.72
  );
  rad.addColorStop(0, 'rgba(255, 252, 244, 0.25)');
  rad.addColorStop(0.7, 'rgba(244, 237, 222, 0.0)');
  rad.addColorStop(1, 'rgba(196, 178, 146, 0.28)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);

  const rng = mulberry32(19641988);
  ctx.lineCap = 'round';
  for (let i = 0; i < 4200; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const len = 3 + rng() * 14;
    const ang = rng() * Math.PI * 2;
    const dark = rng() > 0.45;
    ctx.strokeStyle = dark
      ? `rgba(130, 112, 84, ${0.025 + rng() * 0.045})`
      : `rgba(255, 253, 246, ${0.04 + rng() * 0.06})`;
    ctx.lineWidth = 0.6 + rng() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  for (let i = 0; i < 2400; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const r = 0.5 + rng() * 1.1;
    ctx.fillStyle = rng() > 0.5
      ? `rgba(120, 100, 72, ${0.028 + rng() * 0.04})`
      : `rgba(255, 252, 240, ${0.04 + rng() * 0.05})`;
    ctx.fillRect(x, y, r, r);
  }

  return c;
}

/**
 * Overlay subtle translucent paper grain over painted gouache washes so the
 * whole frame feels printed onto textured mid-century animation stock.
 */
export function createPaperGrainOverlay(width = 1920, height = 1080) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  const rng = mulberry32(771964);
  for (let i = 0; i < 2800; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const len = 2 + rng() * 11;
    const ang = rng() * Math.PI * 2;
    ctx.strokeStyle = rng() > 0.48 ? 'rgba(92, 78, 56, 0.032)' : 'rgba(255, 252, 242, 0.045)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  return c;
}

/**
 * Draw a softly feathered mid-century UPA gouache wash rectangle.
 */
export function drawGouacheBand(ctx, x, y, w, h, color, alpha = 1.0, seed = 10, boilTick = 0) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  const pts = [];
  const segs = 12;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const [dx, dy] = boilJitter(seed + i * 3, boilTick, 2.0);
    pts.push([x + w * u + dx * 0.3, y + dy]);
  }
  for (let i = segs; i >= 0; i--) {
    const u = i / segs;
    const [dx, dy] = boilJitter(seed + 100 + i * 3, boilTick, 2.0);
    pts.push([x + w * u + dx * 0.3, y + h + dy]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw a filled capsule/limb segment using true perpendicular normals so sleeves & legs
 * have consistent thickness at EVERY angle (horizontal, diagonal, or straight vertical!).
 */
export function inkLimb(ctx, x1, y1, x2, y2, r1, r2, {
  fill = PALETTE.smock,
  stroke = PALETTE.ink,
  width = 2.9,
  zoom = 1.0,
  seed = 1,
  boilTick = 0,
  amp = 0.7,
  offReg = 1.1,
} = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const nx = -dy / len;
  const ny = dx / len;
  const pts = [
    [x1 + nx * r1, y1 + ny * r1],
    [x2 + nx * r2, y2 + ny * r2],
    [x2 - nx * r2, y2 - ny * r2],
    [x1 - nx * r1, y1 - ny * r1],
  ];
  inkPoly(ctx, pts, { fill, stroke, width, zoom, seed, boilTick, amp, offReg, subdivide: false });
}

/**
 * Draw a variable-width tapered brush stroke (genuine UPA/NFB ink energy!).
 */
export function brushStroke(ctx, points, {
  color = PALETTE.ink,
  minW = 1.6,
  maxW = 5.4,
  zoom = 1.0,
  seed = 1,
  boilTick = 0,
  amp = 0.65,
} = {}) {
  if (!points || points.length < 2) return;
  const n = points.length;
  const jpts = points.map((p, i) => {
    const [jx, jy] = boilJitter(seed + i * 19, boilTick, amp);
    return [p[0] + jx, p[1] + jy];
  });

  const leftPts = [];
  const rightPts = [];
  const scaleW = Math.max(1.0, 1.5 / Math.max(zoom, 0.25));
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const swell = Math.sin(u * Math.PI);
    const halfW = (minW + (maxW - minW) * (0.28 + 0.72 * swell)) * 0.5 * scaleW;
    const prev = jpts[Math.max(0, i - 1)];
    const next = jpts[Math.min(n - 1, i + 1)];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const nx = -ty;
    const ny = tx;
    leftPts.push([jpts[i][0] + nx * halfW, jpts[i][1] + ny * halfW]);
    rightPts.push([jpts[i][0] - nx * halfW, jpts[i][1] - ny * halfW]);
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function inkLine(ctx, x1, y1, x2, y2, {
  color = PALETTE.ink,
  width = 3.2,
  zoom = 1.0,
  seed = 1,
  boilTick = 0,
  amp = 1.1,
  alpha = 1.0,
  dash = null,
} = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.2) return;
  const steps = Math.max(2, Math.min(10, Math.ceil(len / 28)));
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = inkWidth(width, zoom);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const endAtten = (i === 0 || i === steps) ? 0.35 : 1.0;
    const [jx, jy] = boilJitter(seed + i * 17, boilTick, amp * endAtten);
    const px = x1 + dx * u + jx;
    const py = y1 + dy * u + jy;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

export function inkPoly(ctx, points, {
  fill = null,
  stroke = PALETTE.ink,
  width = 3.2,
  zoom = 1.0,
  seed = 1,
  boilTick = 0,
  amp = 1.1,
  close = true,
  offReg = 1.7,
  alpha = 1.0,
  subdivide = true,
} = {}) {
  if (!points || points.length < 2) return;
  const dense = [];
  const count = close ? points.length : points.length - 1;
  for (let i = 0; i < count; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const sub = subdivide ? Math.max(1, Math.min(6, Math.ceil(segLen / 38))) : 1;
    for (let s = 0; s < sub; s++) {
      const u = s / sub;
      const [jx, jy] = boilJitter(seed + i * 97 + s * 13, boilTick, amp);
      dense.push([a[0] + (b[0] - a[0]) * u + jx, a[1] + (b[1] - a[1]) * u + jy]);
    }
  }
  if (!close) {
    const last = points[points.length - 1];
    const [jx, jy] = boilJitter(seed + 999, boilTick, amp * 0.5);
    dense.push([last[0] + jx, last[1] + jy]);
  }

  ctx.save();
  ctx.globalAlpha *= alpha;

  if (fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(dense[0][0] + offReg, dense[0][1] + offReg);
    for (let i = 1; i < dense.length; i++) {
      ctx.lineTo(dense[i][0] + offReg, dense[i][1] + offReg);
    }
    if (close) ctx.closePath();
    ctx.fill();
  }

  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = inkWidth(width, zoom);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(dense[0][0], dense[0][1]);
    for (let i = 1; i < dense.length; i++) {
      ctx.lineTo(dense[i][0], dense[i][1]);
    }
    if (close) ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export function inkEllipse(ctx, cx, cy, rx, ry, {
  fill = null,
  stroke = PALETTE.ink,
  width = 3.2,
  zoom = 1.0,
  seed = 1,
  boilTick = 0,
  amp = 0.95,
  offReg = 1.5,
  rot = 0,
  segments = 20,
  alpha = 1.0,
} = {}) {
  const pts = [];
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  for (let i = 0; i < segments; i++) {
    const ang = (i / segments) * Math.PI * 2;
    const lx = Math.cos(ang) * rx;
    const ly = Math.sin(ang) * ry;
    const [jx, jy] = boilJitter(seed + i * 29, boilTick, amp);
    const wx = cx + lx * cosR - ly * sinR + jx;
    const wy = cy + lx * sinR + ly * cosR + jy;
    pts.push([wx, wy]);
  }

  ctx.save();
  ctx.globalAlpha *= alpha;
  const trace = (ox, oy) => {
    ctx.beginPath();
    const n = pts.length;
    const startX = (pts[n - 1][0] + pts[0][0]) * 0.5 + ox;
    const startY = (pts[n - 1][1] + pts[0][1]) * 0.5 + oy;
    ctx.moveTo(startX, startY);
    for (let i = 0; i < n; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      const mx = (curr[0] + next[0]) * 0.5 + ox;
      const my = (curr[1] + next[1]) * 0.5 + oy;
      ctx.quadraticCurveTo(curr[0] + ox, curr[1] + oy, mx, my);
    }
    ctx.closePath();
  };

  if (fill) {
    ctx.fillStyle = fill;
    trace(offReg, offReg);
    ctx.fill();
  }
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = inkWidth(width, zoom);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    trace(0, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function inkQuad(ctx, x1, y1, cx, cy, x2, y2, {
  color = PALETTE.ink,
  width = 3.2,
  zoom = 1.0,
  seed = 1,
  boilTick = 0,
  amp = 0.95,
  alpha = 1.0,
} = {}) {
  const [j1x, j1y] = boilJitter(seed + 1, boilTick, amp * 0.4);
  const [jcx, jcy] = boilJitter(seed + 2, boilTick, amp);
  const [j2x, j2y] = boilJitter(seed + 3, boilTick, amp * 0.4);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = inkWidth(width, zoom);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1 + j1x, y1 + j1y);
  ctx.quadraticCurveTo(cx + jcx, cy + jcy, x2 + j2x, y2 + j2y);
  ctx.stroke();
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
