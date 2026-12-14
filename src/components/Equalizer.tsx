interface EqualizerProps {
  className?: string
}

/** Tiny animated equalizer. Inherits its colour from `currentColor`. */
export function Equalizer({ className = '' }: EqualizerProps) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-4 items-end gap-0.5 text-current ${className}`}
    >
      {[0, 0.18, 0.36].map((delay) => (
        <span
          key={delay}
          className="w-0.75 origin-bottom animate-eq rounded-full bg-current"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  )
}
