interface NavigationProps {
  stage: number
  total: number
  canPrev: boolean
  canNext: boolean
  nextLabel?: string
  onPrev: () => void
  onNext: () => void
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Navigation(_props: NavigationProps) {
  return null
}
