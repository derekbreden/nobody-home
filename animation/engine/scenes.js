/**
 * Complete 9-scene choreography for "Nobody Home" (1920x1080 @ 24 fps, 102.0s).
 * Hot Seat Pass 2:
 *  - Full-bleed sky & disciplined UPA value ladder (zero accidental y=0..86 cream band!)
 *  - Genuine y≈10 frame-bonk with impact ticks + physical cap-squish contact
 *  - Mouth-targeted bubble tails clear of cap/head (04, 06)
 *  - Unplugged red plug physically held in Arthur's yanked hand (S05c) -> limp on floor (S06)
 *  - Monumental infinite mountain bleeding off top-right edge + generous breathing room for Arthur
 *  - Golden-ratio comedic iris button (Ø≈390px) framing Arthur in clean open sky facing the murmuring mountain foot!
 */

import {
  PALETTE,
  clamp,
  lerp,
  segT,
  smoothstep,
  easeInOutCubic,
  easeOutCubic,
  easeInCubic,
  easeOutBack,
  inkLine,
  inkEllipse,
  drawGouacheBand,
  boilJitter,
} from './ink.js';
import {
  drawHandGlyph,
  drawHumanBubble,
  drawThinkingPill,
  drawLlmCard,
  drawLightbulb,
  drawFriendThoughtCloud,
  drawQuestionMark,
  drawImpactStar,
  drawSoundTickle,
  drawKnockRings,
  drawSweatDrop,
  drawScratchArcs,
  drawSmokeCurl,
  drawSighPuff,
  drawElectricPop,
} from './grawlix.js';
import {
  drawArthur,
  getArthurFrontHandPos,
  drawHeroBox,
  drawBoxMountain,
} from './characters.js';

function drawTitleLettering(ctx, text, cx, cy, fontSize, progress, boilTick, color = PALETTE.ink) {
  ctx.save();
  ctx.font = `900 ${fontSize}px "Futura", "Avenir Next", "Gill Sans", "Helvetica Neue", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width + fontSize * 0.08);
  const totalW = widths.reduce((a, b) => a + b, 0);
  let curX = cx - totalW / 2;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const cw = widths[i];
    const charP = easeOutBack(clamp((progress * (chars.length + 2) - i * 0.72) / 2.2, 0, 1), 1.4);
    const [jx, jy] = boilJitter(900 + i * 23, boilTick, 1.3);
    const tilt = ((i % 2 === 0 ? 1 : -1) * 0.022) + jx * 0.007;

    if (charP > 0.01 && ch !== ' ') {
      ctx.save();
      ctx.translate(curX + cw / 2 + jx, cy + jy - (1 - charP) * 18);
      ctx.rotate(tilt);
      ctx.scale(charP, charP);
      ctx.fillStyle = 'rgba(56, 100, 118, 0.24)';
      ctx.fillText(ch, 4, 4);
      ctx.fillStyle = color;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
    curX += cw;
  }
  ctx.restore();
}

export function computeCamera(t, timing) {
  const b = timing.beats;
  const W = timing.width;
  const H = timing.height;
  let cx = W / 2;
  let cy = H / 2;
  let zoom = 1.0;

  if (t < 3.5) {
    return { cx: 960, cy: 540, zoom: 1.0, shakeX: 0, shakeY: 0 };
  }

  let shakeX = 0;
  let shakeY = 0;
  if (t >= b.tripImpact && t < b.tripImpact + 0.35) {
    const sp = 1 - (t - b.tripImpact) / 0.35;
    shakeX = Math.sin(t * 95) * 9 * sp;
    shakeY = Math.cos(t * 112) * 7 * sp;
  }

  if (t < 14.2) {
    cx = 960; cy = 540; zoom = 1.0;
  } else if (t < 22.8) {
    const p1 = easeInOutCubic(segT(t, 14.2, 17.7));
    const p2 = easeInOutCubic(segT(t, 18.0, 22.0));
    cx = lerp(960, 1095, p1);
    cy = lerp(540, 548, p2);
    zoom = lerp(1.0, 1.12, p2);
  } else if (t < 36.2) {
    const p = easeInOutCubic(segT(t, 22.8, 24.8));
    cx = lerp(1095, 1025, p);
    cy = lerp(548, 562, p);
    zoom = lerp(1.12, 1.48, p);
  } else if (t < 50.0) {
    // High headroom so towering 9-item card literally slams the y≈10 top screen edge!
    const p = easeInOutCubic(segT(t, 36.2, 37.6));
    cx = 1025;
    cy = lerp(562, 530, p);
    zoom = 1.48;
  } else if (t < 54.5) {
    const p = easeInOutCubic(segT(t, 50.0, 52.8));
    cx = lerp(1025, 985, p);
    cy = lerp(530, 608, p);
    zoom = lerp(1.48, 1.88, p);
  } else if (t < 69.2) {
    const p = easeInOutCubic(segT(t, 54.5, 55.6));
    cx = lerp(985, 995, p);
    cy = lerp(608, 646, p);
    zoom = lerp(1.88, 2.38, p);
  } else if (t < 75.0) {
    const p = easeInOutCubic(segT(t, 69.2, 70.6));
    cx = lerp(995, 1030, p);
    cy = lerp(646, 580, p);
    zoom = lerp(2.38, 1.42, p);
  } else if (t < 81.0) {
    const p = easeInOutCubic(segT(t, 75.2, 79.8));
    cx = lerp(1030, 1160, p);
    cy = lerp(580, 540, p);
    zoom = lerp(1.42, 1.0, p);
  } else if (t < 85.0) {
    const p = segT(t, 81.0, 85.0);
    cx = lerp(1160, 1740, p);
    cy = 540;
    zoom = 1.0;
  } else if (t < 97.5) {
    // Grand exponential pull-back: drops horizon to y≈855 on screen & frames ruined box cleanly in left title-safe
    // while monumental infinite mountain sweeps off BOTH the right AND top-right edges!
    const p = easeInOutCubic(segT(t, 85.0, 96.0));
    zoom = Math.exp(lerp(Math.log(1.0), Math.log(0.26), p));
    cx = lerp(1740, 3960, p);
    cy = lerp(540, -430, p);
  } else {
    // S08 Iris: gently zoom slightly in toward Arthur + looming mountain foot so the Ø≈390px iris button is punchy & clear!
    const p = easeInOutCubic(segT(t, 97.5, 98.45));
    zoom = lerp(0.26, 0.44, p);
    cx = lerp(3960, 2940, p);
    cy = lerp(-430, 515, p);
  }

  return { cx, cy, zoom, shakeX, shakeY };
}

/**
 * Draw full-bleed mid-century UPA sky gradient, soft hills, warm ground plane, and organic grass tufts!
 * ZERO accidental top-edge cream cutout!
 */
function drawWorldBackdrop(ctx, paperCanvas, grainOverlay, cam, t, boilTick, timing) {
  const W = timing.width;
  const H = timing.height;
  const gY = timing.groundY;

  ctx.drawImage(paperCanvas, 0, 0);

  // Enter world camera space
  ctx.save();
  ctx.translate(W / 2 + cam.shakeX, H / 2 + cam.shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);

  const worldLeft = cam.cx - (W / 2) / cam.zoom - 600;
  const worldRight = cam.cx + (W / 2) / cam.zoom + 600;
  const worldTop = cam.cy - (H / 2) / cam.zoom - 1200;
  const worldBottom = cam.cy + (H / 2) / cam.zoom + 600;

  // Full-bleed atmospheric UPA celadon sky gradient extending far above widest camera frustum!
  const skyGrad = ctx.createLinearGradient(0, Math.min(worldTop, -1800), 0, gY);
  skyGrad.addColorStop(0, PALETTE.skyWashTop);
  skyGrad.addColorStop(0.76, PALETTE.skyWash);
  skyGrad.addColorStop(1, PALETTE.skyWashHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(worldLeft, worldTop, worldRight - worldLeft, gY - worldTop);

  // Soft chalk-white minimalist UPA clouds (now clearly popping ΔY ≈ +42 against celadon sky!)
  const drawCloud = (cx0, cy0, sc) => {
    ctx.save();
    ctx.translate(cx0, cy0);
    ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(255, 253, 248, 0.88)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 98, 25, 0, 0, Math.PI * 2);
    ctx.ellipse(-44, -12, 48, 23, 0, 0, Math.PI * 2);
    ctx.ellipse(38, -15, 55, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawCloud(520, 185, 1.05);
  drawCloud(1520, 155, 0.88);
  drawCloud(2180, -480, 2.2);
  drawCloud(3150, -1240, 2.7);

  // Gentle organic pastel horizon hills (soft depth without ruler-straight bars!)
  ctx.fillStyle = PALETTE.hillWash;
  ctx.globalAlpha = 0.62;
  ctx.beginPath();
  ctx.moveTo(worldLeft, gY);
  ctx.quadraticCurveTo(560, gY - 82, 1340, gY);
  ctx.quadraticCurveTo(2120, gY - 102, 2940, gY);
  ctx.lineTo(worldRight, gY);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1.0;

  // Deepened warm ochre ground plane (Y ≈ 196 so Arthur's shoes/cast shadows & box silhouette pop!)
  const grdGrad = ctx.createLinearGradient(0, gY, 0, gY + 420);
  grdGrad.addColorStop(0, PALETTE.groundWash);
  grdGrad.addColorStop(1, PALETTE.groundWashDeep);
  ctx.fillStyle = grdGrad;
  ctx.fillRect(worldLeft, gY, worldRight - worldLeft, Math.max(800, worldBottom - gY));

  // Crisp boiling ink ground horizon line
  const segStep = Math.max(280, 140 / cam.zoom);
  const startSeg = Math.floor(worldLeft / segStep) * segStep;
  for (let gx = startSeg; gx < worldRight; gx += segStep) {
    inkLine(ctx, gx, gY, gx + segStep, gY, {
      color: PALETTE.ink, width: 3.1, zoom: cam.zoom, seed: 10 + Math.abs(Math.floor(gx / 100)) % 90, boilTick, amp: 0.85,
    });
  }

  // Organic varied grass tufts & pebbles (no uniform ruler-tick stamps!)
  const tufts = [
    [290, 1.1, 2], [445, 0.75, 1], [670, 1.25, 3], [1310, 0.9, 2],
    [1640, 1.15, 3], [1935, 0.8, 1], [2290, 1.2, 2], [2680, 0.95, 2], [2920, 1.05, 1],
  ];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, sc, blades] = tufts[i];
    if (tx < worldLeft || tx > worldRight) continue;
    for (let k = 0; k < blades; k++) {
      const bx = tx + (k - 1) * 7 * sc;
      const lean = (k - 0.8) * 6 * sc;
      const bh = (11 + ((i * 7 + k * 5) % 9)) * sc;
      inkLine(ctx, bx, gY, bx + lean, gY - bh, {
        color: PALETTE.inkSoft, width: 1.9, zoom: cam.zoom, seed: 50 + i * 7 + k, boilTick, amp: 0.4, alpha: 0.65,
      });
    }
    if (i % 2 === 0) {
      inkLine(ctx, tx + 14 * sc, gY + 14, tx + (34 + (i % 3) * 8) * sc, gY + 14, {
        color: PALETTE.inkSoft, width: 1.7, zoom: cam.zoom, seed: 90 + i, boilTick, amp: 0.35, alpha: 0.45,
      });
    }
  }

  ctx.restore();

  // Subtle atmospheric lighting tints + cotton paper grain overlay over the whole frame!
  if (t >= 31.6 && t < 36.2) {
    const a = Math.sin(segT(t, 31.6, 36.2) * Math.PI) * 0.12;
    ctx.fillStyle = `rgba(246, 212, 116, ${a})`;
    ctx.fillRect(0, 0, W, H);
  } else if (t >= 54.5 && t < 66.5) {
    const a = smoothstep(segT(t, 54.5, 56.0)) * (1 - smoothstep(segT(t, 66.2, 66.8))) * 0.12;
    ctx.fillStyle = `rgba(155, 180, 194, ${a})`;
    ctx.fillRect(0, 0, W, H);
  } else if (t >= 69.2 && t < 75.5) {
    const a = Math.sin(segT(t, 69.2, 75.5) * Math.PI) * 0.10;
    ctx.fillStyle = `rgba(182, 168, 144, ${a})`;
    ctx.fillRect(0, 0, W, H);
  }

  if (grainOverlay) ctx.drawImage(grainOverlay, 0, 0);
}

export function renderFilmFrame(ctx, t, { timing, paperCanvas, grainOverlay, mountain }) {
  const W = timing.width;
  const H = timing.height;
  const gY = timing.groundY;
  const b = timing.beats;
  const st = timing.stage;
  const frame = Math.round(t * timing.fps);
  const boilTick = Math.floor(frame / 3);

  // --- SCENE 0: TITLE CARD (0.0s - 3.5s) — unified full-bleed horizon & crisp readable subtitle! ---
  if (t < 3.5) {
    const titleCam = { cx: 960, cy: 540, zoom: 1.0, shakeX: 0, shakeY: 0 };
    drawWorldBackdrop(ctx, paperCanvas, grainOverlay, titleCam, t, boilTick, timing);

    const panelP = easeOutCubic(segT(t, 0.05, 0.65));
    drawGouacheBand(ctx, 270, 165, 1380 * panelP, 260, PALETTE.paper, 0.88, 12, boilTick);

    const titleP = segT(t, 0.18, 1.35);
    drawTitleLettering(ctx, 'NOBODY HOME', 960, 286, 118, titleP, boilTick, PALETTE.ink);

    // Enlarged crisp readable subtitle (+45% optical height vs Pass 1!)
    const subA = smoothstep(segT(t, 1.05, 1.65));
    if (subA > 0.01) {
      ctx.save();
      ctx.globalAlpha = subA * 0.90;
      ctx.font = '700 30px "Futura", "Avenir Next", "Gill Sans", sans-serif';
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'center';
      ctx.fillText('A  W O R D L E S S  C A R T O O N', 960, 386);
      ctx.restore();
    }

    // Completely inert, ordinary closed corrugated box sitting squarely on the unified ground line!
    const boxDrop = easeOutBack(segT(t, 0.45, 1.05), 1.25);
    drawHeroBox(ctx, st.boxStartX, gY - (1 - boxDrop) * 22, {
      squashX: lerp(0.92, 1.0, clamp(boxDrop, 0, 1)),
      squashY: lerp(1.08, 1.0, clamp(boxDrop, 0, 1)),
    }, boilTick, 1.0);

    // Smooth title-banner dissolve straight into S01 (same horizon, same box — seamless continuity!)
    const fadeOut = smoothstep(segT(t, 3.1, 3.5));
    if (fadeOut > 0.005) {
      ctx.fillStyle = `rgba(194, 210, 216, ${fadeOut * 0.45})`;
      ctx.fillRect(0, 0, W, H);
    }
    return;
  }

  // --- SCENE 8b: END CARD "— FIN —" (99.8s - 102.0s) ---
  if (t >= b.finCardStart) {
    ctx.drawImage(paperCanvas, 0, 0);
    const finP = segT(t, b.finCardStart + 0.08, b.finCardStart + 0.75);
    drawGouacheBand(ctx, 480, 365, 960 * easeOutCubic(finP), 210, PALETTE.skyWash, 0.72, 88, boilTick);
    drawTitleLettering(ctx, '— FIN —', 960, 466, 94, finP, boilTick, PALETTE.ink);
    const subA = smoothstep(segT(t, b.finCardStart + 0.55, b.finCardStart + 1.1));
    if (subA > 0.01) {
      ctx.save();
      ctx.globalAlpha = subA * 0.90;
      ctx.font = '700 28px "Futura", "Avenir Next", "Gill Sans", sans-serif';
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'center';
      ctx.fillText('NOBODY HOME  ·  DEREK BREDENSTEINER', 960, 642);
      ctx.restore();
    }
    if (grainOverlay) ctx.drawImage(grainOverlay, 0, 0);
    return;
  }

  // --- MAIN WORLD STAGE (S01 through S08 Iris) ---
  const cam = computeCamera(t, timing);
  drawWorldBackdrop(ctx, paperCanvas, grainOverlay, cam, t, boilTick, timing);

  ctx.save();
  ctx.translate(W / 2 + cam.shakeX, H / 2 + cam.shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);

  const worldLeft = cam.cx - (W / 2) / cam.zoom - 300;
  const worldRight = cam.cx + (W / 2) / cam.zoom + 300;
  const worldTop = cam.cy - (H / 2) / cam.zoom - 300;
  const worldBottom = cam.cy + (H / 2) / cam.zoom + 300;

  // --- 1. COMPUTE ARTHUR STATE FIRST (so unplug red plug couples cleanly to his hand!) ---
  let ax = st.arthurStartX;
  const arthur = {
    bodyFacing: 1,
    headFacing: null,
    walkPhase: 0,
    walkAmp: 0,
    footHover: 0,
    kneel: 0,
    slump: 0,
    torsoTilt: 0,
    headTilt: 0,
    jumpY: 0,
    squashX: 1.0,
    squashY: 1.0,
    eyeMood: 'whistle',
    lookUp: 0,
    blink: ((frame % 98) >= 94 && (frame % 98) <= 96),
    mustacheMood: 'happy',
    talkWiggle: 0,
    earTwitch: 0,
    capOffsetY: 0,
    capTilt: 0,
    capSquish: 0,
    armPose: 'swing',
    armT: t,
  };

  if (t < b.tripImpact) {
    const p = segT(t, 3.5, b.tripImpact);
    ax = lerp(st.arthurStartX, st.boxStartX - 66, p);
    arthur.walkPhase = (t - 3.5) * 6.4;
    arthur.walkAmp = 1.0;
    arthur.eyeMood = 'whistle';
    arthur.mustacheMood = 'happy';
    arthur.armPose = 'swing';
  } else if (t < b.tripLand) {
    // True Pose-02 kinetic airborne trip scramble launching OVER the box!
    const p = segT(t, b.tripImpact, b.tripLand);
    ax = lerp(st.boxStartX - 50, st.arthurLandX, p);
    arthur.jumpY = -Math.sin(p * Math.PI) * 165 - 24;
    arthur.torsoTilt = lerp(0.42, 0.68, p);
    arthur.armPose = 'scramble';
    arthur.armT = (t - b.tripImpact) + 0.35;
    arthur.eyeMood = 'wide';
    arthur.mustacheMood = 'angry';
    arthur.capOffsetY = -Math.sin(p * Math.PI) * 52 - 18;
    arthur.capTilt = -0.36 * p;
  } else if (t < b.arthurDustStart) {
    ax = st.arthurLandX;
    const landP = segT(t, b.tripLand, b.tripLand + 0.25);
    arthur.kneel = lerp(0.92, 0.0, smoothstep(segT(t, 8.15, 8.55)));
    arthur.squashX = 1 + Math.sin(landP * Math.PI) * 0.14;
    arthur.squashY = 1 - Math.sin(landP * Math.PI) * 0.14;
    const capFall = easeOutCubic(segT(t, b.tripLand, b.capPlop));
    arthur.capOffsetY = lerp(-48, 0, capFall);
    arthur.capTilt = lerp(-0.36, -0.20, capFall);

    if (t < 8.4) {
      arthur.bodyFacing = 1;
      arthur.eyeMood = 'wide';
      arthur.mustacheMood = 'neutral';
      arthur.armPose = 'slump';
    } else {
      arthur.bodyFacing = -1;
      arthur.eyeMood = 'angry';
      arthur.mustacheMood = 'angry';
      arthur.armPose = 'fist';
      arthur.armT = t;
      arthur.torsoTilt = -0.1;
      arthur.talkWiggle = (t >= b.arthurExclaimStart && t <= b.arthurExclaimEnd) ? 1.0 : 0.2;
    }
  } else if (t < 14.2) {
    ax = lerp(st.arthurLandX, 1165, easeOutCubic(segT(t, 11.0, 11.5)));
    arthur.bodyFacing = 1;
    arthur.torsoTilt = lerp(0.22, 0.04, smoothstep(segT(t, 12.6, 13.8)));
    arthur.eyeMood = 'neutral';
    arthur.mustacheMood = 'neutral';
    arthur.armPose = t < 13.0 ? 'dust' : 'pushCap';
    arthur.armT = t < 13.0 ? t : segT(t, 13.0, 13.9);
    arthur.capTilt = lerp(-0.20, 0.0, smoothstep(segT(t, 13.0, 13.9)));
    if (t >= b.earTwitch && t < b.earTwitch + 0.65) {
      const ep = segT(t, b.earTwitch, b.earTwitch + 0.65);
      arthur.earTwitch = Math.sin(ep * Math.PI * 5) * (1 - ep);
      arthur.slump = Math.sin(ep * Math.PI) * 0.20;
    }
  } else if (t < b.freezeStart) {
    // S02a: Bashful sheepish wave & apology while walking RIGHT, then 2 oblivious autopilot steps!
    const p = segT(t, 14.2, b.freezeStart);
    ax = lerp(1165, 1470, p);
    arthur.bodyFacing = 1;
    arthur.walkPhase = (t - 14.2) * 5.6;
    arthur.walkAmp = 0.82;
    arthur.eyeMood = 'neutral';
    arthur.headTilt = 0.14;
    arthur.mustacheMood = 'neutral';
    if (t >= b.arthurApologyStart && t <= b.arthurApologyEnd + 0.2) {
      arthur.armPose = 'waveBack';
      arthur.talkWiggle = t <= b.arthurApologyEnd ? 0.7 : 0;
    } else {
      arthur.armPose = 'swing';
    }
  } else if (t < b.tiptoeStart) {
    ax = 1470;
    if (t < 20.2) {
      arthur.bodyFacing = 1;
      arthur.footHover = 1.0;
      arthur.eyeMood = 'wide';
      arthur.mustacheMood = 'neutral';
      arthur.armPose = 'swing';
      arthur.walkAmp = 0;
      if (t >= b.owlHeadTurn) {
        arthur.headFacing = -1;
        arthur.headTilt = -0.08;
      }
    } else {
      const dropP = segT(t, 20.2, 20.55);
      arthur.footHover = 1 - easeOutCubic(dropP);
      arthur.bodyFacing = -1;
      arthur.headFacing = -1;
      arthur.eyeMood = 'neutral';
      arthur.mustacheMood = 'neutral';
      arthur.armPose = 'scratch';
      arthur.armT = t;
      arthur.capTilt = -0.14 * smoothstep(segT(t, 20.6, 21.0));
    }
  } else if (t < b.kneelReady) {
    const p = segT(t, b.tiptoeStart, b.kneelReady - 0.35);
    ax = lerp(1470, st.arthurKneelX, easeInOutCubic(p));
    arthur.bodyFacing = -1;
    arthur.walkPhase = (t - b.tiptoeStart) * 7.8;
    arthur.walkAmp = p < 0.98 ? 0.55 : 0;
    arthur.torsoTilt = -0.14;
    arthur.kneel = easeInOutCubic(segT(t, b.kneelReady - 0.45, b.kneelReady));
    arthur.eyeMood = 'neutral';
    arthur.mustacheMood = 'neutral';
    arthur.armPose = 'swing';
  } else if (t < 36.2) {
    ax = st.arthurKneelX;
    arthur.bodyFacing = -1;
    arthur.kneel = 1.0;
    arthur.torsoTilt = -0.06;

    if (t >= b.knock1 - 0.18 && t < b.knock1 + 0.25) {
      arthur.armPose = 'knock';
      arthur.armT = segT(t, b.knock1 - 0.18, b.knock1 + 0.22);
      arthur.eyeMood = 'neutral';
    } else if (t >= b.knock2 - 0.18 && t < b.knock2 + 0.28) {
      arthur.armPose = 'knock';
      arthur.armT = segT(t, b.knock2 - 0.18, b.knock2 + 0.25);
      arthur.eyeMood = 'neutral';
    } else if (t < 28.1) {
      arthur.armPose = 'slump';
      arthur.eyeMood = 'neutral';
      arthur.mustacheMood = 'neutral';
    } else if (t < 29.3) {
      arthur.armPose = 'slump';
      arthur.eyeMood = 'wide';
      arthur.mustacheMood = 'neutral';
    } else if (t < 30.5) {
      arthur.armPose = 'clasp';
      arthur.eyeMood = 'charmed';
      arthur.mustacheMood = 'happy';
      arthur.torsoTilt = -0.14;
    } else {
      arthur.armPose = 'clasp';
      arthur.eyeMood = 'charmed';
      arthur.mustacheMood = 'charmed';
      arthur.torsoTilt = -0.12;
    }
  } else if (t < 50.0) {
    ax = st.arthurKneelX;
    arthur.bodyFacing = -1;
    arthur.kneel = 1.0;

    if (t < 39.2) {
      arthur.armPose = 'waveWarm';
      arthur.eyeMood = 'charmed';
      arthur.mustacheMood = 'charmed';
      arthur.talkWiggle = (t >= b.arthurGreetStart && t <= b.arthurGreetEnd) ? 0.65 : 0;
    } else if (t < 43.2) {
      const gaze = smoothstep(segT(t, 39.4, 41.6));
      arthur.armPose = 'slump';
      arthur.eyeMood = 'wide';
      arthur.mustacheMood = 'neutral';
      arthur.lookUp = gaze * 0.85;
      arthur.torsoTilt = lerp(-0.08, 0.1, gaze);
    } else if (t < b.capSquish) {
      arthur.armPose = 'stopHands';
      arthur.eyeMood = 'wide';
      arthur.mustacheMood = 'neutral';
      arthur.talkWiggle = (t >= b.arthurInterruptStart && t <= b.arthurInterruptEnd) ? 0.75 : 0;
    } else if (t < b.capPushUp) {
      const sq = easeOutBack(segT(t, b.capSquish, b.capSquish + 0.24), 1.3);
      arthur.capSquish = clamp(sq, 0, 1.08);
      arthur.armPose = 'slump';
      arthur.eyeMood = 'sad';
      arthur.mustacheMood = 'neutral';
      arthur.squashY = 1 - Math.sin(segT(t, b.capSquish, b.capSquish + 0.25) * Math.PI) * 0.08;
    } else {
      const pushP = segT(t, b.capPushUp, b.capPushUp + 0.85);
      arthur.capSquish = 1 - easeOutCubic(pushP);
      arthur.armPose = 'pushCap';
      arthur.armT = pushP;
      arthur.eyeMood = 'wry';
      arthur.mustacheMood = 'happy';
    }
  } else if (t < 69.2) {
    // Shift smoothly 35px right during S05 so Arthur's head/boots NEVER tangent open flaps or splayed cardboard!
    ax = lerp(st.arthurKneelX, st.arthurKneelX + 35, smoothstep(segT(t, 50.0, 54.8)));
    arthur.bodyFacing = -1;
    arthur.kneel = 1.0;

    if (t < b.flapsOpen) {
      arthur.armPose = 'ripTape';
      arthur.armT = segT(t, b.tapeRipStart, b.tapeRipPeak + 0.35);
      arthur.eyeMood = 'charmed';
      arthur.mustacheMood = 'happy';
    } else if (t < b.smileDrop) {
      arthur.armPose = 'clasp';
      arthur.torsoTilt = -0.18;
      arthur.eyeMood = 'charmed';
      arthur.mustacheMood = 'charmed';
    } else if (t < b.frontWallRip) {
      arthur.armPose = 'slump';
      arthur.torsoTilt = -0.14;
      arthur.eyeMood = 'wide';
      arthur.mustacheMood = 'sad';
    } else if (t < b.flapPeekStart) {
      arthur.armPose = 'ripWall';
      arthur.armT = t < b.leftWallRip
        ? segT(t, b.frontWallRip, b.frontWallRip + 0.65)
        : t < b.rightWallRip
          ? segT(t, b.leftWallRip, b.leftWallRip + 0.65)
          : segT(t, b.rightWallRip, b.rightWallRip + 0.65);
      arthur.torsoTilt = -0.14;
      arthur.eyeMood = 'wide';
      arthur.mustacheMood = 'neutral';
    } else if (t < b.flapPeekDrop + 0.3) {
      arthur.armPose = 'peekFlap';
      arthur.armT = segT(t, b.flapPeekStart, b.flapPeekDrop);
      arthur.torsoTilt = -0.18;
      arthur.eyeMood = 'sad';
      arthur.mustacheMood = 'sad';
    } else if (t < b.unplugReach) {
      arthur.armPose = 'slump';
      arthur.slump = 0.25;
      arthur.eyeMood = 'sad';
      arthur.mustacheMood = 'sad';
    } else if (t < b.unplugYank) {
      arthur.armPose = 'reachPlug';
      arthur.armT = segT(t, b.unplugReach, b.unplugYank);
      arthur.eyeMood = 'neutral';
      arthur.mustacheMood = 'neutral';
      arthur.torsoTilt = -0.14;
    } else {
      arthur.armPose = 'yankPlug';
      arthur.armT = segT(t, b.unplugYank, b.unplugYank + 0.38);
      arthur.eyeMood = 'sad';
      arthur.mustacheMood = 'sad';
      arthur.torsoTilt = 0.04;
    }
  } else if (t < b.walkAwayStart) {
    ax = st.arthurKneelX + 35;
    arthur.bodyFacing = -1;

    if (t < b.silenceHoldStart) {
      arthur.kneel = lerp(1.0, 0.0, easeInOutCubic(segT(t, 69.2, 70.1)));
      arthur.slump = lerp(0.35, 1.0, smoothstep(segT(t, 69.4, 70.6)));
      arthur.eyeMood = 'sad';
      arthur.mustacheMood = 'sad';
      arthur.capTilt = -0.18 * arthur.slump;
      arthur.armPose = 'slump';
    } else if (t < b.reliefSmile) {
      const sweep = easeInOutCubic(segT(t, b.skySweepStart, b.reliefSmile - 0.1));
      arthur.kneel = 0;
      arthur.slump = lerp(1.0, 0.12, sweep);
      arthur.lookUp = sweep * 0.92;
      arthur.capTilt = lerp(-0.18, 0.0, sweep);
      arthur.eyeMood = 'neutral';
      arthur.mustacheMood = 'neutral';
      arthur.armPose = 'slump';
    } else if (t < b.palmClap) {
      arthur.kneel = 0;
      arthur.slump = 0.05;
      arthur.lookUp = lerp(0.92, 0.22, smoothstep(segT(t, b.reliefSmile, b.palmClap)));
      arthur.eyeMood = 'wry';
      arthur.mustacheMood = 'wry';
      arthur.armPose = 'slump';
    } else {
      arthur.kneel = 0;
      arthur.bodyFacing = t >= 79.1 ? 1 : -1;
      arthur.eyeMood = 'wry';
      arthur.mustacheMood = 'happy';
      arthur.armPose = 'clapHands';
      arthur.armT = segT(t, b.palmClap, b.walkAwayStart);
    }
  } else {
    // S07a-S08: Peaceful whistling stroll straight toward mountain with generous breathing runway!
    const dt = t - b.walkAwayStart;
    ax = (st.arthurKneelX + 35) + dt * 80; // at 95.8s -> x≈2494 (586px clear before mountain at 3080!)
    arthur.bodyFacing = 1;
    arthur.walkPhase = dt * 6.0;
    arthur.walkAmp = 0.95;
    arthur.eyeMood = 'whistle';
    arthur.mustacheMood = 'happy';
    arthur.armPose = 'swing';
  }

  // --- 2. COMPUTE HERO BOX & RED PLUG COUPLING ---
  let boxX = st.boxStartX;
  if (t >= b.tripImpact) {
    boxX = lerp(st.boxStartX, st.boxRestX, easeOutCubic(segT(t, b.tripImpact, b.tripImpact + 0.34)));
  }
  const boxState = {
    hopY: 0,
    tilt: 0,
    squashX: 1.0,
    squashY: 1.0,
    tapePeel: segT(t, b.tapeRipStart, b.tapeRipPeak + 0.45),
    flapsOpen: segT(t, b.flapsOpen - 0.15, b.flapsOpen + 0.45),
    frontDrop: segT(t, b.frontWallRip, b.frontWallRip + 0.48),
    leftDrop: segT(t, b.leftWallRip, b.leftWallRip + 0.45),
    rightDrop: segT(t, b.rightWallRip, b.rightWallRip + 0.45),
    flapPeek: Math.sin(segT(t, b.flapPeekStart, b.flapPeekDrop) * Math.PI),
    shards: segT(t, b.frontWallRip + 0.2, b.rightWallRip + 0.5),
    engineState: null,
  };

  if (t >= b.tripImpact && t < b.tripImpact + 0.35) {
    const p = segT(t, b.tripImpact, b.tripImpact + 0.35);
    boxState.tilt = Math.sin(p * Math.PI) * 0.18;
    boxState.hopY = -Math.sin(p * Math.PI) * 18;
  }
  if (t >= b.boxExclaimStart && t < b.boxExclaimStart + 0.42) {
    const p = segT(t, b.boxExclaimStart, b.boxExclaimStart + 0.42);
    boxState.hopY = -Math.sin(p * Math.PI) * 22;
    boxState.squashX = 1 - Math.sin(p * Math.PI) * 0.1;
    boxState.squashY = 1 + Math.sin(p * Math.PI) * 0.12;
  }
  if (t >= b.boxApologyStart && t < b.boxApologyStart + 0.55) {
    const p = segT(t, b.boxApologyStart, b.boxApologyStart + 0.55);
    boxState.tilt = Math.sin(p * Math.PI * 2) * 0.06;
  }
  if (t >= b.boxBulletsStart && t < b.boxBulletsStart + 0.35) {
    const p = segT(t, b.boxBulletsStart, b.boxBulletsStart + 0.35);
    boxState.squashX = 1 + Math.sin(p * Math.PI) * 0.08;
    boxState.squashY = 1 - Math.sin(p * Math.PI) * 0.06;
  }
  if (t >= b.runawayWallStart && t < b.runawayWallStart + 0.45) {
    const p = segT(t, b.runawayWallStart, b.runawayWallStart + 0.45);
    boxState.hopY = -Math.sin(p * Math.PI) * 14;
    boxState.squashX = 1 - Math.sin(p * Math.PI) * 0.08;
    boxState.squashY = 1 + Math.sin(p * Math.PI) * 0.1;
  }

  if (t >= b.flapsOpen) {
    const powered = t < b.unplugYank;
    const activeSpeaking = powered && (t >= b.nakedApologyStart && t < b.unplugYank);
    let plugOverrideLocal = null;

    if (t >= b.unplugYank && t < 69.2) {
      // Red plug sticks unmistakably out of the front of Arthur's yanked-back fist!
      const hand = getArthurFrontHandPos(ax, gY, arthur);
      const engineOriginX = boxX + 8;
      const engineOriginY = gY - 8;
      plugOverrideLocal = {
        x: hand.x - engineOriginX - 14,
        y: hand.y - engineOriginY + 2,
        rot: 0.22,
        slack: false,
      };
    } else if (t >= 69.2) {
      // Dropped limp onto the paper floor / front flap with slack drooping wire!
      plugOverrideLocal = {
        x: 68,
        y: 12,
        rot: 1.48,
        slack: true,
      };
    }

    boxState.engineState = {
      powered,
      activeSpeaking,
      t,
      unplugProgress: easeOutBack(segT(t, b.unplugYank, b.unplugYank + 0.35), 1.3),
      plugOverrideLocal,
      freezeGlyphIdx: 3,
      stallMidFlap: smoothstep(segT(t, b.unplugYank, b.unplugYank + 0.3)),
    };
  }

  // --- 3. DRAW MOUNTAIN OF BOXES (visible as camera pulls back in S07!) ---
  if (t >= 82.0) {
    drawBoxMountain(ctx, mountain, {
      t,
      waveStart: b.stadiumWaveStart,
      boilTick,
      zoom: cam.zoom,
      camLeft: worldLeft,
      camRight: worldRight,
      camTop: worldTop,
      camBottom: worldBottom,
    });
  }

  // --- 4. DRAW HERO BOX & ARTHUR ---
  if (boxX + 260 >= worldLeft && boxX - 260 <= worldRight) {
    drawHeroBox(ctx, boxX, gY, boxState, boilTick, cam.zoom);
  }
  drawArthur(ctx, ax, gY, arthur, boilTick, cam.zoom);

  // Electric pop spark at vacated ⚡ socket when Arthur yanks the red plug!
  if (t >= b.unplugYank && t < b.unplugYank + 0.38) {
    drawElectricPop(ctx, boxX + 63, gY - 38, segT(t, b.unplugYank, b.unplugYank + 0.38), boilTick, cam.zoom);
  }

  // --- 5. SPEECH BUBBLES, LLM CHAT CARDS & EMANATA ---

  // Cheerful whistling notes `♪` emitted cleanly AHEAD OF ARTHUR'S MOUTH (never perched on his cap!)
  const drawWhistleNotes = (startT, endT, baseSpeed, seedBase) => {
    if (t < startT || t > endT + 1.2) return;
    const interval = 0.95;
    for (let k = 0; k < 20; k++) {
      const nt = startT + 0.35 + k * interval;
      if (nt > endT) break;
      const age = t - nt;
      if (age < 0 || age > 1.35) continue;
      const p = age / 1.35;
      const nx = ax + 62 + age * baseSpeed * 0.72 + Math.sin(age * 6 + k) * 14;
      const ny = gY - 216 - age * 66;
      const alpha = Math.sin(clamp(p * 1.15, 0, 1) * Math.PI);
      const noteSize = clamp(28 / Math.pow(cam.zoom, 0.55), 28, 66);
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      drawHandGlyph(ctx, '♪', nx, ny, noteSize, {
        color: PALETTE.ink, zoom: cam.zoom, seed: seedBase + k * 7, boilTick, weight: 3.1,
      });
      ctx.restore();
    }
  };
  drawWhistleNotes(3.6, 7.1, 45, 1100);
  drawWhistleNotes(80.2, 98.8, 52, 1200);

  // S07b PUNCH-UP: Stray whistling `♪` drifting across the clean sky gap to wake the mountain foot!
  if (t >= b.strayNoteLaunch && t <= b.stadiumWaveStart + 0.35) {
    const p = segT(t, b.strayNoteLaunch, b.stadiumWaveStart);
    const noteStartX = (st.arthurKneelX + 35) + (b.strayNoteLaunch - b.walkAwayStart) * 80 + 55;
    const nx = lerp(noteStartX, st.mountainStartX - 30, easeInOutCubic(p));
    const ny = lerp(gY - 215, gY - 125, p) - Math.sin(p * Math.PI) * 140;
    const fade = t > b.stadiumWaveStart ? 1 - segT(t, b.stadiumWaveStart, b.stadiumWaveStart + 0.35) : 1.0;
    const sc = clamp(0.62 / Math.max(cam.zoom, 0.25), 1.0, 2.5);
    ctx.save();
    ctx.globalAlpha = fade;
    drawHandGlyph(ctx, '♪', nx, ny, 38 * sc, {
      color: PALETTE.smock, zoom: cam.zoom, seed: 1299, boilTick, weight: 3.6,
    });
    ctx.restore();
  }

  // S01b: Trip impact starburst aligned directly with Arthur's toe-to-cardboard strike point!
  if (t >= b.tripImpact && t < b.tripImpact + 0.55) {
    drawImpactStar(ctx, st.boxStartX - 58, gY - 110, segT(t, b.tripImpact, b.tripImpact + 0.55), boilTick, cam.zoom);
  }

  // S01b: Arthur's angry jagged burst `#@!*&%!` — lifted left & tail stops 22px CLEAR of cap aimed at mouth!
  if (t >= b.arthurExclaimStart && t <= b.arthurExclaimEnd + 0.25) {
    const pop = easeOutBack(segT(t, b.arthurExclaimStart, b.arthurExclaimStart + 0.22), 1.6);
    const out = 1 - smoothstep(segT(t, b.arthurExclaimEnd, b.arthurExclaimEnd + 0.25));
    drawHumanBubble(ctx, {
      x: ax - 148, y: gY - 375,
      tailX: ax - 64, tailY: gY - 242,
      glyphs: '#@!*&%!',
      style: 'angry',
      scale: pop * out, alpha: out, boilTick, zoom: cam.zoom, seed: 1300,
    });
  }

  // S01c: Box's reflex exclamation `!&%$#<>!` behind Arthur's back + sound-tickle reaching his ear!
  if (t >= b.boxExclaimStart && t <= b.boxExclaimEnd + 0.25) {
    const pop = easeOutBack(segT(t, b.boxExclaimStart, b.boxExclaimStart + 0.18), 1.4);
    const out = 1 - smoothstep(segT(t, b.boxExclaimEnd, b.boxExclaimEnd + 0.25));
    drawLlmCard(ctx, {
      x: boxX, bottomY: gY - 178,
      tailX: boxX + 8, tailY: gY - 150,
      lines: ['!&%$#<>!'],
      revealChars: Math.floor(segT(t, b.boxExclaimStart, b.boxExclaimStart + 0.45) * 10),
      t, fontSize: 25, lineHeight: 32, minWidth: 168,
      showCursor: false,
      scale: pop * out, alpha: out, zoom: cam.zoom,
    });
  }
  if (t >= b.boxExclaimStart + 0.25 && t <= b.earTwitch + 0.25) {
    drawSoundTickle(ctx, boxX + 86, gY - 196, ax - 32, gY - 210, segT(t, b.boxExclaimStart + 0.25, b.earTwitch + 0.15), boilTick, cam.zoom);
  }

  // S02a: Arthur's sheepish apology `...%&~;` — positioned AHEAD/ABOVE his mouth (never plugged into back of skull!)
  if (t >= b.arthurApologyStart && t <= b.arthurApologyEnd + 0.28) {
    const pop = easeOutCubic(segT(t, b.arthurApologyStart, b.arthurApologyStart + 0.22));
    const out = 1 - smoothstep(segT(t, b.arthurApologyEnd, b.arthurApologyEnd + 0.28));
    drawHumanBubble(ctx, {
      x: ax + 115, y: gY - 318,
      tailX: ax + 56, tailY: gY - 230,
      glyphs: '...%&~;',
      style: 'mumble',
      scale: pop * out, alpha: out * 0.94, boilTick, zoom: cam.zoom, seed: 1340,
    });
  }

  // S02a: Box's polite mumbled echo `...~;%&.` + sound-tickle flying right to Arthur's ear!
  if (t >= b.boxApologyStart && t <= b.boxApologyEnd + 0.3) {
    const pop = easeOutCubic(segT(t, b.boxApologyStart, b.boxApologyStart + 0.2));
    const out = 1 - smoothstep(segT(t, b.boxApologyEnd, b.boxApologyEnd + 0.3));
    drawLlmCard(ctx, {
      x: boxX + 12, bottomY: gY - 170,
      tailX: boxX + 8, tailY: gY - 148,
      lines: ['...~;%&.'],
      revealChars: Math.floor(segT(t, b.boxApologyStart, b.boxApologyStart + 0.55) * 10),
      t, fontSize: 21, lineHeight: 28, padX: 16, padY: 12, minWidth: 136,
      showCursor: false,
      scale: pop * out, alpha: out * 0.94, zoom: cam.zoom,
    });
  }
  if (t >= b.boxApologyStart + 0.2 && t <= b.freezeStart + 0.1) {
    drawSoundTickle(ctx, boxX + 85, gY - 186, ax - 32, gY - 220, segT(t, b.boxApologyStart + 0.2, b.freezeStart), boilTick, cam.zoom);
  }

  // S02b: Smooth calligraphic `?` cleanly separated from head-scratch arcs!
  if (t >= b.qmarkPop && t <= b.tiptoeStart) {
    const pop = easeOutBack(segT(t, b.qmarkPop, b.qmarkPop + 0.24), 1.8);
    const out = 1 - smoothstep(segT(t, b.tiptoeStart - 0.3, b.tiptoeStart));
    const bob = Math.sin((t - b.qmarkPop) * 5.2) * 5;
    drawQuestionMark(ctx, ax + 4, gY - 365 + bob, {
      scale: pop * out * 1.18, alpha: out, boilTick, zoom: cam.zoom, seed: 1380,
    });
  }
  if (t >= b.scratchStart && t <= b.scratchEnd) {
    drawScratchArcs(ctx, ax + 24, gY - 266, t, boilTick, cam.zoom);
  }

  // S03a: Knock rings + FIRST `• • •` thinking pill!
  if (t >= b.knock1 && t < b.knock1 + 0.42) {
    drawKnockRings(ctx, boxX + 22, gY - 134, segT(t, b.knock1, b.knock1 + 0.42), boilTick, cam.zoom);
  }
  if (t >= b.knock2 && t < b.knock2 + 0.42) {
    drawKnockRings(ctx, boxX + 22, gY - 134, segT(t, b.knock2, b.knock2 + 0.42), boilTick, cam.zoom);
  }
  if (t >= b.firstDotsStart && t < b.firstDotsEnd + 0.08) {
    const pop = easeOutBack(segT(t, b.firstDotsStart, b.firstDotsStart + 0.2), 1.4);
    const out = 1 - segT(t, b.firstDotsEnd, b.firstDotsEnd + 0.08);
    drawThinkingPill(ctx, boxX + 8, gY - 186, t, { scale: pop * out, alpha: out, zoom: cam.zoom });
  }

  // S03b: Box streams tidy 3-bullet grawlix card with blinking cursor!
  if (t >= b.boxBulletsStart && t <= 36.15) {
    const pop = easeOutBack(segT(t, b.boxBulletsStart, b.boxBulletsStart + 0.22), 1.3);
    const out = 1 - smoothstep(segT(t, 35.75, 36.15));
    const lines = [
      '¡@%&*! —',
      '• #$<>~;',
      '• *&%;@#',
      '• $<>~%!',
    ];
    const totalChars = lines.reduce((a, ln) => a + ln.length, 0);
    const reveal = Math.floor(segT(t, b.boxBulletsStart, b.boxBulletsEnd) * (totalChars + 2));
    drawLlmCard(ctx, {
      x: boxX - 24, bottomY: gY - 178,
      tailX: boxX + 4, tailY: gY - 152,
      lines, revealChars: reveal, t,
      fontSize: 22, lineHeight: 31, padX: 18, padY: 14, minWidth: 174,
      showCursor: true, scale: pop * out, alpha: out, zoom: cam.zoom,
    });
  }

  // S03b: Glowing Lightbulb + BOLD cozy armchair teacup thought cloud!
  if (t >= b.lightbulbPop && t < b.thoughtCloudStart + 0.55) {
    const pop = easeOutBack(segT(t, b.lightbulbPop, b.lightbulbPop + 0.22), 1.7);
    const out = 1 - smoothstep(segT(t, b.thoughtCloudStart + 0.15, b.thoughtCloudStart + 0.55));
    drawLightbulb(ctx, ax + 18, gY - 310, pop * out, out, boilTick, cam.zoom);
  }
  if (t >= b.thoughtCloudStart && t <= b.thoughtCloudEnd + 0.3) {
    const pop = easeOutBack(segT(t, b.thoughtCloudStart, b.thoughtCloudStart + 0.32), 1.35);
    const out = 1 - smoothstep(segT(t, b.thoughtCloudEnd - 0.15, b.thoughtCloudEnd + 0.3));
    drawFriendThoughtCloud(ctx, ax + 132, gY - 392, ax + 26, gY - 268, {
      scale: pop * out, alpha: out, ghost: false, wavePhase: t, boilTick, zoom: cam.zoom,
    });
  }

  // S04a: Arthur's warm human greeting `~&* ♪ ?`
  if (t >= b.arthurGreetStart && t <= b.arthurGreetEnd + 0.4) {
    const pop = easeOutBack(segT(t, b.arthurGreetStart, b.arthurGreetStart + 0.22), 1.4);
    const out = 1 - smoothstep(segT(t, b.arthurGreetEnd + 0.1, b.arthurGreetEnd + 0.4));
    drawHumanBubble(ctx, {
      x: ax + 78, y: gY - 332,
      tailX: ax - 18, tailY: gY - 242,
      glyphs: '~&* ♪ ?',
      style: 'warm',
      highlightChar: '♪',
      highlightColor: PALETTE.smock,
      scale: pop * out, alpha: out, boilTick, zoom: cam.zoom, seed: 1420,
    });
  }

  // S04a: GENUINE y≈10 TOP-OF-FRAME BONK! (11-line towering numbered wall slams the top viewport edge!)
  if (t >= b.runawayDotsStart && t < b.runawayWallStart + 0.06) {
    drawThinkingPill(ctx, boxX + 8, gY - 186, t, { scale: 1.0, alpha: 1.0, zoom: cam.zoom });
  }
  if (t >= b.runawayWallStart && t <= 49.95) {
    const pop = easeOutBack(segT(t, b.runawayWallStart, b.runawayWallStart + 0.2), 1.2);
    const out = 1 - smoothstep(segT(t, 49.45, 49.95));
    const lines = [
      '★! [ ♪ ]! —',
      '1. %$<>~@#',
      '2. @#&*;%$',
      '3. ~*$%#<>',
      '4. <>@#&;*',
      '5. %&$<>~!',
      '6. *#%&;<>',
      '7. $@!~#%&',
      '8. &%$<>#@',
      '9. #*@;~%$',
      '10. <>!%&*',
    ];
    const totalChars = lines.reduce((a, ln) => a + ln.length, 0);
    // Reaches line 11 right at 41.4s so its top edge (world y ≈ 175 -> screen y ≈ 12px!) physically SLAMS top of 1080p frame!
    const reveal = Math.floor(segT(t, b.runawayWallStart, 42.3) * (totalChars + 2));
    const bonk = (t >= b.wallFrameBonk && t < b.wallFrameBonk + 0.32)
      ? Math.sin(segT(t, b.wallFrameBonk, b.wallFrameBonk + 0.32) * Math.PI) * 14
      : 0;
    const cardRect = drawLlmCard(ctx, {
      x: boxX - 42, bottomY: gY - 174 + bonk,
      tailX: boxX + 6, tailY: gY - 150,
      lines, revealChars: reveal, t,
      fontSize: 23, lineHeight: 37, padX: 18, padY: 14, minWidth: 228,
      showCursor: true,
      scrollbar: t >= b.wallFrameBonk - 0.35,
      scrollProgress: segT(t, b.wallFrameBonk, 43.2),
      scale: pop * out, alpha: out, zoom: cam.zoom,
    });
    // Twin cartoon impact ticks kissing the top screen edge right on bonk!
    if (t >= b.wallFrameBonk && t < b.wallFrameBonk + 0.45 && cardRect) {
      const tp = segT(t, b.wallFrameBonk, b.wallFrameBonk + 0.45);
      const ta = 1 - tp;
      ctx.save();
      ctx.globalAlpha = ta;
      inkLine(ctx, cardRect.left + 32, cardRect.top + 2, cardRect.left + 12, cardRect.top + 18, { color: PALETTE.ink, width: 3.0, zoom: cam.zoom, seed: 1441, boilTick });
      inkLine(ctx, cardRect.left + cardRect.w - 32, cardRect.top + 2, cardRect.left + cardRect.w - 12, cardRect.top + 18, { color: PALETTE.ink, width: 3.0, zoom: cam.zoom, seed: 1442, boilTick });
      ctx.restore();
    }
  }

  // S04b: Sweat drop + Arthur's squashed `#@!—` + Bubble #2 PHYSICALLY PRESSING DOWN ONTO HIS SQUASHED CAP!
  if (t >= b.sweatDrop && t < b.sweatDrop + 0.85) {
    drawSweatDrop(ctx, ax + 34, gY - 235, segT(t, b.sweatDrop, b.sweatDrop + 0.85), boilTick, cam.zoom);
  }
  if (t >= b.arthurInterruptStart && t <= b.capSquish + 0.35) {
    const pop = easeOutBack(segT(t, b.arthurInterruptStart, b.arthurInterruptStart + 0.18), 1.4);
    const squash = 1 - smoothstep(segT(t, b.capSquish - 0.12, b.capSquish + 0.25)) * 0.78;
    const out = 1 - smoothstep(segT(t, b.capSquish + 0.05, b.capSquish + 0.35));
    drawHumanBubble(ctx, {
      x: ax + 46, y: gY - 310 + (1 - squash) * 32,
      tailX: ax - 18, tailY: gY - 238,
      glyphs: '#@!—',
      style: 'cut',
      highlightChar: '!',
      highlightColor: PALETTE.angryInk,
      scale: pop, squashY: squash, alpha: out, boilTick, zoom: cam.zoom, seed: 1460,
    });
  }
  if (t >= b.boxInterruptDots && t < b.boxInterruptBubble + 0.06) {
    drawThinkingPill(ctx, boxX + 95, gY - 245, t, { scale: 0.92, alpha: 1.0, zoom: cam.zoom });
  }
  if (t >= b.boxInterruptBubble && t <= 49.0) {
    // Bottom edge lands right at gY - 224 (DIRECTLY ON TOP OF ARTHUR'S FLATTENED CAP PEAK — ZERO SKY GAP!)
    const slam = easeOutBack(segT(t, b.boxInterruptBubble, b.capSquish + 0.14), 1.35);
    const liftOut = smoothstep(segT(t, b.capPushUp, 48.95));
    const out = 1 - liftOut;
    const lines = [
      '✓ [ ! ]! —',
      '• %&~#<>',
      '• $<>;*%',
    ];
    const totalChars = lines.reduce((a, ln) => a + ln.length, 0);
    const reveal = Math.floor(segT(t, b.boxInterruptBubble, 47.6) * (totalChars + 2));
    const cardBottomY = lerp(gY - 335, gY - 208, slam) - liftOut * 45;
    drawLlmCard(ctx, {
      x: ax - 4, bottomY: cardBottomY,
      tailX: boxX + 78, tailY: gY - 144, // Anchored cleanly onto the box's top-right lid corner!
      lines, revealChars: reveal, t,
      fontSize: 21, lineHeight: 30, padX: 16, padY: 12, minWidth: 184,
      showCursor: true, scale: clamp(slam, 0.01, 1.03) * out, alpha: out, zoom: cam.zoom,
    });
  }

  // S05a: Smooth calligraphic muted `?` sliding sadly off Arthur's cap when his smile drops!
  if (t >= b.smileDrop + 0.15 && t <= 54.6) {
    const p = segT(t, b.smileDrop + 0.15, 54.6);
    const alpha = Math.sin(clamp(p * 1.1, 0, 1) * Math.PI);
    drawQuestionMark(ctx, ax + 18 + p * 26, gY - 282 + p * 24, {
      scale: 0.78, alpha, rot: 0.24 + p * 0.42, muted: true, boilTick, zoom: cam.zoom, seed: 1510,
    });
  }

  // S05c: Naked machine apologizing `:( → :) ★!` then SHATTERING into genuine ink-bearing Voronoi shards!
  if (t >= b.nakedDotsStart && t < b.nakedApologyStart + 0.06) {
    drawThinkingPill(ctx, boxX + 10, gY - 122, t, { scale: 0.86, alpha: 1.0, zoom: cam.zoom });
  }
  if (t >= b.nakedApologyStart && t <= b.bubbleCrumbleEnd + 0.6) {
    const pop = easeOutBack(segT(t, b.nakedApologyStart, b.nakedApologyStart + 0.2), 1.3);
    const lines = [
      ':( → :) ★! —',
      '• *@&;<>%',
      '• <>%!#$~',
    ];
    const totalChars = lines.reduce((a, ln) => a + ln.length, 0);
    const effT = Math.min(t, b.unplugYank);
    const reveal = Math.floor(segT(effT, b.nakedApologyStart, b.unplugYank + 0.35) * totalChars);
    const crackP = segT(t, b.bubbleCrack - 0.22, b.bubbleCrack + 0.18);
    const crumbleP = segT(t, b.bubbleCrack + 0.12, b.bubbleCrumbleEnd);
    const dustFade = 1 - smoothstep(segT(t, b.bubbleCrumbleEnd + 0.1, b.bubbleCrumbleEnd + 0.6));

    drawLlmCard(ctx, {
      x: boxX + 4, bottomY: gY - 116,
      tailX: boxX + 12, tailY: gY - 92,
      lines, revealChars: reveal, t: effT,
      fontSize: 17, lineHeight: 24, padX: 14, padY: 10, minWidth: 172,
      showCursor: true,
      freezeCursor: t >= b.unplugYank,
      crackProgress: crackP,
      crumbleProgress: crumbleP,
      floorY: gY + 6,
      scale: pop, alpha: dustFade, zoom: cam.zoom,
    });
  }
  if (t >= b.unplugYank + 0.25 && t <= 72.0) {
    drawSmokeCurl(ctx, boxX + 8, gY - 62, segT(t, b.unplugYank + 0.25, 72.0), boilTick, cam.zoom);
  }

  // S06a: Ghostly dashed Thought Cloud drifting up and cleanly POPPING + deep weary sigh!
  if (t >= b.ghostCloudStart && t <= b.ghostCloudPop + 0.65) {
    const p = segT(t, b.ghostCloudStart, b.ghostCloudPop);
    const popP = segT(t, b.ghostCloudPop, b.ghostCloudPop + 0.55);
    const alpha = smoothstep(segT(t, b.ghostCloudStart, b.ghostCloudStart + 0.45));
    drawFriendThoughtCloud(ctx, ax + 112, gY - 355 - p * 34, ax + 18, gY - 235, {
      scale: 0.94, alpha, ghost: true, popProgress: popP, wavePhase: t * 0.4, boilTick, zoom: cam.zoom,
    });
  }
  if (t >= b.deepSigh && t <= b.deepSigh + 1.65) {
    drawSighPuff(ctx, ax - 36, gY - 196, -1, segT(t, b.deepSigh, b.deepSigh + 1.65), boilTick, cam.zoom);
  }

  // S06b: Clean palm-clap dust puffs (NO stray golden `+` particle glued onto Arthur's nose!)
  if (t >= b.palmClap && t <= b.palmClap + 0.9) {
    const dp = segT(t, b.palmClap, b.palmClap + 0.9);
    const a = Math.sin(dp * Math.PI) * 0.65;
    ctx.save();
    ctx.globalAlpha = a;
    inkEllipse(ctx, ax - 64 - dp * 18, gY - 166 + dp * 16, 8 + dp * 9, 6 + dp * 7, { fill: '#E8E0CE', stroke: PALETTE.inkSoft, width: 1.6, zoom: cam.zoom, seed: 1610, boilTick, amp: 0.5, offReg: 0 });
    inkEllipse(ctx, ax - 42 + dp * 14, gY - 154 + dp * 22, 6 + dp * 7, 5 + dp * 6, { fill: '#E8E0CE', stroke: PALETTE.inkSoft, width: 1.6, zoom: cam.zoom, seed: 1615, boilTick, amp: 0.5, offReg: 0 });
    ctx.restore();
  }

  ctx.restore(); // exit world camera space

  // --- 6. SCENE 8a: GOLDEN-RATIO COMEDIC IRIS BUTTON (Ø≈390px) ---
  // Frames tiny whistling Arthur in clean open sky on the left half, strolling toward the looming murmuring mountain foot on the right!
  if (t >= b.irisStart) {
    const targetWorldX = (ax + st.mountainStartX) * 0.5 + 45;
    const targetWorldY = gY - 135;
    const ix = (targetWorldX - cam.cx) * cam.zoom + W / 2;
    const iy = (targetWorldY - cam.cy) * cam.zoom + H / 2;
    const maxR = Math.hypot(W, H);

    let irisR;
    if (t < b.irisPauseStart) {
      const p = easeInOutCubic(segT(t, b.irisStart, b.irisPauseStart));
      irisR = lerp(maxR, 198, p);
    } else if (t < b.irisSnapShut) {
      irisR = 198; // Ø≈396px balanced comedic button!
    } else {
      const p = easeInCubic(segT(t, b.irisSnapShut, b.finCardStart - 0.04));
      irisR = lerp(198, 0, p);
    }

    ctx.save();
    ctx.fillStyle = '#181715';
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    if (irisR > 0.5) {
      ctx.arc(ix, iy, irisR, 0, Math.PI * 2, true);
    }
    ctx.fill('evenodd');
    ctx.restore();
  }
}
