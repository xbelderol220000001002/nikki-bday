import { useCallback, useEffect, useRef, useState } from 'react'

export type AudioStatus = 'idle' | 'playing' | 'paused' | 'error'

interface UseAudioOptions {
  /** Local audio file, e.g. '/music/background-music.mp3'. */
  src: string
  volume?: number
  loop?: boolean
}

export interface AudioController {
  status: AudioStatus
  isPlaying: boolean
  volume: number
  currentTime: number
  duration: number
  /** True once playback has actually started at least once. */
  started: boolean
  error: string | null
  play: () => Promise<boolean>
  pause: () => void
  reset: () => void
  toggle: () => void
  seek: (time: number) => void
  setVolume: (volume: number) => void
}

/**
 * Background music controller.
 *
 * - Never autoplays: `play()` must be called from a user gesture.
 * - Uses the promise returned by `HTMLAudioElement.play()` to decide
 *   whether playback really started. There is no synthesised fallback.
 * - Keeps a single audio element alive for the whole app, so navigating
 *   between sections does not restart the song.
 * - Surfaces a clear, retry-friendly error when the file is missing or
 *   the browser blocks playback.
 */
export function useAudio({ src, volume = 0.5, loop = true }: UseAudioOptions): AudioController {
  const [status, setStatus] = useState<AudioStatus>('idle')
  const [started, setStarted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentVolume, setCurrentVolume] = useState(() =>
    Math.min(1, Math.max(0, volume)),
  )
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current

    const audio = new Audio()
    audio.src = src
    audio.loop = loop
    audio.preload = 'auto'
    audio.volume = currentVolume

    audio.addEventListener('playing', () => {
      setStatus('playing')
      setStarted(true)
      setError(null)
    })

    audio.addEventListener('pause', () => {
      setStatus((current) => (current === 'error' ? current : 'paused'))
    })

    audio.addEventListener('error', () => {
      setStatus('error')
      setError(
        `I could not load "${src}". Make sure the file exists at public${src}, then try again.`,
      )
    })

    audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime))
    audio.addEventListener('loadedmetadata', () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    })
    audio.addEventListener('durationchange', () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    })
    audio.addEventListener('ended', () => setStatus('paused'))

    audioRef.current = audio
    return audio
  }, [src, currentVolume, loop])

  const play = useCallback(async () => {
    const audio = ensureAudio()
    setError(null)

    // A previous failure can leave the element in an error state; reloading
    // lets a retry pick up a file that has just been added.
    if (audio.error) audio.load()

    try {
      await audio.play()
      setStatus('playing')
      setStarted(true)
      return true
    } catch {
      setStatus('error')
      setError(
        `Our song could not start. Add the file at public${src} and press play again — your browser may also have blocked the first attempt.`,
      )
      return false
    }
  }, [ensureAudio, src])

  const pause = useCallback(() => {
    audioRef.current?.pause()
    setStatus((current) => (current === 'error' ? current : 'paused'))
  }, [])

  const reset = useCallback(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setStatus('idle')
    setStarted(false)
    setError(null)
    setCurrentTime(0)
  }, [])

  const toggle = useCallback(() => {
    if (status === 'playing') {
      pause()
    } else {
      void play()
    }
  }, [pause, play, status])

  const seek = useCallback((time: number) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration)) return
    const nextTime = Math.min(audio.duration, Math.max(0, time))
    audio.currentTime = nextTime
    setCurrentTime(nextTime)
  }, [])

  const setVolume = useCallback((nextVolume: number) => {
    const clampedVolume = Math.min(1, Math.max(0, nextVolume))
    setCurrentVolume(clampedVolume)
    if (audioRef.current) audioRef.current.volume = clampedVolume
  }, [])

  useEffect(() => {
    return () => {
      audioRef.current?.pause()
    }
  }, [])

  return {
    status,
    isPlaying: status === 'playing',
    volume: currentVolume,
    currentTime,
    duration,
    started,
    error,
    play,
    pause,
    reset,
    toggle,
    seek,
    setVolume,
  }
}
