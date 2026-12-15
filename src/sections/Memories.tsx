import {
  CalendarHeart,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Modal } from '../components/Modal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { memories, type Memory, type MemoryAccent } from '../data/memories'
import { birthday } from '../data/birthday'
import { playSoundEffect } from '../hooks/useSoundEffects'

const MEMORIES_PER_PAGE = 4

const ACCENTS: Record<MemoryAccent, string> = {
  rose: 'from-blush via-petal/70 to-rose/30',
  peach: 'from-peach via-[#ffdcbf] to-[#ffc9a8]',
  lilac: 'from-lilac via-[#f1e8ff] to-[#dcc9ff]',
  mint: 'from-mint via-[#e9f8f1] to-[#c9eddf]',
}

function MemoryPhoto({ memory, className = '' }: { memory: Memory; className?: string }) {
  if (memory.photo) {
    return (
      <img
        src={memory.photo}
        alt={memory.title}
        loading="lazy"
        className={`size-full object-cover ${className}`}
      />
    )
  }

  return (
    <div
      className={`relative flex size-full flex-col items-center justify-center gap-2 overflow-hidden bg-linear-to-br ${ACCENTS[memory.accent]} ${className}`}
      role="img"
      aria-label={`Placeholder for the photo "${memory.title}"`}
    >
      <div className="dot-texture absolute inset-0 opacity-60" />
      <span className="relative text-5xl drop-shadow-sm sm:text-6xl">{memory.emoji}</span>
      <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-plum-soft">
        <Camera size={11} />
        photo soon
      </span>
    </div>
  )
}

function MemoryCard({
  memory,
  index,
  isActive,
  onOpen,
}: {
  memory: Memory
  index: number
  isActive: boolean
  onOpen: () => void
}) {
  const [flipped, setFlipped] = useState(false)
  const frontFaceRef = useRef<HTMLButtonElement>(null)
  const backFlipRef = useRef<HTMLButtonElement>(null)
  const previousFlippedRef = useRef(flipped)
  const previousActiveRef = useRef(isActive)

  useEffect(() => {
    if (previousActiveRef.current && !isActive) setFlipped(false)
    previousActiveRef.current = isActive
  }, [isActive])

  useEffect(() => {
    if (previousFlippedRef.current === flipped) return
    previousFlippedRef.current = flipped
    const activeControl = flipped ? backFlipRef.current : frontFaceRef.current
    activeControl?.focus({ preventScroll: true })
  }, [flipped])
  const reduceMotion = useReducedMotion()
  const tilt = index % 3 === 0 ? -1.4 : index % 3 === 1 ? 1.2 : -0.6

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.5 }}
      whileHover={reduceMotion ? undefined : { y: -6 }}
      style={{ rotate: tilt }}
      className="desktop-fit-memory flip-scene h-76 sm:h-84"
    >
      <div
        className={[
          'flip-inner relative size-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
          flipped ? 'transform-[rotateY(180deg)]' : '',
        ].join(' ')}
      >
        {/* Front — polaroid */}
        <button
          ref={frontFaceRef}
          type="button"
          onClick={() => {
            playSoundEffect('slide')
            setFlipped(true)
          }}
          aria-label={`Flip the polaroid "${memory.title}" to read its story`}
          aria-hidden={flipped}
          inert={flipped}
          className={[
            'flip-face absolute inset-0 flex flex-col rounded-[0.3rem] bg-white p-2.5 pb-0 text-left shadow-lift',
            flipped ? 'pointer-events-none' : '',
          ].join(' ')}
        >
          <span className="tape" aria-hidden="true" />
          <span className="relative block h-[70%] overflow-hidden rounded-[0.2rem]">
            <MemoryPhoto memory={memory} />
          </span>
          <span className="flex flex-1 flex-col items-center justify-center px-1 text-center">
            <span className="font-hand text-xl leading-none text-plum sm:text-2xl">
              {memory.caption}
            </span>
            {memory.date ? (
              <span className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-plum-soft/70">
                {memory.date}
              </span>
            ) : null}
            {/* Flip hint icon — bottom-right of polaroid border */}
            <span className="absolute bottom-2 right-2 flex size-6 items-center justify-center rounded-full bg-plum-soft/10 text-plum-soft/50" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.5 4.5C9.5 2.8 7.6 1.8 5.5 2.1C3.2 2.4 1.5 4.3 1.5 6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                <path d="M8.5 4.5L10.5 4.5L10.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </span>
        </button>

        {/* Back — the story */}
        <div
          aria-hidden={!flipped}
          inert={!flipped}
          className={[
            'flip-face flip-face-back absolute inset-0 flex flex-col justify-between rounded-[0.3rem] bg-white p-4 shadow-lift sm:p-5',
            flipped ? '' : 'pointer-events-none',
          ].join(' ')}
        >
          <div className="flex flex-col gap-2.5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blush/60 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-rose-deep">
              <Heart size={10} fill="currentColor" strokeWidth={0} />
              {memory.title}
            </span>
            <p className="font-hand text-[0.98rem] leading-snug text-plum/90 sm:text-[1.35rem]">
              {memory.story}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-plum-soft">
              <CalendarHeart size={13} />
              {memory.date}
            </span>
            <span className="flex items-center gap-1.5">
              <button
                ref={backFlipRef}
                type="button"
                onClick={() => {
                  playSoundEffect('slide')
                  setFlipped(false)
                }}
                aria-label="Flip back to the photo"
                className="flex size-9 items-center justify-center rounded-full bg-blush/50 text-rose-deep transition hover:bg-blush"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundEffect('slide')
                  onOpen()
                }}
                aria-label={`Open "${memory.title}" full screen`}
                className="flex size-9 items-center justify-center rounded-full bg-rose text-white shadow-soft transition hover:bg-rose-deep"
              >
                <Maximize2 size={15} />
              </button>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function Memories({ showHeading = true }: { showHeading?: boolean }) {
  const [active, setActive] = useState<Memory | null>(null)
  const [page, setPage] = useState(0)
  const pageCount = Math.ceil(memories.length / MEMORIES_PER_PAGE)
  const visibleMemories = memories.slice(
    page * MEMORIES_PER_PAGE,
    (page + 1) * MEMORIES_PER_PAGE,
  )

  return (
    <div className="desktop-fit-stack mx-auto flex w-full max-w-5xl flex-col gap-8 py-4">
      {showHeading ? (
        <SectionHeading
          eyebrow={birthday.memories.eyebrow}
          title={birthday.memories.title}
          subtitle={birthday.memories.subtitle}
        />
      ) : null}

      <div className="desktop-fit-grid grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {visibleMemories.map((memory, index) => (
          <MemoryCard
            key={memory.id}
            memory={memory}
            index={page * MEMORIES_PER_PAGE + index}
            isActive={active?.id === memory.id}
            onOpen={() => setActive(memory)}
          />
        ))}
      </div>

      {pageCount > 1 ? (
        <nav
          aria-label="Memory pages"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => {
              playSoundEffect('slide')
              setPage((current) => Math.max(0, current - 1))
            }}
            disabled={page === 0}
            aria-label="Previous memory page"
            className="grid size-10 place-items-center rounded-full text-rose-deep transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft size={18} />
          </button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => {
                playSoundEffect('slide')
                setPage(index)
              }}
              aria-label={`Memory page ${index + 1}`}
              aria-current={page === index ? 'page' : undefined}
              className={[
                'grid size-10 place-items-center rounded-full text-sm font-semibold transition',
                page === index
                  ? 'bg-rose text-white shadow-soft'
                  : 'text-plum-soft hover:bg-blush hover:text-rose-deep',
              ].join(' ')}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              playSoundEffect('slide')
              setPage((current) => Math.min(pageCount - 1, current + 1))
            }}
            disabled={page === pageCount - 1}
            className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold text-rose-deep transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-35"
          >
            Next <ChevronRight size={17} />
          </button>
        </nav>
      ) : null}

      <p className="desktop-fit-hint inline-flex items-center justify-center gap-1.5 text-center text-xs text-plum-soft/70">
        <Sparkles size={13} className="text-rose" />
        {birthday.memories.placeholderHint}
      </p>

      <Modal
        open={active !== null}
        onClose={() => setActive(null)}
        title={active?.title ?? 'Memory'}
      >
        <AnimatePresence mode="wait">
          {active ? (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="flex flex-col gap-4"
            >
              <div className="overflow-hidden rounded-3xl">
                <div className="h-64 w-full sm:h-72">
                  <MemoryPhoto memory={active} />
                </div>
              </div>
              <div className="flex flex-col gap-2 px-1 pb-2">
                {active.date ? (
                  <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blush/60 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-rose-deep">
                    <CalendarHeart size={11} />
                    {active.date}
                  </p>
                ) : null}
                <h3 className="font-display text-2xl text-plum">{active.title}</h3>
                <p className="text-sm leading-relaxed text-plum-soft">{active.story}</p>
                <p className="pt-1 font-hand text-2xl text-rose-deep">{active.caption}</p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </Modal>
    </div>
  )
}
