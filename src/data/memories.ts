export type MemoryAccent = 'rose' | 'peach' | 'lilac' | 'mint'

export interface Memory {
  id: string
  title: string
  /** Short handwritten caption on the polaroid. */
  caption: string
  /** Shown when the card is flipped / opened. */
  story: string
  date: string
  photo?: string
  emoji: string
  accent: MemoryAccent
}

const accents: MemoryAccent[] = ['rose', 'peach', 'lilac', 'mint']
const emojis = ['🌷', '📷', '✈️', '🍿']
const memoryDetails = [
  {
    title: 'Our First Dinner',
    story:
      'First dinner at 495 Kitchen. Youngstunna pako ani mao ning time na niadto ka sakong bh hehe.',
  },
  {
    title: 'Your 21st Birthday',
    story: 'Our first time celebrating her birthday together at Yoshimeatsu.',
  },
  {
    title: 'Work Co Malvar',
    story: 'Nag study ka for exam/quiz mo, ga uban-uban ra ko simo hehe.',
  },
  {
    title: 'Sundo Every After Class',
    story: 'Nagkaon ta sa Kaon Ta Bai ana na time after St. Jude.',
  },
  {
    title: 'Praise and Worship',
    story:
      'Overnight na Praise and Worship. Nagkatampuhan pa ta ani hehe, pero naulian kay nag-lechon pagka ugma haha.',
  },
  {
    title: 'Valentines Day',
    story: 'Nag Japanese food ta dira sa Malvar. Idk unsa name sa place.',
  },
  {
    title: 'Hagimit with Tita',
    story: 'Katong giagda tika mag-Hagimit tapos niuban imo mama hehe.',
  },
  {
    title: 'Intramurals Debate',
    story: 'Nag debate ka then ako nag marcial sa uic valorant hehe.',
  },
  {
    title: 'Your 22nd Birthday',
    story: 'Mao ning sa Hao Tang na dali ra kay ta nabusog hahahaha.',
  },
  {
    title: 'Cinema',
    story:
      'Ambot ug tong movie nga naay nanay nga namatay and iyang apo, or horror movie hahaha.',
  },
  {
    title: 'Samal Nimfas Cafe',
    story:
      'Tong niadto kag samal para mag-cafe hahaha. Naglaag-laag nangitag kanding, nag-food hunting.',
  },
  {
    title: 'Sisig Factory',
    story:
      'Mao ning after sa game nako nangaon ta. Gi-librehan ko nimo kay daog ko sa game sa intrams, fighting for champs.',
  },
  {
    title: 'First Tsuru',
    story: 'Mao ning nag-Tsuru ta katong molakaw na ka sa imong intern sa Bacolod.',
  },
  {
    title: 'Birthday at Dusit',
    story:
      'Katong clout-chaser kaayo ta didtoa, saba kaayo sige’g pics murag squatter hahahaha.',
  },
  {
    title: 'Coffee Date and HIME',
    story: 'Tong nag-Habitat ta then nag-Japanese restaurant.',
  },
  {
    title: "Canibad at Kathleen's Place",
    story: 'Katong gihimo nimog juice akong gin. Mao pud ning nakasala ko hapit sakyanan hahaha.',
  },
]

export const memories: Memory[] = [
  {
    id: 'memory-21',
    title: 'OJT Uni Pictorial',
    caption: 'OJT Uni Pictorial',
    story: 'Tong nag pictorial ta sa obrero gi pugos ko nimo ani pero ni bigay nalang ko hahaha',
    date: '',
    photo: '/images/memories/PICTURES/21.jpg',
    emoji: '🌷',
    accent: 'rose',
  },
  ...Array.from({ length: 16 }, (_, index) => {
    const imageNumber = index + 1
    const extension = imageNumber === 14 ? 'JPG' : 'jpg'
    const details = memoryDetails[index]

    const photoNumber = imageNumber === 8 ? 19 : imageNumber
    return {
      id: `memory-${imageNumber}`,
      title: details.title,
      caption: details.title,
      story: details.story,
      date: '',
      photo: `/images/memories/PICTURES/${photoNumber}.${extension}`,
      emoji: emojis[index % emojis.length],
      accent: accents[index % accents.length],
    }
  }),
  {
    id: 'memory-18',
    title: 'Photoshoot Day',
    caption: 'Our Photoshoot',
    story:
      'nag uban ka sakoa para tarungon nimo akong outfit and akong nawng sa photoshoot hahaha',
    date: '',
    photo: '/images/memories/PICTURES/18.jpg',
    emoji: '📷',
    accent: 'rose',
  },
]
