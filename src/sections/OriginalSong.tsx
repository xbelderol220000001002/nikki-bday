import { Pause, Play, Volume2 } from 'lucide-react'
import { originalSong } from '../data/originalSong'
import type { AudioController } from '../hooks/useAudio'

interface OriginalSongProps {
  audio: AudioController
  onPlay: () => void
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function OriginalSong({ audio, onPlay }: OriginalSongProps) {
  const togglePlayback = () => {
    if (audio.isPlaying) {
      audio.pause()
    } else {
      onPlay()
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
      <section className="flex flex-col gap-4 rounded-3xl border border-white/80 bg-white/75 p-4 shadow-soft backdrop-blur-sm sm:p-5">
        <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-linear-to-br from-blush via-peach to-lilac shadow-lift">
          <img
            src="/images/memories/PICTURES/sagittarius.png"
            alt="Sagittarius artwork for Nikki's song"
            className="absolute inset-0 size-full object-contain object-bottom"
          />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-plum/80 via-plum/30 to-transparent px-4 pb-4 pt-12 text-white">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/75">
              A song for Nikki
            </p>
            <h3 className="mt-1 truncate font-display text-2xl">{originalSong.title}</h3>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-xl text-plum">{originalSong.title}</p>
            <p className="truncate text-sm text-plum-soft">{originalSong.artist}</p>
          </div>
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={audio.isPlaying ? 'Pause song' : 'Play song'}
            aria-pressed={audio.isPlaying}
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-rose text-white shadow-lift transition hover:scale-105 hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
          >
            {audio.isPlaying ? (
              <Pause size={23} fill="currentColor" />
            ) : (
              <Play size={23} fill="currentColor" className="translate-x-0.5" />
            )}
          </button>
        </div>

        {audio.error ? (
          <p role="alert" className="text-sm text-rose-deep">
            {audio.error}
          </p>
        ) : null}

        <div className="flex items-center gap-2 text-xs tabular-nums text-plum-soft">
          <span>{formatTime(audio.currentTime)}</span>
          <input
            type="range"
            min="0"
            max={Math.max(audio.duration, 1)}
            step="0.1"
            value={Math.min(audio.currentTime, audio.duration || 0)}
            onChange={(event) => audio.seek(Number(event.currentTarget.value))}
            disabled={!audio.duration}
            aria-label="Seek song position"
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-rose disabled:cursor-not-allowed"
          />
          <span>{audio.duration ? formatTime(audio.duration) : '--:--'}</span>
        </div>

        <label className="flex items-center gap-2 text-xs text-plum-soft">
          <Volume2 size={15} className="shrink-0" />
          <span className="sr-only">Song volume</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={audio.volume}
            onChange={(event) => audio.setVolume(Number(event.currentTarget.value))}
            aria-label="Song volume"
            className="h-1.5 w-28 cursor-pointer accent-rose"
          />
        </label>
      </section>

      <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/75 shadow-soft backdrop-blur-sm">
        <header className="flex items-center justify-between gap-3 border-b border-blush/70 px-4 py-3 sm:px-5">
          <div>
            <h3 className="font-display text-xl text-plum">Lyrics</h3>
            <p className="text-xs text-plum-soft">{originalSong.artist}</p>
          </div>
          <span className="size-2 rounded-full bg-rose" aria-hidden="true" />
        </header>
        <div
          className="max-h-[42svh] overflow-y-auto px-4 py-4 sm:px-5 md:max-h-[52svh]"
          aria-label="Scrollable song lyrics"
        >
          <div className="flex flex-col gap-5">
            {originalSong.lyrics.map((verse) => (
              <section key={verse.section}>
                <h4 className="mb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-rose-deep">
                  {verse.section}
                </h4>
                <div className="flex flex-col gap-1 font-hand text-lg leading-snug text-plum/90 sm:text-xl">
                  {verse.lines.map((line, index) => (
                    <p key={`${verse.section}-${index}`}>{line}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}