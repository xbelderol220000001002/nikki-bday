import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Heart,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useConfetti } from '../components/confetti-context'
import { Button } from '../components/ui/Button'
import { SectionHeading } from '../components/ui/SectionHeading'
import { birthday } from '../data/birthday'
import { playSoundEffect } from '../hooks/useSoundEffects'
import {
  cakeImagePath,
  challengeSettings,
  correctHobbyRanking,
  hobbies,
  puzzleImagePath,
  wrongAnswerMessages,
} from '../data/challenge'
import { quiz } from '../data/quiz'

interface ChallengeProps {
  onComplete: () => void
  onBack: () => void
}

const ROUND_COUNT = 5
const CANDLE_COUNT = challengeSettings.candleCount
const PUZZLE_SIZE = challengeSettings.puzzleGridSize
const PUZZLE_PIECES = PUZZLE_SIZE * PUZZLE_SIZE
const CANDLE_POSITIONS = [
  // Top tier: compact with a subtle alternating height.
  { left: 35, top: 24 },
  { left: 41, top: 23 },
  { left: 47, top: 24 },
  { left: 53, top: 23 },
  { left: 59, top: 24 },
  { left: 65, top: 23 },
  // Middle tier: 6 candles, lowered onto the frosting surface.
  { left: 24, top: 41 },
  { left: 34, top: 38 },
  { left: 44, top: 38 },
  { left: 56, top: 38 },
  { left: 66, top: 38 },
  { left: 76, top: 41 },
  // Bottom tier back row: 7 candles, positioned on the lower frosting.
  { left: 13, top: 68 },
  { left: 25, top: 66 },
  { left: 37, top: 66 },
  { left: 50, top: 66 },
  { left: 63, top: 66 },
  { left: 75, top: 66 },
  { left: 87, top: 68 },
  // Bottom tier front row: 4 candles.
  { left: 20, top: 72 },
  { left: 42, top: 72 },
  { left: 58, top: 72 },
  { left: 80, top: 72 },
] as const
const CANDLE_COLORS = [
  'bg-[#ef6079]',
  'bg-[#f2a344]',
  'bg-[#57bcd8]',
  'bg-[#a879dc]',
  'bg-[#e95c9d]',
  'bg-[#72bd82]',
  'bg-[#ff8c69]',
  'bg-[#4da6ff]',
  'bg-[#ff6b6b]',
  'bg-[#feca57]',
] as const

function shuffledPieces() {
  const pieces = Array.from({ length: PUZZLE_PIECES }, (_, index) => index)
  for (let index = pieces.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[pieces[index], pieces[swap]] = [pieces[swap], pieces[index]]
  }
  return pieces
}

function CelebrationBalloons() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-3 text-3xl sm:gap-6 sm:text-5xl"
    >
      {['🎈', '🎈', '🎈'].map((balloon, index) => (
        <motion.span
          key={index}
          animate={{ y: [0, -12, 0], rotate: [-5, 5, -5] }}
          transition={{ duration: 2 + index * 0.3, repeat: Infinity, ease: 'easeInOut' }}
        >
          {balloon}
        </motion.span>
      ))}
    </div>
  )
}

export function Challenge({ onComplete, onBack }: ChallengeProps) {
  const { burst, burstFromElement } = useConfetti()
  const reduceMotion = useReducedMotion()
  const cardRef = useRef<HTMLDivElement>(null)
  const rankingDragRef = useRef<string | null>(null)
  const rankingHoverRef = useRef<string | null>(null)
  const rankingChangedRef = useRef(false)
  const puzzleDragRef = useRef<{
    id: number
    pointerId: number
    x: number
    y: number
    pointerX: number
    pointerY: number
    element: HTMLButtonElement
  } | null>(null)
  const puzzleDragFrameRef = useRef<number | null>(null)
  const suppressPuzzleClickRef = useRef(false)
  const placedRef = useRef<number[]>(Array(PUZZLE_PIECES).fill(-1))
  const blownCandlesRef = useRef<Set<number>>(new Set())

  const [round, setRound] = useState(0)
  const [completedRounds, setCompletedRounds] = useState<number[]>([])
  const [showFinalCompletion, setShowFinalCompletion] = useState(false)
  const [quizAttempts, setQuizAttempts] = useState<Record<string, number>>({})
  const [quizCorrect, setQuizCorrect] = useState(false)
  const [ranking, setRanking] = useState<string[]>(() => hobbies.map((hobby) => hobby.id))
  const [rankingFeedback, setRankingFeedback] = useState<string | null>(null)
  const [rankingAccepted, setRankingAccepted] = useState(false)
  const [candlesOut, setCandlesOut] = useState<number[]>([])
  const [puzzleImageReady, setPuzzleImageReady] = useState(false)
  const [pieces, setPieces] = useState<number[]>([])
  const [placed, setPlaced] = useState<number[]>(() => Array(PUZZLE_PIECES).fill(-1))
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null)
  const [puzzleFeedback, setPuzzleFeedback] = useState(
    'Drag a piece to its matching spot, or tap a piece and then a spot.',
  )

  const currentQuestion = round < quiz.length ? quiz[round] : null
  const wrongAttemptCount = currentQuestion ? (quizAttempts[currentQuestion.id] ?? 0) : 0
  const puzzlePlaced = Array.from({ length: PUZZLE_PIECES }, (_, slot) => {
    const piece = placed[slot]
    return piece !== undefined && piece >= 0 && piece < PUZZLE_PIECES ? piece : -1
  })
  const puzzleComplete = puzzleImageReady && puzzlePlaced.every((piece) => piece >= 0)
  const finalComplete =
    showFinalCompletion &&
    round === ROUND_COUNT - 1 &&
    completedRounds.length === ROUND_COUNT

  useEffect(() => {
    let active = true
    const image = new window.Image()
    image.onload = () => {
      if (active) {
        setPuzzleImageReady(true)
        setPieces(shuffledPieces())
      }
    }
    image.onerror = () => {
      if (active) setPuzzleImageReady(false)
    }
    image.src = puzzleImagePath

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    placedRef.current = Array.from({ length: PUZZLE_PIECES }, (_, slot) => {
      const piece = placed[slot]
      return piece !== undefined && piece >= 0 && piece < PUZZLE_PIECES ? piece : -1
    })
  }, [placed])

  const markRoundComplete = useCallback((completedRound: number) => {
    setCompletedRounds((current) =>
      current.includes(completedRound) ? current : [...current, completedRound],
    )
  }, [])

  const nextRound = () => {
    playSoundEffect('transition')
    setRound((current) => Math.min(current + 1, ROUND_COUNT - 1))
    setQuizCorrect(false)
    setRankingFeedback(null)
    setRankingAccepted(false)
  }

  const previousRound = () => {
    playSoundEffect('transition')
    if (round === 0) {
      onBack()
      return
    }
    setRound((current) => Math.max(current - 1, 0))
  }

  const chooseAnswer = (optionId: string) => {
    if (!currentQuestion || quizCorrect) return
    const correct = currentQuestion.options.find(
      (option) => option.id === optionId,
    )?.correct
    if (correct) {
      playSoundEffect('correct')
      setQuizCorrect(true)
      markRoundComplete(round)
      burstFromElement(cardRef.current, { count: 48, power: 0.9 })
      return
    }

    playSoundEffect('wrong')
    setQuizAttempts((current) => ({
      ...current,
      [currentQuestion.id]: (current[currentQuestion.id] ?? 0) + 1,
    }))
  }

  const moveHobby = (id: string, direction: -1 | 1) => {
    const sourceIndex = ranking.indexOf(id)
    const targetIndex = sourceIndex + direction
    if (sourceIndex >= 0 && targetIndex >= 0 && targetIndex < ranking.length) {
      playSoundEffect('reorder')
    }
    setRanking((current) => {
      const sourceIndex = current.indexOf(id)
      const targetIndex = sourceIndex + direction
      if (sourceIndex < 0 || targetIndex < 0 || targetIndex >= current.length)
        return current
      const reordered = [...current]
      ;[reordered[sourceIndex], reordered[targetIndex]] = [
        reordered[targetIndex],
        reordered[sourceIndex],
      ]
      return reordered
    })
    setRankingFeedback(null)
  }

  const reorderHobby = (id: string, targetId: string) => {
    if (id === targetId) return
    setRankingFeedback(null)
    setRanking((current) => {
      const from = current.indexOf(id)
      const to = current.indexOf(targetId)
      if (from < 0 || to < 0) return current
      const reordered = [...current]
      reordered.splice(from, 1)
      reordered.splice(to, 0, id)
      return reordered
    })
  }

  const submitRanking = () => {
    const matches =
      correctHobbyRanking === null ||
      (correctHobbyRanking.length === ranking.length &&
        correctHobbyRanking.every((id, index) => ranking[index] === id))

    if (!matches) {
      playSoundEffect('wrong')
      setRankingFeedback('Not quite! You can change your order and submit again. 💕')
      return
    }

    playSoundEffect('correct')
    setRankingAccepted(true)
    setRankingFeedback(
      correctHobbyRanking === null
        ? 'A perfect ranking—because this one is all about your favorite memories together! 💗'
        : 'YAYYYY! YOU REMEMBERED! 💗',
    )
    markRoundComplete(round)
    burst({ x: 0.5, y: 0.45, count: 55, power: 0.9 })
  }

  const blowCandle = (candle: number, element: HTMLButtonElement) => {
    if (blownCandlesRef.current.has(candle)) return
    playSoundEffect('candle')
    blownCandlesRef.current.add(candle)
    const next = [...blownCandlesRef.current]
    setCandlesOut(next)
    burstFromElement(element, { count: 12, power: 0.55 })

    if (next.length === CANDLE_COUNT) {
      playSoundEffect('celebration')
      markRoundComplete(round)
      burst({ x: 0.5, y: 0.42, count: 140, power: 1.25 })
    }
  }

  const placePuzzlePiece = useCallback(
    (pieceId: number, slot: number) => {
      if (slot < 0 || slot >= PUZZLE_PIECES || placedRef.current[slot] !== -1) {
        setSelectedPiece(null)
        setPuzzleFeedback(
          'That spot is already filled—your piece has returned to the tray.',
        )
        return
      }
      if (pieceId !== slot) {
        playSoundEffect('wrong')
        setSelectedPiece(null)
        setPuzzleFeedback(
          'Not quite—your piece returned to the tray. Try another spot! 🧩',
        )
        return
      }

      const next = [...placedRef.current]
      next[slot] = pieceId
      placedRef.current = next
      setPlaced(next)
      setSelectedPiece(null)
      setPuzzleFeedback('That’s the spot! One more little memory piece in place. 💖')

      if (next.every((piece) => piece >= 0)) {
        playSoundEffect('celebration')
        markRoundComplete(round)
        setPuzzleFeedback('YAYYYY! You put every little memory back together! 💗')
        burst({ x: 0.5, y: 0.42, count: 90, power: 1 })
      } else {
        playSoundEffect('puzzle')
      }
    },
    [burst, markRoundComplete, round, setSelectedPiece],
  )

  useEffect(() => {
    const resetDraggedPiece = (element: HTMLButtonElement) => {
      element.style.transition = 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1)'
      element.style.transform = ''
      element.style.zIndex = ''
      element.style.pointerEvents = ''
      element.style.cursor = ''
      window.setTimeout(() => {
        element.style.transition = ''
      }, 180)
    }

    const handlePointerMove = (event: PointerEvent) => {
      const drag = puzzleDragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return
      drag.pointerX = event.clientX
      drag.pointerY = event.clientY
      const offsetX = drag.pointerX - drag.x
      const offsetY = drag.pointerY - drag.y
      if (Math.hypot(offsetX, offsetY) <= 8) return
      drag.element.style.zIndex = '20'
      drag.element.style.pointerEvents = 'none'
      drag.element.style.cursor = 'grabbing'
      if (puzzleDragFrameRef.current !== null) return
      puzzleDragFrameRef.current = window.requestAnimationFrame(() => {
        puzzleDragFrameRef.current = null
        const activeDrag = puzzleDragRef.current
        if (!activeDrag) return
        const x = activeDrag.pointerX - activeDrag.x
        const y = activeDrag.pointerY - activeDrag.y
        activeDrag.element.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.04)`
      })
    }

    const handlePointerUp = (event: PointerEvent) => {
      const drag = puzzleDragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return
      puzzleDragRef.current = null
      const moved = Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8
      if (puzzleDragFrameRef.current !== null) {
        window.cancelAnimationFrame(puzzleDragFrameRef.current)
        puzzleDragFrameRef.current = null
      }
      if (moved) {
        drag.element.style.transform = `translate3d(${event.clientX - drag.x}px, ${event.clientY - drag.y}px, 0) scale(1.04)`
      }
      if (!moved) return
      suppressPuzzleClickRef.current = true
      window.setTimeout(() => {
        suppressPuzzleClickRef.current = false
      }, 0)
      const target = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-puzzle-slot]')
      resetDraggedPiece(drag.element)
      if (target) {
        placePuzzlePiece(drag.id, Number(target.dataset.puzzleSlot))
      } else {
        setSelectedPiece(null)
        setPuzzleFeedback(
          'Your piece returned to the tray. Drop it on an empty puzzle spot.',
        )
      }
    }

    const handlePointerCancel = (event: PointerEvent) => {
      const drag = puzzleDragRef.current
      if (!drag || drag.pointerId !== event.pointerId) return
      puzzleDragRef.current = null
      if (puzzleDragFrameRef.current !== null) {
        window.cancelAnimationFrame(puzzleDragFrameRef.current)
        puzzleDragFrameRef.current = null
      }
      resetDraggedPiece(drag.element)
      setSelectedPiece(null)
      setPuzzleFeedback('Drag cancelled—your piece returned to the tray.')
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerCancel)
    return () => {
      if (puzzleDragFrameRef.current !== null) {
        window.cancelAnimationFrame(puzzleDragFrameRef.current)
      }
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerCancel)
    }
  }, [placePuzzlePiece])

  if (finalComplete) {
    return (
      <div className="desktop-fit-stack mx-auto flex w-full max-w-3xl flex-col items-center gap-6 py-6 text-center">
        <Button
          variant="soft"
          size="md"
          onClick={previousRound}
          className="gap-2 self-start"
        >
          <ChevronLeft size={17} />
          BACK TO PREVIOUS ROUND
        </Button>
        <CelebrationBalloons />
        <motion.div
          aria-hidden="true"
          animate={
            reduceMotion ? undefined : { rotate: [0, 12, -12, 0], scale: [1, 1.15, 1] }
          }
          transition={{ duration: 2, repeat: Infinity }}
          className="text-rose"
        >
          <Sparkles size={38} />
        </motion.div>
        <SectionHeading
          eyebrow="Five little challenges, one big birthday hug"
          title="THAT'S ALL FOR THE CHALLENGE!"
          subtitle="YOU DID IT, NIKKI! YOU COMPLETED ALL FIVE CHALLENGES!"
        />
        <div
          className="h-2.5 w-full max-w-md overflow-hidden rounded-full bg-white ring-1 ring-blush"
          role="progressbar"
          aria-label="Challenge progress"
          aria-valuemin={0}
          aria-valuemax={ROUND_COUNT}
          aria-valuenow={ROUND_COUNT}
        >
          <div className="h-full w-full rounded-full bg-linear-to-r from-rose to-rose-deep" />
        </div>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="desktop-fit-card flex max-w-xl flex-col items-center gap-4 rounded-4xl border border-white/80 bg-white/80 p-5 shadow-lift sm:p-8"
        >
          <img
            src={puzzleImagePath}
            alt="Xaian and Nikki together"
            className="desktop-fit-image max-h-[55vh] w-full rounded-3xl object-contain shadow-soft"
          />
          <p className="font-display text-xl text-rose-deep sm:text-2xl">
            NOW LET'S PROCEED TO YOUR REAL SURPRISE!
          </p>
        </motion.div>
        <Button size="lg" onClick={onComplete} className="gap-2">
          <Heart size={18} fill="currentColor" />
          LET’S OPEN YOUR SURPRISE!
          <ArrowRight size={18} />
        </Button>
      </div>
    )
  }

  return (
    <div className="desktop-fit-stack mx-auto flex w-full max-w-3xl flex-col gap-6 py-4">
      <div className="desktop-fit-heading">
        <SectionHeading
          eyebrow={birthday.challenge.eyebrow}
          title={birthday.challenge.title}
          subtitle={birthday.challenge.subtitle}
        />
      </div>

      <div className="flex flex-col gap-2 px-1">
        <div className="flex items-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-plum-soft">
            Round <span className="text-rose-deep">{round + 1}</span> of {ROUND_COUNT}
          </p>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-white/80 ring-1 ring-blush/70"
          role="progressbar"
          aria-label="Challenge progress"
          aria-valuemin={0}
          aria-valuemax={ROUND_COUNT}
          aria-valuenow={completedRounds.length}
        >
          <motion.div
            className="h-full rounded-full bg-linear-to-r from-rose to-rose-deep"
            initial={false}
            animate={{ width: `${(completedRounds.length / ROUND_COUNT) * 100}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={round}
          initial={reduceMotion ? false : { opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: -28 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="desktop-fit-card rounded-4xl border border-white/80 bg-white/80 p-5 shadow-lift backdrop-blur-sm sm:p-8"
        >
          <Button variant="soft" size="md" onClick={previousRound} className="mb-5 gap-2">
            <ChevronLeft size={17} />
            {round === 0 ? 'BACK TO MUSIC' : 'BACK TO PREVIOUS ROUND'}
          </Button>
          {currentQuestion ? (
            <div ref={cardRef} className="flex flex-col gap-5">
              <RoundHeading
                emoji={currentQuestion.emoji}
                question={currentQuestion.question}
              />
              <div
                className="grid gap-2.5 sm:grid-cols-2"
                role="group"
                aria-label="Answer options"
              >
                {currentQuestion.options.map((option, index) => (
                  <motion.button
                    key={option.id}
                    type="button"
                    onClick={() => chooseAnswer(option.id)}
                    disabled={quizCorrect}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduceMotion ? 0 : index * 0.055 }}
                    whileHover={reduceMotion ? undefined : { y: -2 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                    className={[
                      'flex min-h-14 items-center justify-between rounded-2xl border px-4 py-3 text-left font-semibold transition-colors',
                      quizCorrect && option.correct
                        ? 'border-emerald-200 bg-mint text-emerald-900'
                        : 'border-blush/80 bg-white/90 text-plum hover:border-rose/50 hover:bg-blush/30',
                      quizCorrect ? 'cursor-default' : '',
                    ].join(' ')}
                  >
                    {option.text}
                    {quizCorrect && option.correct ? (
                      <Check size={18} className="text-emerald-600" />
                    ) : null}
                  </motion.button>
                ))}
              </div>

              <div className="min-h-16" aria-live="polite">
                {quizCorrect ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-mint/70 px-4 py-3 text-sm text-emerald-900">
                    <span className="flex items-center gap-2 font-semibold">
                      <Sparkles size={16} />
                      YAYYYY! YOU REMEMBERED!
                    </span>
                    <Button
                      size="md"
                      onClick={nextRound}
                      className="gap-1.5 py-2 text-xs"
                    >
                      NEXT ROUND <ArrowRight size={14} />
                    </Button>
                  </div>
                ) : wrongAttemptCount > 0 ? (
                  <div className="rounded-2xl bg-blush/60 px-4 py-3 text-sm font-semibold text-rose-deep">
                    <p className="flex items-center gap-2">
                      <Heart size={16} />
                      {
                        wrongAnswerMessages[
                          Math.min(wrongAttemptCount - 1, wrongAnswerMessages.length - 1)
                        ]
                      }
                    </p>
                    <p className="mt-1 text-xs font-medium">
                      Wrong tries: {wrongAttemptCount}. You can try as many times as you
                      need!
                    </p>
                  </div>
                ) : (
                  <p className="px-1 text-xs text-plum-soft/70">
                    Pick the answer you remember—there’s no time limit!
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {round === 2 ? (
            <div className="desktop-fit-gap flex flex-col gap-5">
              <RoundHeading
                emoji="🫶"
                question="CAN YOU RANK OUR FAVORITE HOBBIES TOGETHER?"
              />
              <p className="text-sm text-plum-soft">
                Drag to reorder on touch or desktop, or use the arrows. Rank 1 is your
                favorite!
              </p>
              <div
                role="list"
                aria-label="Rank our favorite hobbies"
                className="flex flex-col gap-2.5 touch-none"
                onPointerDown={(event) => {
                  if ((event.target as HTMLElement).closest('[data-rank-control]')) return
                  const row = (event.target as HTMLElement).closest<HTMLElement>(
                    '[data-hobby-id]',
                  )
                  if (!row?.dataset.hobbyId) return
                  rankingDragRef.current = row.dataset.hobbyId
                  rankingHoverRef.current = row.dataset.hobbyId
                  rankingChangedRef.current = false
                  event.currentTarget.setPointerCapture(event.pointerId)
                }}
                onPointerMove={(event) => {
                  const draggedId = rankingDragRef.current
                  if (!draggedId) return
                  const row = document
                    .elementFromPoint(event.clientX, event.clientY)
                    ?.closest<HTMLElement>('[data-hobby-id]')
                  const targetId = row?.dataset.hobbyId ?? null
                  if (targetId && targetId !== rankingHoverRef.current) {
                    rankingChangedRef.current = true
                    reorderHobby(draggedId, targetId)
                  }
                  rankingHoverRef.current = targetId
                }}
                onPointerUp={() => {
                  if (rankingChangedRef.current) playSoundEffect('reorder')
                  rankingDragRef.current = null
                  rankingHoverRef.current = null
                  rankingChangedRef.current = false
                }}
                onPointerCancel={() => {
                  rankingDragRef.current = null
                  rankingHoverRef.current = null
                  rankingChangedRef.current = false
                }}
              >
                {ranking.map((id, index) => {
                  const hobby = hobbies.find((item) => item.id === id)
                  if (!hobby) return null
                  return (
                    <motion.div
                      layout
                      key={id}
                      data-hobby-id={id}
                      role="listitem"
                      className="desktop-fit-row flex min-h-14 items-center gap-2 rounded-2xl border border-blush/80 bg-white/90 px-2.5 py-2 sm:gap-3 sm:px-4"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blush/70 text-sm font-bold text-rose-deep">
                        {index + 1}
                      </span>
                      <GripVertical size={17} className="shrink-0 text-rose/70" />
                      <span className="min-w-0 flex-1 text-sm font-semibold text-plum">
                        {hobby.label}
                      </span>
                      <span className="text-[0.58rem] font-bold uppercase tracking-wider text-plum-soft/70">
                        Rank {index + 1}
                      </span>
                      <button
                        type="button"
                        data-rank-control
                        aria-label={`Move ${hobby.label} up`}
                        disabled={index === 0 || rankingAccepted}
                        onClick={() => moveHobby(id, -1)}
                        className="grid size-9 place-items-center rounded-full text-rose-deep hover:bg-blush disabled:opacity-30"
                      >
                        <ChevronUp size={18} />
                      </button>
                      <button
                        type="button"
                        data-rank-control
                        aria-label={`Move ${hobby.label} down`}
                        disabled={index === ranking.length - 1 || rankingAccepted}
                        onClick={() => moveHobby(id, 1)}
                        className="grid size-9 place-items-center rounded-full text-rose-deep hover:bg-blush disabled:opacity-30"
                      >
                        <ChevronDown size={18} />
                      </button>
                    </motion.div>
                  )
                })}
              </div>

              {correctHobbyRanking === null ? (
                <p className="rounded-xl bg-peach/60 px-3 py-2 text-xs text-plum-soft">
                  There’s no preset “right” order yet—this one is yours to decide!
                </p>
              ) : null}
              {rankingFeedback ? (
                <p
                  role="status"
                  className="rounded-2xl bg-mint/70 px-4 py-3 text-sm font-semibold text-emerald-900"
                >
                  {rankingFeedback}
                </p>
              ) : null}
              {rankingAccepted ? (
                <Button size="lg" onClick={nextRound} className="gap-2 self-center">
                  NEXT ROUND <ArrowRight size={17} />
                </Button>
              ) : (
                <Button size="lg" onClick={submitRanking} className="gap-2 self-center">
                  SUBMIT MY RANKING <Check size={17} />
                </Button>
              )}
            </div>
          ) : null}

          {round === 4 ? (
            <div className="desktop-fit-gap flex flex-col items-center gap-5 text-center">
              <RoundHeading
                question={`BLOW OUT ${birthday.name.toUpperCase()}'S ${CANDLE_COUNT} CANDLES!`}
              />
              <p className="text-sm text-plum-soft">
                Tap every candle to make a wish and send its flame off with a tiny puff!
              </p>
              <AnimatePresence mode="wait" initial={false}>
                {candlesOut.length < CANDLE_COUNT ? (
                  <motion.div
                    key="cake-game"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.82, y: 28, rotate: -3 }
                    }
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="desktop-fit-gap flex w-full flex-col items-center gap-4"
                  >
                    <div className="desktop-fit-cake birthday-cake relative w-full max-w-sm">
                      <img
                        src={cakeImagePath}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="block h-auto w-full select-none"
                      />
                      <div
                        className="birthday-candle-layout absolute inset-0 z-10"
                        onClick={(event) => {
                          if (event.detail === 0) return

                          const buttons = Array.from(
                            event.currentTarget.querySelectorAll<HTMLButtonElement>(
                              'button[data-candle-index]:not(:disabled)',
                            ),
                          )
                          let nearest: HTMLButtonElement | null = null
                          let nearestDistance = Number.POSITIVE_INFINITY

                          for (const button of buttons) {
                            const rect = button.getBoundingClientRect()
                            const centerX = rect.left + rect.width / 2
                            const centerY = rect.bottom - 24
                            const distance = Math.hypot(
                              event.clientX - centerX,
                              event.clientY - centerY,
                            )
                            if (distance < nearestDistance) {
                              nearestDistance = distance
                              nearest = button
                            }
                          }

                          if (nearest && nearestDistance < 46) {
                            blowCandle(Number(nearest.dataset.candleIndex), nearest)
                          }
                        }}
                      >
                        {CANDLE_POSITIONS.slice(0, CANDLE_COUNT).map(
                          (position, candle) => {
                            const isOut = candlesOut.includes(candle)
                            return (
                              <button
                                key={candle}
                                type="button"
                                data-candle-index={candle}
                                aria-label={`Candle ${candle + 1}${isOut ? ', blown out' : ', blow out'}`}
                                aria-pressed={isOut}
                                disabled={isOut}
                                style={{
                                  left: `${position.left}%`,
                                  top: `${position.top}%`,
                                  transform: 'translate(-50%, -100%)',
                                }}
                                className="candle-button absolute flex size-11 items-end justify-center rounded-xl transition-transform hover:scale-105 focus-visible:outline-rose disabled:cursor-default"
                                onClick={(event) => {
                                  if (event.detail === 0) {
                                    blowCandle(candle, event.currentTarget)
                                  }
                                }}
                              >
                                <AnimatePresence>
                                  {!isOut ? (
                                    <motion.span
                                      key="flame"
                                      initial={{ opacity: 0, scale: 0.6 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, y: -12, scale: 0.1 }}
                                      className="candle-flame animate-flicker absolute bottom-8 z-10"
                                    />
                                  ) : (
                                    <motion.span
                                      key="smoke"
                                      initial={{ opacity: 0.7, y: 3, scale: 0.5 }}
                                      animate={{ opacity: 0, y: -22, scale: 1.35 }}
                                      transition={{ duration: 0.75 }}
                                      className="absolute bottom-5 z-10 text-lg text-plum-soft/55"
                                    >
                                      〰
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                                <span
                                  className={`candle-stick h-8 w-4 rounded-t-sm border border-white/70 ${CANDLE_COLORS[candle % CANDLE_COLORS.length]} shadow-sm`}
                                />
                              </button>
                            )
                          },
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-bold uppercase tracking-[0.12em] text-plum">
                      {candlesOut.length} / {CANDLE_COUNT} CANDLES BLOWN OUT!
                    </p>
                    <div
                      className="h-3 w-full max-w-md overflow-hidden rounded-full bg-blush"
                      role="progressbar"
                      aria-label="Candles blown out"
                      aria-valuemin={0}
                      aria-valuemax={CANDLE_COUNT}
                      aria-valuenow={candlesOut.length}
                    >
                      <motion.div
                        className="h-full rounded-full bg-linear-to-r from-rose to-rose-deep"
                        animate={{
                          width: `${(candlesOut.length / CANDLE_COUNT) * 100}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-plum-soft">
                      {candlesOut.length === 0
                        ? 'Psst… you can tap any candle!'
                        : 'Yay! Keep going—you’re making a wish come true!'}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="birthday-celebration"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                    className="flex w-full flex-col items-center gap-3 py-3 text-center"
                  >
                    <div aria-hidden="true" className="text-4xl leading-none sm:text-5xl">
                      🎂✨🎉
                    </div>
                    <div className="w-full">
                      <h3 className="font-display text-xl leading-tight text-rose-deep sm:text-2xl">
                        HAPPY {birthday.ageLabel.toUpperCase()} BIRTHDAY,{' '}
                        {birthday.name.toUpperCase()}!
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-plum-soft sm:text-sm">
                        MAKE A WISH! YOU DESERVE ALL THE HAPPINESS IN THE WORLD!
                      </p>
                    </div>
                    <CelebrationBalloons />
                    <Button
                      size="lg"
                      onClick={() => {
                        playSoundEffect('transition')
                        setShowFinalCompletion(true)
                      }}
                      className="gap-2"
                    >
                      FINISH CHALLENGE <ArrowRight size={17} />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : null}

          {round === 3 ? (
            <div className="desktop-fit-gap flex flex-col items-center gap-5">
              <div className="w-full text-center">
                <RoundHeading question="CAN YOU COMPLETE THIS PICTURE OF US?" />
                <p className="mt-2 text-sm text-plum-soft">
                  Drag the 4 big picture pieces back where they belong.
                </p>
              </div>

              {!puzzleImageReady ? (
                <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-rose/40 bg-blush/30 p-6 text-center">
                  <ImageIcon size={34} className="text-rose-deep" />
                  <h3 className="font-display text-lg text-plum">
                    Our picture puzzle is waiting!
                  </h3>
                  <p className="text-sm text-plum-soft">
                    Add a real photo of Xaian and Nikki as{' '}
                    <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">
                      {puzzleImagePath}
                    </code>
                    . No placeholder or generated couple photo is used. Update{' '}
                    <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">
                      src/data/challenge.ts
                    </code>{' '}
                    if you choose a different filename.
                  </p>
                </div>
              ) : (
                <>
                    <div className="desktop-fit-grid grid w-full max-w-2xl gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
                    <div
                      className="desktop-fit-square grid aspect-square w-full overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lift"
                      style={{
                        gridTemplateColumns: `repeat(${PUZZLE_SIZE}, minmax(0, 1fr))`,
                      }}
                    >
                      {Array.from({ length: PUZZLE_PIECES }, (_, slot) => {
                        const piece = puzzlePlaced[slot]
                        const row = Math.floor(slot / PUZZLE_SIZE)
                        const column = slot % PUZZLE_SIZE
                        return (
                          <button
                            key={slot}
                            type="button"
                            data-puzzle-slot={slot}
                            aria-label={
                              piece === slot
                                ? `Puzzle position ${slot + 1}, correctly placed`
                                : `Puzzle position ${slot + 1}, empty`
                            }
                            onClick={() => {
                              if (suppressPuzzleClickRef.current) {
                                suppressPuzzleClickRef.current = false
                                return
                              }
                              if (selectedPiece !== null)
                                placePuzzlePiece(selectedPiece, slot)
                            }}
                            disabled={piece >= 0}
                            style={
                              piece >= 0
                                ? {
                                    backgroundImage: `url("${puzzleImagePath}")`,
                                    backgroundSize: `${PUZZLE_SIZE * 100}% ${PUZZLE_SIZE * 100}%`,
                                    backgroundPosition: `${(column / (PUZZLE_SIZE - 1)) * 100}% ${(row / (PUZZLE_SIZE - 1)) * 100}%`,
                                  }
                                : undefined
                            }
                            className={[
                              'relative aspect-square border border-white/90 bg-blush/35 transition-colors',
                              piece >= 0
                                ? 'cursor-default ring-inset ring-2 ring-emerald-300'
                                : 'hover:bg-blush/70',
                              selectedPiece !== null && piece < 0
                                ? 'cursor-crosshair'
                                : '',
                            ].join(' ')}
                          >
                            {piece >= 0 ? (
                              <span className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-emerald-600">
                                <Check size={13} />
                              </span>
                            ) : (
                              <span className="sr-only">Drop a piece here</span>
                            )}
                          </button>
                        )
                      })}
                    </div>

                    <div className="flex flex-col gap-3">
                      <p className="text-center text-xs font-bold uppercase tracking-[0.16em] text-plum-soft md:text-left">
                        Pieces to place
                      </p>
                      <div
                        className="grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${PUZZLE_SIZE}, minmax(0, 1fr))`,
                        }}
                      >
                        {pieces
                          .filter(
                            (piece) =>
                              piece >= 0 &&
                              piece < PUZZLE_PIECES &&
                              !puzzlePlaced.includes(piece),
                          )
                          .map((piece) => {
                            const row = Math.floor(piece / PUZZLE_SIZE)
                            const column = piece % PUZZLE_SIZE
                            return (
                              <button
                                key={piece}
                                type="button"
                                aria-label={`Puzzle piece ${piece + 1}`}
                                aria-pressed={selectedPiece === piece}
                                onPointerDown={(event) => {
                                  if (event.button !== 0) return
                                  puzzleDragRef.current = {
                                    id: piece,
                                    pointerId: event.pointerId,
                                    x: event.clientX,
                                    y: event.clientY,
                                    pointerX: event.clientX,
                                    pointerY: event.clientY,
                                    element: event.currentTarget,
                                  }
                                  setSelectedPiece(piece)
                                  event.currentTarget.setPointerCapture(event.pointerId)
                                }}
                                onClick={() => {
                                  if (suppressPuzzleClickRef.current) {
                                    suppressPuzzleClickRef.current = false
                                    return
                                  }
                                  setSelectedPiece(piece)
                                }}
                                className={[
                                  'aspect-square touch-none rounded-xl border-2 shadow-sm transition-colors',
                                  selectedPiece === piece
                                    ? 'cursor-grab border-rose ring-2 ring-rose/30'
                                    : 'cursor-grab border-white',
                                ].join(' ')}
                                style={{
                                  backgroundImage: `url("${puzzleImagePath}")`,
                                  backgroundSize: `${PUZZLE_SIZE * 100}% ${PUZZLE_SIZE * 100}%`,
                                  backgroundPosition: `${(column / (PUZZLE_SIZE - 1)) * 100}% ${(row / (PUZZLE_SIZE - 1)) * 100}%`,
                                  willChange: 'transform',
                                  cursor: 'grab',
                                }}
                              />
                            )
                          })}
                      </div>
                      <p
                        role="status"
                        aria-live="polite"
                        className="rounded-2xl bg-blush/40 px-3 py-2 text-center text-xs text-plum-soft"
                      >
                        {puzzleFeedback}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-plum-soft">
                    {puzzlePlaced.filter((piece) => piece >= 0).length} / {PUZZLE_PIECES}{' '}
                    pieces in place
                  </p>
                  <div
                    className="h-2.5 w-full max-w-md overflow-hidden rounded-full bg-blush"
                    role="progressbar"
                    aria-label="Picture puzzle progress"
                    aria-valuemin={0}
                    aria-valuemax={PUZZLE_PIECES}
                    aria-valuenow={puzzlePlaced.filter((piece) => piece >= 0).length}
                  >
                    <motion.div
                      className="h-full rounded-full bg-linear-to-r from-rose to-rose-deep"
                      animate={{
                        width: `${(puzzlePlaced.filter((piece) => piece >= 0).length / PUZZLE_PIECES) * 100}%`,
                      }}
                    />
                  </div>
                  {puzzleComplete ? (
                    <Button size="lg" onClick={nextRound} className="gap-2">
                      NEXT ROUND <ArrowRight size={17} />
                    </Button>
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>

      <span className="sr-only" aria-live="polite">
        {completedRounds.length} of {ROUND_COUNT} activities completed
      </span>
    </div>
  )
}

function RoundHeading({ emoji, question }: { emoji?: string; question: string }) {
  return (
    <div className="flex items-start gap-3">
      {emoji ? (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blush/70 text-xl">
          {emoji}
        </span>
      ) : null}
      <h3 className="pt-1 font-display text-lg leading-snug text-plum sm:text-2xl">
        {question}
      </h3>
    </div>
  )
}
