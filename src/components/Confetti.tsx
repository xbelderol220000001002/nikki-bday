import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { CONFETTI_COLORS, ConfettiContext, type BurstOptions } from './confetti-context'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  size: number
  color: string
  shape: 0 | 1 | 2
  life: number
  ttl: number
  wobble: number
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number,
) {
  const scale = size / 18
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.scale(scale, scale)
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, 7)
  ctx.bezierCurveTo(-13, -3, -7, -13, 0, -5)
  ctx.bezierCurveTo(7, -13, 13, -3, 0, 7)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function ConfettiProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const [active, setActive] = useState(false)

  // Keep the canvas sized to the viewport (and crisp on retina screens).
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // One animation loop, alive only while particles remain.
  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let frame = 0

    const step = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const height = canvas.height / dpr
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)

      particlesRef.current = particlesRef.current.filter((p) => {
        p.life += 1
        p.vy += 0.16
        p.vx *= 0.994
        p.vy *= 0.996
        p.x += p.vx + Math.sin((p.life + p.wobble) * 0.08) * 0.45
        p.y += p.vy
        p.rot += p.vr

        const remaining = p.ttl - p.life
        if (remaining <= 0 || p.y > height + 48) return false

        const alpha = Math.min(1, remaining / 26)
        if (p.shape === 1) {
          drawHeart(ctx, p.x, p.y, p.size, p.rot, p.color, alpha)
        } else {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.globalAlpha = alpha
          ctx.fillStyle = p.color
          if (p.shape === 2) {
            ctx.beginPath()
            ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
          }
          ctx.restore()
        }
        return true
      })

      if (particlesRef.current.length === 0) {
        setActive(false)
        return
      }
      frame = window.requestAnimationFrame(step)
    }

    frame = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(frame)
  }, [active])

  const burst = useCallback((options: BurstOptions = {}) => {
    const canvas = canvasRef.current
    if (!canvas || prefersReducedMotion()) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = canvas.width / dpr
    const height = canvas.height / dpr

    const { x = 0.5, y = 0.42, count = 90, power = 1, colors = CONFETTI_COLORS } = options
    const originX = x * width
    const originY = y * height
    const isSmallScreen = width < 640
    const total = Math.round(count * (isSmallScreen ? 0.6 : 1))

    for (let i = 0; i < total; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const speed = (2.2 + Math.random() * 7) * power
      particlesRef.current.push({
        x: originX + (Math.random() - 0.5) * 18,
        y: originY + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.4 * power,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.24,
        size: 6 + Math.random() * 9,
        color: colors[(Math.random() * colors.length) | 0],
        shape: (Math.random() < 0.42 ? 1 : Math.random() < 0.5 ? 0 : 2) as 0 | 1 | 2,
        life: 0,
        ttl: 90 + Math.random() * 70,
        wobble: Math.random() * Math.PI * 2,
      })
    }

    if (particlesRef.current.length > 600) {
      particlesRef.current = particlesRef.current.slice(-600)
    }

    setActive(true)
  }, [])

  const burstFromElement = useCallback(
    (element: Element | null, options?: Omit<BurstOptions, 'x' | 'y'>) => {
      if (!element) {
        burst(options)
        return
      }
      const rect = element.getBoundingClientRect()
      burst({
        ...options,
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
      })
    },
    [burst],
  )

  return (
    <ConfettiContext.Provider value={{ burst, burstFromElement }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-55"
      />
    </ConfettiContext.Provider>
  )
}
