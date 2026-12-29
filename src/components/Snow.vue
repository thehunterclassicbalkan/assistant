<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const canvas = ref(null)
let frame, ctx, flakes = [], w = 0, h = 0, last = 0

const rand = (a, b) => a + Math.random() * (b - a)

// depth: 0 = daleko (sitno, sporo, blijedo), 1 = blizu
const flake = (x, y) => {
  const depth = Math.random() ** 2
  return {
    x, y, depth,
    r: 0.7 + depth * 1.7,
    fall: 14 + depth * 36,
    phase: rand(0, 6.28),
    swirl: rand(0.8, 2.2),
    alpha: 0.55 + depth * 0.4,
  }
}

// vjetar: blago stalno strujanje plus povremeni jaci naleti
const wind = (t) =>
  18 + Math.sin(t * 0.23) * 22 + Math.max(0, Math.sin(t * 0.41) * Math.sin(t * 0.17 + 2)) * 110

function resize() {
  const dpr = window.devicePixelRatio || 1
  w = window.innerWidth
  h = window.innerHeight
  canvas.value.width = w * dpr
  canvas.value.height = h * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const count = Math.min(700, Math.round((w * h) / 2600))
  flakes = Array.from({ length: count }, () => flake(rand(0, w), rand(0, h)))
}

function draw(time) {
  const dt = Math.min((time - last) / 1000, 0.05)
  last = time
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#fff'
  const t = time / 1000
  const gust = wind(t)
  for (const f of flakes) {
    f.phase += dt * f.swirl
    // vrtlozi: svaka pahulja se malo drugacije kovitla
    const vx = gust * (0.35 + f.depth) + Math.sin(f.phase + f.y * 0.012) * 18
    const vy = f.fall + Math.cos(f.phase * 1.3 + f.x * 0.01) * 9
    f.x += vx * dt
    f.y += vy * dt
    if (f.y > h + 4) Object.assign(f, flake(rand(0, w), -4))
    if (f.x > w + 4) f.x = -4
    else if (f.x < -4) f.x = w + 4
    ctx.globalAlpha = f.alpha
    ctx.beginPath()
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
    ctx.fill()
  }
  frame = requestAnimationFrame(draw)
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = canvas.value.getContext('2d')
  resize()
  window.addEventListener('resize', resize)
  frame = requestAnimationFrame(draw)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <canvas ref="canvas" class="snow" aria-hidden="true"></canvas>
</template>

<style scoped>
.snow {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 50;
}
</style>
