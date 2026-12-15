import { Gift, Heart, RotateCcw, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useConfetti } from '../components/confetti-context'
import { Button } from '../components/ui/Button'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { birthday } from '../data/birthday'
import { playSoundEffect } from '../hooks/useSoundEffects'

const CANDLE_COUNT = 1

const BALLOONS = [
  {
    left: '5%',
    top: '10%',
    color: 'linear-gradient(160deg,#ffd9e2,#f58cab)',
    delay: '0s',
    scale: 1,
  },
  {
    left: '14%',
    top: '44%',
    color: 'linear-gradient(160deg,#ffe7d5,#f3b184)',
    delay: '1.4s',
    scale: 0.8,
  },
  {
    left: '84%',
    top: '8%',
    color: 'linear-gradient(160deg,#e9dcff,#b99df0)',
    delay: '0.7s',
    scale: 0.92,
  },
  {
    left: '90%',
    top: '42%',
    color: 'linear-gradient(160deg,#ffe3ea,#e8789c)',
    delay: '2.1s',
    scale: 0.72,
  },
  {
    left: '4%',
    top: '76%',
    color: 'linear-gradient(160deg,#ddf3e9,#8fd6bb)',
    delay: '1.9s',
    scale: 0.62,
  },
  {
    left: '88%',
    top: '74%',
    color: 'linear-gradient(160deg,#fff3c9,#f5cd6b)',
    delay: '0.4s',
    scale: 0.68,
  },
]

const SPRINKLES = [
  { left: '16%', top: '46%', rotate: '24deg', color: 'bg-rose' },
  { left: '32%', top: '24%', rotate: '-18deg', color: 'bg-[#f5cd6b]' },
  { left: '52%', top: '54%', rotate: '70deg', color: 'bg-lilac' },
  { left: '68%', top: '28%', rotate: '8deg', color: 'bg-mint' },
  { left: '80%', top: '50%', rotate: '-42deg', color: 'bg-rose-deep/60' },
  { left: '42%', top: '36%', rotate: '52deg', color: 'bg-white' },
]

interface FinaleProps {
  onRestart: () => void
}

export function Finale({ onRestart }: FinaleProps) {
  const { burst } = useConfetti()
  const reduceMotion = useReducedMotion()
  const timersRef = useRef<number[]>([])
  const giftRef = useRef<HTMLDivElement>(null)

  const [lit, setLit] = useState<boolean[]>(() => Array(CANDLE_COUNT).fill(true))
  const [giftOpen, setGiftOpen] = useState(false)

  const outCount = lit.filter((isLit) => !isLit).length
  const allOut = outCount === CANDLE_COUNT

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const celebrate = () => {
    burst({ x: 0.5, y: 0.38, count: 220, power: 1.65 })
    timersRef.current.push(
      window.setTimeout(() => burst({ x: 0.16, y: 0.32, count: 90, power: 1.35 }), 240),
      window.setTimeout(() => burst({ x: 0.84, y: 0.32, count: 90, power: 1.35 }), 480),
      window.setTimeout(() => burst({ x: 0.34, y: 0.2, count: 80, power: 1.2 }), 760),
      window.setTimeout(() => burst({ x: 0.66, y: 0.2, count: 80, power: 1.2 }), 1040),
    )
  }

  const blow = (index: number) => {
    if (!lit[index]) return
    playSoundEffect('candle')
    const next = lit.map((isLit, i) => (i === index ? false : isLit))
    setLit(next)
    if (next.every((isLit) => !isLit)) {
      playSoundEffect('celebration')
      celebrate()
    }
  }

  const openGift = () => {
    playSoundEffect('slide')
    setGiftOpen(true)
    burst({ x: 0.5, y: 0.5, count: 140, power: 1.3 })
    if (window.innerWidth < 1024) {
      timersRef.current.push(
        window.setTimeout(
          () => giftRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
          220,
        ),
      )
    }
  }

  return (
    <div className="desktop-fit-stack mx-auto w-full max-w-4xl py-4">
      <div className="desktop-fit-card relative overflow-hidden rounded-[2.25rem] border border-white/70 bg-linear-to-b from-white/75 via-blush/35 to-lilac/35 px-4 py-9 shadow-lift sm:px-10 sm:py-12 lg:py-4">
        {/* Floating balloons */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {BALLOONS.map((balloon, index) => (
            <span
              key={index}
              className={`absolute animate-float ${index > 1 ? 'hidden sm:block' : ''}`}
              style={{
                left: balloon.left,
                top: balloon.top,
                animationDelay: balloon.delay,
                opacity: 0.85,
              }}
            >
              <span
                className="balloon block"
                style={{ background: balloon.color, scale: balloon.scale }}
              >
                <span className="balloon-shine" />
              </span>
            </span>
          ))}
        </div>

        <div className="desktop-fit-gap relative z-10 flex flex-col items-center gap-6">
          <SectionHeading
            eyebrow={birthday.finale.eyebrow}
            title={birthday.finale.headline}
            subtitle={allOut ? birthday.finale.candlesOut : birthday.finale.subtitle}
          />

          {/* Cake */}
          <motion.div
            className="mt-2 flex w-full flex-col items-center lg:mt-0"
            animate={
              allOut && !reduceMotion
                ? { scale: [1, 1.08, 0.97, 1.04, 1], rotate: [0, -2, 2, -1, 0] }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 1.1, ease: 'easeOut' }}
          >
            <div className="flex items-end justify-center pb-0.5">
              {lit.map((isLit, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => blow(index)}
                  disabled={!isLit}
                  aria-label={
                    isLit
                      ? `Blow out candle ${index + 1}`
                      : `Candle ${index + 1} is already out`
                  }
                  className="group flex min-h-20 min-w-16 cursor-pointer flex-col items-center justify-end gap-1 px-3 py-1 disabled:cursor-default sm:min-h-24 sm:min-w-20 lg:min-h-16 lg:min-w-14"
                >
                  <span className="relative flex h-14 w-8 items-end justify-center sm:h-16 sm:w-10 lg:h-12 lg:w-8">
                    <AnimatePresence initial={false}>
                      {isLit ? (
                        <motion.span
                          key="flame"
                          className="candle-flame absolute bottom-0 animate-flicker"
                          initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                          animate={{ scale: 1.65, opacity: 1 }}
                          exit={{ scale: 0.15, opacity: 0, y: -28, rotate: 18 }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                        />
                      ) : (
                        <>
                          {[0, 1, 2].map((smoke) => (
                            <motion.span
                              key={`smoke-${smoke}`}
                              aria-hidden="true"
                              className="absolute bottom-1 size-3 rounded-full bg-plum-soft/35 blur-[2px]"
                              initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
                              animate={{
                                opacity: [0, 0.65, 0],
                                y: -30 - smoke * 9,
                                x: (smoke - 1) * 13,
                                scale: [0.5, 1.7, 1.1],
                              }}
                              transition={{
                                duration: 1.35,
                                delay: smoke * 0.08,
                                ease: 'easeOut',
                              }}
                            />
                          ))}
                          <motion.span
                            key="puff"
                            aria-hidden="true"
                            className="absolute bottom-0 text-2xl"
                            initial={{ opacity: 0, scale: 0.5, y: 0 }}
                            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 2], y: -24 }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                          >
                            ✨
                          </motion.span>
                        </>
                      )}
                    </AnimatePresence>
                  </span>
                  <span
                    className={[
                      'h-12 w-4 rounded-t-md bg-linear-to-b shadow-sm transition-opacity duration-500 sm:h-14 sm:w-5',
                      isLit
                        ? 'from-white via-[#ffd6e1] to-[#f59ab4]'
                        : 'from-white/80 to-[#e6d5db] opacity-70',
                    ].join(' ')}
                  />
                </button>
              ))}
            </div>

            <div className="relative -mt-0.5 flex flex-col items-center">
              {/* Top tier */}
              <div className="relative z-20 h-14 w-32 rounded-t-3xl bg-linear-to-b from-[#fff1f5] via-[#ffd9e3] to-[#ffc3d3] shadow-[inset_0_-6px_14px_rgb(183_68_107/0.1)] sm:h-16 sm:w-44 lg:h-12 lg:w-36">
                {SPRINKLES.slice(0, 3).map((sprinkle, index) => (
                  <span
                    key={index}
                    className={`absolute h-1.5 w-3 rounded-full ${sprinkle.color}`}
                    style={{
                      left: sprinkle.left,
                      top: sprinkle.top,
                      rotate: sprinkle.rotate,
                    }}
                  />
                ))}
                <span className="absolute -bottom-2 inset-x-2 z-10 flex justify-between">
                  {Array.from({ length: 7 }, (_, index) => (
                    <span
                      key={index}
                      className="size-4 rounded-full bg-[#fff8fa] shadow-sm"
                    />
                  ))}
                </span>
              </div>

              {/* Middle tier */}
              <div className="relative z-10 h-16 w-44 rounded-xl bg-linear-to-b from-[#ffe4ec] via-petal to-[#f8adc2] shadow-[inset_0_-8px_16px_rgb(183_68_107/0.12)] sm:h-20 sm:w-64 lg:h-16 lg:w-52">
                <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-hand text-2xl text-rose-deep/80 sm:text-3xl">
                  {birthday.name}
                </span>
                <span className="absolute -bottom-2 inset-x-1 z-10 flex justify-between px-1">
                  {Array.from({ length: 10 }, (_, index) => (
                    <span
                      key={index}
                      className="size-4 rounded-full bg-[#ffeef3] shadow-sm"
                      style={{ opacity: 0.9 - index * 0.01 }}
                    />
                  ))}
                </span>
              </div>

              {/* Bottom tier */}
              <div className="relative h-20 w-56 rounded-b-2xl rounded-t-xl bg-linear-to-b from-[#ffd9e4] via-[#ffc2d2] to-[#f6a8bf] shadow-[inset_0_-10px_20px_rgb(183_68_107/0.14)] sm:h-24 sm:w-80 lg:h-20 lg:w-64">
                {SPRINKLES.slice(3).map((sprinkle, index) => (
                  <span
                    key={index}
                    className={`absolute h-1.5 w-3 rounded-full ${sprinkle.color}`}
                    style={{
                      left: sprinkle.left,
                      top: sprinkle.top,
                      rotate: sprinkle.rotate,
                    }}
                  />
                ))}
                <span className="absolute inset-x-4 bottom-4 flex justify-between opacity-60">
                  {Array.from({ length: 12 }, (_, index) => (
                    <span key={index} className="size-1.5 rounded-full bg-white/80" />
                  ))}
                </span>
              </div>

              {/* Plate */}
              <span className="h-2.5 w-60 rounded-full bg-white/85 shadow-lift sm:w-96" />
              <span className="h-3 w-56 rounded-full bg-rose-deep/10 blur-md" />
            </div>
          </motion.div>

          {/* Candle status / controls */}
          <div className="flex flex-col items-center gap-3">
            <p
              className="rounded-full border border-white/80 bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-plum-soft"
              aria-live="polite"
            >
              {allOut
                ? 'All candles out ✨'
                : `${CANDLE_COUNT - outCount} of ${CANDLE_COUNT} candles still glowing`}
            </p>
          </div>

          {/* Celebration */}
          <AnimatePresence>
            {allOut ? (
              <motion.div
                key="celebration"
                initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="desktop-fit-gap flex flex-col items-center gap-5 text-center"
              >
                <motion.span
                  className="flex size-14 items-center justify-center rounded-full bg-blush/70 text-rose-deep"
                  initial={reduceMotion ? false : { scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 220 }}
                >
                  <Heart size={26} fill="currentColor" strokeWidth={0} />
                </motion.span>

                {birthday.ageLabel ? (
                  <p className="-mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-plum-soft">
                    {birthday.ageLabel} birthday
                    {birthday.birthdayLabel ? ` · ${birthday.birthdayLabel}` : ''}
                  </p>
                ) : null}

                <p className="flex max-w-md items-center justify-center gap-2 text-sm text-plum-soft sm:text-base">
                  <Sparkles size={16} className="shrink-0 text-rose" />
                  {birthday.finale.wish}
                  <Sparkles size={16} className="shrink-0 text-rose" />
                </p>

                {!giftOpen ? (
                  <div className="mt-1 flex flex-col items-center gap-2">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-plum-soft/80">
                      {birthday.finale.giftHint}
                    </p>
                    <Button size="lg" onClick={openGift} className="gap-2">
                      <Gift size={18} />
                      {birthday.finale.giftButton}
                    </Button>
                  </div>
                ) : (
                  <motion.div
                    ref={giftRef}
                    initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 170, damping: 20 }}
                    className="desktop-fit-card mt-2 flex w-full max-w-lg flex-col items-center gap-6"
                  >
                    {/* Gift Card Image */}
                    <div className="relative w-full overflow-hidden rounded-3xl shadow-lift">
                      <img
                        src="https://i.imgur.com/0wlVJqS.png"
                        alt="A birthday note card with 'The real gift is you' message"
                        className="h-auto w-full"
                      />
                    </div>

                    {/* Close button to go back */}
                    <Button
                      variant="soft"
                      size="md"
                      onClick={() => setGiftOpen(false)}
                      className="gap-2 text-xs"
                    >
                      ← Back to envelope
                    </Button>

                    {/* Envelope with Play it all again button */}
                    <div className="relative w-full overflow-hidden rounded-3xl shadow-lift">
                      <img
                        src="https://i.imgur.com/5uH2i4G.png"
                        alt="Pink envelope sealed with a love"
                        className="h-auto w-full"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Button
                          variant="soft"
                          size="lg"
                          onClick={onRestart}
                          className="gap-2 bg-white/95 shadow-xl backdrop-blur-sm hover:bg-white"
                        >
                          <RotateCcw size={16} />
                          {birthday.finale.replayButton}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>

          {!allOut ? (
            <Reveal delay={0.4}>
              <p className="text-center font-hand text-xl text-plum-soft/90">
                (yes, you can just tap them — no actual blowing required)
              </p>
            </Reveal>
          ) : null}
        </div>
      </div>
    </div>
  )
}
