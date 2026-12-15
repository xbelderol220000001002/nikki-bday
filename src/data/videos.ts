/** All video clips hosted on YouTube, embedded via nocookie iframe. */
export interface VideoItem {
  id: string
  title: string
  /** YouTube embed URL */
  src: string
  /** YouTube thumbnail URL */
  thumb: string
  /** Whether this is a vertical Short */
  isShort: boolean
}

function ytId(url: string): string {
  const short = url.match(/shorts\/([^?&/]+)/)
  if (short) return short[1]
  const watch = url.match(/[?&]v=([^?&/]+)/)
  if (watch) return watch[1]
  return ''
}

const youtubeLinks = [
  'https://www.youtube.com/shorts/g5rpXMoae_s',   // 1
  'https://www.youtube.com/watch?v=xI6L14tqNbE',  // 2 (was 4)
  'https://www.youtube.com/shorts/_TJQoSe0huU',   // 3 (was 5)
  'https://www.youtube.com/shorts/AhK80oABN7Y',   // 4 (was 6)
  'https://www.youtube.com/watch?v=Hbn2mGfuBrY',  // 5 (was 7)
  'https://www.youtube.com/watch?v=0U_kQbROajA',  // 6 (was 8)
  'https://www.youtube.com/shorts/__VcgWjl3As',   // 7 (was 9)
  'https://www.youtube.com/watch?v=gwVLrQ6lKg4',  // 8 (was 10)
  'https://www.youtube.com/watch?v=9h6RvivZGGU',  // 9 (was 11)
  'https://www.youtube.com/shorts/JYnNyudOBsA',   // 10 (was 12)
  'https://www.youtube.com/shorts/uBJpCYQcX0E',   // 11 (was 13)
  'https://www.youtube.com/shorts/K8TuGOd3aKA',   // 12 (was 14)
  'https://www.youtube.com/watch?v=wKw3HVZo-DE',  // 13 (was 15)
  'https://www.youtube.com/shorts/pkrzK--Td9g',   // 14 (was 16)
]

export const videos: VideoItem[] = youtubeLinks.map((url, index) => {
  const id = ytId(url)
  const isShort = url.includes('/shorts/')
  return {
    id: `clip-${index + 1}`,
    title: `Video ${index + 1}`,
    // Maximum iOS compatibility parameters
    src: `https://www.youtube.com/embed/${id}?playsinline=1&rel=0&enablejsapi=0&origin=${typeof window !== 'undefined' ? window.location.origin : ''}`,
    thumb: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    isShort,
  }
})
