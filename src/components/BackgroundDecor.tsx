import { Heart, Sparkles } from 'lucide-react'
import { useMemo } from 'react'

const HEART_TONES = [
  'text-rose/40',
  'text-petal/70',
  'text-lilac/70',
  'text-rose-deep/25',
]

function seeded(index: number, salt: number) {
  return Math.abs(Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453) % 1
}

/** Soft floating hearts + sparkles behind everything. Purely decorative. */
export function BackgroundDecor() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 17 }, (_, i) => {
        const size = 14 + seeded(i, 1) * 26
        return {
          left: `${(seeded(i, 2) * 96 + 2).toFixed(2)}%`,
          top: `${(seeded(i, 3) * 92 + 2).toFixed(2)}%`,
          size,
          duration: 7 + seeded(i, 4) * 7,
          delay: seeded(i, 5) * 8,
          opacity: 0.25 + seeded(i, 6) * 0.4,
          tone: HEART_TONES[i % HEART_TONES.length],
          blur: i % 4 === 0 ? 'blur-[1px]' : '',
          tilt: `${(seeded(i, 7) * 30 - 15).toFixed(1)}deg`,
          driftX: `${(seeded(i, 13) * 24 - 12).toFixed(1)}px`,
        }
      }),
    [],
  )

  const sparkles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        left: `${(seeded(i, 8) * 94 + 3).toFixed(2)}%`,
        top: `${(seeded(i, 9) * 90 + 4).toFixed(2)}%`,
        size: 5 + seeded(i, 10) * 8,
        duration: 2.6 + seeded(i, 11) * 3,
        delay: seeded(i, 12) * 4,
      })),
    [],
  )

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -left-24 -top-40 size-112 animate-glow-drift rounded-full bg-blush/60 blur-3xl" />
      <div className="absolute -right-24 top-16 size-104 animate-glow-drift rounded-full bg-peach/70 blur-3xl [animation-delay:-8s]" />
      <div className="absolute -bottom-48 left-1/3 size-120 animate-glow-drift rounded-full bg-lilac/60 blur-3xl [animation-delay:-16s]" />

      {hearts.map((heart, i) => (
        <span
          key={`heart-${i}`}
          className={`absolute animate-float ${heart.tone} ${heart.blur}`}
          style={{
            left: heart.left,
            top: heart.top,
            opacity: heart.opacity,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            ['--tilt' as string]: heart.tilt,
            ['--drift-x' as string]: heart.driftX,
          }}
        >
          <Heart size={heart.size} fill="currentColor" strokeWidth={0} />
        </span>
      ))}

      {sparkles.map((sparkle, i) => (
        <span
          key={`sparkle-${i}`}
          className="sparkle absolute animate-twinkle bg-rose-deep/25"
          style={{
            left: sparkle.left,
            top: sparkle.top,
            width: sparkle.size,
            height: sparkle.size,
            animationDuration: `${sparkle.duration}s`,
            animationDelay: `${sparkle.delay}s`,
          }}
        />
      ))}

      <Sparkles
        className="absolute right-[8%] top-[18%] size-10 animate-sway text-rose/30"
        strokeWidth={1.2}
      />
    </div>
  )
}
