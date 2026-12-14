import { AnimatePresence } from 'motion/react'
import { Headphones, Play } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import './App.css'
import { BackgroundDecor } from './components/BackgroundDecor'
import { ConfettiProvider } from './components/Confetti'
import { Modal } from './components/Modal'
import { MusicPlayer } from './components/MusicPlayer'
import { Navigation } from './components/Navigation'
import { ProgressIndicator } from './components/ProgressIndicator'
import { SectionTransition } from './components/SectionTransition'
import { Button } from './components/ui/Button'
import { birthday } from './data/birthday'
import { originalSong } from './data/originalSong'
import { useAudio } from './hooks/useAudio'
import { Challenge } from './sections/Challenge'
import { Finale } from './sections/Finale'
import { Introduction } from './sections/Introduction'
import { MusicStep } from './sections/MusicStep'
import { Surprise } from './sections/Surprise'

const STAGES = [
  { id: 'intro', label: 'Introduction', short: 'Intro' },
  { id: 'music', label: 'Our song', short: 'Music' },
  { id: 'challenge', label: 'A little challenge', short: 'Challenge' },
  { id: 'surprise', label: 'Your real surprise', short: 'Surprise' },
  { id: 'finale', label: 'Grand finale', short: 'Finale' },
] as const

const STAGE_LABELS = STAGES.map((stage) => stage.label)
const LAST_STAGE = STAGES.length - 1

function App() {
  const [stage, setStage] = useState(0)
  const [welcomeOpen, setWelcomeOpen] = useState(true)
  const [headerCompact, setHeaderCompact] = useState(false)
  /** Furthest stage reached. Forward navigation is capped here. */
  const [maxUnlocked, setMaxUnlocked] = useState(0)
  const [direction, setDirection] = useState(1)
  const audio = useAudio({ src: birthday.music.src })
  const introAudio = useAudio({ src: birthday.intro.musicSrc, volume: 0.2 })
  const originalSongAudio = useAudio({ src: originalSong.src, volume: 0.8, loop: false })
  const {
    pause: pauseMainAudio,
    reset: resetMainAudio,
    toggle: toggleMainAudio,
  } = audio
  const {
    error: introMusicError,
    isPlaying: introMusicPlaying,
    pause: stopIntroMusic,
    play: playIntroMusic,
    reset: resetIntroMusic,
    setVolume: setIntroMusicVolume,
  } = introAudio
  const {
    pause: pauseOriginalSong,
    play: playOriginalSong,
    reset: resetOriginalSong,
  } = originalSongAudio
  const stopOtherMusic = useCallback(() => {
    stopIntroMusic()
    pauseOriginalSong()
  }, [pauseOriginalSong, stopIntroMusic])
  const pauseAllMusic = useCallback(() => {
    pauseMainAudio()
    stopIntroMusic()
    pauseOriginalSong()
  }, [pauseMainAudio, pauseOriginalSong, stopIntroMusic])
  const startIntroMusic = useCallback(() => {
    pauseMainAudio()
    pauseOriginalSong()
    void playIntroMusic()
  }, [pauseMainAudio, pauseOriginalSong, playIntroMusic])

  const toggleIntroMusicExclusive = useCallback(() => {
    if (introMusicPlaying) {
      stopIntroMusic()
      return
    }
    startIntroMusic()
  }, [introMusicPlaying, startIntroMusic, stopIntroMusic])

  const toggleMainMusic = useCallback(() => {
    stopOtherMusic()
    toggleMainAudio()
  }, [stopOtherMusic, toggleMainAudio])

  const startOriginalSong = useCallback(() => {
    pauseMainAudio()
    stopIntroMusic()
    void playOriginalSong()
  }, [pauseMainAudio, playOriginalSong, stopIntroMusic])

  const goTo = useCallback(
    (target: number) => {
      const capped = Math.min(Math.max(target, 0), maxUnlocked)
      if (capped === stage) return
      setDirection(capped > stage ? 1 : -1)
      setStage(capped)
    },
    [stage, maxUnlocked],
  )

  /** Unlock exactly one step and move there. Used by every stage CTA. */
  const unlock = useCallback((target: number) => {
    const capped = Math.min(Math.max(target, 0), LAST_STAGE)
    setMaxUnlocked((current) => Math.max(current, capped))
    setDirection(1)
    setStage(capped)
  }, [])

  const restart = useCallback(() => {
    resetMainAudio()
    resetIntroMusic()
    resetOriginalSong()
    setMaxUnlocked(0)
    setDirection(-1)
    setStage(0)
    setWelcomeOpen(true)
  }, [resetIntroMusic, resetMainAudio, resetOriginalSong])

  // Jump back to the top whenever a new section appears.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [stage])

  useEffect(() => {
    const updateHeader = () => setHeaderCompact(window.scrollY > 32)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])

  // Left / right arrow keys move between unlocked sections.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (document.querySelector('[role="dialog"]')) return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.closest('input, textarea, select') || target.isContentEditable)
      ) {
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goTo(stage + 1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goTo(stage - 1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goTo, stage])

  const renderStage = () => {
    switch (stage) {
      case 0:
        return (
          <Introduction
            onReady={() => unlock(1)}
            onIntroInteract={startIntroMusic}
            introMusicError={introMusicError}
            introMusicPlaying={introMusicPlaying}
            introMusicVolume={introAudio.volume}
            onIntroMusicVolumeChange={setIntroMusicVolume}
            onIntroMusicToggle={toggleIntroMusicExclusive}
          />
        )
      case 1:
        return (
          <MusicStep
            audio={audio}
            onOpen={() => unlock(2)}
            onStartMusic={stopOtherMusic}
          />
        )
      case 2:
        return <Challenge onComplete={() => unlock(3)} onBack={() => goTo(1)} />
      case 3:
        return (
          <Surprise
            audio={originalSongAudio}
            onPlayMusic={startOriginalSong}
            onVideoPlay={pauseAllMusic}
            onContinue={() => unlock(4)}
          />
        )
      case 4:
        return <Finale onRestart={restart} />
      default:
        return null
    }
  }

  return (
    <ConfettiProvider>
      <div className="flex min-h-svh flex-col">
        <BackgroundDecor />

        <header className="sticky top-0 z-30 border-b border-white/50 bg-cream/70 backdrop-blur-md">
          <div
            className={`mx-auto flex w-full max-w-[min(140rem,94vw)] items-center justify-between gap-3 px-4 transition-[padding] duration-200 motion-reduce:transition-none ${headerCompact ? 'py-1' : 'py-2.5'}`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="min-w-0 leading-tight">
                <h1
                  className={`truncate font-display text-plum ${headerCompact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'}`}
                >
                  For {birthday.name}
                </h1>
                <p
                  className={`text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-plum-soft ${headerCompact ? 'hidden' : ''}`}
                >
                  a birthday surprise
                </p>
              </div>
            </div>

            {stage > 0 ? (
              <MusicPlayer
                status={audio.status}
                started={audio.started}
                error={audio.error}
                compact={headerCompact}
                onToggle={toggleMainMusic}
              />
            ) : null}
          </div>

          <div
            className={`mx-auto w-full max-w-[min(140rem,94vw)] px-4 transition-[padding] duration-200 motion-reduce:transition-none ${headerCompact ? 'pb-1' : 'pb-2'}`}
          >
            <ProgressIndicator
              stages={STAGE_LABELS}
              current={stage}
              maxUnlocked={maxUnlocked}
              compact={headerCompact}
              onSelect={goTo}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[min(140rem,94vw)] flex-1 overflow-x-clip px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:pb-20">
          <AnimatePresence mode="wait" initial={false}>
            <SectionTransition key={STAGES[stage].id} direction={direction}>
              {renderStage()}
            </SectionTransition>
          </AnimatePresence>
        </main>

        <Navigation
          stage={stage}
          total={STAGES.length}
          canPrev={stage > 0}
          canNext={stage < maxUnlocked}
          nextLabel={STAGES[Math.min(stage + 1, LAST_STAGE)].label}
          onPrev={() => goTo(stage - 1)}
          onNext={() => goTo(stage + 1)}
        />

        <Modal
          open={welcomeOpen}
          onClose={() => setWelcomeOpen(false)}
          title="A little volume check"
          dismissible={false}
        >
          <div className="flex flex-col items-center gap-4 py-4 text-center sm:px-4 sm:py-6">
            <span className="flex size-16 items-center justify-center rounded-full bg-blush/70 text-rose-deep shadow-soft">
              <Headphones size={30} strokeWidth={1.7} />
            </span>
            <div className="flex flex-col gap-2">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-rose-deep">
                Before the surprise
              </p>
              <h2 className="font-display text-3xl text-plum">A little volume check</h2>
              <p className="mx-auto max-w-sm text-sm leading-relaxed text-plum-soft">
                Please turn your volume up or use a headset or earphones. The intro music
                will start when you press Okay.
              </p>
            </div>
            <Button
              onClick={() => {
                setWelcomeOpen(false)
                startIntroMusic()
              }}
              className="mt-1 min-w-44 gap-2"
            >
              <Play size={16} fill="currentColor" />
              Okay, let’s begin
            </Button>
          </div>
        </Modal>
      </div>
    </ConfettiProvider>
  )
}

export default App
