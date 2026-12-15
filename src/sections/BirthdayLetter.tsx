import { MailOpen } from 'lucide-react'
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

      {/* Card/Note Image */}
      <motion.div
        ref={envelopeRef}
        animate={opened ? { scale: 0.94, opacity: 0.9 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-3 w-full max-w-lg"
      >
        <motion.button
          type="button"
          onClick={open}
          disabled={opened}
          aria-label={`${birthday.letter.openHint} — open the birthday letter`}
          whileHover={opened || reduceMotion ? undefined : { scale: 1.02 }}
          whileTap={opened || reduceMotion ? undefined : { scale: 0.98 }}
          className="relative w-full cursor-pointer overflow-hidden rounded-3xl shadow-lift transition-transform disabled:cursor-default"
        >
          <img
            src="https://i.imgur.com/0wlVJqS.png"
            alt="A birthday note card with 'The real gift is you' message"
            className="h-auto w-full"
          />
        </motion.button>

        {!opened ? (
          <p className="mt-4 text-center font-hand text-xl text-plum-soft">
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
