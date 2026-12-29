// Snijeg na pocetnoj stranici. Za uklanjanje obrisi ovaj fajl i <script> red u index.html.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50'
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  let flakes = [], w = 0, h = 0, last = 0

  const rand = (a, b) => a + Math.random() * (b - a)
  const flake = (x, y) => {
    const depth = Math.random() ** 2
    return { x, y, depth, r: 0.7 + depth * 1.7, fall: 14 + depth * 36,
      phase: rand(0, 6.28), swirl: rand(0.8, 2.2), alpha: 0.55 + depth * 0.4 }
  }
  const wind = (t) =>
    18 + Math.sin(t * 0.23) * 22 + Math.max(0, Math.sin(t * 0.41) * Math.sin(t * 0.17 + 2)) * 110

  function resize() {
    const dpr = window.devicePixelRatio || 1
    w = window.innerWidth
    h = window.innerHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const count = Math.min(700, Math.round((w * h) / 2600))
    flakes = Array.from({ length: count }, () => flake(rand(0, w), rand(0, h)))
  }

  function draw(time) {
    requestAnimationFrame(draw)
    const dt = Math.min((time - last) / 1000, 0.05)
    last = time
    ctx.clearRect(0, 0, w, h)
    if (!['', '#', '#/'].includes(location.hash)) return
    ctx.fillStyle = '#fff'
    const gust = wind(time / 1000)
    for (const f of flakes) {
      f.phase += dt * f.swirl
      f.x += (gust * (0.35 + f.depth) + Math.sin(f.phase + f.y * 0.012) * 18) * dt
      f.y += (f.fall + Math.cos(f.phase * 1.3 + f.x * 0.01) * 9) * dt
      if (f.y > h + 4) Object.assign(f, flake(rand(0, w), -4))
      if (f.x > w + 4) f.x = -4
      else if (f.x < -4) f.x = w + 4
      ctx.globalAlpha = f.alpha
      ctx.beginPath()
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  window.addEventListener('resize', resize)
  resize()
  requestAnimationFrame(draw)
})()
