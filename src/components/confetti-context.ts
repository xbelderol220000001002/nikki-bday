import { createContext, useContext } from 'react'

export interface BurstOptions {
  /** 0–1 horizontal position of the burst. */
  x?: number
  /** 0–1 vertical position of the burst. */
  y?: number
  count?: number
  /** 0.6 (gentle) – 1.6 (explosion). */
  power?: number
  colors?: string[]
}

export interface ConfettiApi {
  burst: (options?: BurstOptions) => void
  burstFromElement: (
    element: Element | null,
    options?: Omit<BurstOptions, 'x' | 'y'>,
  ) => void
}

export const CONFETTI_COLORS = [
  '#ef7099',
  '#ffc9d6',
  '#b7446b',
  '#e9dcff',
  '#ffe7d5',
  '#ffd166',
  '#ddf3e9',
  '#ffffff',
]

export const ConfettiContext = createContext<ConfettiApi | null>(null)

export function useConfetti(): ConfettiApi {
  const api = useContext(ConfettiContext)
  if (!api) throw new Error('useConfetti must be used inside <ConfettiProvider>')
  return api
}
