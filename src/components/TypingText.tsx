import { useEffect, useRef, useState } from 'react'

interface TypingTextProps {
  text: string
  /** ms per character */
  speed?: number
  /** Instantly show the full text (used by "skip" controls). */
  complete?: boolean
  className?: string
  onComplete?: () => void
}

/** Lightweight typewriter with an optional skip + completion callback. */
export function TypingText({
  text,
  speed = 45,
  complete = false,
  className,
  onComplete,
}: TypingTextProps) {
  const [count, setCount] = useState(0)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (complete) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the skip prop
      setCount(text.length)
      return
    }
    setCount(0)
    const id = window.setInterval(() => {
      setCount((current) => (current >= text.length ? current : current + 1))
    }, speed)
    return () => window.clearInterval(id)
  }, [text, speed, complete])

  useEffect(() => {
    if (text.length > 0 && count >= text.length) onCompleteRef.current?.()
  }, [count, text.length])

  const done = count >= text.length

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      {!done ? (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-[0.15em] animate-pulse rounded-full bg-rose-deep"
        />
      ) : null}
    </span>
  )
}
