type SoundEffect =
  | 'wrong'
  | 'correct'
  | 'slide'
  | 'reorder'
  | 'candle'
  | 'puzzle'
  | 'celebration'
  | 'transition'

interface Tone {
  frequency: number
  endFrequency?: number
  start: number
  duration: number
  volume: number
  type?: OscillatorType
}

let audioContext: AudioContext | null = null

const TONES: Record<Exclude<SoundEffect, 'candle'>, Tone[]> = {
  wrong: [{ frequency: 330, endFrequency: 245, start: 0, duration: 0.18, volume: 0.13 }],
  correct: [
    { frequency: 523, start: 0, duration: 0.12, volume: 0.14 },
    { frequency: 659, start: 0.09, duration: 0.14, volume: 0.14 },
    { frequency: 784, start: 0.18, duration: 0.2, volume: 0.15 },
  ],
  slide: [
    {
      frequency: 780,
      endFrequency: 360,
      start: 0,
      duration: 0.13,
      volume: 0.1,
      type: 'triangle',
    },
  ],
  reorder: [
    { frequency: 480, endFrequency: 620, start: 0, duration: 0.08, volume: 0.11 },
  ],
  puzzle: [{ frequency: 660, endFrequency: 880, start: 0, duration: 0.15, volume: 0.13 }],
  celebration: [
    { frequency: 523, start: 0, duration: 0.22, volume: 0.14 },
    { frequency: 659, start: 0.11, duration: 0.22, volume: 0.14 },
    { frequency: 784, start: 0.22, duration: 0.22, volume: 0.14 },
    { frequency: 1047, start: 0.33, duration: 0.36, volume: 0.15 },
  ],
  transition: [
    { frequency: 587, start: 0, duration: 0.1, volume: 0.11 },
    { frequency: 784, start: 0.08, duration: 0.14, volume: 0.12 },
  ],
}

function playTone(context: AudioContext, tone: Tone) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const startAt = context.currentTime + tone.start
  const endAt = startAt + tone.duration

  oscillator.type = tone.type ?? 'sine'
  oscillator.frequency.setValueAtTime(tone.frequency, startAt)
  if (tone.endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, endAt)
  }
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.exponentialRampToValueAtTime(tone.volume, startAt + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(startAt)
  oscillator.stop(endAt)
}

function playCandlePuff(context: AudioContext) {
  const sampleCount = Math.floor(context.sampleRate * 0.11)
  const buffer = context.createBuffer(1, sampleCount, context.sampleRate)
  const channel = buffer.getChannelData(0)
  for (let index = 0; index < sampleCount; index += 1) {
    channel[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount)
  }

  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  const startAt = context.currentTime
  const endAt = startAt + 0.11

  source.buffer = buffer
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1100, startAt)
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.exponentialRampToValueAtTime(0.18, startAt + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(context.destination)
  source.start(startAt)
  source.stop(endAt)
}

function playSwoosh(context: AudioContext) {
  const sampleCount = Math.floor(context.sampleRate * 0.24)
  const buffer = context.createBuffer(1, sampleCount, context.sampleRate)
  const channel = buffer.getChannelData(0)
  for (let index = 0; index < sampleCount; index += 1) {
    channel[index] = (Math.random() * 2 - 1) * (1 - index / sampleCount)
  }

  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  const startAt = context.currentTime
  const endAt = startAt + 0.24

  source.buffer = buffer
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(2200, startAt)
  filter.frequency.exponentialRampToValueAtTime(420, endAt)
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.exponentialRampToValueAtTime(0.12, startAt + 0.035)
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(context.destination)
  source.start(startAt)
  source.stop(endAt)
}

function scheduleEffect(context: AudioContext, effect: SoundEffect) {
  if (effect === 'candle') {
    playCandlePuff(context)
    return
  }
  if (effect === 'slide') {
    playSwoosh(context)
    return
  }
  TONES[effect].forEach((tone) => playTone(context, tone))
}

export function playSoundEffect(effect: SoundEffect) {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return

  try {
    audioContext ??= new window.AudioContext()
    const context = audioContext
    if (context.state === 'suspended') {
      void context
        .resume()
        .then(() => scheduleEffect(context, effect))
        .catch((error: unknown) => {
          console.warn('Could not play a sound effect.', error)
        })
      return
    }

    scheduleEffect(context, effect)
  } catch (error) {
    console.warn('Could not play a sound effect.', error)
  }
}
