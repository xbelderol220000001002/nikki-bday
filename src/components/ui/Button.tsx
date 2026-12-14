import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react'

type Variant = 'primary' | 'soft' | 'ghost'
type Size = 'md' | 'lg'

export type ButtonProps = HTMLMotionProps<'button'> & {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-linear-to-br from-[#bd4468] to-[#8f2f52] text-white shadow-soft hover:shadow-lift',
  soft: 'border border-blush bg-white/85 text-rose-deep shadow-soft hover:bg-white hover:shadow-lift',
  ghost: 'text-plum-soft hover:bg-white/60 hover:text-rose-deep',
}

const SIZES: Record<Size, string> = {
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.button
      type="button"
      whileHover={reduceMotion ? undefined : { y: -2, scale: 1.02 }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={[
        'inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-wide',
        'transition-colors duration-300 disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </motion.button>
  )
}
