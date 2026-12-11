/**
 * Dual Speech-Bubble Grammar & Emanata Engine for "Nobody Home" (Hot Seat Pass 2).
 *
 * Upgrades from Art Director's Hot Seat:
 *  - True tapered UPA brush-ink glyphs for Dialect A (fixed cursive `@` bowl, lively scale/tilt!)
 *  - Smooth calligraphic `?` with solid ink dot & separated head-scratch arcs
 *  - Deepened amber `★!` & dark charcoal `♪` contrast on white cards; tightened `:(` / `:)` kerning
 *  - Authentic Voronoi jagged text-bearing ceramic/chalk shards when unplugged (NO 6x3 tile grid!)
 *  - Bold iconic cozy companion waving with steaming teacup inside the dashed thought cloud!
 */

import {
  PALETTE,
  clamp,
  lerp,
  easeOutCubic,
  inkWidth,
  inkLine,
  inkPoly,
  inkEllipse,
  inkQuad,
  brushStroke,
  roundRectPath,
  hashInt,
} from './ink.js';

// Reusable offscreen buffer for genuine clipped-ink Voronoi shattering of the unplugged LLM card!
let _shatterBuf = null;
function getShatterBuffer(w, h) {
  if (!_shatterBuf) _shatterBuf = document.createElement('canvas');
  if (_shatterBuf.width !== w || _shatterBuf.height !== h) {
    _shatterBuf.width = w;
    _shatterBuf.height = h;
  }
  return _shatterBuf;
}

/**
 * Draw ONE expressive tapered-brush human grawlix glyph (`# @ ! * & % ; ~ ? . — ♪`).
 */
export function drawHandGlyph(ctx, ch, x, y, size, {
  color = PALETTE.ink,
  zoom = 1.0,
  seed = 1,
  boilTick = 0,
  weight = 3.2,
} = {}) {
  const s = size * 0.46;
  const minW = weight * 0.55;
  const maxW = weight * 1.65;
  const bOpts = { color, minW, maxW, zoom, boilTick, amp: 0.55 };

  ctx.save();
  ctx.translate(x, y);
  const tilt = (((hashInt(seed * 73) & 255) / 255) - 0.5) * 0.28;
  ctx.rotate(tilt);

  switch (ch) {
    case '#': {
      brushStroke(ctx, [[-s * 0.36, -s * 0.96], [-s * 0.48, 0], [-s * 0.62, s * 0.96]], { ...bOpts, seed: seed + 1 });
      brushStroke(ctx, [[s * 0.54, -s * 0.94], [s * 0.42, 0], [s * 0.28, s * 0.96]], { ...bOpts, seed: seed + 5 });
      brushStroke(ctx, [[-s * 0.96, -s * 0.30], [0, -s * 0.38], [s * 0.96, -s * 0.34]], { ...bOpts, seed: seed + 9 });
      brushStroke(ctx, [[-s * 0.96, s * 0.38], [0, s * 0.30], [s * 0.94, s * 0.34]], { ...bOpts, seed: seed + 13 });
      break;
    }
    case '@': {
      // Unmistakable cursive `@`: inner oval 'a' bowl + vertical stem + sweeping counter-clockwise outer swirl!
      const inner = [];
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        inner.push([Math.cos(a) * s * 0.36 - s * 0.05, Math.sin(a) * s * 0.38 + s * 0.04]);
      }
      brushStroke(ctx, inner, { ...bOpts, minW: weight * 0.5, maxW: weight * 1.25, seed: seed + 1 });
      // Right stem of the 'a' leading into the outer counter-clockwise loop!
      const outer = [
        [s * 0.32, -s * 0.30],
        [s * 0.26, s * 0.36],
        [s * 0.56, s * 0.42],
        [s * 0.88, s * 0.14],
        [s * 0.92, -s * 0.42],
        [s * 0.54, -s * 0.88],
        [-s * 0.12, -s * 0.96],
        [-s * 0.72, -s * 0.68],
        [-s * 0.96, -s * 0.06],
        [-s * 0.80, s * 0.62],
        [-s * 0.24, s * 0.94],
        [s * 0.48, s * 0.86],
      ];
      brushStroke(ctx, outer, { ...bOpts, minW: weight * 0.52, maxW: weight * 1.38, seed: seed + 20 });
      break;
    }
    case '!': {
      // Bold calligraphic exclamation with heavy top taper!
      brushStroke(ctx, [[s * 0.08, -s * 1.04], [s * 0.02, -s * 0.35], [-s * 0.06, s * 0.32]], {
        ...bOpts, minW: weight * 0.65, maxW: weight * 2.15, seed: seed + 1,
      });
      inkEllipse(ctx, -s * 0.06, s * 0.82, s * 0.21, s * 0.20, {
        fill: color, stroke: color, width: 1.4, zoom, seed: seed + 9, boilTick, amp: 0.35, offReg: 0, segments: 10,
      });
      break;
    }
    case '*': {
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3 + 0.16;
        brushStroke(ctx, [
          [-Math.cos(a) * s * 0.86, -Math.sin(a) * s * 0.86],
          [0, 0],
          [Math.cos(a) * s * 0.86, Math.sin(a) * s * 0.86],
        ], { ...bOpts, minW: weight * 0.55, maxW: weight * 1.65, seed: seed + k * 7 });
      }
      break;
    }
    case '&': {
      const pts = [
        [s * 0.78, s * 0.80],
        [s * 0.15, s * 0.15],
        [-s * 0.44, -s * 0.44],
        [-s * 0.38, -s * 0.92],
        [s * 0.16, -s * 0.90],
        [s * 0.28, -s * 0.46],
        [-s * 0.22, -s * 0.02],
        [-s * 0.72, s * 0.36],
        [-s * 0.58, s * 0.88],
        [s * 0.06, s * 0.88],
        [s * 0.54, s * 0.46],
        [s * 0.80, s * 0.08],
      ];
      brushStroke(ctx, pts, { ...bOpts, minW: weight * 0.52, maxW: weight * 1.55, seed: seed + 1 });
      break;
    }
    case '%': {
      brushStroke(ctx, [[s * 0.74, -s * 0.96], [0, 0], [-s * 0.74, s * 0.96]], { ...bOpts, seed: seed + 1 });
      inkEllipse(ctx, -s * 0.54, -s * 0.54, s * 0.28, s * 0.28, { stroke: color, width: weight * 1.05, zoom, seed: seed + 6, boilTick, amp: 0.45, segments: 10 });
      inkEllipse(ctx, s * 0.54, s * 0.54, s * 0.28, s * 0.28, { stroke: color, width: weight * 1.05, zoom, seed: seed + 12, boilTick, amp: 0.45, segments: 10 });
      break;
    }
    case ';': {
      inkEllipse(ctx, 0, -s * 0.35, s * 0.19, s * 0.19, { fill: color, stroke: color, width: 1.2, zoom, seed: seed + 1, boilTick, amp: 0.3, offReg: 0, segments: 8 });
      inkEllipse(ctx, 0, s * 0.32, s * 0.19, s * 0.19, { fill: color, stroke: color, width: 1.2, zoom, seed: seed + 5, boilTick, amp: 0.3, offReg: 0, segments: 8 });
      brushStroke(ctx, [[s * 0.08, s * 0.34], [s * 0.06, s * 0.74], [-s * 0.32, s * 1.02]], { ...bOpts, minW: weight * 0.4, maxW: weight * 1.25, seed: seed + 9 });
      break;
    }
    case '~': {
      brushStroke(ctx, [
        [-s * 0.88, s * 0.16],
        [-s * 0.46, -s * 0.34],
        [0, s * 0.02],
        [s * 0.46, s * 0.36],
        [s * 0.88, -s * 0.14],
      ], { ...bOpts, minW: weight * 0.5, maxW: weight * 1.45, seed: seed + 1 });
      break;
    }
    case '?': {
      const pts = [
        [-s * 0.48, -s * 0.52],
        [-s * 0.34, -s * 0.88],
        [s * 0.06, -s * 0.98],
        [s * 0.48, -s * 0.80],
        [s * 0.56, -s * 0.42],
        [s * 0.30, -s * 0.06],
        [0, s * 0.16],
        [-s * 0.02, s * 0.42],
      ];
      brushStroke(ctx, pts, { ...bOpts, minW: weight * 0.58, maxW: weight * 1.75, seed: seed + 1 });
      inkEllipse(ctx, -s * 0.02, s * 0.84, s * 0.19, s * 0.19, { fill: color, stroke: color, width: 1.3, zoom, seed: seed + 12, boilTick, amp: 0.3, offReg: 0, segments: 8 });
      break;
    }
    case '.': {
      inkEllipse(ctx, 0, s * 0.52, s * 0.17, s * 0.17, { fill: color, stroke: color, width: 1.2, zoom, seed: seed + 1, boilTick, amp: 0.3, offReg: 0, segments: 8 });
      break;
    }
    case '—': {
      brushStroke(ctx, [[-s * 0.92, s * 0.04], [0, -s * 0.03], [s * 0.92, -s * 0.04]], { ...bOpts, seed: seed + 1 });
      break;
    }
    case '♪': {
      inkEllipse(ctx, -s * 0.28, s * 0.62, s * 0.38, s * 0.26, { fill: color, stroke: color, width: 1.8, zoom, seed: seed + 1, boilTick, amp: 0.35, offReg: 0, rot: -0.35, segments: 12 });
      brushStroke(ctx, [[s * 0.04, s * 0.56], [s * 0.06, -s * 0.2], [s * 0.10, -s * 0.92]], { ...bOpts, minW: weight * 0.7, maxW: weight * 1.5, seed: seed + 6 });
      brushStroke(ctx, [[s * 0.10, -s * 0.92], [s * 0.58, -s * 0.66], [s * 0.72, -s * 0.28], [s * 0.54, -s * 0.08]], { ...bOpts, minW: weight * 0.65, maxW: weight * 1.85, seed: seed + 11 });
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/**
 * Draw Arthur's organic hand-inked speech bubble (mouth-targeted tail stays strictly clear of head/cap!).
 */
export function drawHumanBubble(ctx, {
  x,
  y,
  tailX,
  tailY,
  glyphs,
  style = 'normal', // 'angry' | 'mumble' | 'warm' | 'cut'
  scale = 1.0,
  alpha = 1.0,
  boilTick = 0,
  zoom = 1.0,
  seed = 100,
  squashY = 1.0,
  highlightChar = null,
  highlightColor = PALETTE.angryInk,
}) {
  if (scale <= 0.01 || alpha <= 0.01) return;
  const charList = Array.from(glyphs);
  const glyphSize = style === 'angry' ? 42 : style === 'mumble' ? 25 : 34;
  const stepX = style === 'angry' ? 34 : style === 'mumble' ? 20 : 28;
  const rx = Math.max(56, (charList.length * stepX) * 0.54 + (style === 'angry' ? 40 : 28));
  const ry = style === 'angry' ? 58 : style === 'mumble' ? 32 : 44;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale * squashY);

  const fill = style === 'angry' ? PALETTE.angryFill : PALETTE.face;
  const stroke = style === 'angry' ? PALETTE.angryInk : (style === 'mumble' ? PALETTE.inkSoft : PALETTE.ink);
  const strokeW = style === 'angry' ? 4.2 : style === 'mumble' ? 2.5 : 3.2;

  const lx = (tailX - x) / Math.max(scale, 0.05);
  const ly = (tailY - y) / Math.max(scale * squashY, 0.05);

  if (style === 'angry') {
    // Organic curved mid-century cartoon burst (scalloped concave arcs instead of flat rigid triangles!)
    const spikes = 14;
    ctx.save();
    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i < spikes; i++) {
      const a0 = (i / spikes) * Math.PI * 2;
      const a1 = ((i + 0.5) / spikes) * Math.PI * 2;
      const mult = 1.24 + ((hashInt(seed + i * 23) & 15) / 15) * 0.22;
      outerPts.push([Math.cos(a0) * rx * mult, Math.sin(a0) * ry * mult]);
      innerPts.push([Math.cos(a1) * rx * 0.88, Math.sin(a1) * ry * 0.88]);
    }
    const traceBurst = (ox, oy) => {
      ctx.beginPath();
      ctx.moveTo(outerPts[0][0] + ox, outerPts[0][1] + oy);
      for (let i = 0; i < spikes; i++) {
        const nextOuter = outerPts[(i + 1) % spikes];
        ctx.quadraticCurveTo(innerPts[i][0] + ox, innerPts[i][1] + oy, nextOuter[0] + ox, nextOuter[1] + oy);
      }
      ctx.closePath();
    };
    ctx.fillStyle = fill;
    traceBurst(2.2, 2.2);
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = inkWidth(strokeW, zoom);
    ctx.lineJoin = 'round';
    traceBurst(0, 0);
    ctx.stroke();

    // Organic lightning pointer aimed cleanly toward mouth (stopping short of cap!)
    const dir = Math.atan2(ly, lx);
    const px = Math.cos(dir) * rx * 0.78;
    const py = Math.sin(dir) * ry * 0.78;
    inkPoly(ctx, [
      [px - Math.sin(dir) * 14, py + Math.cos(dir) * 14],
      [lx, ly],
      [px + Math.sin(dir) * 14, py - Math.cos(dir) * 14],
    ], { fill, stroke, width: strokeW * 0.88, zoom, seed: seed + 90, boilTick, amp: 0.9, offReg: 1.2, close: false, subdivide: false });
    ctx.restore();
  } else {
    const tailAnchorX = clamp(lx * 0.42, -rx * 0.52, rx * 0.52);
    const tailAnchorY = ry * 0.76;
    inkPoly(ctx, [
      [tailAnchorX - 10, tailAnchorY],
      [lx, ly],
      [tailAnchorX + 12, tailAnchorY],
    ], { fill, stroke, width: strokeW, zoom, seed: seed + 44, boilTick, amp: 0.85, offReg: 1.3, close: false, subdivide: false });
    inkEllipse(ctx, 0, 0, rx, ry, { fill, stroke, width: strokeW, zoom, seed, boilTick, amp: 1.1, offReg: 1.5 });
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(tailAnchorX + 1, tailAnchorY - 2, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lively variable-scale & bounce hand-inked glyphs
  const totalW = (charList.length - 1) * stepX;
  for (let i = 0; i < charList.length; i++) {
    const ch = charList[i];
    if (ch === ' ') continue;
    const gx = -totalW * 0.5 + i * stepX;
    const bounceScale = style === 'angry'
      ? 0.92 + ((hashInt(seed + i * 11) & 15) / 15) * 0.28
      : 0.95 + ((hashInt(seed + i * 17) & 15) / 15) * 0.14;
    const gy = style === 'angry'
      ? Math.sin(i * 2.0) * 6.5
      : style === 'mumble'
        ? i * 1.2 - 1
        : Math.sin(i * 1.5) * 3.0;
    const isHi = highlightChar && ch === highlightChar;
    const cColor = isHi ? highlightColor : (style === 'angry' && i % 2 === 0 ? PALETTE.angryInk : stroke);
    drawHandGlyph(ctx, ch, gx, gy, glyphSize * bounceScale * (isHi ? 1.18 : 1.0), {
      color: cColor,
      zoom,
      seed: seed + 200 + i * 31,
      boilTick,
      weight: style === 'angry' ? 3.9 : style === 'mumble' ? 2.4 : (isHi ? 3.6 : 3.1),
    });
  }

  ctx.restore();
}

/**
 * Rigid, non-boiling clinical LLM thinking pill (`• • •`).
 */
export function drawThinkingPill(ctx, x, y, t, {
  scale = 1.0,
  alpha = 1.0,
  tailDir = 'down',
  zoom = 1.0,
} = {}) {
  if (scale <= 0.01 || alpha <= 0.01) return;
  const w = 78;
  const h = 38;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = PALETTE.uiShadow;
  roundRectPath(ctx, -w / 2 + 2, -h / 2 + 4, w, h, 19);
  ctx.fill();

  ctx.fillStyle = PALETTE.uiBg;
  ctx.strokeStyle = PALETTE.uiBorder;
  ctx.lineWidth = Math.max(2.4, 1.8 / Math.max(zoom, 0.2));
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 19);
  ctx.fill();
  ctx.stroke();

  if (tailDir === 'down') {
    ctx.beginPath();
    ctx.moveTo(-7, h / 2 - 1);
    ctx.lineTo(0, h / 2 + 9);
    ctx.lineTo(7, h / 2 - 1);
    ctx.closePath();
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-7, h / 2);
    ctx.lineTo(0, h / 2 + 9);
    ctx.lineTo(7, h / 2);
    ctx.stroke();
  }

  for (let i = 0; i < 3; i++) {
    const phase = (t * 3.4 - i * 0.28) % 1.0;
    const bounce = Math.sin(clamp(phase * 1.8, 0, 1) * Math.PI);
    const dx = (i - 1) * 18;
    const dy = -bounce * 5.5;
    const r = 4.6 + bounce * 1.1;
    ctx.fillStyle = bounce > 0.35 ? PALETTE.uiBorder : '#7E909B';
    ctx.beginPath();
    ctx.arc(dx, dy + 1, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Helper to draw monospace tokens inside an LLM card with deepened contrast & tight `:(` / `:)` kerning!
 */
function drawLlmCardText(ctx, visibleLines, left, top, padX, padY, fontSize, lineHeight, showCursor, cursorLine, freezeCursor, finished, t) {
  ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  for (let i = 0; i < visibleLines.length; i++) {
    const ln = visibleLines[i];
    const ty = top + padY + i * lineHeight;
    let cx = left + padX;
    let idx = 0;
    while (idx < ln.length) {
      let tok = ln[idx];
      let col = PALETTE.uiText;
      if (ln.startsWith('★!', idx)) {
        tok = '★!';
        col = PALETTE.uiGold;
      } else if (ln.startsWith('✓', idx)) {
        tok = '✓';
        col = PALETTE.uiGreen;
      } else if (ln.startsWith(':(', idx) || ln.startsWith(':)', idx)) {
        // Tight emoticon kerning (-32% advance between `:` and paren!)
        const isSad = ln[idx + 1] === '(';
        ctx.fillStyle = isSad ? '#C23D2B' : PALETTE.uiGreen;
        ctx.fillText(':', cx, ty);
        const colonW = ctx.measureText(':').width;
        ctx.fillText(ln[idx + 1], cx + colonW * 0.64, ty);
        cx += colonW * 0.64 + ctx.measureText(ln[idx + 1]).width;
        idx += 2;
        continue;
      } else if (tok === '•') {
        col = '#486270';
      } else if (tok === '♪') {
        col = '#1E313D'; // Full crisp charcoal-ink contrast against pure white!
      }
      ctx.fillStyle = col;
      ctx.fillText(tok, cx, ty);
      cx += ctx.measureText(tok).width;
      idx += tok.length;
    }

    if (showCursor && i === cursorLine) {
      const blinkOn = freezeCursor ? true : (Math.floor(t * 5.2) % 2 === 0 || !finished);
      if (blinkOn) {
        ctx.fillStyle = freezeCursor ? '#526570' : '#283842';
        ctx.fillRect(cx + 2, ty + 2, fontSize * 0.56, fontSize * 0.96);
      }
    }
  }
}

/**
 * Rigid, non-boiling clinical LLM chat card with token streaming, blinking cursor,
 * optional frame-bonk scrollbar, fracture shear, and genuine Voronoi ink-bearing shatter!
 */
export function drawLlmCard(ctx, {
  x,
  bottomY,
  tailX = null,
  tailY = null,
  lines,
  revealChars = 999,
  t = 0,
  fontSize = 23,
  lineHeight = 32,
  padX = 20,
  padY = 16,
  minWidth = 140,
  showCursor = true,
  freezeCursor = false,
  scrollbar = false,
  scrollProgress = 0,
  scale = 1.0,
  alpha = 1.0,
  zoom = 1.0,
  crackProgress = 0,
  crumbleProgress = 0,
  floorY = 780,
}) {
  if (scale <= 0.01 || alpha <= 0.01) return;

  const visibleLines = [];
  let remaining = Math.floor(revealChars);
  let cursorLine = 0;
  let finished = true;

  for (let i = 0; i < lines.length; i++) {
    const full = lines[i];
    if (remaining <= 0 && i > 0) {
      finished = false;
      break;
    }
    if (remaining >= full.length) {
      visibleLines.push(full);
      remaining -= full.length;
      cursorLine = i;
    } else {
      visibleLines.push(full.slice(0, Math.max(0, remaining)));
      cursorLine = i;
      remaining = 0;
      finished = false;
      break;
    }
  }
  if (visibleLines.length === 0) visibleLines.push('');

  ctx.save();
  ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;

  let maxTextW = 0;
  for (const ln of lines) {
    maxTextW = Math.max(maxTextW, ctx.measureText(ln + '▌').width);
  }
  const extraScroll = scrollbar ? 16 : 0;
  const w = Math.max(minWidth, maxTextW + padX * 2 + extraScroll);
  const h = visibleLines.length * lineHeight + padY * 2 - (lineHeight - fontSize) * 0.35;
  const left = x - w / 2;
  const top = bottomY - h;
  const borderW = Math.max(2.6, 1.8 / Math.max(zoom, 0.25));

  // --- AUTHENTIC VORONOI / FRACTURED CERAMIC SHATTER WITH CLIPPED CARD INK! ---
  if (crumbleProgress > 0.01 || crackProgress > 0.25) {
    // Render intact card to crisp 2x offscreen buffer so every shard carries REAL ink & borders!
    const dpr = 2;
    const bw = Math.ceil((w + 24) * dpr);
    const bh = Math.ceil((h + 24) * dpr);
    const buf = getShatterBuffer(bw, bh);
    const bctx = buf.getContext('2d');
    bctx.clearRect(0, 0, bw, bh);
    bctx.save();
    bctx.scale(dpr, dpr);
    bctx.translate(12, 12);
    bctx.fillStyle = PALETTE.uiBg;
    bctx.strokeStyle = PALETTE.uiBorder;
    bctx.lineWidth = borderW;
    roundRectPath(bctx, 0, 0, w, h, 14);
    bctx.fill();
    bctx.stroke();
    drawLlmCardText(bctx, visibleLines, 0, 0, padX, padY, fontSize, lineHeight, showCursor, cursorLine, freezeCursor, finished, t);
    bctx.restore();

    // 11 irregular jagged fracture shards with beveled rounded outer corners (zero square ghosts!)
    const shards = [
      [[0.04, 0], [0.28, 0], [0.34, 0.38], [0.14, 0.48], [0, 0.36], [0, 0.08]],
      [[0.28, 0], [0.62, 0], [0.54, 0.34], [0.34, 0.38]],
      [[0.62, 0], [0.96, 0], [1.0, 0.08], [1.0, 0.32], [0.74, 0.44], [0.54, 0.34]],
      [[0, 0.36], [0.14, 0.48], [0.26, 0.72], [0, 0.76]],
      [[0.14, 0.48], [0.34, 0.38], [0.54, 0.34], [0.48, 0.66], [0.26, 0.72]],
      [[0.54, 0.34], [0.74, 0.44], [0.78, 0.72], [0.48, 0.66]],
      [[0.74, 0.44], [1.0, 0.32], [1.0, 0.68], [0.78, 0.72]],
      [[0, 0.76], [0.26, 0.72], [0.22, 1.0], [0.04, 1.0], [0, 0.92]],
      [[0.26, 0.72], [0.48, 0.66], [0.56, 1.0], [0.22, 1.0]],
      [[0.48, 0.66], [0.78, 0.72], [0.80, 1.0], [0.56, 1.0]],
      [[0.78, 0.72], [1.0, 0.68], [1.0, 0.92], [0.96, 1.0], [0.80, 1.0]],
    ];

    const p = clamp(crumbleProgress, 0, 1);
    const cp = clamp(crackProgress, 0, 1);

    for (let i = 0; i < shards.length; i++) {
      const poly = shards[i].map(([u, v]) => [u * w, v * h]);
      const cx0 = poly.reduce((a, pt) => a + pt[0], 0) / poly.length;
      const cy0 = poly.reduce((a, pt) => a + pt[1], 0) / poly.length;
      const h1 = ((hashInt(i * 719 + 11) & 255) / 255) - 0.5;
      const h2 = ((hashInt(i * 431 + 29) & 255) / 255) - 0.5;

      // Subtle shear split during crack phase, then staggered parabolic tumble!
      const shearX = (cx0 - w * 0.5) * 0.045 * cp;
      const shearY = (cy0 - h * 0.5) * 0.045 * cp + h2 * 3.5 * cp;

      // Bottom shards break loose earlier than top shards!
      const delay = (1 - cy0 / Math.max(h, 1)) * 0.24 + Math.abs(h1) * 0.12;
      const lp = p > 0 ? clamp((p - delay) / (1 - delay), 0, 1) : 0;

      const worldY0 = top + cy0;
      const maxDrop = Math.max(12, floorY - worldY0 - 6);
      const dropY = lp > 0 ? Math.min(maxDrop, lp * lp * maxDrop * 1.55) : 0;
      const driftX = lp * (h1 * 88 + (cx0 - w * 0.5) * 0.35);
      const rot = cp * h1 * 0.08 + lp * (h1 * 2.8 + (i % 2 === 0 ? 0.65 : -0.65));
      const shardScale = lerp(1.0, 0.72, lp);
      const shardAlpha = alpha * (1 - clamp((lp - 0.78) / 0.22, 0, 1) * 0.45);

      ctx.save();
      ctx.globalAlpha *= shardAlpha;
      ctx.translate(left + cx0 + shearX + driftX, top + cy0 + shearY + dropY);
      ctx.rotate(rot);
      ctx.scale(shardScale, shardScale);

      // Clip to jagged shard polygon & stamp the REAL card image inside it!
      ctx.beginPath();
      ctx.moveTo(poly[0][0] - cx0, poly[0][1] - cy0);
      for (let k = 1; k < poly.length; k++) {
        ctx.lineTo(poly[k][0] - cx0, poly[k][1] - cy0);
      }
      ctx.closePath();
      ctx.save();
      ctx.clip();
      ctx.drawImage(buf, -cx0 - 12, -cy0 - 12, w + 24, h + 24);
      ctx.restore();

      // Crisp dark fracture seam border around shard!
      ctx.strokeStyle = PALETTE.uiBorder;
      ctx.lineWidth = Math.max(1.8, 1.4 / Math.max(zoom, 0.25));
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // 3 tiny UPA chalk-dust puffs drifting out of the fracture!
    if (p > 0.05 && p < 0.75) {
      const dp = segT(p, 0.05, 0.75);
      const da = Math.sin(dp * Math.PI) * 0.55;
      ctx.save();
      ctx.globalAlpha *= da;
      ctx.fillStyle = '#E5DFD0';
      ctx.beginPath(); ctx.arc(left + w * 0.25 - dp * 22, top + h * 0.6 + dp * 28, 7 + dp * 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(left + w * 0.74 + dp * 26, top + h * 0.45 + dp * 32, 6 + dp * 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(left + w * 0.50, top + h * 0.8 + dp * 24, 5 + dp * 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    return { left, top, w, h };
  }

  ctx.globalAlpha *= alpha;
  ctx.translate(x, bottomY);
  ctx.scale(scale, scale);
  ctx.translate(-x, -bottomY);

  // Drop shadow
  ctx.fillStyle = PALETTE.uiShadow;
  roundRectPath(ctx, left + 3, top + 5, w, h, 14);
  ctx.fill();

  // Main rigid clinical white card (ZERO boil!)
  ctx.fillStyle = PALETTE.uiBg;
  ctx.strokeStyle = PALETTE.uiBorder;
  ctx.lineWidth = borderW;
  roundRectPath(ctx, left, top, w, h, 14);
  ctx.fill();
  ctx.stroke();

  if (tailX !== null && tailY !== null) {
    const tx = clamp(tailX, left + 22, left + w - 22);
    ctx.beginPath();
    ctx.moveTo(tx - 9, bottomY - 1);
    ctx.lineTo(tailX, tailY);
    ctx.lineTo(tx + 9, bottomY - 1);
    ctx.closePath();
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx - 9, bottomY);
    ctx.lineTo(tailX, tailY);
    ctx.lineTo(tx + 9, bottomY);
    ctx.stroke();
  }

  if (scrollbar) {
    const trackX = left + w - 13;
    const trackY = top + 12;
    const trackH = h - 24;
    ctx.fillStyle = '#E4EBEE';
    roundRectPath(ctx, trackX, trackY, 6, trackH, 3);
    ctx.fill();
    const thumbH = Math.max(24, trackH * 0.34);
    const thumbY = trackY + (trackH - thumbH) * clamp(scrollProgress, 0, 1);
    ctx.fillStyle = '#6D828E';
    roundRectPath(ctx, trackX, thumbY, 6, thumbH, 3);
    ctx.fill();
  }

  drawLlmCardText(ctx, visibleLines, left, top, padX, padY, fontSize, lineHeight, showCursor, cursorLine, freezeCursor, finished, t);

  ctx.restore();
  return { left, top, w, h };
}

function segT(t, t0, t1) {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp((t - t0) / (t1 - t0), 0, 1);
}

/**
 * Draw glowing hand-inked Lightbulb (S03b).
 */
export function drawLightbulb(ctx, x, y, scale, alpha, boilTick, zoom = 1.0) {
  if (scale <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const grad = ctx.createRadialGradient(0, -10, 4, 0, -10, 52);
  grad.addColorStop(0, 'rgba(245, 196, 61, 0.72)');
  grad.addColorStop(0.55, 'rgba(245, 196, 61, 0.22)');
  grad.addColorStop(1, 'rgba(245, 196, 61, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -10, 52, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 6; i++) {
    const ang = -Math.PI + (i / 5) * Math.PI;
    inkLine(ctx, Math.cos(ang) * 28, -12 + Math.sin(ang) * 28, Math.cos(ang) * 42, -12 + Math.sin(ang) * 42, {
      color: '#C67A0D', width: 3.1, zoom, seed: 500 + i * 7, boilTick, amp: 0.65,
    });
  }

  inkEllipse(ctx, 0, -12, 20, 22, { fill: '#FBE07D', stroke: PALETTE.ink, width: 3.1, zoom, seed: 520, boilTick, amp: 0.8, offReg: 1.4 });
  inkPoly(ctx, [[-10, 7], [10, 7], [8, 22], [-8, 22]], { fill: '#D0D6D9', stroke: PALETTE.ink, width: 2.8, zoom, seed: 530, boilTick, amp: 0.55, offReg: 1.0 });
  inkLine(ctx, -8, 13, 8, 13, { width: 2.0, zoom, seed: 535, boilTick, amp: 0.4 });
  inkLine(ctx, -7, 18, 7, 18, { width: 2.0, zoom, seed: 536, boilTick, amp: 0.4 });
  inkPoly(ctx, [[-5, 6], [-5, -10], [0, -16], [5, -10], [5, 6]], { stroke: '#B36B0C', width: 2.2, zoom, seed: 540, boilTick, amp: 0.45, close: false, subdivide: false });
  ctx.restore();
}

/**
 * Draw Arthur's dashed warm thought cloud containing a BOLD, unmistakable UPA vignette:
 * a cozy miniature bespectacled friend sitting in a warm armchair raising a steaming teacup!
 */
export function drawFriendThoughtCloud(ctx, x, y, originX, originY, {
  scale = 1.0,
  alpha = 1.0,
  ghost = false,
  popProgress = 0,
  wavePhase = 0,
  boilTick = 0,
  zoom = 1.0,
}) {
  if (scale <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha * (ghost ? 0.68 : 1.0);

  if (popProgress > 0.01) {
    // Crisp radial pop burst (6 dotted ink bursts + clean radial ticks!)
    const p = clamp(popProgress, 0, 1);
    const ringAlpha = (1 - p) * 0.92;
    ctx.save();
    ctx.globalAlpha *= ringAlpha;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const r0 = 20 + p * 36;
      const r1 = 36 + p * 74;
      inkLine(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.75, x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.75, {
        color: PALETTE.inkSoft, width: 2.8, zoom, seed: 600 + i * 5, boilTick, amp: 0.6,
      });
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  for (let i = 0; i < 3; i++) {
    const u = (i + 1) / 4.2;
    const bx = lerp(originX, x, u);
    const by = lerp(originY, y + 52, u);
    const r = 6.5 + i * 4.5;
    inkEllipse(ctx, bx, by, r, r * 0.86, {
      fill: '#FFFDF7',
      stroke: ghost ? PALETTE.inkSoft : PALETTE.ink,
      width: 2.3, zoom, seed: 610 + i * 11, boilTick, amp: 0.55, offReg: 1.0,
    });
  }

  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Scalloped fluffy warm cloud
  const lobes = [
    [-68, 12, 36, 30],
    [-40, -26, 40, 32],
    [10, -32, 46, 34],
    [62, -16, 36, 30],
    [70, 20, 34, 28],
    [24, 36, 44, 26],
    [-28, 36, 42, 26],
  ];
  ctx.fillStyle = '#FFFDF7';
  for (const [lx, ly, rx, ry] of lobes) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.strokeStyle = ghost ? '#5F5A51' : PALETTE.ink;
  ctx.lineWidth = inkWidth(3.0, zoom);
  ctx.setLineDash([10, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(2, 2, 98, 62, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // BOLD 3-SILHOUETTE COZY VIGNETTE: armchair + tiny friend + cheerful steaming teacup!
  ctx.save();
  ctx.translate(-4, 10);
  // Warm crimson-ochre armchair back & arms
  inkPoly(ctx, [[-44, 26], [-48, -22], [12, -26], [16, 26]], {
    fill: '#D88D48', stroke: PALETTE.ink, width: 2.6, zoom, seed: 640, boilTick, amp: 0.5, offReg: 1.0, subdivide: false,
  });
  inkPoly(ctx, [[-52, 2], [-36, 2], [-36, 26], [-52, 26]], {
    fill: '#BD7231', stroke: PALETTE.ink, width: 2.4, zoom, seed: 645, boilTick, amp: 0.45, offReg: 0.8, subdivide: false,
  });
  // Tiny friend coat & head (clean readable profile!)
  inkPoly(ctx, [[-28, 22], [-24, -4], [2, -4], [6, 22]], {
    fill: PALETTE.smock, stroke: PALETTE.ink, width: 2.5, zoom, seed: 655, boilTick, amp: 0.45, offReg: 0.8, subdivide: false,
  });
  inkEllipse(ctx, -12, -20, 14, 13, { fill: PALETTE.face, stroke: PALETTE.ink, width: 2.5, zoom, seed: 660, boilTick, amp: 0.4, offReg: 0.6 });
  // Little friendly bulbous nose & round glasses!
  inkEllipse(ctx, 2, -19, 8.5, 5.8, { fill: PALETTE.face, stroke: PALETTE.ink, width: 2.3, zoom, seed: 662, boilTick, amp: 0.35, offReg: 0.4 });
  ctx.fillStyle = PALETTE.face;
  ctx.beginPath(); ctx.ellipse(-3, -19, 5, 5, 0, 0, Math.PI * 2); ctx.fill();
  inkEllipse(ctx, -4, -23, 5.0, 5.0, { fill: '#FFFFFF', stroke: PALETTE.ink, width: 2.0, zoom, seed: 664, boilTick, amp: 0.25, offReg: 0, segments: 10 });
  inkEllipse(ctx, -3, -23, 1.8, 1.8, { fill: PALETTE.ink, stroke: null, zoom, seed: 665, boilTick, amp: 0.15, offReg: 0, segments: 8 });
  // Cheerful warm smile mustache & tiny folded paper cap!
  inkQuad(ctx, -10, -12, -1, -9, 8, -14, { width: 2.8, zoom, seed: 666, boilTick, amp: 0.3 });
  inkPoly(ctx, [[-25, -30], [-11, -44], [3, -30]], { fill: PALETTE.cap, stroke: PALETTE.ink, width: 2.3, zoom, seed: 668, boilTick, amp: 0.4, offReg: 0.6, subdivide: false });

  // Friendly arm raising a crisp steaming ceramic TEACUP ("come in for tea!")
  const cupBob = Math.sin(wavePhase * 5.5) * 3.5;
  inkLine(ctx, 0, 4, 24, -4 + cupBob, { color: PALETTE.smock, width: 7.5, zoom, seed: 672, boilTick, amp: 0.3 });
  inkLine(ctx, 0, 4, 24, -4 + cupBob, { color: PALETTE.ink, width: 2.2, zoom, seed: 673, boilTick, amp: 0.3 });
  // Steaming white teacup + handle!
  const cx = 35;
  const cy = -8 + cupBob;
  inkPoly(ctx, [[cx - 10, cy - 8], [cx + 10, cy - 8], [cx + 7, cy + 9], [cx - 7, cy + 9]], {
    fill: '#FFFFFF', stroke: PALETTE.ink, width: 2.3, zoom, seed: 676, boilTick, amp: 0.35, offReg: 0.5, subdivide: false,
  });
  inkEllipse(ctx, cx + 11, cy, 4.5, 5.5, { stroke: PALETTE.ink, width: 2.0, zoom, seed: 678, boilTick, amp: 0.25, segments: 10 });
  // Two warm curling steam wisps above teacup!
  inkQuad(ctx, cx - 3, cy - 13, cx - 7, cy - 22, cx - 2, cy - 30, { color: '#C67A0D', width: 2.0, zoom, seed: 681, boilTick, amp: 0.4 });
  inkQuad(ctx, cx + 4, cy - 13, cx + 8, cy - 22, cx + 3, cy - 29, { color: '#C67A0D', width: 2.0, zoom, seed: 682, boilTick, amp: 0.4 });
  ctx.restore();

  ctx.restore();
}

/**
 * Smooth calligraphic boiling Question Mark with bold solid dot!
 */
export function drawQuestionMark(ctx, x, y, {
  scale = 1.0,
  alpha = 1.0,
  rot = 0,
  muted = false,
  boilTick = 0,
  zoom = 1.0,
  seed = 700,
}) {
  if (scale <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  const col = muted ? PALETTE.inkSoft : PALETTE.ink;
  const pts = [
    [-16, -24],
    [-14, -37],
    [-2, -45],
    [13, -43],
    [22, -31],
    [20, -17],
    [10, -6],
    [1, 3],
    [0, 15],
  ];
  brushStroke(ctx, pts, { color: col, minW: 3.0, maxW: 7.4, zoom, seed, boilTick, amp: 0.7 });
  inkEllipse(ctx, 0, 31, 5.8, 5.8, {
    fill: col, stroke: col, width: 1.6, zoom, seed: seed + 15, boilTick, amp: 0.4, offReg: 0, segments: 10,
  });
  ctx.restore();
}

export function drawImpactStar(ctx, x, y, progress, boilTick, zoom = 1.0) {
  if (progress <= 0 || progress >= 1) return;
  const p = easeOutCubic(progress);
  const alpha = 1 - p;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const r0 = 8 + p * 16;
    const r1 = 24 + p * 46;
    brushStroke(ctx, [
      [Math.cos(a) * r0, Math.sin(a) * r0],
      [Math.cos(a) * r1, Math.sin(a) * r1],
    ], {
      color: i % 2 === 0 ? PALETTE.angryInk : PALETTE.ink,
      minW: 1.8, maxW: 5.0, zoom, seed: 740 + i * 5, boilTick, amp: 0.6,
    });
  }
  ctx.restore();
}

export function drawSoundTickle(ctx, x1, y1, x2, y2, progress, boilTick, zoom = 1.0) {
  if (progress <= 0 || progress >= 1) return;
  const alpha = Math.sin(progress * Math.PI);
  const px = lerp(x1, x2, progress);
  const py = lerp(y1, y2, progress) - Math.sin(progress * Math.PI) * 18;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(px, py);
  ctx.rotate(ang);
  for (let i = 0; i < 3; i++) {
    const r = 8 + i * 7;
    ctx.strokeStyle = PALETTE.inkSoft;
    ctx.lineWidth = inkWidth(2.3, zoom);
    ctx.beginPath();
    ctx.arc(-8, 0, r, -0.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawKnockRings(ctx, x, y, progress, boilTick, zoom = 1.0) {
  if (progress <= 0 || progress >= 1) return;
  const p = easeOutCubic(progress);
  ctx.save();
  ctx.globalAlpha *= (1 - p);
  for (let i = 0; i < 2; i++) {
    const r = 10 + (p + i * 0.25) * 34;
    inkEllipse(ctx, x, y, r, r * 0.55, {
      stroke: PALETTE.ink, width: 2.4, zoom, seed: 780 + i * 9, boilTick, amp: 0.6, segments: 14,
    });
  }
  ctx.restore();
}

export function drawSweatDrop(ctx, x, y, progress, boilTick, zoom = 1.0) {
  if (progress <= 0 || progress >= 1) return;
  const p = clamp(progress, 0, 1);
  const dx = p * 26;
  const dy = -Math.sin(p * Math.PI) * 26 + p * p * 38;
  const alpha = 1 - clamp((p - 0.72) / 0.28, 0, 1);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x + dx, y + dy);
  ctx.rotate(0.45 + p * 0.4);
  inkPoly(ctx, [[0, -14], [9, 3], [6, 12], [-6, 12], [-9, 3]], {
    fill: PALETTE.sweat, stroke: PALETTE.ink, width: 2.3, zoom, seed: 810, boilTick, amp: 0.5, offReg: 0.8,
  });
  ctx.restore();
}

export function drawScratchArcs(ctx, x, y, t, boilTick, zoom = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 2; i++) {
    const j = Math.sin(t * 28 + i * 2.4) * 3.5;
    inkQuad(ctx, 14 + i * 11, -18 + j, 24 + i * 11, -8 + j, 16 + i * 11, 4 + j, {
      color: PALETTE.inkSoft, width: 2.2, zoom, seed: 830 + i * 7, boilTick, amp: 0.5,
    });
  }
  ctx.restore();
}

export function drawSmokeCurl(ctx, x, y, progress, boilTick, zoom = 1.0) {
  if (progress <= 0) return;
  const p = clamp(progress, 0, 1);
  const alpha = Math.sin(Math.min(p * 3, 1) * Math.PI * 0.5) * (1 - clamp((p - 0.65) / 0.35, 0, 1)) * 0.74;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const h = 24 + p * 90;
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const sway = Math.sin(u * 5.2 - p * 4.0) * (6 + u * 12);
    pts.push([x + sway, y - u * h]);
  }
  inkPoly(ctx, pts, {
    stroke: '#76736B', width: 2.6, zoom, seed: 850, boilTick, amp: 0.85, close: false, subdivide: false,
  });
  ctx.restore();
}

export function drawSighPuff(ctx, x, y, dir, progress, boilTick, zoom = 1.0) {
  if (progress <= 0 || progress >= 1) return;
  const p = easeOutCubic(progress);
  const alpha = Math.sin(p * Math.PI) * 0.70;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const px = x + dir * (16 + p * 68);
  const py = y + p * 18;
  inkQuad(ctx, x + dir * 8, y, x + dir * (14 + p * 30), y + 4, px, py, {
    color: '#7E796E', width: 2.2, zoom, seed: 870, boilTick, amp: 0.65,
  });
  inkEllipse(ctx, px + dir * 10, py + 2, 10 + p * 14, 7 + p * 9, {
    fill: 'rgba(255,253,247,0.62)', stroke: '#7E796E', width: 1.9, zoom, seed: 875, boilTick, amp: 0.65, offReg: 0,
  });
  ctx.restore();
}

export function drawElectricPop(ctx, x, y, progress, boilTick, zoom = 1.0) {
  if (progress <= 0 || progress >= 1) return;
  const p = easeOutCubic(progress);
  const alpha = 1 - p;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const r0 = 5 + p * 10;
    const r1 = 16 + p * 28;
    inkLine(ctx, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1, {
      color: i % 2 === 0 ? PALETTE.boltGold : PALETTE.plugRed,
      width: 2.8, zoom, seed: 880 + i * 5, boilTick, amp: 0.5,
    });
  }
  ctx.restore();
}
