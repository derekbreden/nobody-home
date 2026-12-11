/**
 * Stage bootstrap & deterministic frame renderer for "Nobody Home" (Hot Seat Pass 2).
 */

import { createPaperTexture, createPaperGrainOverlay, PALETTE, inkLine } from './ink.js';
import { generateBoxMountain, drawArthur, drawHeroBox, drawLlmEngine } from './characters.js';
import {
  drawHumanBubble,
  drawThinkingPill,
  drawLlmCard,
  drawLightbulb,
  drawFriendThoughtCloud,
  drawQuestionMark,
  drawSweatDrop,
  drawImpactStar,
} from './grawlix.js';
import { renderFilmFrame } from './scenes.js';

async function init() {
  try {
    const timingRes = await fetch('./timing.json', { cache: 'no-store' });
    if (!timingRes.ok) throw new Error(`Failed to load timing.json (${timingRes.status})`);
    const timing = await timingRes.json();

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const canvas = document.getElementById('stage');
    canvas.width = timing.width;
    canvas.height = timing.height;
    const ctx = canvas.getContext('2d');

    const paperCanvas = createPaperTexture(timing.width, timing.height);
    const grainOverlay = createPaperGrainOverlay(timing.width, timing.height);
    const mountain = generateBoxMountain(timing.stage.mountainStartX, timing.groundY);
    const env = { timing, paperCanvas, grainOverlay, mountain };

    window.timing = timing;
    window.renderAt = (t) => {
      renderFilmFrame(ctx, Number(t), env);
    };

    /**
     * Official Character & Prop Model Sheet (1920x1080) — clean bottom margin clearance!
     */
    window.renderModelSheet = () => {
      ctx.drawImage(paperCanvas, 0, 0);
      ctx.fillStyle = PALETTE.skyWash;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(72, 42, 1776, 94);
      ctx.globalAlpha = 1.0;

      ctx.fillStyle = PALETTE.ink;
      ctx.font = '900 44px "Futura", "Avenir Next", "Gill Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('NOBODY HOME  ·  CHARACTER & PROP MODEL SHEET', 108, 89);

      const poses = [
        { label: '01 · WHISTLING STROLL', x: 250, st: { bodyFacing: 1, walkPhase: 0.9, walkAmp: 1.0, eyeMood: 'whistle', mustacheMood: 'happy', armPose: 'swing' } },
        { label: '02 · TRIP SCRAMBLE', x: 560, st: { bodyFacing: 1, jumpY: -52, torsoTilt: 0.54, eyeMood: 'wide', mustacheMood: 'angry', capOffsetY: -26, capTilt: -0.32, armPose: 'scramble', armT: 0.45 } },
        { label: '03 · OWL DOUBLE-TAKE', x: 870, st: { bodyFacing: 1, headFacing: -1, footHover: 1.0, eyeMood: 'wide', mustacheMood: 'neutral', armPose: 'slump' } },
        { label: '04 · CHARMED KNEEL', x: 1180, st: { bodyFacing: -1, kneel: 1.0, torsoTilt: -0.12, eyeMood: 'charmed', mustacheMood: 'charmed', armPose: 'clasp' } },
        { label: '05 · HEARTBROKEN SLUMP', x: 1470, st: { bodyFacing: -1, slump: 1.0, capTilt: -0.18, eyeMood: 'sad', mustacheMood: 'sad', armPose: 'slump' } },
        { label: '06 · WRY QUIET RELIEF', x: 1730, st: { bodyFacing: -1, lookUp: 0.45, eyeMood: 'wry', mustacheMood: 'wry', armPose: 'slump' } },
      ];

      inkLine(ctx, 84, 518, 1836, 518, { color: PALETTE.ink, width: 2.6, zoom: 1.0, seed: 10, boilTick: 1 });
      for (const p of poses) {
        drawArthur(ctx, p.x, 518, p.st, 1, 1.0);
        ctx.fillStyle = PALETTE.ink;
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, p.x, 558);
      }

      // Lower row raised to y=892 so splayed front flap sits well ABOVE clean bottom labels at y=1025!
      inkLine(ctx, 84, 892, 1836, 892, { color: PALETTE.ink, width: 2.6, zoom: 1.0, seed: 12, boilTick: 1 });

      drawHeroBox(ctx, 310, 892, {}, 1, 1.0);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HERO BOX · CLOSED', 310, 1022);

      drawHeroBox(ctx, 820, 892, {
        tapePeel: 1, flapsOpen: 1, frontDrop: 1, leftDrop: 1, rightDrop: 1, shards: 1,
        engineState: { powered: true, activeSpeaking: true, t: 2.4, unplugProgress: 0 },
      }, 1, 1.0);
      ctx.fillText('HERO BOX · SPLAYED & EXPOSED', 820, 1022);

      ctx.save();
      ctx.translate(1480, 892);
      ctx.scale(2.3, 2.3);
      drawLlmEngine(ctx, 0, 0, {
        powered: true, activeSpeaking: true, t: 3.1, unplugProgress: 0.55,
        plugOverrideLocal: { x: 76, y: -22, rot: 0.25, slack: false },
        boilTick: 1, zoom: 2.3,
      });
      ctx.restore();
      ctx.fillText('INTERIOR ENGINE · 3x3 WAFER · SPLIT-FLAP DRUM · RED ⚡ PLUG', 1480, 1022);
      ctx.drawImage(grainOverlay, 0, 0);
    };

    /**
     * Official Grawlix & Emanata Grammar Chart (1920x1080) — updated with shear fracture & brush glyphs!
     */
    window.renderGrawlixChart = () => {
      ctx.drawImage(paperCanvas, 0, 0);
      ctx.fillStyle = PALETTE.skyWash;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(72, 42, 1776, 94);
      ctx.globalAlpha = 1.0;

      ctx.fillStyle = PALETTE.ink;
      ctx.font = '900 44px "Futura", "Avenir Next", "Gill Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('NOBODY HOME  ·  GRAWLIX DIALECTS & EMANATA GRAMMAR', 108, 89);

      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillStyle = PALETTE.smock;
      ctx.fillText('DIALECT A · ARTHUR (BOILING BRUSH-INK)', 108, 194);
      ctx.fillStyle = PALETTE.uiBorder;
      ctx.fillText('DIALECT B · THE BOX (UN-BOILING UI CARDS)', 760, 194);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText('EMANATA & FLOURISHES', 1435, 194);

      inkLine(ctx, 710, 174, 710, 1015, { color: PALETTE.inkSoft, width: 1.8, zoom: 1, seed: 3, boilTick: 1, alpha: 0.35 });
      inkLine(ctx, 1385, 174, 1385, 1015, { color: PALETTE.inkSoft, width: 1.8, zoom: 1, seed: 4, boilTick: 1, alpha: 0.35 });

      drawHumanBubble(ctx, { x: 375, y: 315, tailX: 250, tailY: 405, glyphs: '#@!*&%!', style: 'angry', boilTick: 1, zoom: 1, seed: 10 });
      drawHumanBubble(ctx, { x: 375, y: 525, tailX: 280, tailY: 590, glyphs: '...%&~;', style: 'mumble', boilTick: 1, zoom: 1, seed: 20 });
      drawHumanBubble(ctx, { x: 375, y: 710, tailX: 270, tailY: 790, glyphs: '~&* ♪ ?', style: 'warm', highlightChar: '♪', highlightColor: PALETTE.smock, boilTick: 1, zoom: 1, seed: 30 });
      drawHumanBubble(ctx, { x: 375, y: 905, tailX: 285, tailY: 970, glyphs: '#@!—', style: 'cut', highlightChar: '!', highlightColor: PALETTE.angryInk, boilTick: 1, zoom: 1, seed: 40 });

      drawThinkingPill(ctx, 845, 285, 0.35, { scale: 1.15, zoom: 1 });
      drawLlmCard(ctx, {
        x: 1125, bottomY: 325, tailX: 1125, tailY: 348,
        lines: ['!&%$#<>!'], revealChars: 99, t: 0.2, showCursor: false, zoom: 1,
      });
      drawLlmCard(ctx, {
        x: 1045, bottomY: 615, tailX: 980, tailY: 642,
        lines: ['★! [ ♪ ]! —', '1. %$<>~@#', '2. @#&*;%$', '3. ~*$%#<>', '4. <>@#&;*'],
        revealChars: 99, t: 0.2, scrollbar: true, scrollProgress: 0.65, showCursor: true, zoom: 1,
      });
      drawLlmCard(ctx, {
        x: 1045, bottomY: 955, tailX: 1015, tailY: 980,
        lines: [':( → :) ★! —', '• *@&;<>%', '• <>%!#$~'],
        revealChars: 99, t: 0.2, showCursor: true, freezeCursor: true, crackProgress: 0.92, crumbleProgress: 0.0, zoom: 1,
      });

      drawQuestionMark(ctx, 1510, 315, { scale: 1.35, boilTick: 1, zoom: 1 });
      drawLightbulb(ctx, 1710, 315, 1.3, 1.0, 1, 1.0);
      drawFriendThoughtCloud(ctx, 1625, 575, 1505, 705, { scale: 1.16, alpha: 1.0, wavePhase: 0.4, boilTick: 1, zoom: 1 });
      drawImpactStar(ctx, 1505, 865, 0.45, 1, 1.0);
      drawSweatDrop(ctx, 1650, 845, 0.35, 1, 1.0);
      drawQuestionMark(ctx, 1765, 875, { scale: 1.0, rot: 0.32, muted: true, boilTick: 1, zoom: 1 });
      ctx.drawImage(grainOverlay, 0, 0);
    };

    const params = new URLSearchParams(window.location.search);
    if (params.has('model')) {
      window.renderModelSheet();
    } else if (params.has('grawlix')) {
      window.renderGrawlixChart();
    } else if (params.has('play')) {
      const startSec = Number(params.get('t') || '0');
      const t0 = performance.now() - startSec * 1000;
      const loop = (now) => {
        const cur = ((now - t0) / 1000) % timing.duration;
        renderFilmFrame(ctx, cur, env);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } else {
      const t = Number(params.get('t') || '1.8');
      renderFilmFrame(ctx, t, env);
    }

    window.filmReady = true;
  } catch (err) {
    console.error(err);
    window.filmError = String(err?.stack || err);
  }
}

init();
