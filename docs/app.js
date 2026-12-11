/**
 * Screening-room controls, chapter jump bar, lightbox, and interactive
 * "Arthur vs. The Box" grawlix translator for "Nobody Home".
 */

(function () {
  // 1. Chapter jump & active highlight
  const video = document.getElementById('film-video');
  const chapterBtns = Array.from(document.querySelectorAll('.chapter-btn'));

  if (video && chapterBtns.length) {
    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = Number(btn.dataset.time || '0');
        video.currentTime = t;
        video.play().catch(() => {});
        video.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    const syncActive = () => {
      const cur = video.currentTime || 0;
      let activeIdx = 0;
      chapterBtns.forEach((btn, i) => {
        if (cur >= Number(btn.dataset.time || '0') - 0.15) activeIdx = i;
      });
      chapterBtns.forEach((btn, i) => btn.classList.toggle('active', i === activeIdx));
    };
    video.addEventListener('timeupdate', syncActive);
    syncActive();
  }

  // 2. Click-to-zoom lightbox on all studio plates
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  if (lightbox && lightboxImg) {
    document.querySelectorAll('.plate-figure img').forEach((img) => {
      img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('open');
      });
    });
    lightbox.addEventListener('click', () => lightbox.classList.remove('open'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') lightbox.classList.remove('open');
    });
  }

  // 3. Interactive Grawlix Toy (Dialect A Human vs. Dialect B LLM Card)
  const input = document.getElementById('grawlix-input');
  const triggerBtn = document.getElementById('grawlix-run');
  const humanOut = document.getElementById('human-out');
  const boxOut = document.getElementById('box-out');
  const presets = document.querySelectorAll('.preset-chip');

  const GLYPHS = ['#', '@', '!', '*', '&', '%', ';', '$', '<', '>', '~', '?'];
  let streamTimer = null;
  let dotsTimer = null;

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeGrawlix(seed, len) {
    let s = '';
    let h = seed;
    for (let i = 0; i < len; i++) {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      s += GLYPHS[h % GLYPHS.length];
    }
    return s;
  }

  function detectIcon(text) {
    const low = text.toLowerCase();
    if (low.includes('♪') || low.includes('whistle') || low.includes('hello') || low.includes('hi')) return '♪';
    if (low.includes('sorry') || low.includes('pardon') || low.includes('oops')) return '~';
    if (low.includes('?') || low.includes('who') || low.includes('anybody')) return '?';
    return '!';
  }

  function runTranslation(rawText) {
    const text = (rawText || 'Oops, pardon me!').trim();
    const seed = hashStr(text);
    const icon = detectIcon(text);

    // Dialect A: Arthur's brief organic 5-7 char hand-grawlix
    const humanStr = icon === '~'
      ? `...${makeGrawlix(seed, 3)};`
      : `${makeGrawlix(seed, 3)} ${icon} ${makeGrawlix(seed + 7, 2)}`;
    humanOut.textContent = humanStr;

    // Dialect B: Box flashes `• • •` then streams a wildly over-eager structured essay!
    clearTimeout(dotsTimer);
    clearInterval(streamTimer);
    boxOut.innerHTML = '<span class="box-dots"><i></i><i></i><i></i></span>';

    const prefix = icon === '~' ? ':( → :) ★!' : (icon === '!' ? '✓' : '★!');
    const fullText = [
      `${prefix} [ ${icon} ]! —`,
      `1. ${makeGrawlix(seed + 11, 7)}`,
      `2. ${makeGrawlix(seed + 23, 7)}`,
      `3. ${makeGrawlix(seed + 37, 7)}`,
      `4. ${makeGrawlix(seed + 51, 7)}`,
      `• ${makeGrawlix(seed + 67, 6)}!`,
    ].join('\n');

    dotsTimer = setTimeout(() => {
      let idx = 0;
      streamTimer = setInterval(() => {
        idx += 2;
        const part = fullText.slice(0, idx);
        boxOut.innerHTML = '';
        boxOut.appendChild(document.createTextNode(part));
        const cur = document.createElement('span');
        cur.className = 'cursor-block';
        boxOut.appendChild(cur);
        if (idx >= fullText.length) clearInterval(streamTimer);
      }, 28);
    }, 520);
  }

  if (input && triggerBtn && humanOut && boxOut) {
    triggerBtn.addEventListener('click', () => runTranslation(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runTranslation(input.value);
    });
    presets.forEach((chip) => {
      chip.addEventListener('click', () => {
        input.value = chip.dataset.text || chip.textContent;
        runTranslation(input.value);
      });
    });
    runTranslation(input.value);
  }
})();
