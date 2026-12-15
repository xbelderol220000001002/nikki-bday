import { Heart, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SectionHeading } from '../components/ui/SectionHeading'
import { birthday } from '../data/birthday'
import { reasons, type Reason } from '../data/reasons'
import { playSoundEffect } from '../hooks/useSoundEffects'

const TONES = [
  'from-blush/90 via-white to-peach/80',
  'from-peach/80 via-white to-blush/80',
  'from-lilac/80 via-white to-blush/70',
  'from-mint/80 via-white to-lilac/70',
]

function MessageModal({ reason, onClose }: { reason: Reason; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })

    // Prevent body scroll while modal is open
    document.body.style.overflow = 'hidden'

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  // Portal to document.body so CSS transforms on parents don't break fixed positioning
  return createPortal(
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ height: '100dvh' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-plum/30 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={reason.title}
        className="relative z-10 w-full max-w-md rounded-[1.8rem] border border-white/80 bg-white/95 p-6 shadow-lift"
        initial={{ scale: 0.92, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 16 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        {/* Close button */}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close message"
          className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full bg-blush/60 text-rose-deep transition hover:bg-blush"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="mb-4 flex items-center gap-2 pr-10">
          <span className="text-2xl" aria-hidden="true">
            {reason.emoji}
          </span>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-rose-deep">
            {reason.title}
          </p>
        </div>

        {/* Message body */}
        <div className="max-h-[60dvh] space-y-3 overflow-y-auto text-[0.95rem] leading-relaxed text-plum/90 sm:text-[1rem]">
          {reason.message.split('\n\n').map((para, i) => (
            <p key={i}>
              {para.split('\n').map((line, j, arr) => (
                <span key={j}>
                  {line}
                  {j < arr.length - 1 && <br />}
                </span>
              ))}
            </p>
          ))}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

function ReasonCard({
  reason,
  index,
  onOpen,
}: {
  reason: Reason
  index: number
  onOpen: () => void
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.button
      type="button"
      onClick={() => {
        playSoundEffect('slide')
        onOpen()
      }}
      aria-label={`Open message: ${reason.title}`}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.07, 0.45), duration: 0.5 }}
      className={[
        'relative flex h-44 w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-[1.6rem] border border-white/80 bg-linear-to-br p-4 text-center shadow-soft transition-shadow hover:shadow-lift sm:h-52',
        TONES[index % TONES.length],
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className="absolute right-3 top-2 font-display text-4xl text-white/70"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <Heart
        aria-hidden="true"
        size={14}
        className="absolute left-3 top-3 text-rose/70"
        fill="currentColor"
        strokeWidth={0}
      />
      <span className="font-display text-lg leading-tight text-plum">{reason.title}</span>
      <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-plum-soft/80">
        tap to open
      </span>
    </motion.button>
  )
}

export function Reasons({ showHeading = true }: { showHeading?: boolean }) {
  const [openReason, setOpenReason] = useState<Reason | null>(null)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 py-4">
      {showHeading ? (
        <SectionHeading
          eyebrow={birthday.reasons.eyebrow}
          title={birthday.reasons.title}
          subtitle={birthday.reasons.subtitle}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {reasons.map((reason, index) => (
          <ReasonCard
            key={reason.id}
            reason={reason}
            index={index}
            onOpen={() => setOpenReason(reason)}
          />
        ))}
      </div>

      <AnimatePresence>
        {openReason && (
          <MessageModal reason={openReason} onClose={() => setOpenReason(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
