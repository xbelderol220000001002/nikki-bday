import { Heart, MailOpen } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'
import { useConfetti } from '../components/confetti-context'
import { TypingText } from '../components/TypingText'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { birthday } from '../data/birthday'
import { playSoundEffect } from '../hooks/useSoundEffects'

export function BirthdayLetter() {
  const [opened, setOpened] = useState(false)
  const { burstFromElement } = useConfetti()
  const reduceMotion = useReducedMotion()
  const envelopeRef = useRef<HTMLDivElement>(null)

  const open = () => {
    if (opened) return
    playSoundEffect('slide')
    setOpened(true)
    window.setTimeout(
      () => burstFromElement(envelopeRef.current, { count: 55, power: 0.9 }),
      420,
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 py-4">
      <SectionHeading
        eyebrow={birthday.letter.eyebrow}
        title={birthday.letter.title}
        subtitle={opened ? undefined : birthday.letter.subtitle}
      />

      {/* Envelope */}
      <motion.div
        ref={envelopeRef}
        animate={opened ? { scale: 0.94, opacity: 0.9 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="envelope relative mt-3 h-52 w-full max-w-104 sm:h-60"
      >
        {/* Letter peeking out */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-5 top-3 z-10 h-[88%] rounded-t-lg bg-ivory shadow-soft"
          animate={opened ? { y: '-58%' } : { y: '12%' }}
          transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="paper-lines mx-4 mt-5 h-full rounded-sm opacity-70" />
        </motion.div>

        <div className="envelope-back absolute inset-0 z-0 rounded-2xl" />
        <div className="envelope-liner absolute inset-x-0 top-0 z-1 h-[62%] rounded-t-2xl" />
        <div className="envelope-front absolute inset-0 z-20 rounded-2xl" />

        {/* Flap */}
        <motion.div
          aria-hidden="true"
          className="envelope-flap absolute inset-x-0 top-0 z-30 h-[60%] rounded-t-2xl"
          animate={opened ? { rotateX: 170, opacity: 0 } : { rotateX: 0, opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.34, 1.2, 0.64, 1] }}
          style={{ transformPerspective: 900 }}
        />

        {/* Wax seal / open button */}
        <AnimatePresence>
          {!opened ? (
            <motion.button
              key="seal"
              type="button"
              onClick={open}
              aria-label={`${birthday.letter.openHint} — open the birthday letter`}
              initial={false}
              exit={reduceMotion ? undefined : { scale: 0, opacity: 0, rotate: -40 }}
              whileHover={reduceMotion ? undefined : { scale: 1.08 }}
              whileTap={reduceMotion ? undefined : { scale: 0.94 }}
              animate={reduceMotion ? undefined : { scale: [1, 1.05, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-1/2 top-[54%] z-40 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-linear-to-br from-rose-deep to-[#8f2f52] text-white shadow-lift ring-4 ring-white/50"
            >
              <Heart size={24} fill="currentColor" strokeWidth={0} />
              <span className="absolute -inset-2 -z-10 rounded-full bg-white/40 blur-md" />
            </motion.button>
          ) : null}
        </AnimatePresence>

        {!opened ? (
          <p className="absolute inset-x-0 -bottom-9 text-center font-hand text-xl text-plum-soft">
            {birthday.letter.openHint}
          </p>
        ) : null}
      </motion.div>

      {/* The letter itself */}
      <AnimatePresence>
        {opened ? (
          <motion.article
            key="letter"
            initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 130, damping: 20, delay: 0.35 }}
            className="relative w-full overflow-hidden rounded-4xl border border-blush/80 bg-ivory/95 p-6 text-left shadow-lift sm:p-10"
            aria-label="Birthday letter"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-blush via-rose to-peach"
            />

            <div className="mb-6 flex items-start justify-between gap-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-blush/50 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-rose-deep">
                <MailOpen size={12} />
                For {birthday.name}
              </span>
              {birthday.birthdayLabel ? (
                <span className="font-hand text-lg text-plum-soft">
                  {birthday.birthdayLabel}
                </span>
              ) : null}
            </div>

            <p className="font-hand text-3xl text-rose-deep sm:text-4xl">
              <TypingText text={birthday.letter.greeting} speed={42} />
            </p>

            <div className="mt-4 flex flex-col gap-4">
              {birthday.letter.paragraphs.map((paragraph, index) => (
                <Reveal key={index} delay={0.55 + index * 0.28} y={14}>
                  <p className="text-[0.95rem] leading-relaxed text-plum/90 sm:text-base">
                    {paragraph}
                  </p>
                </Reveal>
              ))}
              <Reveal delay={0.55 + birthday.letter.paragraphs.length * 0.28} y={14}>
                <p className="text-[0.95rem] leading-relaxed text-plum/90 sm:text-base">
                  <strong>{birthday.letter.closingEmphasis}</strong>
                  {birthday.letter.closingText}
                </p>
              </Reveal>
            </div>

            <Reveal
              delay={0.6 + (birthday.letter.paragraphs.length + 1) * 0.28}
              className="mt-7"
            >
              <div className="flex flex-col items-end gap-1 border-t border-blush/70 pt-5">
                <p className="text-xs uppercase tracking-[0.2em] text-plum-soft">
                  {birthday.letter.signature}
                </p>
                <p className="font-hand text-3xl text-rose-deep">
                  {birthday.letter.signOff}
                </p>
              </div>
            </Reveal>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 -right-4 font-hand text-8xl text-rose/10"
            >
              ♡
            </span>
          </motion.article>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
