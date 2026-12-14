import { ArrowRight, Heart, Images, Mail, Music2, Sparkles, Video } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useConfetti } from '../components/confetti-context'
import { Button } from '../components/ui/Button'
import { SectionHeading } from '../components/ui/SectionHeading'
import { birthday } from '../data/birthday'
import { originalSong } from '../data/originalSong'
import type { AudioController } from '../hooks/useAudio'
import { playSoundEffect } from '../hooks/useSoundEffects'
import { BirthdayLetter } from './BirthdayLetter'
import { Memories } from './Memories'
import { OriginalSong } from './OriginalSong'
import { Reasons } from './Reasons'
import { Videos } from './Videos'

type TabId = 'pictures' | 'letters' | 'videos' | 'music'

const TABS: { id: TabId; label: string; icon: typeof Images }[] = [
  { id: 'pictures', label: birthday.surprise.tabs.pictures, icon: Images },
  { id: 'letters', label: birthday.surprise.tabs.letters, icon: Mail },
  { id: 'videos', label: birthday.surprise.tabs.videos, icon: Video },
  { id: 'music', label: birthday.surprise.tabs.music, icon: Music2 },
]

interface SurpriseProps {
  audio: AudioController
  onPlayMusic: () => void
  onVideoPlay: () => void
  onContinue: () => void
}

export function Surprise({ audio, onPlayMusic, onVideoPlay, onContinue }: SurpriseProps) {
  const [active, setActive] = useState<TabId>('pictures')
  const [visited, setVisited] = useState<Set<TabId>>(new Set(['pictures']))
  const reduceMotion = useReducedMotion()
  const { burst } = useConfetti()

  const allVisited = (['pictures', 'letters', 'videos', 'music'] as TabId[]).every((t) =>
    visited.has(t),
  )

  function switchTab(id: TabId) {
    if (active !== id) playSoundEffect('slide')
    setActive(id)
    setVisited((prev) => new Set([...prev, id]))
  }

  const handleContinue = () => {
    burst({ x: 0.5, y: 0.5, count: 110, power: 1.1 })
    onContinue()
  }

  let panel: ReactNode

  if (active === 'pictures') {
    panel = <Memories showHeading={false} />
  } else if (active === 'letters') {
    panel = (
      <div className="flex flex-col gap-8">
        <BirthdayLetter />
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-rose-deep">
              {birthday.surprise.reasonsLabel}
            </span>
            <span className="h-px flex-1 bg-blush" />
          </div>
          <Reasons showHeading={false} />
        </div>
      </div>
    )
  } else if (active === 'videos') {
    panel = <Videos onVideoPlay={onVideoPlay} />
  } else {
    panel = <OriginalSong audio={audio} onPlay={onPlayMusic} />
  }

  return (
    <div className="desktop-fit-stack mx-auto flex w-full max-w-5xl flex-col gap-6 py-4">
      <div className="desktop-fit-heading">
        <SectionHeading
          eyebrow={birthday.surprise.eyebrow}
          title={birthday.surprise.title}
          subtitle={birthday.surprise.subtitle}
        />
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Your surprise collection"
        className="mx-auto grid w-full max-w-xl grid-cols-4 gap-1.5 rounded-full border border-white/80 bg-white/70 p-1.5 shadow-soft backdrop-blur-sm"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const selected = active === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`surprise-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`surprise-panel-${tab.id}`}
              onClick={() => switchTab(tab.id)}
              className={[
                'flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 sm:text-xs',
                selected
                  ? 'bg-linear-to-r from-rose to-rose-deep text-white shadow-soft'
                  : 'text-plum-soft hover:bg-white hover:text-rose-deep',
              ].join(' ')}
            >
              <Icon size={14} className="shrink-0" />
              {tab.label}
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          role="tabpanel"
          id={`surprise-panel-${active}`}
          aria-labelledby={`surprise-tab-${active}`}
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="desktop-fit-panel flex flex-col gap-4"
        >
          <div className="flex items-center gap-3">
            <span className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-rose-deep">
              {active === 'pictures'
                ? birthday.surprise.picturesLabel
                : active === 'letters'
                  ? birthday.surprise.lettersLabel
                  : active === 'videos'
                    ? birthday.surprise.videosLabel
                    : originalSong.title}
            </span>
            <span className="h-px flex-1 bg-blush" />
          </div>
          {panel}
        </motion.div>
      </AnimatePresence>

      {/* On to the finale */}
      <div className="desktop-fit-footer mt-2 flex flex-col items-center gap-2.5 border-t border-white/70 pt-7 text-center">
        {allVisited ? (
          <>
            <p className="flex items-center justify-center gap-1.5 text-xs text-plum-soft">
              <Sparkles size={13} className="shrink-0 text-rose" />
              {birthday.surprise.continueHint}
            </p>
            <Button size="lg" onClick={handleContinue} className="gap-2 text-sm sm:text-base">
              <Heart size={18} fill="currentColor" strokeWidth={0} />
              {birthday.surprise.continueButton}
              <ArrowRight size={18} />
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <p className="flex items-center justify-center gap-1.5 text-xs text-plum-soft">
              <Sparkles size={13} className="shrink-0 text-rose" />
              Visit all tabs first — Pictures, Letters, Videos &amp; Music 🎀
            </p>
            <div className="flex gap-2">
              {(['pictures', 'letters', 'videos', 'music'] as TabId[]).map((t) => (
                <span
                  key={t}
                  className={[
                    'rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide transition',
                    visited.has(t)
                      ? 'bg-rose/20 text-rose-deep'
                      : 'bg-white/50 text-plum-soft/50',
                  ].join(' ')}
                >
                  {visited.has(t) ? '✓ ' : ''}{t}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
