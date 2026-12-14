import { Heart, Music2, Pause, Play, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useConfetti } from '../components/confetti-context'
import { MovingButton } from '../components/MovingButton'
import { Reveal } from '../components/ui/Reveal'
import { birthday } from '../data/birthday'

interface IntroductionProps {
  onReady: () => void
  onIntroInteract: () => void
  introMusicError: string | null
  introMusicPlaying: boolean
  introMusicVolume: number
  onIntroMusicVolumeChange: (volume: number) => void
  onIntroMusicToggle: () => void
}

export function Introduction({
  onReady,
  onIntroInteract,
  introMusicError,
  introMusicPlaying,
  introMusicVolume,
  onIntroMusicVolumeChange,
  onIntroMusicToggle,
}: IntroductionProps) {
  const { burstFromElement } = useConfetti()
  const reduceMotion = useReducedMotion()
  const yesRef = useRef<HTMLDivElement>(null)
  const portraitRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const sayYes = () => {
    if (ready) return
    setReady(true)
    burstFromElement(yesRef.current, { count: 110, power: 1.15 })
    window.setTimeout(
      () => burstFromElement(portraitRef.current, { count: 60, power: 0.8 }),
      260,
    )
    timerRef.current = window.setTimeout(onReady, 3000)
  }

  const headlineParts = birthday.intro.headline.split(/(23RD|MY NIKKI!)/)

  return (
    <div className="mx-auto flex w-full max-w-[min(140rem,94vw)] flex-col gap-7 py-3 sm:py-5 lg:gap-4 lg:py-0">
      <div className="grid min-w-0 items-center gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-x-12 lg:gap-y-4">
        {/* Headline + slogan */}
        <div className="order-1 flex min-w-0 flex-col items-center gap-4 text-center lg:gap-2 lg:items-start lg:text-left">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-blush bg-white/70 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-rose-deep">
              <Sparkles size={12} className="text-rose" />
              {birthday.intro.eyebrow}
            </span>
          </Reveal>

          <Reveal delay={0.06}>
            <h2 className="font-display text-[clamp(2rem,8.5vw,4rem)] font-medium leading-[1.02] tracking-tight text-plum text-balance text-shadow-soft lg:text-[clamp(3.35rem,4vw,5.5rem)]">
              {headlineParts.map((part, index) =>
                part === 'MY NIKKI!' ? (
                  <span key={index} className="block italic text-rose-deep">
                    {part}
                  </span>
                ) : part === '23RD' ? (
                  <span key={index} className="text-rose-deep">
                    {part}
                  </span>
                ) : (
                  <span key={index}>{part}</span>
                ),
              )}
            </h2>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="max-w-md text-balance text-sm leading-relaxed text-plum-soft sm:text-base">
              {birthday.intro.message}
            </p>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="text-center text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-rose-deep/75 lg:text-left sm:text-xs">
              {birthday.fullName}
            </p>
          </Reveal>
        </div>

        {/* The portrait — the centrepiece */}
        <div
          ref={portraitRef}
          className="relative order-2 flex min-w-0 flex-col items-center justify-center lg:row-span-2 lg:self-center"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-2 top-4 bottom-6 -z-10 rounded-[50%] bg-linear-to-b from-blush/90 via-lilac/45 to-transparent blur-2xl"
          />

          <div className="relative flex w-fit max-w-full justify-center">
            <motion.img
              src={birthday.intro.portrait}
              alt={birthday.intro.portraitAlt}
              width={1080}
              height={1149}
              fetchPriority="high"
              draggable={false}
              animate={reduceMotion ? undefined : { y: [0, -9, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 max-h-[48svh] w-auto max-w-full object-contain drop-shadow-[0_28px_42px_rgb(183_68_107/0.24)] lg:max-h-[min(68svh,46rem)]"
            />
            <span className="absolute left-[64%] top-[14%] z-20 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/80 bg-white/85 px-2 py-1 text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-rose-deep shadow-soft backdrop-blur-sm sm:left-[68%] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[0.62rem] sm:tracking-[0.15em]">
              <Heart size={9} fill="currentColor" strokeWidth={0} />
              {birthday.intro.portraitBadge}
            </span>
          </div>
        </div>

        {/* Are you ready? */}
        <div className="order-3 flex w-full flex-col items-center gap-3 lg:gap-1.5 lg:items-start">
          <Reveal delay={0.18} className="w-full">
            <div className="w-full rounded-[1.75rem] border border-white/80 bg-white/75 p-5 shadow-soft backdrop-blur-sm sm:p-6 lg:p-6 2xl:p-8">
              <h3 className="font-display text-[clamp(1.35rem,4.6vw,2rem)] leading-tight tracking-wide text-plum lg:text-[clamp(1.5rem,2vw,2.4rem)]">
                {birthday.intro.readyTitle}
              </h3>
              <p className="mt-1 text-sm text-plum-soft">{birthday.intro.readyMessage}</p>
              <div className="mt-4 flex flex-col items-start gap-1.5 lg:mt-2 lg:gap-1">
                <button
                  type="button"
                  onClick={onIntroMusicToggle}
                  aria-pressed={introMusicPlaying}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-blush bg-white/90 px-4 py-2 text-sm font-semibold text-rose-deep shadow-soft transition hover:bg-blush/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose lg:min-h-9 lg:px-3 lg:py-1.5 lg:text-xs"
                >
                  {introMusicPlaying ? (
                    <Pause size={16} />
                  ) : (
                    <Play size={16} fill="currentColor" />
                  )}
                  {introMusicPlaying ? 'PAUSE INTRO MUSIC' : 'PLAY INTRO MUSIC'}
                  {introMusicPlaying ? null : <Music2 size={16} />}
                </button>
                {introMusicError ? (
                  <p role="status" className="text-xs text-plum-soft">
                    Autoplay may be blocked—tap play to start the intro music.
                  </p>
                ) : null}
                <label className="flex w-full max-w-xs items-center gap-3 text-xs font-medium text-plum-soft lg:gap-2 lg:text-[0.65rem]">
                  <span className="w-24 shrink-0">INTRO VOLUME</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={introMusicVolume}
                    onChange={(event) =>
                      onIntroMusicVolumeChange(Number(event.currentTarget.value))
                    }
                    aria-label="Intro music volume"
                    className="h-2 min-w-0 flex-1 accent-rose"
                  />
                  <span className="w-10 text-right tabular-nums">
                    {Math.round(introMusicVolume * 100)}%
                  </span>
                </label>
              </div>

              <div
                ref={yesRef}
                className="mt-5 flex min-h-35 flex-col justify-center lg:mt-2 lg:min-h-24"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {ready ? (
                    <motion.p
                      key="yes"
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduceMotion ? undefined : { opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl bg-blush/70 px-4 py-6 text-center font-display text-lg leading-snug text-rose-deep sm:text-xl"
                      role="status"
                    >
                      <Heart
                        size={18}
                        fill="currentColor"
                        strokeWidth={0}
                        className="shrink-0"
                      />
                      <span className="block w-full text-center">
                        {birthday.intro.yesMessage}
                      </span>
                    </motion.p>
                  ) : (
                    <motion.div
                      key="buttons"
                      initial={false}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                    >
                      <MovingButton
                        restingLabel={birthday.intro.yesButton}
                        dodgeLabels={birthday.intro.yesDodgeLabels}
                        settledLabel={birthday.intro.yesSettledLabel}
                        onInteract={onIntroInteract}
                        onConfirm={sayYes}
                        className="lg:h-36"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.26} className="lg:mt-0">
            <div className="text-center lg:text-left">
              <p className="font-hand text-lg text-plum-soft/85 lg:text-base">
                {birthday.intro.note}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  )
}
