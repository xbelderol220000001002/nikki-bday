import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { videos, type VideoItem } from '../data/videos'

const VIDEOS_PER_PAGE = 8

/* ─── Video Modal ─────────────────────────────────────────────────── */
function VideoModal({ video, onClose }: { video: VideoItem; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })

    // Lock body scroll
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

  // Shorts: portrait 9:16 — regular: landscape 16:9
  const isShort = video.isShort
  const maxWidth = isShort ? 'max-w-[280px]' : 'max-w-[560px]'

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
        className="absolute inset-0 bg-plum/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        className={`relative z-10 w-full ${maxWidth}`}
      >
        {/* Close button */}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute -right-3 -top-3 z-20 flex size-9 items-center justify-center rounded-full bg-white text-plum shadow-lift transition hover:bg-blush hover:text-rose-deep"
        >
          <X size={16} />
        </button>

        {/* Video container */}
        <div className="overflow-hidden rounded-[1.6rem] bg-black shadow-lift">
          {isShort ? (
            /* 9:16 portrait */
            <div className="relative w-full bg-black" style={{ paddingBottom: '177.78%' }}>
              <iframe
                key={video.id}
                src={video.src}
                title={video.title}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                sandbox="allow-same-origin allow-scripts allow-presentation allow-forms"
                allowFullScreen
                width="315"
                height="560"
                frameBorder="0"
                scrolling="no"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 0,
                }}
              />
            </div>
          ) : (
            /* 16:9 landscape */
            <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
              <iframe
                key={video.id}
                src={video.src}
                title={video.title}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                sandbox="allow-same-origin allow-scripts allow-presentation allow-forms"
                allowFullScreen
                width="560"
                height="315"
                frameBorder="0"
                scrolling="no"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 0,
                }}
              />
            </div>
          )}
        </div>

        <p className="mt-3 text-center font-display text-sm text-white/80 drop-shadow">
          {video.title}
        </p>
      </div>
    </motion.div>,
    document.body,
  )
}

/* ─── Video Card ──────────────────────────────────────────────────── */
function VideoCard({
  video,
  index,
  onOpen,
}: {
  video: VideoItem
  index: number
  onOpen: () => void
}) {
  const reduceMotion = useReducedMotion()
  const [imgError, setImgError] = useState(false)

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Play ${video.title}`}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.45 }}
      className="group relative overflow-hidden rounded-2xl border border-white/70 bg-black shadow-soft transition-transform duration-200 hover:scale-[1.03] hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
    >
      <div className="relative aspect-[9/16] w-full overflow-hidden">
        {!imgError ? (
          <img
            src={video.thumb}
            alt={video.title}
            onError={() => setImgError(true)}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="size-full bg-blush/40" />
        )}

        <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/35">
          <span className="grid size-12 place-items-center rounded-full bg-white/90 text-rose-deep shadow-lift transition-transform group-hover:scale-110">
            <Play size={20} fill="currentColor" className="translate-x-0.5" />
          </span>
        </div>

        <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[0.65rem] font-semibold text-white/90 backdrop-blur-sm">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
    </motion.button>
  )
}

/* ─── Videos Section ──────────────────────────────────────────────── */
export function Videos({ onVideoPlay }: { onVideoPlay: () => void }) {
  const [page, setPage] = useState(0)
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null)
  const sectionRef = useRef<HTMLDivElement>(null)
  const pageCount = Math.ceil(videos.length / VIDEOS_PER_PAGE)
  const visibleVideos = videos.slice(page * VIDEOS_PER_PAGE, (page + 1) * VIDEOS_PER_PAGE)

  // Scroll to top of video section when page changes
  useEffect(() => {
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [page])

  function handleOpen(video: VideoItem) {
    setActiveVideo(video)
    onVideoPlay()
  }

  function handlePageChange(newPage: number) {
    setPage(newPage)
  }

  return (
    <div ref={sectionRef} className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-8">
        {visibleVideos.map((video, index) => (
          <VideoCard
            key={video.id}
            video={video}
            index={index}
            onOpen={() => handleOpen(video)}
          />
        ))}
      </div>

      {pageCount > 1 && (
        <nav aria-label="Video pages" className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => handlePageChange(Math.max(0, page - 1))}
            disabled={page === 0}
            aria-label="Previous page"
            className="grid size-9 place-items-center rounded-full text-rose-deep transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={17} />
          </button>
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handlePageChange(i)}
              aria-current={page === i ? 'page' : undefined}
              className={[
                'grid size-9 place-items-center rounded-full text-sm font-semibold transition',
                page === i
                  ? 'bg-rose text-white shadow-soft'
                  : 'text-plum-soft hover:bg-blush hover:text-rose-deep',
              ].join(' ')}
            >
              {i + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handlePageChange(Math.min(pageCount - 1, page + 1))}
            disabled={page === pageCount - 1}
            aria-label="Next page"
            className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-sm font-semibold text-rose-deep transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-30"
          >
            Next <ChevronRight size={16} />
          </button>
        </nav>
      )}

      <AnimatePresence>
        {activeVideo && (
          <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
