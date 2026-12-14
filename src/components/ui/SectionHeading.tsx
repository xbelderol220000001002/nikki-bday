import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

interface SectionHeadingProps {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  align?: 'center' | 'left'
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
}: SectionHeadingProps) {
  const alignment =
    align === 'center' ? 'items-center text-center' : 'items-start text-left'

  return (
    <header className={`flex flex-col gap-3 ${alignment}`}>
      {eyebrow ? (
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-blush bg-white/70 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-rose-deep">
            <span className="size-1.5 rounded-full bg-rose" />
            {eyebrow}
          </span>
        </Reveal>
      ) : null}

      <Reveal delay={0.05}>
        <h2 className="font-display text-3xl leading-tight text-plum text-balance text-shadow-soft sm:text-4xl md:text-[2.9rem]">
          {title}
        </h2>
      </Reveal>

      {subtitle ? (
        <Reveal delay={0.12}>
          <p className="max-w-xl text-sm leading-relaxed text-plum-soft sm:text-base">
            {subtitle}
          </p>
        </Reveal>
      ) : null}
    </header>
  )
}
