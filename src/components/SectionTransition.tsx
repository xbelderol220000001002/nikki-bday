import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

interface SectionTransitionProps {
  children: ReactNode
  /** 1 = moving forward, -1 = moving back. */
  direction: number
}

export function SectionTransition({ children, direction }: SectionTransitionProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return <div className="w-full">{children}</div>
  }

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, x: direction * 46, filter: 'blur(8px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: direction * -38, filter: 'blur(8px)' }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
