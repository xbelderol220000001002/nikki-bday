import {
  AlertCircle,
  ArrowRight,
  Check,
  Disc3,
  Heart,
  Music2,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { Equalizer } from '../components/Equalizer'
import { useConfetti } from '../components/confetti-context'
import { Button } from '../components/ui/Button'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { birthday } from '../data/birthday'
import type { AudioController } from '../hooks/useAudio'

const SONGS = [
  {
    id: 'seasons',
    title: 'Seasons',
    artist: 'wave to earth',
    src: '/music/wave to earth - seasons.mp3',
  },
  {
    id: 'background',
    title: 'Through the Years',
    artist: 'Our theme song ⭐ (recommended)',
    src: '/music/background-music.mp3',
  },
  {
    id: 'tomorrow',
    title: 'Tomorrow With You',
    artist: 'Ben&Ben',
    src: '/music/Ben&Ben - Tomorrow With You Official Lyric Video.mp3',
  },
]

interface MusicStepProps {
  audio: AudioController
  onOpen: () => void
  onStartMusic: () => void
  onSongChange: (src: string) => void
}

export function MusicStep({ audio, onOpen, onStartMusic, onSongChange }: MusicStepProps) {
  const { burst } = useConfetti()
  const reduceMotion = useReducedMotion()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const openSurprise = () => {
    burst({ x: 0.5, y: 0.45, count: 120, power: 1.2 })
    onOpen()
  }

  const statusLabel = audio.isPlaying
    ? birthday.music.playingLabel
    : audio.started
      ? birthday.music.pausedLabel
      : birthday.music.idleLabel

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-7 py-4 text-center">
      <SectionHeading
        eyebrow={birthday.music.eyebrow}
        title={birthday.music.heading}
        subtitle="Pick a song that feels right, then press play — your surprise is hiding right behind it."
      />

      <div className="relative w-full overflow-hidden rounded-4xl border border-white/80 bg-white/75 p-5 shadow-lift backdrop-blur-sm sm:p-8">
        <span aria-hidden="true" className="absolute -left-16 -top-20 size-56 rounded-full bg-blush/70 blur-3xl" />
        <span aria-hidden="true" className="absolute -bottom-24 -right-12 size-56 rounded-full bg-lilac/60 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center gap-6">

          {/* Song picker */}
          <div className="w-full flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-plum-soft mb-1">
              Choose a song
            </p>
            {SONGS.map((song) => {
              const selected = selectedId === song.id
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(song.id)
                    onSongChange(song.src)
                    // reset audio if already started
                    if (audio.started || audio.isPlaying) {
                      audio.reset()
                    }
                  }}
                  className={[
                    'flex items-center gap-3 w-full rounded-2xl border px-4 py-3 text-left transition-all',
                    selected
                      ? 'border-rose/60 bg-blush/40 shadow-soft'
                      : 'border-blush/60 bg-white/60 hover:border-rose/40 hover:bg-blush/20',
                  ].join(' ')}
                >
                  <span className={[
                    'grid size-8 shrink-0 place-items-center rounded-full transition',
                    selected ? 'bg-rose text-white' : 'bg-blush/60 text-rose-deep',
                  ].join(' ')}>
                    {selected ? <Check size={15} /> : <Music2 size={15} />}
                  </span>
                  <span className="flex flex-col min-w-0">
                    <span className="font-semibold text-sm text-plum truncate">{song.title}</span>
                    <span className="text-xs text-plum-soft/70">{song.artist}</span>
                  </span>
                </button>
              )
            })}
          </div>

          {/* Only show player after a song is picked */}
          <AnimatePresence>
            {selectedId && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex w-full flex-col items-center gap-5"
              >
                {/* Vinyl */}
                <div className="relative flex size-28 items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-linear-to-br from-blush via-white to-peach shadow-soft" />
                  <motion.span
                    className="relative text-rose-deep"
                    animate={audio.isPlaying && !reduceMotion ? { rotate: 360 } : { rotate: 0 }}
                    transition={
                      audio.isPlaying && !reduceMotion
                        ? { duration: 7, repeat: Infinity, ease: 'linear' }
                        : { duration: 0.4 }
                    }
                  >
                    <Disc3 size={62} strokeWidth={1.1} />
                  </motion.span>
                  <Heart size={16} fill="currentColor" strokeWidth={0} className="absolute text-rose" />
                  <Sparkles className="absolute -right-1 top-1 size-5 animate-twinkle text-rose" strokeWidth={1.6} />
                </div>

                <div className="flex min-h-11 flex-col items-center justify-center gap-1.5">
                  <p className="flex items-center gap-2 text-sm font-semibold text-plum" role="status" aria-live="polite">
                    {audio.isPlaying ? (
                      <span className="flex items-center gap-2 text-rose-deep">
                        <Equalizer />
                        {statusLabel}
                      </span>
                    ) : audio.started ? (
                      <>
                        <Pause size={14} className="text-rose-deep" />
                        {statusLabel}
                      </>
                    ) : (
                      statusLabel
                    )}
                  </p>
                  <p className="text-xs text-plum-soft/75">{birthday.music.autoPlayHint}</p>
                </div>

                <Button
                  size="lg"
                  onClick={() => {
                    onStartMusic()
                    audio.toggle()
                  }}
                  aria-pressed={audio.isPlaying}
                  className="gap-2 text-sm sm:text-base"
                >
                  {audio.isPlaying ? (
                    <>
                      <Pause size={18} />
                      {birthday.music.pauseButton}
                    </>
                  ) : (
                    <>
                      <Play size={18} fill="currentColor" />
                      {birthday.music.playButton}
                    </>
                  )}
                </Button>

                <AnimatePresence initial={false}>
                  {audio.started ? (
                    <motion.label
                      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex w-full max-w-sm items-center gap-3 text-xs font-medium text-plum-soft"
                    >
                      <span className="w-28 shrink-0 text-left">VOLUME</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={audio.volume}
                        onChange={(e) => audio.setVolume(Number(e.currentTarget.value))}
                        aria-label="Song volume"
                        className="h-2 min-w-0 flex-1 accent-rose"
                      />
                      <span className="w-10 text-right tabular-nums">{Math.round(audio.volume * 100)}%</span>
                    </motion.label>
                  ) : null}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {audio.error ? (
                    <motion.div
                      key="error"
                      role="alert"
                      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex w-full max-w-md flex-col items-center gap-2 rounded-2xl border border-rose/40 bg-blush/50 px-4 py-3 text-sm text-rose-deep"
                    >
                      <p className="flex items-center gap-2 font-semibold">
                        <AlertCircle size={16} className="shrink-0" />
                        {birthday.music.errorTitle}
                      </p>
                      <p className="text-xs leading-relaxed text-rose-deep/90">{audio.error}</p>
                      <Button
                        variant="soft"
                        size="md"
                        onClick={() => { onStartMusic(); void audio.play() }}
                        className="mt-1 gap-2 border-rose/40 bg-white/90 text-xs"
                      >
                        <Play size={14} fill="currentColor" />
                        {birthday.music.retryButton}
                      </Button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <div className="w-full border-t border-blush/80 pt-5">
                  <AnimatePresence mode="wait" initial={false}>
                    {audio.started ? (
                      <motion.div
                        key="open"
                        initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 210, damping: 20 }}
                        className="mx-auto flex max-w-sm flex-col items-center gap-2.5"
                      >
                        <p className="flex items-center gap-1.5 text-xs font-medium text-plum-soft">
                          <Heart size={12} fill="currentColor" strokeWidth={0} />
                          {birthday.music.openHint}
                        </p>
                        <Button size="lg" fullWidth onClick={openSurprise} className="gap-2 text-sm sm:text-base">
                          <Sparkles size={18} />
                          {birthday.music.openButton}
                          <ArrowRight size={18} />
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.p
                        key="locked"
                        initial={false}
                        exit={{ opacity: 0 }}
                        className="mx-auto flex max-w-sm items-center justify-center gap-2 rounded-xl bg-cream/80 px-3 py-2 text-xs text-plum-soft/80"
                      >
                        <Sparkles size={13} className="shrink-0 text-rose/70" />
                        {birthday.music.lockedHint}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Prompt to pick a song if none selected */}
          {!selectedId && (
            <p className="text-xs text-plum-soft/60 italic">
              Pick a song above to continue 🎵
            </p>
          )}
        </div>
      </div>

      <Reveal delay={0.15}>
        <p className="font-hand text-lg text-plum-soft/85">
          (the next surprise is hiding right behind our song)
        </p>
      </Reveal>
    </div>
  )
}
