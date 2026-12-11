const byId = (id) => document.getElementById(id)
const movie = byId('movie')
const watch = byId('watch')
const error = byId('error')

movie.controls = false
movie.tabIndex = -1
watch.hidden = false

function showControls() {
  watch.hidden = true
  movie.controls = true
  movie.tabIndex = 0
}

function fallback() {
  showControls()
  error.hidden = false
}

watch.addEventListener('click', async () => {
  showControls()
  movie.focus({ preventScroll: true })
  try {
    if (movie.ended) movie.currentTime = 0
    await movie.play()
  } catch (err) {
    if (err.name !== 'AbortError') fallback()
  }
})
movie.addEventListener('playing', () => {
  showControls()
  error.hidden = true
})
movie.addEventListener('error', fallback)
movie.addEventListener('ended', () => {
  const focused = document.activeElement === movie
  movie.controls = false
  movie.tabIndex = -1
  byId('action').textContent = 'Replay'
  watch.setAttribute('aria-label', 'Replay In Good Hands')
  watch.hidden = false
  if (focused) watch.focus({ preventScroll: true })
})

const timing = byId('timing')
const excerpt = byId('excerpt')
const listen = byId('listen')
const strip = byId('strip')
const shots = {
  trip: [
    23,
    'A stumble sends a hat flying.',
    'First the shoe hits cardboard. Then two soles hit the street. His hat takes its time.',
  ],
  catch: [
    35,
    'He cups his hands under the flying page.',
    'He braces for a landing. The band falls quiet. Listen to how little weight actually hits his palms.',
  ],
  sigh: [
    12,
    'A page lands on the tip of his nose.',
    'One sheet is still in the air when the machine stops. A breath is enough to get it moving again.',
  ],
}
function setFrame(n) {
  const i = (n + 49) % 49
  timing.value = i
  timing.setAttribute('aria-valuetext', 'Frame ' + (i + 1) + ' of 49')
  strip.style.transform = 'translate(' + (-(i % 7) * 100) / 7 + '%, ' + (-Math.floor(i / 7) * 100) / 7 + '%)'
  byId('counter').value = String(i + 1).padStart(2, '0') + ' / 49'
}
let raf = 0
function stop() {
  cancelAnimationFrame(raf)
  excerpt.pause()
  listen.setAttribute('aria-label', 'Play this scene with sound')
  listen.title = 'Play with sound'
  listen.firstElementChild.textContent = '▶'
}
function followAudio() {
  setFrame(Math.min(48, Math.floor(excerpt.currentTime * 24)))
  if (!excerpt.paused) raf = requestAnimationFrame(followAudio)
}
function scrub(n) {
  stop()
  setFrame(n)
}
for (const button of document.querySelectorAll('[data-shot]')) {
  button.addEventListener('click', () => {
    stop()
    const id = button.dataset.shot
    for (const option of document.querySelectorAll('[data-shot]'))
      option.setAttribute('aria-pressed', String(button === option))
    const [initial, alt, copy] = shots[id]
    strip.src = 'assets/' + id + '-strip.jpg'
    strip.alt = alt
    excerpt.src = 'assets/' + id + '.wav'
    byId('note').textContent = copy
    setFrame(initial)
  })
}
listen.addEventListener('click', async () => {
  if (!excerpt.paused) {
    stop()
    return
  }
  movie.pause()
  excerpt.currentTime = 0
  setFrame(0)
  try {
    await excerpt.play()
    listen.setAttribute('aria-label', 'Stop scene')
    listen.title = 'Stop scene'
    listen.firstElementChild.textContent = '■'
    followAudio()
  } catch (err) {
    stop()
    if (err.name !== 'AbortError')
      byId('note').textContent =
        'This audio clip couldn’t play. You can still step through the drawings below.'
  }
})
excerpt.addEventListener('ended', () => scrub(48))
movie.addEventListener('play', stop)
timing.addEventListener('input', () => scrub(timing.valueAsNumber))
byId('back').addEventListener('click', () => scrub(timing.valueAsNumber - 1))
byId('next').addEventListener('click', () => scrub(timing.valueAsNumber + 1))
setFrame(timing.valueAsNumber)
