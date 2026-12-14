import { ChevronRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Button } from './ui/Button'

interface NavigationProps {
  stage: number
  total: number
  /** The previous stage always exists. */
  canPrev: boolean
  /** Only true when the next stage has already been unlocked. */
  canNext: boolean
  nextLabel?: string
  onPrev: () => void
  onNext: () => void
}

/**
 * Floating bottom navigation. Forward motion is only offered for stages
 * that are already unlocked, so the music gate and the challenge can never
 * be skipped. Hidden entirely when there is nowhere to go.
 * Appears only once the user has scrolled near the bottom of the page.
 */
export function Navigation({
  stage,
  total,
  canPrev,
  canNext,
  nextLabel,
  onPrev,
  onNext,
}: NavigationProps) {
  const [nearBottom, setNearBottom] = useState(false)

  useEffect(() => {
    function check() {
      const scrolled = window.scrollY + window.innerHeight
      const threshold = document.documentElement.scrollHeight - 120
      setNearBottom(scrolled >= threshold)
    }

    // Also show immediately if the page is too short to scroll
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check, { passive: true })
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  if (!canPrev && !canNext) return null

  return (
    <AnimatePresence>
      {nearBottom && (
        <motion.div
          key="nav"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/70 bg-ivory/85 p-1.5 shadow-lift backdrop-blur-md">


            {canNext ? (
              <Button
                size="md"
                onClick={onNext}
                aria-label={nextLabel ? `Next: ${nextLabel}` : 'Next section'}
                className="rounded-full"
              >
                <span className="max-w-44 truncate sm:max-w-none">
                  {nextLabel ?? 'Continue'}
                </span>
                <ChevronRight size={18} />
              </Button>
            ) : stage === total - 1 ? (
              <span className="px-4 py-2 text-sm font-semibold text-rose-deep">
                The end ♡
              </span>
            ) : null}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
