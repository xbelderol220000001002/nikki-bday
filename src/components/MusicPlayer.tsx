import { AlertCircle, Music2, Pause } from 'lucide-react'
import { birthday } from '../data/birthday'
import type { AudioStatus } from '../hooks/useAudio'
import { Equalizer } from './Equalizer'

interface MusicPlayerProps {
  status: AudioStatus
  started: boolean
  error: string | null
  compact?: boolean
  onToggle: () => void
}

/** Compact play/pause control that stays available on every section. */
export function MusicPlayer({
  status,
  started,
  error,
  compact = false,
  onToggle,
}: MusicPlayerProps) {
  const isPlaying = status === 'playing'
  const label = isPlaying
    ? `Pause ${birthday.music.title}`
    : started
      ? `Resume ${birthday.music.title}`
      : `Play ${birthday.music.title}`
  const description = isPlaying
    ? birthday.music.playingLabel
    : error
      ? 'Our song needs another try'
      : started
        ? birthday.music.pausedLabel
        : birthday.music.idleLabel

  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        aria-pressed={isPlaying}
        title={`${label} — ${description}`}
        data-music-status={status}
        className={[
          `group relative flex ${compact ? 'size-9' : 'size-11'} items-center justify-center gap-1 rounded-full border bg-white/85 shadow-soft transition hover:bg-white hover:shadow-lift active:scale-95`,
          error ? 'border-rose/70 text-rose-deep' : 'border-blush text-rose-deep',
        ].join(' ')}
      >
        {isPlaying ? (
          <>
            <Pause
              size={16}
              strokeWidth={2.2}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            />
            <Equalizer className="absolute bottom-1 right-1 scale-75 origin-bottom-right" />
          </>
        ) : error ? (
          <AlertCircle size={19} strokeWidth={2} />
        ) : (
          <Music2 size={18} strokeWidth={2} />
        )}
      </button>

      <div className={compact ? 'hidden' : 'hidden min-w-0 max-w-56 leading-tight sm:block'}>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-plum-soft">
          {isPlaying ? 'Now playing' : error ? 'Music' : started ? 'Paused' : 'Music'}
        </p>
        <p className="truncate font-hand text-lg text-rose-deep">{birthday.music.title}</p>
      </div>

      <span role="status" className="sr-only">
        {error ?? (isPlaying ? description : '')}
      </span>
    </div>
  )
}
