import { useEffect, useRef } from 'react'
import ErrorBoundary from './ErrorBoundary'
import './SparkRim.css'

/** How far the glow reaches past the button. Matches the inset in SparkRim.css. */
const MARGIN = 14
const FRAME_MS = 1000 / 30

interface Spark {
  x: number
  y: number
  size: number
  light: number
  phase: number
  speed: number
}

/** A point on a pill's outline and the direction pointing out of it. A square gives a circle. */
const outlineAt = (distance: number, width: number, height: number) => {
  const radius = height / 2
  const straight = Math.max(0, width - height)
  const curve = Math.PI * radius
  let d = distance
  if (d < straight) return { x: radius + d, y: 0, nx: 0, ny: -1 }
  d -= straight
  if (d < curve) {
    const angle = d / radius - Math.PI / 2
    const [nx, ny] = [Math.cos(angle), Math.sin(angle)]
    return { x: width - radius + nx * radius, y: radius + ny * radius, nx, ny }
  }
  d -= curve
  if (d < straight) return { x: width - radius - d, y: height, nx: 0, ny: 1 }
  d -= straight
  const angle = d / radius + Math.PI / 2
  const [nx, ny] = [Math.cos(angle), Math.sin(angle)]
  return { x: radius + nx * radius, y: radius + ny * radius, nx, ny }
}

/** Sparks lie along the bottom and gather at the ends, as they do in the ball. */
const createSparks = (width: number, height: number) => {
  const radius = height / 2
  const sparks: Spark[] = []
  const count = Math.round((width * height) / 26)
  while (sparks.length < count) {
    const x = Math.random() * width
    const y = Math.random() * height
    const overEnd = Math.max(radius - x, x - (width - radius), 0)
    const fromCentre = Math.hypot(overEnd, y - radius) / radius
    if (fromCentre > 0.93) continue
    const depth = y / height
    if (Math.random() > 0.03 + depth ** 4 + (overEnd / radius) ** 3 * depth) continue
    sparks.push({
      x,
      y,
      size: Math.random() < 0.2 ? 1.6 : 1,
      light: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.6,
    })
  }
  return sparks
}

function SparkCanvas({ active = false }: { active?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const button = canvas?.closest<HTMLElement>('a, button')
    if (!canvas || !context || !button) return

    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let sparks: Spark[] = []
    let energy = 0
    let isPointed = false
    let frame = 0
    let lastDraw = 0
    let time = 0

    const drawStrand = (strand: number) => {
      const length = 2 * Math.max(0, width - height) + Math.PI * height
      const steps = Math.round(length / 4)
      const swing = 0.7 + energy * 1.5
      context.beginPath()
      for (let step = 0; step < steps; step++) {
        const turn = (step / steps) * Math.PI * 2
        const { x, y, nx, ny } = outlineAt((step / steps) * length, width, height)
        const offset =
          swing *
          (Math.sin(turn * (9 + strand * 4) + time * (2.1 + strand)) * 0.6 +
            Math.sin(turn * (23 - strand * 3) - time * (3.4 + strand * 0.7)) * 0.5 +
            (Math.random() - 0.5) * 0.9)
        context.lineTo(x + nx * offset, y + ny * offset)
      }
      context.closePath()
      context.stroke()
    }

    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const color = getComputedStyle(canvas).color
      context.setTransform(ratio, 0, 0, ratio, MARGIN * ratio, MARGIN * ratio)
      context.clearRect(-MARGIN, -MARGIN, width + MARGIN * 2, height + MARGIN * 2)
      context.strokeStyle = color
      context.fillStyle = color
      context.lineJoin = 'round'

      for (const [lineWidth, alpha] of [
        [16, 0.05],
        [9, 0.09],
        [4.5, 0.2],
      ]) {
        context.lineWidth = lineWidth
        context.globalAlpha = alpha * (1 + energy * 0.8)
        drawStrand(0)
      }
      context.lineWidth = 1.2
      context.globalAlpha = 0.95
      for (let strand = 0; strand < 3; strand++) drawStrand(strand)

      for (const spark of sparks) {
        const drift = time * spark.speed + spark.phase
        const lift = energy * (height - spark.y > height * 0.5 ? 0 : height * 0.3)
        const x = spark.x + Math.sin(drift) * (1 + energy * 3)
        const y = spark.y - lift * (0.5 + 0.5 * Math.sin(drift * 1.7))
        context.globalAlpha = spark.light * (0.65 + 0.35 * Math.sin(drift * 2.3))
        context.fillRect(x, y, spark.size, spark.size)
      }
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - lastDraw < FRAME_MS) return
      const elapsed = Math.min(0.1, (now - lastDraw) / 1000)
      lastDraw = now
      const target = isPointed || activeRef.current ? 1 : 0
      energy += (target - energy) * (1 - Math.exp(-elapsed * 7))
      time += elapsed * (1 + energy * 1.6)
      draw()
    }

    const measure = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth - MARGIN * 2
      height = canvas.clientHeight - MARGIN * 2
      if (width <= 0 || height <= 0) return
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      sparks = createSparks(width, height)
      draw()
    }

    const onEnter = () => (isPointed = true)
    const onLeave = () => (isPointed = false)
    button.addEventListener('pointerenter', onEnter)
    button.addEventListener('pointerleave', onLeave)
    button.addEventListener('focus', onEnter)
    button.addEventListener('blur', onLeave)

    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(canvas)
    // Draws only while the button is on screen.
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !isStill) frame = requestAnimationFrame(tick)
    })
    visibilityObserver.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      button.removeEventListener('pointerenter', onEnter)
      button.removeEventListener('pointerleave', onLeave)
      button.removeEventListener('focus', onEnter)
      button.removeEventListener('blur', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="spark-rim" aria-hidden="true" />
}

/** The hero ball's crackling edge and sparks, fitted to the button it sits in. */
function SparkRim({ active = false }: { active?: boolean }) {
  return (
    <ErrorBoundary fallback={<span className="spark-rim-still" />}>
      <SparkCanvas active={active} />
    </ErrorBoundary>
  )
}

export default SparkRim
