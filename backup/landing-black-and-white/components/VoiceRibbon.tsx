import { useEffect, useRef } from 'react'

interface VoiceRibbonProps {
  className?: string
  /** Changing this sends a burst of sound along the ribbon. */
  pulse?: string
}

const LINES = 34

/** Strands of sound that travel from the customer to Talket. */
function VoiceRibbon({ className, pulse }: VoiceRibbonProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const burstRef = useRef(0)

  useEffect(() => {
    burstRef.current = performance.now()
  }, [pulse])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const styles = getComputedStyle(canvas)
    const colour = styles.getPropertyValue('--ink').trim()

    let width = 0
    let height = 0
    let frame = 0
    let visible = false
    const pointer = { x: 0.5, strength: 0, target: 0 }

    const draw = (now: number) => {
      const time = still.matches ? 4 : now / 1000
      // The burst crosses the ribbon from left to right in about 1.6 seconds.
      const burst = still.matches ? 2 : (now - burstRef.current) / 1600
      pointer.strength += (pointer.target - pointer.strength) * 0.06

      context.clearRect(0, 0, width, height)
      context.strokeStyle = colour
      context.lineWidth = 1.4

      const step = Math.max(6, width / 180)
      for (let line = 0; line < LINES; line++) {
        const spread = line / (LINES - 1) - 0.5
        context.globalAlpha = 0.16 + 0.6 * (1 - Math.abs(spread) * 2) ** 1.5
        context.beginPath()
        for (let x = -step; x <= width + step; x += step) {
          const u = x / width
          const phrase = 0.35 + 0.65 * Math.sin(u * 5.2 - time * 0.45) ** 2
          const near = pointer.strength * Math.exp(-(((u - pointer.x) * 7) ** 2))
          const wave = burst < 1.4 ? Math.exp(-(((u - burst) * 6) ** 2)) : 0
          const size = height * (0.13 * phrase + 0.14 * near + 0.17 * wave)
          const y =
            height * (0.5 + 0.12 * Math.sin(u * 3.4 + time * 0.25)) +
            size * Math.sin(u * 17 - time * 1.5 + spread * 2.6) * (0.35 + spread * 1.5) +
            size * 0.45 * Math.sin(u * 39 - time * 2.3 + spread * 5) +
            spread * height * 0.2 * phrase
          context.lineTo(x, y)
        }
        context.stroke()
      }
      context.globalAlpha = 1
    }

    const loop = (now: number) => {
      draw(now)
      frame = visible && !still.matches ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      wake()
    })
    resize.observe(canvas)

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    watch.observe(canvas)

    const area = canvas.parentElement
    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      pointer.x = (event.clientX - box.left) / box.width
      pointer.target = 1
    }
    const onLeave = () => {
      pointer.target = 0
    }
    area?.addEventListener('pointermove', onMove)
    area?.addEventListener('pointerleave', onLeave)
    still.addEventListener('change', wake)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      watch.disconnect()
      area?.removeEventListener('pointermove', onMove)
      area?.removeEventListener('pointerleave', onLeave)
      still.removeEventListener('change', wake)
    }
  }, [])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}

export default VoiceRibbon
