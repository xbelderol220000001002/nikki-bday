interface ProgressIndicatorProps {
  stages: readonly string[]
  current: number
  /** Highest step the visitor has actually unlocked. */
  maxUnlocked: number
  compact?: boolean
  onSelect: (index: number) => void
}

export function ProgressIndicator({
  stages,
  current,
  maxUnlocked,
  compact = false,
  onSelect,
}: ProgressIndicatorProps) {
  return (
    <nav aria-label="Journey progress" className="flex items-center gap-3">
      <p
        className={compact ? 'hidden' : 'hidden shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-plum-soft md:block'}
      >
        <span className="text-rose-deep">0{current + 1}</span>
        <span className="mx-1 opacity-50">/</span>0{stages.length}
      </p>
      <ol className="flex flex-1 items-center gap-1.5">
        {stages.map((stage, index) => {
          const isCurrent = index === current
          const isDone = index < current
          const locked = index > maxUnlocked
          return (
            <li key={stage} className="flex-1">
              <button
                type="button"
                onClick={() => onSelect(index)}
                disabled={locked}
                aria-label={
                  locked
                    ? `Step ${index + 1}: ${stage} (locked)`
                    : `Step ${index + 1}: ${stage}`
                }
                aria-current={isCurrent ? 'step' : undefined}
                title={locked ? `${stage} — locked` : stage}
                className={[
                  'group block h-5 w-full py-1.5',
                  locked ? 'cursor-not-allowed' : 'cursor-pointer',
                ].join(' ')}
              >
                <span
                  className={[
                    'block h-1.5 w-full rounded-full transition-all duration-500',
                    isCurrent
                      ? 'bg-linear-to-r from-rose to-rose-deep shadow-[0_0_10px_rgb(239_112_153/0.5)]'
                      : isDone
                        ? 'bg-rose/60 group-hover:bg-rose'
                        : locked
                          ? 'bg-white/70 ring-1 ring-blush/60'
                          : 'bg-white/80 ring-1 ring-blush group-hover:bg-blush',
                  ].join(' ')}
                />
              </button>
            </li>
          )
        })}
      </ol>
      <p
        className={compact ? 'hidden' : 'hidden shrink-0 font-hand text-lg leading-none text-rose-deep md:block'}
      >
        {stages[current]}
      </p>
    </nav>
  )
}
