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
  watch.setAttribute('aria-label', 'Replay The Other Half')
  watch.hidden = false
  if (focused) watch.focus({ preventScroll: true })
})

const timing = byId('timing')
function setFrame(n) {
  const i = (n + 49) % 49
  timing.value = i
  timing.setAttribute('aria-valuetext', 'Frame ' + (i + 1) + ' of 49')
  byId('strip').style.transform =
    'translate(' + (-(i % 7) * 100) / 7 + '%, ' + (-Math.floor(i / 7) * 100) / 7 + '%)'
  byId('counter').value = String(i + 1).padStart(2, '0') + ' / 49'
}
timing.addEventListener('input', () => setFrame(timing.valueAsNumber))
byId('back').addEventListener('click', () => setFrame(timing.valueAsNumber - 1))
byId('next').addEventListener('click', () => setFrame(timing.valueAsNumber + 1))
setFrame(timing.valueAsNumber)
