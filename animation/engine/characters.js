/**
 * Articulated mid-century cartoon characters & props for "Nobody Home" (Hot Seat Pass 2):
 *  - Arthur: Solid perpendicular-normal foreground sleeve + full white mitten,
 *    equal-width grounded kneeling rear leg with smooth knee cap, opaque non-clipping
 *    squashed paper cap, opened eye-line + clean walrus droop mustache, true Pose-02 trip scramble,
 *    and clean pocket-parented vermilion paintbrush!
 *  - Hero Box: Crisp cabinet perspective closed meeting flaps + front-wrap kraft tape,
 *    folded side flaps when open, zero leg-spearing on splayed petals!
 *  - Cold LLM Engine: Light-slate metallic bezel on 3x3 wafer, sharp flat UPA LED rings,
 *    flared bolted megaphone bell, crisp hinged mid-flap jam, bolted chassis rail + bus wires,
 *    and red plug physically tracked to Arthur's yanked hand -> limp on paper floor!
 *  - Infinite Himalayan Mountain of Boxes: 4 receding depth strata bleeding cleanly off
 *    BOTH the right and top-right frame edges with progressive scale diminution, organic tilt,
 *    and thinned depth-scaled stadium-wave `• • •` pills!
 */

import {
  PALETTE,
  clamp,
  lerp,
  easeOutCubic,
  easeOutBack,
  inkWidth,
  inkLine,
  inkPoly,
  inkEllipse,
  inkQuad,
  inkLimb,
  mulberry32,
  roundRectPath,
} from './ink.js';
import { drawThinkingPill } from './grawlix.js';

/**
 * Helper to compute Arthur's front hand world position for exact prop coupling
 * (e.g. gripping the yanked red power plug cleanly in S05c!).
 */
export function getArthurFrontHandPos(x, y, state = {}) {
  const {
    bodyFacing = 1,
    kneel = 0,
    slump = 0,
    torsoTilt = 0,
    armPose = 'swing',
    armT = 0,
  } = state;
  const f = bodyFacing;
  const hipY = lerp(-106, -54, kneel) + slump * 12;
  const hipX = -f * slump * 6;
  const tilt = torsoTilt + f * (slump * 0.24 + kneel * 0.14);

  let hx = f * 12;
  let hy = -18;
  if (armPose === 'reachPlug') {
    const r = easeOutCubic(clamp(armT, 0, 1));
    hx = f * lerp(48, 126, r);
    hy = lerp(-34, -14, r);
  } else if (armPose === 'yankPlug') {
    const yk = easeOutBack(clamp(armT, 0, 1), 1.25);
    hx = f * lerp(126, 62, yk);
    hy = lerp(-14, -76, yk);
  }

  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const wx = x + hipX + hx * cosT - hy * sinT;
  const wy = y + hipY + hx * sinT + hy * cosT;
  return { x: wx, y: wy };
}

/**
 * Draw Arthur anchored with his feet/knee solidly on (x, y) (~296px tall at zoom 1.0).
 */
export function drawArthur(ctx, x, y, state = {}, boilTick = 0, zoom = 1.0) {
  const {
    bodyFacing = 1,
    headFacing = null,
    walkPhase = 0,
    walkAmp = 0,
    footHover = 0,
    kneel = 0,
    slump = 0,
    torsoTilt = 0,
    headTilt = 0,
    jumpY = 0,
    squashX = 1.0,
    squashY = 1.0,
    eyeMood = 'neutral',     // 'whistle'|'neutral'|'wide'|'angry'|'charmed'|'sad'|'wry'
    lookUp = 0,
    blink = false,
    mustacheMood = 'neutral',// 'neutral'|'happy'|'angry'|'charmed'|'sad'|'wry'
    talkWiggle = 0,
    earTwitch = 0,
    capOffsetY = 0,
    capTilt = 0,
    capSquish = 0,
    armPose = 'swing',
    armT = 0,
  } = state;

  const hf = headFacing === null ? bodyFacing : headFacing;
  const f = bodyFacing;

  ctx.save();
  ctx.translate(x, y + jumpY);

  // Grounded contact shadow on paper floor
  const shadowScale = clamp(1 + jumpY / 260, 0.35, 1.05);
  ctx.save();
  ctx.translate(0, -jumpY);
  ctx.fillStyle = 'rgba(64, 54, 38, 0.22)';
  ctx.beginPath();
  ctx.ellipse(kneel > 0.3 ? -f * 14 : 0, 3, 46 * shadowScale * (1 + kneel * 0.52), 9 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(squashX, squashY);

  // --- LOWER BODY (Full-width grounded trousers + smooth knee bend!) ---
  const hipY = lerp(-106, -56, kneel) + slump * 12;
  const hipX = -f * slump * 6;

  function drawLeg(side, seedBase) {
    const phase = walkPhase + (side > 0 ? 0 : Math.PI);
    let footX, footY, kneeX, kneeY, shoeRot = 0;

    if (armPose === 'scramble') {
      // True Pose-02 kinetic airborne bicycle scramble!
      const cyc = armT * 20 + (side > 0 ? 0.35 : Math.PI + 0.35);
      footX = hipX + Math.cos(cyc) * 48 - f * 8;
      footY = hipY + 74 + Math.sin(cyc) * 28;
      kneeX = lerp(hipX, footX, 0.5) + f * 16;
      kneeY = lerp(hipY, footY, 0.45) - 10;
      shoeRot = Math.sin(cyc) * 0.45;
    } else if (kneel > 0.05) {
      if (side > 0) {
        // Front knee bent forward, shoe planted flat on y = 0
        footX = lerp(hipX + f * 12, hipX + f * 38, kneel);
        footY = 0;
        kneeX = hipX + f * 48 * kneel;
        kneeY = lerp(hipY + 52, -46, kneel);
      } else {
        // Back knee PLANTED FIRMLY ON ground y = -7, rear shin thick & continuous to grounded rear toe!
        kneeX = hipX - f * 10 * kneel;
        kneeY = lerp(hipY + 52, -8, kneel);
        footX = lerp(hipX - f * 12, hipX - f * 68, kneel);
        footY = lerp(0, -10, kneel);
        shoeRot = -f * 0.52 * kneel;
      }
    } else {
      const stride = Math.sin(phase) * 34 * walkAmp;
      const lift = Math.max(0, -Math.cos(phase)) * 22 * walkAmp;
      const extraHover = (side > 0 ? footHover * 18 : 0);
      footX = hipX + stride + (side > 0 ? f * (12 + footHover * 18) : -f * 10);
      footY = -lift - extraHover;
      kneeX = (hipX + footX) * 0.5 + f * (6 + (lift + extraHover) * 0.45);
      kneeY = (hipY + footY) * 0.5 - (lift + extraHover) * 0.2;
      shoeRot = -f * clamp((lift + extraHover) * 0.015, 0, 0.35);
    }

    // Equal-width solid trousers via perpendicular inkLimb (ZERO pipe-cleaner shin or knee notch!)
    const thighR = 8.4;
    const kneeR = 7.8;
    const ankleR = 7.0;
    inkLimb(ctx, hipX, hipY, kneeX, kneeY, thighR, kneeR, {
      fill: PALETTE.trousers, stroke: PALETTE.ink, width: 3.0, zoom, seed: seedBase, boilTick, amp: 0.65, offReg: 1.0,
    });
    inkLimb(ctx, kneeX, kneeY, footX, footY - 9, kneeR, ankleR, {
      fill: PALETTE.trousers, stroke: PALETTE.ink, width: 3.0, zoom, seed: seedBase + 8, boilTick, amp: 0.65, offReg: 1.0,
    });
    // Seamless rounded knee patch bridging thigh & shin with zero gap!
    inkEllipse(ctx, kneeX, kneeY, kneeR * 0.96, kneeR * 0.96, {
      fill: PALETTE.trousers, stroke: null, zoom, seed: seedBase + 15, boilTick, amp: 0.3, offReg: 0.5, segments: 10,
    });

    // Grounded tan leather shoe (flat sole resting squarely on y = 0!)
    ctx.save();
    ctx.translate(footX, footY - 7);
    ctx.rotate(shoeRot);
    inkPoly(ctx, [
      [-11 * f, -7],
      [9 * f, -7],
      [22 * f, -1],
      [23 * f, 7],
      [-13 * f, 7],
    ], {
      fill: PALETTE.shoe, stroke: PALETTE.ink, width: 3.0, zoom,
      seed: seedBase + 20, boilTick, amp: 0.65, offReg: 1.1, subdivide: false,
    });
    ctx.restore();
  }

  // Draw BOTH legs BEFORE torso so Arthur's painter's smock hem naturally drapes over his hips!
  drawLeg(-1, 110);
  drawLeg(1, 130);

  // --- UPPER BODY PIVOT (at hips) ---
  ctx.save();
  const walkBob = Math.abs(Math.sin(walkPhase)) * -7 * walkAmp;
  ctx.translate(hipX, hipY + walkBob);
  const effectiveTilt = torsoTilt + f * (slump * 0.24 + kneel * 0.14);
  ctx.rotate(effectiveTilt);

  // Solid perpendicular-normal tapered sleeve + cuff + full white mitten hand!
  function drawArm(isFront, sx, sy, ex, ey, hx, hy, seedBase, handOpen = false) {
    const col = isFront ? PALETTE.smockSleeve : PALETTE.smockDark;
    inkLimb(ctx, sx, sy, ex, ey, 9.2, 8.2, {
      fill: col, stroke: PALETTE.ink, width: 2.9, zoom, seed: seedBase + 1, boilTick, amp: 0.6, offReg: 1.0,
    });
    inkLimb(ctx, ex, ey, hx, hy, 8.2, 7.2, {
      fill: col, stroke: PALETTE.ink, width: 2.9, zoom, seed: seedBase + 7, boilTick, amp: 0.6, offReg: 1.0,
    });
    // Seamless elbow joint fill
    inkEllipse(ctx, ex, ey, 7.8, 7.8, {
      fill: col, stroke: null, zoom, seed: seedBase + 11, boilTick, amp: 0.3, offReg: 0.5, segments: 10,
    });
    // Crisp cuff band right behind hand
    const ang = Math.atan2(hy - ey, hx - ex);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    const cx = hx - Math.cos(ang) * 9;
    const cy = hy - Math.sin(ang) * 9;
    inkLine(ctx, cx + nx * 7.5, cy + ny * 7.5, cx - nx * 7.5, cy - ny * 7.5, {
      color: PALETTE.ink, width: 2.4, zoom, seed: seedBase + 13, boilTick, amp: 0.35,
    });

    // Full chalk-white cartoon mitten hand (always clearly visible in foreground!)
    const hr = handOpen ? 12.8 : 11.2;
    inkEllipse(ctx, hx, hy, hr, hr * 0.88, {
      fill: PALETTE.face, stroke: PALETTE.ink, width: 2.8, zoom, seed: seedBase + 16, boilTick, amp: 0.55, offReg: 0.9, segments: 12,
    });
    inkEllipse(ctx, hx + f * 6.5, hy - 5.5, 4.6, 4.6, {
      fill: PALETTE.face, stroke: PALETTE.ink, width: 2.2, zoom, seed: seedBase + 20, boilTick, amp: 0.35, offReg: 0.4, segments: 8,
    });
  }

  // Compute arm coordinates by pose (ensuring idle/slump arms hang cleanly OUTSIDE/OVER torso!)
  let backArm = [-f * 10, -86, -f * 26, -50, -f * 16, -16];
  let frontArm = [f * 2, -84, -f * 6, -46, f * 2, -10];

  switch (armPose) {
    case 'swing': {
      const sw = Math.sin(walkPhase) * 34 * walkAmp;
      backArm = [-f * 10, -86, -f * 18 + sw * 0.55, -52, -f * 6 + sw, -18 - Math.abs(sw) * 0.15];
      frontArm = [-f * 2, -84, -f * 4 - sw * 0.55, -48, f * 4 - sw, -12 - Math.abs(sw) * 0.15];
      break;
    }
    case 'scramble': {
      // Wide kinetic windmilling arms (matches Pose 02!)
      const a1 = armT * 22;
      backArm = [-f * 10, -88, -f * 38, -112 + Math.sin(a1) * 18, -f * 56, -142 + Math.cos(a1) * 20];
      frontArm = [f * 10, -88, f * 38, -68 - Math.sin(a1) * 18, f * 58, -50 - Math.cos(a1) * 20];
      break;
    }
    case 'fist': {
      const sh = Math.sin(armT * 32) * 9;
      backArm = [-f * 10, -86, -f * 24, -52, -f * 16, -20];
      frontArm = [f * 8, -86, f * 42, -92 + sh * 0.4, f * 68, -118 + sh];
      break;
    }
    case 'dust': {
      const sw = Math.sin(armT * 18) * 18;
      backArm = [-f * 8, -82, f * 14, -46, f * 26 + sw, -10];
      frontArm = [f * 8, -82, f * 28, -42, f * 38 - sw, -8];
      break;
    }
    case 'waveBack': {
      const wv = Math.sin(armT * 16) * 14;
      backArm = [-f * 12, -88, -f * 46, -96, -f * 64, -124 + wv];
      frontArm = [f * 4, -84, f * 10, -48, f * 12, -14];
      break;
    }
    case 'scratch': {
      // Route elbow slightly BACK/OUTWARD so Arthur's iconic big-nose silhouette stays 100% clean!
      const sc = Math.sin(armT * 26) * 6;
      backArm = [-f * 10, -86, -f * 24, -52, -f * 16, -18];
      frontArm = [-f * 4, -84, -f * 46, -116, -f * 16 + sc, -158 + sc * 0.35];
      break;
    }
    case 'knock': {
      const tap = Math.pow(Math.max(0, Math.sin(armT * Math.PI)), 2) * 22;
      backArm = [-f * 10, -86, -f * 18, -50, -f * 12, -16];
      frontArm = [f * 8, -84, f * 48, -72, f * (76 + tap), -62 + tap * 0.3];
      break;
    }
    case 'clasp': {
      const lift = Math.sin(armT * 8) * 3.5;
      backArm = [-f * 8, -84, f * 22, -64, f * 36, -82 + lift];
      frontArm = [f * 6, -84, f * 26, -62, f * 42, -80 + lift];
      break;
    }
    case 'waveWarm': {
      const wv = Math.sin(armT * 14) * 16;
      backArm = [-f * 10, -86, -f * 18, -50, -f * 12, -16];
      frontArm = [f * 8, -86, f * 44, -92, f * 66 + wv * 0.4, -122 + wv];
      break;
    }
    case 'stopHands': {
      const j = Math.sin(armT * 18) * 6;
      backArm = [-f * 6, -86, f * 32, -88, f * 58, -110 + j];
      frontArm = [f * 8, -86, f * 44, -82, f * 72, -104 - j];
      break;
    }
    case 'pushCap': {
      const push = easeOutCubic(clamp(armT, 0, 1));
      backArm = [-f * 10, -86, -f * 18, -52, -f * 12, -18];
      frontArm = [f * 6, -86, f * 40, -116, f * 18, lerp(-140, -172, push)];
      break;
    }
    case 'ripTape': {
      const pull = easeOutCubic(clamp(armT, 0, 1));
      backArm = [-f * 6, -86, f * 44, -76, f * 76, -68];
      frontArm = [f * 8, -86, f * lerp(50, 26, pull), lerp(-82, -120, pull), f * lerp(88, 36, pull), lerp(-72, -148, pull)];
      break;
    }
    case 'ripWall': {
      const tug = Math.sin(armT * Math.PI);
      backArm = [-f * 6, -84, f * (46 - tug * 12), -64 - tug * 12, f * (82 - tug * 18), -46 - tug * 18];
      frontArm = [f * 8, -84, f * (52 - tug * 16), -58 - tug * 16, f * (90 - tug * 24), -36 - tug * 22];
      break;
    }
    case 'peekFlap': {
      const lift = Math.sin(armT * Math.PI);
      backArm = [-f * 10, -84, f * 24, -52, f * 40, -24];
      frontArm = [f * 8, -84, f * 56, -54 - lift * 22, f * 98, -26 - lift * 38];
      break;
    }
    case 'reachPlug': {
      const reach = easeOutCubic(clamp(armT, 0, 1));
      backArm = [-f * 10, -84, -f * 18, -48, -f * 12, -14];
      frontArm = [f * 8, -84, f * lerp(30, 68, reach), lerp(-58, -42, reach), f * lerp(48, 126, reach), lerp(-34, -14, reach)];
      break;
    }
    case 'yankPlug': {
      const yank = easeOutBack(clamp(armT, 0, 1), 1.25);
      backArm = [-f * 10, -84, -f * 18, -50, -f * 12, -16];
      frontArm = [f * 8, -84, f * lerp(68, 32, yank), lerp(-42, -62, yank), f * lerp(126, 62, yank), lerp(-14, -76, yank)];
      break;
    }
    case 'slump': {
      // Relaxed solid hanging arm clearly silhouetted over the coat with FULL visible white mitten!
      backArm = [-f * 12, -82, -f * 20, -44, -f * 12, -6];
      frontArm = [-f * 4, -80, -f * 10, -40, f * 4, -2];
      break;
    }
    case 'clapHands': {
      const cl = Math.abs(Math.sin(armT * Math.PI * 2.5));
      backArm = [-f * 6, -84, f * 26, -60, f * (44 - cl * 10), -58 + cl * 12];
      frontArm = [f * 8, -84, f * 30, -58, f * (48 - cl * 10), -56 - cl * 12];
      break;
    }
  }

  // Back arm behind torso
  drawArm(false, ...backArm, 150, armPose === 'stopHands' || armPose === 'waveBack');

  // --- TORSO: Iconic Pear-Shaped Prussian-Teal Painter's Smock ---
  inkPoly(ctx, [
    [-22, -98],
    [22, -98],
    [34, -46],
    [39, 4],
    [-39, 4],
    [-34, -46],
  ], {
    fill: PALETTE.smock, stroke: PALETTE.ink, width: 3.4, zoom,
    seed: 200, boilTick, amp: 1.05, offReg: 1.8,
  });

  // Lower hem shading band
  inkPoly(ctx, [[-34, -14], [34, -14], [37, 3], [-37, 3]], {
    fill: PALETTE.smockDark, stroke: null, zoom, seed: 208, boilTick, amp: 0.5, offReg: 0, alpha: 0.42,
  });

  // Crisp ivory shirt collar
  inkPoly(ctx, [[-14, -100], [0, -88], [14, -100]], {
    fill: PALETTE.face, stroke: PALETTE.ink, width: 2.6, zoom, seed: 215, boilTick, amp: 0.45, offReg: 0.8,
  });

  // Two small brass buttons down front center
  const bx = f * 12;
  inkEllipse(ctx, bx, -74, 3.2, 3.2, { fill: '#D9C28E', stroke: PALETTE.ink, width: 1.6, zoom, seed: 232, boilTick, amp: 0.25, offReg: 0, segments: 8 });
  inkEllipse(ctx, bx, -42, 3.2, 3.2, { fill: '#D9C28E', stroke: PALETTE.ink, width: 1.6, zoom, seed: 235, boilTick, amp: 0.25, offReg: 0, segments: 8 });

  // Pocket + tiny vermilion-dipped paintbrush (cleanly seated inside front chest pocket, never stabbing throat!)
  const px = f * 15;
  const py = -55;
  inkLine(ctx, px - f * 2, py - 4, px + f * 3, py - 22, { color: PALETTE.brushHandle, width: 4.4, zoom, seed: 222, boilTick, amp: 0.3 });
  inkLine(ctx, px - f * 2, py - 4, px + f * 3, py - 22, { color: PALETTE.ink, width: 1.5, zoom, seed: 223, boilTick, amp: 0.3 });
  inkPoly(ctx, [
    [px + f * 1, py - 20],
    [px + f * 7, py - 29],
    [px + f * 6, py - 18],
  ], {
    fill: PALETTE.brushTip, stroke: PALETTE.ink, width: 1.9, zoom, seed: 225, boilTick, amp: 0.35, offReg: 0.4, subdivide: false,
  });
  inkPoly(ctx, [[px - 9, py - 7], [px + 9, py - 7], [px + 8, py + 11], [px - 8, py + 11]], {
    fill: PALETTE.smockDark, stroke: PALETTE.ink, width: 2.2, zoom, seed: 228, boilTick, amp: 0.45, offReg: 0.7, subdivide: false,
  });

  // --- HEAD GROUP (independent 180° owl head-turn via hf!) ---
  ctx.save();
  ctx.translate(0, -104);
  const effectiveHeadTilt = headTilt + hf * slump * 0.22 - hf * lookUp * 0.34;
  ctx.rotate(effectiveHeadTilt);

  // Back ear (twitches when box snaps behind him in S01c!)
  ctx.save();
  ctx.translate(-hf * 26, -24);
  ctx.rotate(earTwitch * 0.32);
  inkEllipse(ctx, 0, 0, 7.5, 10, {
    fill: PALETTE.face, stroke: PALETTE.ink, width: 2.8, zoom, seed: 250, boilTick, amp: 0.55, offReg: 0.7, segments: 10,
  });
  inkQuad(ctx, -hf * 2, -4, hf * 2, 0, -hf * 2, 4, { width: 1.7, zoom, seed: 254, boilTick, amp: 0.3 });
  ctx.restore();

  // Chalk-ivory oval head
  inkEllipse(ctx, 0, -28, 28, 31, {
    fill: PALETTE.face, stroke: PALETTE.ink, width: 3.3, zoom, seed: 260, boilTick, amp: 0.85, offReg: 1.4,
  });

  // --- OPENED, EXPRESSIVE EYE-LINE (clearly readable at 150px & close-up!) ---
  const eyeX1 = hf * 6;
  const eyeX2 = hf * 19;
  const eyeY = -32 - lookUp * 4 + capSquish * 4;

  function drawOneEye(ex, ey, isFrontEye, seedBase) {
    if (blink || eyeMood === 'whistle' || eyeMood === 'charmed') {
      const arcDir = eyeMood === 'charmed' ? -5.8 : 4.5;
      inkQuad(ctx, ex - 5.5, ey, ex, ey + arcDir, ex + 5.5, ey, {
        color: PALETTE.ink, width: 2.8, zoom, seed: seedBase, boilTick, amp: 0.35,
      });
      return;
    }
    if (eyeMood === 'wide') {
      inkEllipse(ctx, ex, ey, 6.4, 7.4, { fill: '#FFFFFF', stroke: PALETTE.ink, width: 2.4, zoom, seed: seedBase, boilTick, amp: 0.35, offReg: 0, segments: 12 });
      inkEllipse(ctx, ex + hf * 1.6, ey - lookUp * 2, 2.6, 2.6, { fill: PALETTE.ink, stroke: null, zoom, seed: seedBase + 5, boilTick, amp: 0.2, offReg: 0, segments: 8 });
      return;
    }
    if (eyeMood === 'sad') {
      // Clear expressive half-lidded sad eye with visible white lower sclera & downward pupil!
      inkEllipse(ctx, ex, ey + 1, 5.8, 6.2, { fill: '#FFFFFF', stroke: PALETTE.ink, width: 2.2, zoom, seed: seedBase, boilTick, amp: 0.3, offReg: 0, segments: 12 });
      inkEllipse(ctx, ex + hf * 1.4, ey + 3.2, 2.7, 2.7, { fill: PALETTE.ink, stroke: null, zoom, seed: seedBase + 4, boilTick, amp: 0.2, offReg: 0, segments: 8 });
      // Heavy sloped eyelid covering top half cleanly
      ctx.fillStyle = PALETTE.face;
      ctx.beginPath();
      ctx.ellipse(ex, ey - 2.5, 6.8, 4.2, hf * -0.25, 0, Math.PI * 2);
      ctx.fill();
      inkLine(ctx, ex - 6.2, ey - 1.5 - hf * 1.4, ex + 6.2, ey + 0.5 + hf * 1.4, { color: PALETTE.ink, width: 2.7, zoom, seed: seedBase + 8, boilTick, amp: 0.3 });
      return;
    }
    // Crisp dark dot eye
    const r = isFrontEye ? 4.1 : 3.7;
    inkEllipse(ctx, ex, ey - lookUp * 2.5, r, r * 1.15, {
      fill: PALETTE.ink, stroke: null, zoom, seed: seedBase, boilTick, amp: 0.25, offReg: 0, segments: 8,
    });
  }

  drawOneEye(eyeX1, eyeY, false, 270);
  drawOneEye(eyeX2, eyeY + 0.4, true, 280);

  // Expressive floating eyebrows (always cleanly below cap brim!)
  const browLift = capSquish * 4;
  if (eyeMood === 'angry') {
    inkLine(ctx, eyeX1 - 6, eyeY - 11, eyeX1 + 6, eyeY - 6, { width: 3.1, zoom, seed: 290, boilTick, amp: 0.4 });
    inkLine(ctx, eyeX2 - 6, eyeY - 6, eyeX2 + 6, eyeY - 11, { width: 3.1, zoom, seed: 292, boilTick, amp: 0.4 });
  } else if (eyeMood === 'wide') {
    inkQuad(ctx, eyeX1 - 6, eyeY - 13, eyeX1, eyeY - 18, eyeX1 + 6, eyeY - 13, { width: 2.6, zoom, seed: 290, boilTick, amp: 0.35 });
    inkQuad(ctx, eyeX2 - 6, eyeY - 13, eyeX2, eyeY - 18, eyeX2 + 6, eyeY - 13, { width: 2.6, zoom, seed: 292, boilTick, amp: 0.35 });
  } else if (eyeMood === 'sad') {
    inkLine(ctx, eyeX1 - 6, eyeY - 7, eyeX1 + 5, eyeY - 12, { width: 2.7, zoom, seed: 290, boilTick, amp: 0.35 });
    inkLine(ctx, eyeX2 - 5, eyeY - 12, eyeX2 + 6, eyeY - 7, { width: 2.7, zoom, seed: 292, boilTick, amp: 0.35 });
  } else if (eyeMood === 'wry') {
    inkQuad(ctx, eyeX1 - 5, eyeY - 10, eyeX1, eyeY - 12, eyeX1 + 5, eyeY - 10, { width: 2.5, zoom, seed: 290, boilTick, amp: 0.35 });
    inkQuad(ctx, eyeX2 - 6, eyeY - 12, eyeX2, eyeY - 18, eyeX2 + 6, eyeY - 13, { width: 2.8, zoom, seed: 292, boilTick, amp: 0.35 });
  } else if (eyeMood === 'charmed') {
    inkQuad(ctx, eyeX1 - 5, eyeY - 11, eyeX1, eyeY - 15, eyeX1 + 5, eyeY - 11, { width: 2.5, zoom, seed: 290, boilTick, amp: 0.35 });
    inkQuad(ctx, eyeX2 - 5, eyeY - 11, eyeX2, eyeY - 15, eyeX2 + 5, eyeY - 11, { width: 2.5, zoom, seed: 292, boilTick, amp: 0.35 });
  } else {
    inkLine(ctx, eyeX1 - 5, eyeY - 10 + browLift, eyeX1 + 5, eyeY - 10 + browLift, { width: 2.5, zoom, seed: 290, boilTick, amp: 0.35 });
    inkLine(ctx, eyeX2 - 5, eyeY - 10 + browLift, eyeX2 + 5, eyeY - 10 + browLift, { width: 2.5, zoom, seed: 292, boilTick, amp: 0.35 });
  }

  // --- SIGNATURE BULBOUS BIG NOSE (cleanly blended into cheek, ZERO open hook!) ---
  inkEllipse(ctx, hf * 27, -20, 21, 14, {
    fill: PALETTE.face, stroke: PALETTE.ink, width: 3.3, zoom, seed: 300, boilTick, amp: 0.75, offReg: 1.3, segments: 18,
  });
  // Cleanly mask inner nose ellipse edge into cheek fill
  ctx.fillStyle = PALETTE.face;
  ctx.beginPath();
  ctx.ellipse(hf * 11, -20, 14, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- EXPRESSIVE WALRUS MUSTACHE (stays cleanly ABOVE chin/collar in sad droop!) ---
  ctx.save();
  const mw = Math.sin(armT * 38) * 3.2 * talkWiggle;
  ctx.translate(hf * 14, -7 + mw * 0.35);

  if (mustacheMood === 'sad') {
    // Wide softly curved downward walrus handlebar (strictly above collar — never a spiky beard!)
    inkPoly(ctx, [
      [-hf * 16, 4],
      [-hf * 8, -5],
      [hf * 9, -5],
      [hf * 23, 2],
      [hf * 24, 9],
      [hf * 15, 7],
      [hf * 6, 3],
      [-hf * 7, 4],
      [-hf * 15, 9],
    ], {
      fill: PALETTE.ink, stroke: PALETTE.ink, width: 2.1, zoom, seed: 310, boilTick, amp: 0.65, offReg: 0.5, subdivide: false,
    });
  } else {
    let tipY = 1;
    let backTipY = 1;
    let spread = 24;
    if (mustacheMood === 'happy' || mustacheMood === 'charmed') {
      tipY = -7; backTipY = -5; spread = 26;
    } else if (mustacheMood === 'angry') {
      tipY = -3; backTipY = -4; spread = 30;
    } else if (mustacheMood === 'wry') {
      tipY = -9; backTipY = 2; spread = 25;
    }
    inkPoly(ctx, [
      [-hf * 15, backTipY],
      [-hf * 6, -6],
      [hf * 8, -5],
      [hf * spread, tipY + mw],
      [hf * (spread - 6), tipY + 9 + mw],
      [hf * 6, 6],
      [-hf * 10, backTipY + 7],
    ], {
      fill: PALETTE.ink, stroke: PALETTE.ink, width: 2.1, zoom, seed: 310, boilTick, amp: 0.7, offReg: 0.5, subdivide: false,
    });
  }
  ctx.restore();

  // --- OPAQUE FOLDED WHITE PAPER PAINTER'S CAP (squashes flat ON TOP of skull — NEVER clips cranium!) ---
  ctx.save();
  const crownScaleY = 1 - capSquish * 0.56;
  const crownScaleX = 1 + capSquish * 0.22;
  // Sits cleanly atop skull (`y = -52`), nudges down only 6px on squish so eyes remain clearly visible!
  ctx.translate(-hf * 2, -52 + capOffsetY + capSquish * 7);
  ctx.rotate(capTilt + hf * capSquish * 0.06);
  ctx.scale(crownScaleX, 1.0);
  // Opaque triangular crown squashing downward smoothly
  inkPoly(ctx, [
    [-33, 4],
    [-4, -31 * crownScaleY],
    [35, 4],
  ], {
    fill: PALETTE.cap, stroke: PALETTE.ink, width: 3.1, zoom, seed: 330, boilTick, amp: 0.8, offReg: 1.2, subdivide: false,
  });
  inkPoly(ctx, [[-4, -28 * crownScaleY], [6, 3], [33, 3]], {
    fill: PALETTE.capShadow, stroke: null, zoom, seed: 335, boilTick, amp: 0.35, offReg: 0, alpha: 0.58,
  });
  // Folded horizontal cuff brim
  inkPoly(ctx, [
    [-35, 6],
    [-30, -8 * lerp(1.0, 0.72, capSquish)],
    [32, -8 * lerp(1.0, 0.72, capSquish)],
    [36, 6],
  ], {
    fill: PALETTE.cap, stroke: PALETTE.ink, width: 3.1, zoom, seed: 340, boilTick, amp: 0.8, offReg: 1.1, subdivide: false,
  });
  ctx.restore();

  ctx.restore(); // end head

  // --- FRONT ARM STRICTLY IN FOREGROUND LAYER ABOVE COAT, POCKET & BUTTONS! ---
  drawArm(true, ...frontArm, 360, armPose === 'stopHands' || armPose === 'waveWarm' || armPose === 'clapHands');

  ctx.restore(); // end torso pivot
  ctx.restore();
}

/**
 * Draw the Cold LLM Engine sitting dead-center on the stark empty cardboard floor!
 * Upgraded per Art Director Hot Seat:
 *  - Metallic bolted chassis rail + thin dark bus wires linking wafer -> drum -> battery
 *  - Crisp light-slate bezel around 3x3 wafer + flat-painted UPA LED rings (readable even when dead!)
 *  - Flared bolted megaphone bell (zero stray rim lines!)
 *  - Explicit center hinge + angled falling flap on stalled split-flap drum
 *  - Red plug tracks exact `plugOverridePos` (in Arthur's yanked hand during S05c, then limp on floor in S06!)
 */
export function drawLlmEngine(ctx, x, y, {
  powered = true,
  activeSpeaking = false,
  t = 0,
  unplugProgress = 0,
  plugOverrideLocal = null, // { x, y, rot } relative to engine origin (x, y)
  freezeGlyphIdx = 3,
  stallMidFlap = 0,
  boilTick = 0,
  zoom = 1.0,
} = {}) {
  ctx.save();
  ctx.translate(x, y);

  // 1. Bolted metallic chassis base rail
  inkPoly(ctx, [[-58, 0], [58, 0], [52, -14], [-52, -14]], {
    fill: '#31424B', stroke: PALETTE.ink, width: 2.5, zoom, seed: 400, boilTick, amp: 0.45, offReg: 0.7, subdivide: false,
  });
  // Rivet bolts on rail
  for (const rx of [-44, 0, 44]) {
    inkEllipse(ctx, rx, -7, 2.3, 2.3, { fill: PALETTE.metalDark, stroke: PALETTE.ink, width: 1.2, zoom, seed: 401 + rx, boilTick, amp: 0.15, offReg: 0, segments: 8 });
  }

  // Thin dark bus wires connecting wafer -> drum -> battery!
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = Math.max(2.2, 1.5 / Math.max(zoom, 0.4));
  ctx.beginPath();
  ctx.moveTo(-18, -32); ctx.lineTo(-12, -32);
  ctx.moveTo(22, -28); ctx.lineTo(31, -28);
  ctx.stroke();

  // 2. Left: 3x3 Neural Matrix Wafer inside crisp light-slate metallic bezel!
  const wx = -37;
  const wy = -42;
  inkPoly(ctx, [[wx - 21, wy - 20], [wx + 21, wy - 20], [wx + 21, wy + 20], [wx - 21, wy + 20]], {
    fill: PALETTE.waferBezel, stroke: PALETTE.ink, width: 2.4, zoom, seed: 404, boilTick, amp: 0.4, offReg: 0.5, subdivide: false,
  });
  ctx.fillStyle = PALETTE.wafer;
  ctx.fillRect(wx - 16, wy - 15, 32, 30);

  // Hairline matrix grid traces
  ctx.strokeStyle = '#4B6470';
  ctx.lineWidth = Math.max(1.2, 1.0 / Math.max(zoom, 0.4));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const nx = wx - 10 + c * 10;
      const ny = wy - 10 + r * 10;
      if (c < 2) { ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 10, ny); ctx.stroke(); }
      if (r < 2) { ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx, ny + 10); ctx.stroke(); }
    }
  }
  // Crisp flat-painted UPA LED nodes (zero muddy Gaussian haze!)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const nx = wx - 10 + c * 10;
      const ny = wy - 10 + r * 10;
      let lit = false;
      if (powered) {
        const speed = activeSpeaking ? 11 : 4.2;
        lit = Math.sin(t * speed + idx * 1.45) > -0.15;
      } else {
        lit = unplugProgress < 0.35 + (8 - idx) * 0.06;
      }
      if (lit) {
        // Crisp flat outer UPA ring + solid inner dot
        ctx.strokeStyle = idx % 3 === 0 ? PALETTE.ledAmber : PALETTE.ledCyan;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(nx, ny, 4.3, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = idx % 3 === 0 ? PALETTE.ledAmber : PALETTE.ledCyan;
        ctx.beginPath(); ctx.arc(nx, ny, 2.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = PALETTE.ledDead;
        ctx.beginPath(); ctx.arc(nx, ny, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // 3. Center: Oversized Single-Window Split-Flap Token Drum!
  const fx = 5;
  const fy = -43;
  const fw = 38;
  const fh = 44;
  inkPoly(ctx, [[fx - fw / 2, fy - fh / 2], [fx + fw / 2, fy - fh / 2], [fx + fw / 2, fy + fh / 2], [fx - fw / 2, fy + fh / 2]], {
    fill: PALETTE.metal, stroke: PALETTE.ink, width: 2.5, zoom, seed: 415, boilTick, amp: 0.4, offReg: 0.6, subdivide: false,
  });
  ctx.fillStyle = '#182126';
  roundRectPath(ctx, fx - 14, fy - 17, 28, 34, 3);
  ctx.fill();

  const glyphs = ['*', '%', '$', '#', '<', '>', '&', ';'];
  let curChar, nextChar, flapPhase;
  if (powered) {
    const rate = activeSpeaking ? 7.5 : 2.1;
    const raw = t * rate;
    const idx = Math.floor(raw) % glyphs.length;
    curChar = glyphs[idx];
    nextChar = glyphs[(idx + 1) % glyphs.length];
    flapPhase = clamp((raw - Math.floor(raw) - 0.68) / 0.32, 0, 1);
  } else {
    curChar = glyphs[freezeGlyphIdx % glyphs.length];
    nextChar = glyphs[(freezeGlyphIdx + 1) % glyphs.length];
    flapPhase = stallMidFlap * 0.38; // visibly angled falling flap card stuck halfway down!
  }

  ctx.save();
  ctx.font = '700 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = powered ? '#FFFDF7' : '#A4B0B6';
  // Bottom stationary card
  ctx.save();
  ctx.beginPath(); ctx.rect(fx - 14, fy, 28, 17); ctx.clip();
  ctx.fillText(curChar, fx, fy + 1);
  ctx.restore();
  // Top card revealed behind hinge
  ctx.save();
  ctx.beginPath(); ctx.rect(fx - 14, fy - 17, 28, 17); ctx.clip();
  ctx.fillText(flapPhase > 0.1 ? nextChar : curChar, fx, fy + 1);
  ctx.restore();

  // Explicit angled hinged flap card dropping forward with crisp drop shadow!
  if (flapPhase > 0.04) {
    const flapH = Math.cos(flapPhase * Math.PI) * 16;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(fx - 13, fy + 1, 26, Math.abs(flapH) * 0.45 + 3);
    ctx.fillStyle = '#2B3A42';
    ctx.strokeStyle = '#DCE3E5';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fx - 13, fy);
    ctx.lineTo(fx + 13, fy);
    ctx.lineTo(fx + 15, fy - flapH);
    ctx.lineTo(fx - 15, fy - flapH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Bold metal hinge pins on left & right of center split!
  ctx.strokeStyle = '#0D1317';
  ctx.lineWidth = 2.0;
  ctx.beginPath(); ctx.moveTo(fx - 14, fy); ctx.lineTo(fx + 14, fy); ctx.stroke();
  ctx.fillStyle = PALETTE.metalDark;
  ctx.fillRect(fx - 15, fy - 2, 4, 4);
  ctx.fillRect(fx + 11, fy - 2, 4, 4);
  ctx.restore();

  // 4. Bolted Flared Tin Megaphone Speaker Bell atop drum!
  ctx.save();
  const vib = activeSpeaking && powered ? Math.sin(t * 58) * 1.3 : 0;
  ctx.translate(fx, fy - 22 + vib * 0.35);
  // Bolted vertical stem
  inkPoly(ctx, [[-4, 2], [4, 2], [4, -7], [-4, -7]], {
    fill: '#4C5D66', stroke: PALETTE.ink, width: 2.0, zoom, seed: 423, boilTick, amp: 0.25, offReg: 0.3, subdivide: false,
  });
  ctx.rotate(-0.18);
  // Flared megaphone bell
  inkPoly(ctx, [[-6, -6], [6, -6], [19, -22], [-19, -22]], {
    fill: PALETTE.metalDark, stroke: PALETTE.ink, width: 2.3, zoom, seed: 425, boilTick, amp: 0.35, offReg: 0.5, subdivide: false,
  });
  inkEllipse(ctx, 0, -22, 19, 5.2, {
    fill: PALETTE.wafer, stroke: PALETTE.ink, width: 2.1, zoom, seed: 428, boilTick, amp: 0.3, offReg: 0, segments: 12,
  });
  if (activeSpeaking && powered) {
    for (let k = 0; k < 2; k++) {
      const rp = (t * 4.5 + k * 0.5) % 1;
      ctx.strokeStyle = `rgba(40, 56, 66, ${(1 - rp) * 0.72})`;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, -26 - rp * 15, 11 + rp * 12, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 5. Right: ⚡ Battery Socket + Chunky Bright Vermilion Red Plug!
  const bx = 43;
  const by = -30;
  inkPoly(ctx, [[bx - 12, by - 16], [bx + 12, by - 16], [bx + 12, by + 16], [bx - 12, by + 16]], {
    fill: '#38464E', stroke: PALETTE.ink, width: 2.4, zoom, seed: 435, boilTick, amp: 0.4, offReg: 0.5, subdivide: false,
  });
  // Socket dark recess dots (visible once red plug is pulled out!)
  if (unplugProgress > 0.1 || plugOverrideLocal) {
    ctx.fillStyle = '#141B1F';
    ctx.fillRect(bx + 9, by - 5, 3, 3);
    ctx.fillRect(bx + 9, by + 1, 3, 3);
  }
  // Crisp gold ⚡ lightning bolt icon
  ctx.fillStyle = powered ? PALETTE.boltGold : '#7E7A68';
  ctx.beginPath();
  ctx.moveTo(bx + 2, by - 10);
  ctx.lineTo(bx - 5, by + 1);
  ctx.lineTo(bx + 0, by + 1);
  ctx.lineTo(bx - 2, by + 11);
  ctx.lineTo(bx + 6, by - 1);
  ctx.lineTo(bx + 1, by - 1);
  ctx.closePath();
  ctx.fill();

  // Compute red plug position (either plugged, gripped inside Arthur's hand, or lying limp on floor!)
  let plugX = bx + 16 + unplugProgress * 30;
  let plugY = by - 2 - unplugProgress * 18;
  let plugRot = 0;
  let showProngs = unplugProgress > 0.08;
  if (plugOverrideLocal) {
    plugX = plugOverrideLocal.x;
    plugY = plugOverrideLocal.y;
    plugRot = plugOverrideLocal.rot || 0;
    showProngs = true;
  }

  // Red cord from chassis base to plug (taut when yanked, slack drooping catenary on floor!)
  ctx.strokeStyle = PALETTE.plugRed;
  ctx.lineWidth = Math.max(3.2, 2.0 / Math.max(zoom, 0.4));
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx + 18, -10);
  const droop = plugOverrideLocal && plugOverrideLocal.slack ? 26 : 14;
  ctx.bezierCurveTo(fx + 32, droop, plugX - 18, plugY + droop, plugX, plugY + 2);
  ctx.stroke();

  // Chunky vermilion red plug + exposed silver prongs!
  ctx.save();
  ctx.translate(plugX, plugY);
  ctx.rotate(plugRot);
  if (showProngs) {
    inkLine(ctx, -8, -3.5, -18, -3.5, { color: '#C2CDD2', width: 2.8, zoom, seed: 441, boilTick, amp: 0.15 });
    inkLine(ctx, -8, 3.5, -18, 3.5, { color: '#C2CDD2', width: 2.8, zoom, seed: 442, boilTick, amp: 0.15 });
  }
  inkPoly(ctx, [[-8, -9], [10, -9], [10, 9], [-8, 9]], {
    fill: PALETTE.plugRed, stroke: PALETTE.ink, width: 2.5, zoom, seed: 445, boilTick, amp: 0.4, offReg: 0.5, subdivide: false,
  });
  ctx.restore();

  ctx.restore();
}

/**
 * Draw the Hero Corrugated Cardboard Box (crisp cabinet closed lid + front-wrap kraft tape,
 * folded side flaps when open, zero leg-spearing on splayed right petal!).
 */
export function drawHeroBox(ctx, x, y, state = {}, boilTick = 0, zoom = 1.0) {
  const {
    hopY = 0,
    tilt = 0,
    squashX = 1.0,
    squashY = 1.0,
    tapePeel = 0,
    flapsOpen = 0,
    frontDrop = 0,
    leftDrop = 0,
    rightDrop = 0,
    flapPeek = 0,
    shards = 0,
    engineState = null,
  } = state;

  const w = 156;
  const h = 126;
  const d = 34;

  ctx.save();
  ctx.translate(x, y + hopY);

  // Solid grounded cast shadow on paper floor
  ctx.save();
  ctx.translate(0, -hopY);
  ctx.fillStyle = 'rgba(64, 54, 38, 0.22)';
  ctx.beginPath();
  const spreadW = w * 0.66 + (leftDrop + rightDrop) * 44;
  ctx.ellipse(12, 4, spreadW, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.rotate(tilt);
  ctx.scale(squashX, squashY);

  // --- INTERIOR BACK & FLOOR (visible once open!) ---
  if (flapsOpen > 0.05 || frontDrop > 0.05) {
    const backH = lerp(h, 46, Math.max(leftDrop, rightDrop) * 0.72);
    inkPoly(ctx, [
      [-w / 2 + d, -backH - 18],
      [w / 2 + d, -backH - 18],
      [w / 2 + d, -18],
      [-w / 2 + d, -18],
    ], {
      fill: PALETTE.boxInside, stroke: PALETTE.ink, width: 2.8, zoom, seed: 500, boilTick, amp: 0.85, offReg: 1.1,
    });
    inkPoly(ctx, [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2 + d, -18],
      [-w / 2 + d, -18],
    ], {
      fill: '#976D40', stroke: PALETTE.ink, width: 2.6, zoom, seed: 505, boilTick, amp: 0.65, offReg: 0.9,
    });
  }

  // --- LEFT SIDE WALL ---
  if (leftDrop > 0.02) {
    const ld = easeOutCubic(leftDrop);
    const topX = lerp(-w / 2, -w / 2 - 112, ld);
    const topY = lerp(-h, -10, ld);
    inkPoly(ctx, [
      [-w / 2, 0],
      [-w / 2 + 12, -16],
      [topX + 18, topY - 12],
      [topX, topY],
      [topX + 6, topY + 14],
    ], {
      fill: PALETTE.boxSide, stroke: PALETTE.ink, width: 3.0, zoom, seed: 510, boilTick, amp: 1.0, offReg: 1.3,
    });
  } else if (frontDrop > 0.05) {
    inkPoly(ctx, [
      [-w / 2, -h],
      [-w / 2 + d, -h - 18],
      [-w / 2 + d, -18],
      [-w / 2, 0],
    ], {
      fill: '#8B6339', stroke: PALETTE.ink, width: 2.6, zoom, seed: 515, boilTick, amp: 0.65, offReg: 0.9,
    });
  }

  // --- RIGHT SIDE WALL (shortened & angled cleanly foreground-right so it NEVER spears Arthur's boots!) ---
  if (rightDrop > 0.02) {
    const rd = easeOutCubic(rightDrop);
    const rx = lerp(w / 2 + d, w / 2 + 94, rd);
    const ry = lerp(-h - 18, 12 - flapPeek * 48, rd);
    inkPoly(ctx, [
      [w / 2, 0],
      [w / 2 + d, -18],
      [rx + 6, ry - 12],
      [rx - 14, ry + 14],
    ], {
      fill: PALETTE.boxFront, stroke: PALETTE.ink, width: 3.0, zoom, seed: 520, boilTick, amp: 1.0, offReg: 1.3,
    });
  } else {
    inkPoly(ctx, [
      [w / 2, -h],
      [w / 2 + d, -h - 18],
      [w / 2 + d, -18],
      [w / 2, 0],
    ], {
      fill: PALETTE.boxSide, stroke: PALETTE.ink, width: 3.3, zoom, seed: 525, boilTick, amp: 0.95, offReg: 1.5,
    });
    // Cute oval side hand-hold cutout
    inkEllipse(ctx, w / 2 + d * 0.52, -h * 0.62 - 9, 8.5, 4.5, {
      fill: '#5E4022', stroke: PALETTE.ink, width: 2.0, zoom, seed: 528, boilTick, amp: 0.35, offReg: 0, rot: -0.45, segments: 10,
    });
  }

  // --- COLD LLM ENGINE (drawn cleanly on center floor!) ---
  if (engineState && (frontDrop > 0.12 || flapsOpen > 0.4)) {
    ctx.save();
    if (frontDrop < 0.85) {
      ctx.beginPath();
      ctx.rect(-w / 2 - 40, -h - 120, w + 120, h + 130);
      ctx.clip();
    }
    drawLlmEngine(ctx, 8, -8, { ...engineState, boilTick, zoom });
    ctx.restore();
  }

  // --- FRONT WALL ---
  if (frontDrop < 0.02) {
    inkPoly(ctx, [
      [-w / 2, -h],
      [w / 2, -h],
      [w / 2, 0],
      [-w / 2, 0],
    ], {
      fill: PALETTE.boxFront, stroke: PALETTE.ink, width: 3.4, zoom, seed: 530, boilTick, amp: 1.0, offReg: 1.7,
    });
    // Subtle kraft shipping arrows ↑↑ in lower-left corner
    const sx = -w / 2 + 22;
    const sy = -18;
    for (let k = 0; k < 2; k++) {
      const ax = sx + k * 14;
      inkLine(ctx, ax, sy, ax, sy - 16, { color: '#7D5832', width: 2.0, zoom, seed: 534 + k, boilTick, amp: 0.3 });
      inkPoly(ctx, [[ax - 4, sy - 11], [ax, sy - 17], [ax + 4, sy - 11]], {
        stroke: '#7D5832', width: 1.9, zoom, seed: 538 + k, boilTick, amp: 0.25, close: false, subdivide: false,
      });
    }
    inkLine(ctx, sx - 6, sy + 4, sx + 22, sy + 4, { color: '#7D5832', width: 2.0, zoom, seed: 540, boilTick, amp: 0.25 });

    // Front-wrap tab of kraft packing tape (~18% down front face — replaces mystery slit!)
    if (tapePeel < 0.25) {
      const tapA = 1 - tapePeel / 0.25;
      inkPoly(ctx, [[-14, -h], [14, -h], [14, -h + 24], [-14, -h + 24]], {
        fill: PALETTE.tape, stroke: '#9E7D4B', width: 1.8, zoom, seed: 543, boilTick, amp: 0.35, offReg: 0, alpha: 0.92 * tapA, subdivide: false,
      });
    }
  } else {
    // Front wall folds straight down cleanly with matched jagged torn notches (zero stray mid-flap lines!)
    const fd = easeOutCubic(frontDrop);
    const fy = lerp(-h, 52, fd);
    const flare = fd * 18;
    inkPoly(ctx, [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2 + flare, fy],
      [w * 0.26, fy + fd * 7],
      [w * 0.10, fy - fd * 6],
      [-w * 0.16, fy + fd * 4],
      [-w * 0.32, fy - fd * 5],
      [-w / 2 - flare, fy],
    ], {
      fill: PALETTE.boxTop, stroke: PALETTE.ink, width: 3.1, zoom, seed: 546, boilTick, amp: 1.0, offReg: 1.4, subdivide: false,
    });
  }

  // --- TOP FLAPS & KRAFT PACKING TAPE (clean closed meeting flaps -> open side + front/back flaps!) ---
  if (frontDrop < 0.15) {
    const fo = easeOutBack(clamp(flapsOpen, 0, 1), 1.05);
    if (fo < 0.02) {
      // Crisp closed top face in clean cabinet perspective
      inkPoly(ctx, [
        [-w / 2, -h],
        [-w / 2 + d, -h - 18],
        [w / 2 + d, -h - 18],
        [w / 2, -h],
      ], {
        fill: PALETTE.boxTop, stroke: PALETTE.ink, width: 3.3, zoom, seed: 555, boilTick, amp: 0.95, offReg: 1.4,
      });
      // Meeting flap seam running cleanly left-to-right across the center
      inkLine(ctx, -w / 2 + d * 0.5, -h - 9, w / 2 + d * 0.5, -h - 9, { color: PALETTE.boxFlute, width: 2.0, zoom, seed: 558, boilTick, amp: 0.35 });
      // Crisp kraft packing tape strip running cleanly along the seam + curling up when peeled!
      if (tapePeel < 0.99) {
        const peel = clamp(tapePeel, 0, 1);
        const startX = -w / 2 + d * 0.5 + 4;
        const endX = lerp(w / 2 + d * 0.5 - 4, startX + 20, peel);
        inkPoly(ctx, [
          [startX, -h - 13],
          [endX, -h - 13],
          [endX, -h - 5],
          [startX, -h - 5],
        ], {
          fill: PALETTE.tape, stroke: '#9E7D4B', width: 1.6, zoom, seed: 562, boilTick, amp: 0.35, offReg: 0, alpha: 0.92, subdivide: false,
        });
        if (peel > 0.03) {
          inkPoly(ctx, [
            [endX, -h - 13],
            [endX + 46 * peel, -h - 46 - 48 * peel],
            [endX + 54 * peel, -h - 34 - 44 * peel],
            [endX, -h - 5],
          ], {
            fill: PALETTE.tape, stroke: PALETTE.ink, width: 2.0, zoom, seed: 566, boilTick, amp: 0.6, offReg: 0, subdivide: false,
          });
        }
      }
    } else {
      // Open box with ALL FOUR folded-out flaps (back, left side, right side, front)!
      const openLift = fo * 50;
      // Back flap
      inkPoly(ctx, [
        [-w / 2 + d, -h - 18],
        [w / 2 + d, -h - 18],
        [w / 2 + d + 10 * fo, -h - 18 - openLift],
        [-w / 2 + d - 10 * fo, -h - 18 - openLift],
      ], {
        fill: PALETTE.boxTop, stroke: PALETTE.ink, width: 3.0, zoom, seed: 570, boilTick, amp: 0.9, offReg: 1.1,
      });
      // Left side folded-out flap
      inkPoly(ctx, [
        [-w / 2, -h],
        [-w / 2 + d, -h - 18],
        [-w / 2 + d - 28 * fo, -h - 24 - 18 * fo],
        [-w / 2 - 28 * fo, -h - 6 - 18 * fo],
      ], {
        fill: PALETTE.boxSide, stroke: PALETTE.ink, width: 2.8, zoom, seed: 572, boilTick, amp: 0.85, offReg: 1.0,
      });
      // Right side folded-out flap (angled back/up clear of Arthur!)
      inkPoly(ctx, [
        [w / 2, -h],
        [w / 2 + d, -h - 18],
        [w / 2 + d + 24 * fo, -h - 28 - 16 * fo],
        [w / 2 + 24 * fo, -h - 10 - 16 * fo],
      ], {
        fill: PALETTE.boxSide, stroke: PALETTE.ink, width: 2.8, zoom, seed: 573, boilTick, amp: 0.85, offReg: 1.0,
      });
      // Front flap swung forward-downward
      inkPoly(ctx, [
        [-w / 2, -h],
        [w / 2, -h],
        [w / 2 + 14 * fo, -h + 28 * fo - 10 * (1 - fo)],
        [-w / 2 - 14 * fo, -h + 28 * fo - 10 * (1 - fo)],
      ], {
        fill: PALETTE.boxTop, stroke: PALETTE.ink, width: 3.0, zoom, seed: 575, boilTick, amp: 0.9, offReg: 1.1,
      });
    }
  }

  // --- 3 MATCHED IRREGULAR TORN CARDBOARD SCRAPS ---
  if (shards > 0.02) {
    const shardList = [
      [-104, 34, 24, 13, -0.35],
      [98, 42, 22, 12, 0.3],
      [-28, 66, 20, 10, -0.18],
    ];
    for (let i = 0; i < shardList.length; i++) {
      const [sx, sy, sw, sh, rot] = shardList[i];
      const sp = clamp((shards - i * 0.14) * 1.9, 0, 1);
      if (sp <= 0) continue;
      ctx.save();
      ctx.translate(sx * sp, sy * sp - (1 - sp) * 24);
      ctx.rotate(rot + (1 - sp) * 1.2);
      inkPoly(ctx, [[-sw * 0.5, -sh * 0.4], [sw * 0.45, -sh * 0.55], [sw * 0.5, sh * 0.45], [-sw * 0.3, sh * 0.55]], {
        fill: i % 2 === 0 ? PALETTE.boxFront : PALETTE.boxSide,
        stroke: PALETTE.ink, width: 2.3, zoom, seed: 580 + i * 7, boilTick, amp: 0.55, offReg: 0.6, subdivide: false,
      });
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Generate the monumental, infinite Himalayan Mountain of Boxes bleeding cleanly off
 * BOTH the right AND top-right edges of the 1920x1080 pulled-back viewport!
 * Uses 4 receding atmospheric strata with progressive scale diminution & organic ±2–5° tilts!
 */
export function generateBoxMountain(startX = 3080, groundY = 780) {
  const rng = mulberry32(20261212);
  const boxes = [];

  // Stratum 0 (Far Distant Himalayan Range): smaller boxes (0.64x) sweeping far right (x -> 10800) & high (y -> -4200)!
  for (let row = 0; row < 28; row++) {
    const y = groundY - row * 124;
    const minX = startX + 1450 + row * 128 + (rng() - 0.5) * 90;
    const maxX = startX + 7400;
    for (let x = minX; x < maxX; x += 132 + rng() * 34) {
      const sc = 0.66 + rng() * 0.12;
      const w = 156 * sc;
      const h = 126 * sc;
      const tilt = (rng() - 0.5) * 0.10; // ±3° organic stack!
      boxes.push({
        x, y, w, h, tilt, layer: 0,
        dist: Math.hypot(x - startX, (y - groundY) * 1.0),
        seed: Math.floor(rng() * 100000),
        hasWave: row >= 6 && rng() > 0.84, // Thinned distant murmurs!
        isSummitBubble: row >= 12 && rng() > 0.90,
      });
    }
  }

  // Stratum 1 (Upper-Mid Ridge): 0.80x scale sweeping off right & upper-right edge!
  for (let row = 0; row < 22; row++) {
    const y = groundY - row * 122;
    const minX = startX + 780 + row * 138 + (rng() - 0.5) * 75;
    const maxX = startX + 6800;
    for (let x = minX; x < maxX; x += 148 + rng() * 36) {
      const sc = 0.80 + rng() * 0.10;
      const w = 156 * sc;
      const h = 126 * sc;
      const tilt = (rng() - 0.5) * 0.11;
      boxes.push({
        x, y, w, h, tilt, layer: 1,
        dist: Math.hypot(x - startX, (y - groundY) * 1.0),
        seed: Math.floor(rng() * 100000),
        hasWave: rng() > 0.80,
        isSummitBubble: row >= 10 && rng() > 0.90,
      });
    }
  }

  // Stratum 2 (Mid-Foreground Slope): 0.92x scale!
  for (let row = 0; row < 15; row++) {
    const y = groundY - row * 118;
    const minX = startX + 320 + row * 142 + (rng() - 0.5) * 55;
    const maxX = startX + 6200;
    for (let x = minX; x < maxX; x += 156 + rng() * 34) {
      const sc = 0.90 + rng() * 0.10;
      const w = 156 * sc;
      const h = 126 * sc;
      const tilt = (rng() - 0.5) * 0.10;
      boxes.push({
        x, y, w, h, tilt, layer: 2,
        dist: Math.hypot(x - startX, (y - groundY) * 1.0),
        seed: Math.floor(rng() * 100000),
        hasWave: rng() > 0.78,
        isSummitBubble: false,
      });
    }
  }

  // Stratum 3 (Foreground Base Slope): full 1.0x detailed boxes right down to the ground!
  for (let row = 0; row < 9; row++) {
    const y = groundY - row * 114;
    const minX = startX + 115 + row * 145 + (rng() - 0.5) * 35;
    const maxX = startX + 5600;
    for (let x = minX; x < maxX; x += 160 + rng() * 32) {
      const w = 152 + rng() * 18;
      const h = 122 + rng() * 14;
      const tilt = (rng() - 0.5) * 0.09;
      boxes.push({
        x, y, w, h, tilt, layer: 3,
        dist: Math.hypot(x - startX, (y - groundY) * 1.0),
        seed: Math.floor(rng() * 100000),
        hasWave: rng() > 0.76,
        isSummitBubble: false,
      });
    }
  }

  // Hero Foot-of-Mountain Box (woken FIRST by Arthur's stray whistle `♪` and featured in the S08 Iris!)
  boxes.push({
    x: startX,
    y: groundY,
    w: 156,
    h: 126,
    tilt: 0,
    layer: 4,
    dist: 0,
    seed: 99901,
    hasWave: true,
    isHeroFoot: true,
    isSummitBubble: false,
  });

  boxes.sort((a, b) => (a.layer - b.layer) || (a.y - b.y));
  return boxes;
}

/**
 * Draw the infinite Himalayan Mountain of Boxes + thinned depth-scaled stadium wave!
 */
export function drawBoxMountain(ctx, mountain, {
  t = 0,
  waveStart = 91.8,
  boilTick = 0,
  zoom = 0.24,
  camLeft = -1000,
  camRight = 12000,
  camTop = -5000,
  camBottom = 1500,
}) {
  const strokeW = inkWidth(2.4, zoom);
  const activePills = [];

  for (let i = 0; i < mountain.length; i++) {
    const b = mountain[i];
    if (b.x + b.w < camLeft || b.x - b.w > camRight || b.y - b.h > camBottom || b.y + 40 < camTop) {
      continue;
    }

    const waveDelay = b.isHeroFoot ? 0 : 0.35 + (b.dist / 4200) * 3.8;
    const wt = t - (waveStart + waveDelay);
    const hop = wt > 0 && wt < 0.36 ? -Math.sin((wt / 0.36) * Math.PI) * 16 : 0;

    // Progressive 4-tier atmospheric perspective (smooth haze into UPA celadon sky — ZERO abrupt cliff split!)
    let frontCol, sideCol, topCol, lineCol, lw;
    if (b.layer === 0) {
      frontCol = '#C8CFC8';
      sideCol = '#BAC2BC';
      topCol = '#D4DAD3';
      lineCol = '#7E8A88';
      lw = strokeW * 0.62;
    } else if (b.layer === 1) {
      frontCol = '#CCBFA5';
      sideCol = '#BCAE92';
      topCol = '#D8CCB5';
      lineCol = '#6A655A';
      lw = strokeW * 0.76;
    } else if (b.layer === 2) {
      frontCol = '#CCAA7B';
      sideCol = '#B89262';
      topCol = '#DAB98C';
      lineCol = '#443B30';
      lw = strokeW * 0.88;
    } else {
      frontCol = PALETTE.boxFront;
      sideCol = PALETTE.boxSide;
      topCol = PALETTE.boxTop;
      lineCol = PALETTE.ink;
      lw = strokeW;
    }

    const d = b.w * 0.21;
    ctx.save();
    ctx.translate(b.x, b.y + hop);
    ctx.rotate(b.tilt);

    ctx.fillStyle = frontCol;
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.rect(-b.w / 2, -b.h, b.w, b.h);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = sideCol;
    ctx.beginPath();
    ctx.moveTo(b.w / 2, -b.h);
    ctx.lineTo(b.w / 2 + d, -b.h - d * 0.52);
    ctx.lineTo(b.w / 2 + d, -d * 0.52);
    ctx.lineTo(b.w / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.moveTo(-b.w / 2, -b.h);
    ctx.lineTo(-b.w / 2 + d, -b.h - d * 0.52);
    ctx.lineTo(b.w / 2 + d, -b.h - d * 0.52);
    ctx.lineTo(b.w / 2, -b.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (b.layer >= 3) {
      ctx.fillStyle = PALETTE.tape;
      ctx.fillRect(-b.w * 0.30 + d * 0.5, -b.h - d * 0.32, b.w * 0.60, 10);
      ctx.fillRect(-10, -b.h, 20, 18);
    }
    ctx.restore();

    if (b.hasWave && wt > 0) {
      activePills.push({ b, wt, hop });
    }
  }

  // Thinned, depth-scaled stadium wave `• • •` pills (crisp near Arthur, tiny low-contrast murmurs fading into distant ridges!)
  const baseInv = clamp(0.42 / Math.max(zoom, 0.22), 0.72, 1.85);
  for (let i = 0; i < activePills.length; i++) {
    const { b, wt, hop } = activePills[i];
    const pop = easeOutBack(clamp(wt / 0.28, 0, 1), 1.5);
    const depthScale = b.isHeroFoot ? 1.16 : (b.layer === 3 ? 0.94 : b.layer === 2 ? 0.78 : b.layer === 1 ? 0.64 : 0.52);
    const depthAlpha = b.isHeroFoot ? 1.0 : (b.layer === 3 ? 0.96 : b.layer === 2 ? 0.84 : b.layer === 1 ? 0.68 : 0.54);
    const px = b.x + b.w * 0.06;
    const py = b.y - b.h - 40 * baseInv * depthScale + hop;

    if (b.isSummitBubble && wt > 1.0) {
      const bpop = easeOutBack(clamp((wt - 1.0) / 0.3, 0, 1), 1.3);
      ctx.save();
      ctx.globalAlpha = depthAlpha;
      ctx.translate(px, py - 10 * baseInv);
      ctx.scale(baseInv * bpop * depthScale * 1.15, baseInv * bpop * depthScale * 1.15);
      ctx.fillStyle = PALETTE.uiBg;
      ctx.strokeStyle = PALETTE.uiBorder;
      ctx.lineWidth = 2.6;
      roundRectPath(ctx, -56, -24, 112, 46, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 21px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = PALETTE.uiText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const snippets = ['*&%;', '$#<>', '¡@%!', '• #$'];
      ctx.fillText(snippets[b.seed % snippets.length], 0, 1);
      ctx.restore();
    } else {
      drawThinkingPill(ctx, px, py, t + (b.seed % 10) * 0.17, {
        scale: baseInv * pop * depthScale,
        alpha: depthAlpha,
        tailDir: 'down',
        zoom,
      });
    }
  }
}
