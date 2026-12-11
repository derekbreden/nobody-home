#!/usr/bin/env node
/**
 * Deterministic 1920x1080 @ 24fps Chromium + FFmpeg renderer for "Nobody Home".
 *
 * Usage:
 *   node animation/render.mjs --stills            # Render model sheet, grawlix chart & 18 keyframe stills
 *   node animation/render.mjs --render [--fresh]  # Render all 9 scenes -> silent video + mux if audio exists
 *   node animation/render.mjs --mux               # Stream-copy mux video + mastered audio -> docs/assets/nobody-home.mp4
 *   node animation/render.mjs --serve             # Live local browser preview (?play or ?t=34.0)
 */

import fs from 'node:fs/promises';
import fss from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
const OUT = path.join(HERE, 'out');
const STILLS_DIR = path.join(OUT, 'stills');
const SEG_DIR = path.join(OUT, 'segments');
const ART_ASSETS = path.join(REPO, 'art-director', 'assets');
const DOCS_ASSETS = path.join(REPO, 'docs', 'assets');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const arg = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : def;
};

const PUPPETEER_PKG = [
  process.env.NH_PUPPETEER_PKG,
  path.join(HERE, 'package.json'),
  path.join(REPO, 'package.json'),
  path.join(os.homedir(), 'Developer/homesodamachine/tools/render/package.json'),
].find((p) => p && fss.existsSync(p));

if (!PUPPETEER_PKG && !has('--serve') && !has('--mux')) {
  throw new Error('Could not locate puppeteer package.json (set NH_PUPPETEER_PKG)');
}

const timing = JSON.parse(await fs.readFile(path.join(HERE, 'timing.json'), 'utf8'));
const FPS = timing.fps;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

// Active FFmpeg stdin sinks keyed by scene job ID for zero-copy streaming
const frameSinks = new Map();

function writeWithBackpressure(stream, buf) {
  return new Promise((resolve, reject) => {
    const onErr = (e) => reject(e);
    stream.once('error', onErr);
    if (stream.write(buf)) {
      stream.off('error', onErr);
      resolve();
    } else {
      stream.once('drain', () => {
        stream.off('error', onErr);
        resolve();
      });
    }
  });
}

async function startServer() {
  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'POST' && urlObj.pathname.startsWith('/_frame/')) {
      const jobId = urlObj.pathname.slice('/_frame/'.length);
      const sink = frameSinks.get(jobId);
      if (!sink) {
        res.writeHead(404);
        res.end('Unknown job');
        return;
      }
      const chunks = [];
      for await (const ch of req) chunks.push(ch);
      const buf = Buffer.concat(chunks);
      try {
        await writeWithBackpressure(sink, buf);
        res.writeHead(200);
        res.end('ok');
      } catch (e) {
        res.writeHead(500);
        res.end(String(e));
      }
      return;
    }

    if (urlObj.pathname === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }
    try {
      const rel = decodeURIComponent(urlObj.pathname).replace(/^\/+/, '');
      const full = path.resolve(HERE, rel);
      if (!full.startsWith(HERE + path.sep) && full !== HERE) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const data = await fs.readFile(full);
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  await new Promise((resolve) => server.listen(Number(arg('--port', '0')), '127.0.0.1', resolve));
  return server;
}

async function computeEngineHash() {
  const h = createHash('sha256');
  const files = [
    'timing.json',
    'stage.html',
    'engine/ink.js',
    'engine/grawlix.js',
    'engine/characters.js',
    'engine/scenes.js',
    'engine/main.js',
  ];
  for (const rel of files) {
    h.update(rel);
    h.update(await fs.readFile(path.join(HERE, rel)));
  }
  return h.digest('hex').slice(0, 12);
}

async function openStagePage(browser, port) {
  const page = await browser.newPage();
  await page.setViewport({ width: timing.width, height: timing.height, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/_frame/')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`http://127.0.0.1:${port}/stage.html`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction('window.filmReady === true || window.filmError', { timeout: 60000 });
  const ferr = await page.evaluate(() => window.filmError || null);
  if (ferr) throw new Error('Stage init error: ' + ferr);
  if (errors.length) throw new Error('Page errors:\n' + errors.join('\n'));
  return page;
}

async function captureCanvasPng(page, outPath) {
  const b64 = await page.evaluate(() => {
    const c = document.getElementById('stage');
    return c.toDataURL('image/png').slice('data:image/png;base64,'.length);
  });
  await fs.writeFile(outPath, Buffer.from(b64, 'base64'));
}

async function renderStills(browser, port) {
  await fs.mkdir(STILLS_DIR, { recursive: true });
  await fs.mkdir(ART_ASSETS, { recursive: true });

  const page = await openStagePage(browser, port);

  // 1. Model Sheet & Grawlix Grammar Chart
  await page.evaluate(() => window.renderModelSheet());
  await captureCanvasPng(page, path.join(ART_ASSETS, 'model-sheet.png'));
  console.log('Captured art-director/assets/model-sheet.png');

  await page.evaluate(() => window.renderGrawlixChart());
  await captureCanvasPng(page, path.join(ART_ASSETS, 'grawlix-chart.png'));
  console.log('Captured art-director/assets/grawlix-chart.png');

  // 2. 18 rich keyframe stills spanning every major acting beat
  const keyframes = [
    ['01_s00_title',        1.8],
    ['02_s01_stroll',       5.4],
    ['03_s01_trip',         7.55],
    ['04_s01_exclaim',      9.4],
    ['05_s01_box_echo',     12.15],
    ['06_s02_apology',      15.1],
    ['07_s02_owl_freeze',   19.6],
    ['08_s02_scratch',      21.4],
    ['09_s03_dots',         26.5],
    ['10_s03_thoughtcloud', 34.0],
    ['11_s04_framebonk',    42.2],
    ['12_s04_capsquish',    46.8],
    ['13_s05_smile_drop',   53.6],
    ['14_s05_inside_peek',  60.6],
    ['15_s05_apology_rip',  64.8],
    ['16_s05_unplug_crumb', 67.35],
    ['17_s06_slump_pop',    71.8],
    ['18_s06_quiet_relief', 77.6],
    ['19_s07_mountain',     95.8],
    ['20_s08_iris_hold',    99.0],
    ['21_s08_fin',          101.0],
  ];

  for (const [name, sec] of keyframes) {
    await page.evaluate((t) => window.renderAt(t), sec);
    await captureCanvasPng(page, path.join(STILLS_DIR, `${name}.png`));
  }
  console.log(`Captured ${keyframes.length} keyframe stills -> animation/out/stills/`);

  // Also capture high-res spoiler-free hero poster from S03 (Arthur's cozy thought cloud vs. streaming bullets!)
  await fs.mkdir(DOCS_ASSETS, { recursive: true });
  await page.evaluate(() => window.renderAt(34.0));
  const posterPng = path.join(OUT, 'poster.png');
  await captureCanvasPng(page, posterPng);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', posterPng, '-q:v', '3', path.join(DOCS_ASSETS, 'poster.jpg')]);

  // 1200x630 Open Graph card cropped cleanly from title + mountain composition or hero still
  execFileSync('ffmpeg', [
    '-y', '-v', 'error', '-i', path.join(STILLS_DIR, '01_s00_title.png'),
    '-vf', 'scale=1200:675,crop=1200:630:0:22', '-q:v', '3',
    path.join(DOCS_ASSETS, 'og-card.jpg'),
  ]);

  await page.close();
}

async function renderScene(browser, port, scene, engineHash, fresh) {
  await fs.mkdir(SEG_DIR, { recursive: true });
  const startFrame = Math.round(scene.start * FPS);
  const endFrame = Math.round(scene.end * FPS); // exclusive
  const frameCount = endFrame - startFrame;
  const segPath = path.join(SEG_DIR, `${scene.id}_${engineHash}.mp4`);

  if (!fresh && fss.existsSync(segPath)) {
    const stat = await fs.stat(segPath);
    if (stat.size > 10000) {
      console.log(`  [cache] ${scene.id} (${frameCount} frames)`);
      return segPath;
    }
  }

  const tmpPath = segPath + '.tmp.mp4';
  const ff = spawn('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-framerate', String(FPS),
    '-i', '-',
    '-c:v', 'libx264',
    '-profile:v', 'high',
    '-level:v', '4.1',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-colorspace', 'bt709',
    '-video_track_timescale', '24000',
    '-movflags', '+faststart',
    tmpPath,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  const jobId = `${scene.id}_${Date.now()}`;
  frameSinks.set(jobId, ff.stdin);
  const ffDone = new Promise((resolve, reject) => {
    ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code} on ${scene.id}`))));
    ff.on('error', reject);
  });

  const t0 = Date.now();
  const page = await openStagePage(browser, port);
  try {
    await page.evaluate(async (sFrame, eFrame, fps, jid) => {
      const c = document.getElementById('stage');
      for (let f = sFrame; f < eFrame; f++) {
        window.renderAt(f / fps);
        const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
        const resp = await fetch(`/_frame/${jid}`, { method: 'POST', body: blob });
        if (!resp.ok) throw new Error(`Frame ${f} upload failed: ${resp.status}`);
      }
    }, startFrame, endFrame, FPS, jobId);
  } finally {
    frameSinks.delete(jobId);
    ff.stdin.end();
    await page.close();
  }

  await ffDone;
  await fs.rename(tmpPath, segPath);
  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`  [done]  ${scene.id}: ${frameCount} frames in ${dt}s (${(frameCount / Number(dt)).toFixed(1)} fps)`);
  return segPath;
}

async function muxFinal(segPaths) {
  await fs.mkdir(OUT, { recursive: true });
  await fs.mkdir(DOCS_ASSETS, { recursive: true });

  const concatFile = path.join(OUT, 'concat.txt');
  await fs.writeFile(concatFile, segPaths.map((p) => `file '${p}'`).join('\n') + '\n');

  const silentMp4 = path.join(OUT, 'nobody-home-silent.mp4');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'concat', '-safe', '0', '-i', concatFile,
    '-c:v', 'copy',
    '-movflags', '+faststart',
    silentMp4,
  ]);
  console.log(`Concatenated video -> ${path.relative(REPO, silentMp4)}`);

  const masterWav = path.join(REPO, 'sound-stage', 'out', 'mix-master.wav');
  const finalMp4 = path.join(OUT, 'nobody-home.mp4');
  const docsMp4 = path.join(DOCS_ASSETS, 'nobody-home.mp4');

  if (fss.existsSync(masterWav)) {
    execFileSync('ffmpeg', [
      '-y', '-v', 'error',
      '-i', silentMp4,
      '-i', masterWav,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'copy',
      '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
      '-shortest',
      '-movflags', '+faststart',
      finalMp4,
    ]);
    await fs.copyFile(finalMp4, docsMp4);
    const mb = ((await fs.stat(docsMp4)).size / (1024 * 1024)).toFixed(2);
    console.log(`Muxed master MP4 -> ${path.relative(REPO, docsMp4)} (${mb} MiB)`);
  } else {
    console.log('No sound-stage/out/mix-master.wav yet — saved silent video only.');
  }
}

async function main() {
  if (has('--mux')) {
    const engineHash = await computeEngineHash();
    const segs = timing.scenes.map((s) => path.join(SEG_DIR, `${s.id}_${engineHash}.mp4`));
    await muxFinal(segs);
    return;
  }

  const server = await startServer();
  const port = server.address().port;

  if (has('--serve')) {
    console.log(`Live preview: http://127.0.0.1:${port}/stage.html?play`);
    console.log(`Model sheet:  http://127.0.0.1:${port}/stage.html?model`);
    console.log(`Grawlix chart: http://127.0.0.1:${port}/stage.html?grawlix`);
    await new Promise(() => {});
  }

  const require = createRequire(PUPPETEER_PKG);
  const { default: puppeteer } = await import(require.resolve('puppeteer'));
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--window-size=1920,1080'],
  });

  try {
    if (has('--stills')) {
      await renderStills(browser, port);
    }
    if (has('--render')) {
      const fresh = has('--fresh');
      const workers = Number(arg('--workers', '2'));
      const engineHash = await computeEngineHash();
      console.log(`Rendering ${timing.totalFrames} frames across ${timing.scenes.length} scenes (workers=${workers}, hash=${engineHash})...`);
      const queue = [...timing.scenes];
      const results = new Map();
      await Promise.all(Array.from({ length: Math.min(workers, queue.length) }, async () => {
        while (queue.length) {
          const sc = queue.shift();
          const p = await renderScene(browser, port, sc, engineHash, fresh);
          results.set(sc.id, p);
        }
      }));
      const ordered = timing.scenes.map((s) => results.get(s.id));
      await muxFinal(ordered);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
