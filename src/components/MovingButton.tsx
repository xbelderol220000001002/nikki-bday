import { Heart } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { playSoundEffect } from '../hooks/useSoundEffects'

interface MovingButtonProps {
  /** Shown before the first escape. */
  restingLabel: string
  /** One funny label per escape, in order. */
  dodgeLabels: readonly string[]
  /** Shown once the button surrenders and returns to the centre. */
  settledLabel: string
  onInteract?: () => void
  onConfirm: () => void
  /** How many times it runs away before letting itself be clicked. */
  maxDodges?: number
  className?: string
}

const PADDING = 8
const HEART_SAFE_AREA = 34
const DODGE_RADIUS = 76
const SETTLE_MS = 420

type Phase = 'dodging' | 'settled'

/**
 * The big YES button. It playfully escapes five times — hover, tap, focus or
 * keyboard all count — then returns to the centre and waits to be clicked.
 * Clicking it confirms the yes right away. Movement stays inside its own
 * playful safe zone, so it never covers the portrait, the headline or leaves
 * the screen.
 */
export function MovingButton({
  restingLabel,
  dodgeLabels,
  settledLabel,
  onInteract,
  onConfirm,
  maxDodges = 5,
  className = '',
}: MovingButtonProps) {
  const zoneRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const offsetRef = useRef({ x: 0, y: 0 })
  const dodgesRef = useRef(0)
  const lastDodgeRef = useRef(0)
  const phaseRef = useRef<Phase>('dodging')
  const confirmedRef = useRef(false)
  const timersRef = useRef<number[]>([])
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dodges, setDodges] = useState(0)
  const [phase, setPhase] = useState<Phase>('dodging')
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const schedule = (callback: () => void, delay: number) => {
    timersRef.current.push(window.setTimeout(callback, delay))
  }

  /** A random spot inside the safe zone, at least a little away from here. */
  const randomOffset = () => {
    const zone = zoneRef.current
    const button = buttonRef.current
    if (!zone || !button) return { x: 0, y: 0 }

    const zoneRect = zone.getBoundingClientRect()
    const buttonRect = button.getBoundingClientRect()

    // How far the centre of the button may travel from the centre of the zone.
    const maxX = Math.max(0, zoneRect.width / 2 - buttonRect.width / 2 - PADDING)
    const maxYUp = Math.max(0, zoneRect.height / 2 - buttonRect.height / 2 - PADDING)
    const maxYDown = Math.max(
      0,
      zoneRect.height / 2 - HEART_SAFE_AREA - buttonRect.height / 2 - PADDING,
    )

    let candidate = offsetRef.current
    for (let attempt = 0; attempt < 18; attempt += 1) {
      const angle = Math.random() * Math.PI * 2
      const reach = 0.6 + Math.random() * 0.4
      const next = {
        x: Math.cos(angle) * maxX * reach,
        y: Math.sin(angle) * (Math.sin(angle) < 0 ? maxYUp : maxYDown) * reach,
      }
      const travelled = Math.hypot(
        next.x - offsetRef.current.x,
        next.y - offsetRef.current.y,
      )
      const minimum = Math.max(22, Math.min(maxX, maxYUp) * 0.45)

      if (travelled >= minimum || attempt === 17) {
        candidate = next
        break
      }
    }

    return candidate
  }

  const moveTo = (next: { x: number; y: number }) => {
    offsetRef.current = next
    setOffset(next)
  }

  const settle = () => {
    if (phaseRef.current !== 'dodging') return
    phaseRef.current = 'settled'
    setPhase('settled')
  }

  const dodge = () => {
    if (phaseRef.current !== 'dodging' || dodgesRef.current >= maxDodges) return
    const now = performance.now()
    if (now - lastDodgeRef.current < 170) return
    if (!zoneRef.current || !buttonRef.current) return

    lastDodgeRef.current = now
    playSoundEffect('slide')
    const nextCount = dodgesRef.current + 1
    dodgesRef.current = nextCount
    setDodges(nextCount)

    if (nextCount >= maxDodges) {
      // Five escapes is enough: come back to the centre and wait for the click.
      moveTo({ x: 0, y: 0 })
      schedule(settle, reduceMotion ? 0 : SETTLE_MS)
      return
    }

    moveTo(randomOffset())
  }

  const beginConfirm = () => {
    if (phaseRef.current !== 'settled' || confirmedRef.current) return
    confirmedRef.current = true
    playSoundEffect('correct')
    onConfirm()
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    // Touch has no hover phase; taps are handled by onPointerDown instead.
    if (event.pointerType === 'touch' || phaseRef.current !== 'dodging') return

    const button = buttonRef.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    const centreX = rect.left + rect.width / 2
    const centreY = rect.top + rect.height / 2

    if (Math.hypot(event.clientX - centreX, event.clientY - centreY) < DODGE_RADIUS) {
      dodge()
    }
  }

  const dodgeIndex = Math.min(Math.max(dodges - 1, 0), dodgeLabels.length - 1)
  const label =
    phase === 'settled'
      ? settledLabel
      : dodges === 0
        ? restingLabel
        : (dodgeLabels[dodgeIndex] ?? restingLabel)

  return (
    <div
      ref={zoneRef}
      onPointerMove={handlePointerMove}
      className={`relative flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-rose/35 bg-blush/20 sm:h-40 ${className}`}
    >
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.button
          ref={buttonRef}
          type="button"
          onPointerEnter={() => {
            if (phaseRef.current === 'dodging') dodge()
          }}
          onPointerDown={(event) => {
            onInteract?.()
            // Dodge before the tap can turn into a click; once settled the
            // click is allowed through.
            if (phaseRef.current === 'dodging') {
              event.preventDefault()
              dodge()
            }
          }}
          onFocus={() => {
            if (phaseRef.current === 'dodging') dodge()
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            onInteract?.()
            if (phaseRef.current === 'dodging') {
              event.preventDefault()
              dodge()
            }
          }}
          onClick={() => {
            if (phaseRef.current === 'settled') beginConfirm()
          }}
          animate={{ x: offset.x, y: offset.y }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 340, damping: 20, mass: 0.65 }
          }
          aria-label={label}
          className={[
            'inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-lift transition-colors focus-visible:ring-4 focus-visible:ring-rose/40 focus-visible:outline-none sm:text-sm lg:min-h-9 lg:px-3 lg:py-1.5 lg:text-xs',
            phase === 'settled'
              ? 'bg-rose-deep ring-4 ring-rose/30 hover:bg-rose'
              : 'bg-rose hover:bg-rose-deep',
          ].join(' ')}
          style={{ touchAction: 'manipulation' }}
        >
          {label}
        </motion.button>
      </div>

      {/* Escape progress: five little hearts fill up as the button runs. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-3.5 flex items-center justify-center gap-1.5"
      >
        {Array.from({ length: maxDodges }).map((_, index) => (
          <Heart
            key={index}
            size={9}
            strokeWidth={0}
            className={index < dodges ? 'text-rose' : 'text-plum-soft/25'}
            fill="currentColor"
          />
        ))}
      </span>
    </div>
  )
}
