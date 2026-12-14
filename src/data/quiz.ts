export interface QuizOption {
  id: string
  text: string
  correct: boolean
}

export interface QuizQuestion {
  id: string
  emoji: string
  question: string
  options: QuizOption[]
}

export const quiz: QuizQuestion[] = [
  {
    id: 'where-we-met',
    emoji: '🌷',
    question: 'WHERE DID YOU FIRST MEET XAIAN?',
    options: [
      { id: 'school', text: 'School', correct: true },
      { id: 'kanal', text: 'Kanal', correct: false },
      { id: 'sabungan', text: 'Sabungan', correct: false },
      { id: 'computeran', text: 'Computeran', correct: false },
    ],
  },
  {
    id: 'first-meal',
    emoji: '🍽️',
    question: 'WHEN DID WE FIRST EAT TOGETHER?',
    options: [
      { id: 'yamashita', text: 'Yamashita', correct: false },
      { id: 'samgyup', text: 'Samgyup', correct: false },
      { id: 'carrederia', text: 'Carrederia', correct: false },
      { id: '495-kitchen', text: '495 Kitchen', correct: true },
    ],
  },
]
