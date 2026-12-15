export const hobbies = [
  { id: 'matulog', label: 'Pray/Simba Together' },
  { id: 'magkaon', label: 'Food Trip' },
  { id: 'video-games', label: 'Playing Video Games' },
  { id: 'deep-talks', label: 'Chika Chika (Deep Talks)' },
  { id: 'coffee-date', label: 'Coffee Date' },
] as const

export const challengeSettings = {
  candleCount: 23,
  puzzleGridSize: 2,
} as const

/**
 * Add hobby IDs in the correct rank order to make ranking round graded.
 * Keep null until Xaian supplies the real ranking; no order is assumed.
 */
export const correctHobbyRanking: readonly string[] | null = null

/** Supplied picture used by the final jigsaw puzzle. */
export const puzzleImagePath = '/images/memories/PICTURES/17.jpg'

/** Photo shown on the completion screen after all challenges are done. */
export const completionImagePath = '/images/memories/PICTURES/20.jpg'

/** Supplied cake illustration used beneath the birthday candles. */
export const cakeImagePath = '/music/cake.png'

export const wrongAnswerMessages = [
  'OH YOU FORGOT MEEEE!!! TRY AGAIN! HAHAHA',
  "AWWW, I'M SAD... YOU FORGOT AGAIN? 🥺",
  'NAURRR NIKKI! THINK AGAIN! YOU CAN DO IT!',
] as const
