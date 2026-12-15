/**
 * ---------------------------------------------------------------
 *  💗  EDIT ME  💗
 *  Everything about the birthday girl, the copy and the finale
 *  lives here. Change the strings and the whole site updates.
 *
 *  Nothing personal is invented below: dates and letter details
 *  are placeholders for you to fill in.
 * ---------------------------------------------------------------
 */

export const birthday = {
  /** Her name — used across the copy. */
  name: 'Nikki',
  /** Full name, shown as a quiet signature line on the intro. */
  fullName: 'Nicole Raine De La Cruz Tripulca',
  /** Shown in the finale + letter. Leave empty to hide it. */
  birthdayLabel: '', // ← EDIT: e.g. 'March 14'
  /** Used for small "23rd birthday" labels. */
  ageLabel: '23rd',

  intro: {
    eyebrow: 'A little something, just for you',
    headline: 'HAPPY 23RD BIRTHDAY, MY NIKKI!',
    message: 'To the most special person in my world, today is all about you.',
    /** Your actual transparent portrait. */
    portrait: '/images/INTRO.png',
    portraitAlt: 'Nikki, the birthday girl',
    portraitBadge: 'the birthday girl',
    musicSrc: '/music/wave to earth - love.mp3',
    readyTitle: 'ARE YOU READY, NIKKI?',
    readyMessage: 'Are you ready for your special birthday surprise?',
    yesButton: "YES! I'M READY!",
    /** Funny labels the YES button shows during its five playful escapes. */
    yesDodgeLabels: [
      'HEHE, TRY AGAIN!',
      'NO ESCAPE!',
      'JUST CLICK YES!',
      'CATCH ME FIRST!',
      'OKAY, OKAY…',
    ],
    /** Shown once the button gives up and settles in the centre. */
    yesSettledLabel: 'OKAY… CLICK ME!',
    yesMessage: 'HEHE! I KNEW YOU WOULD SAY YES!',
    note: 'Tap YES to start the intro music, then catch it five times!',
  },

  music: {
    /** Drop your song here. Playback is verified before the next button appears. */
    src: '/music/background-music.mp3',
    title: 'Through the Years',
    eyebrow: 'One tiny thing first',
    heading: "LET'S PLAY OUR SONG",
    subtitle:
      "This surprise sounds so much better with our song playing in the background. Press play — I'll wait.",
    playButton: 'PLAY OUR SONG',
    pauseButton: 'PAUSE OUR SONG',
    playingLabel: 'Now playing — Through the Years',
    pausedLabel: 'Paused. Press play whenever you are ready.',
    idleLabel: 'Our song is waiting for you.',
    openButton: 'OPEN YOUR SURPRISE',
    openHint: 'Our song is playing. Your surprise is ready.',
    lockedHint: 'This button appears the moment our song starts playing.',
    autoPlayHint: 'Nothing plays on its own — this only starts when you press it.',
    errorTitle: "Hmm, our song didn't start.",
    retryButton: 'TRY AGAIN',
  },

  challenge: {
    eyebrow: 'Five tiny birthday challenges',
    title: 'A LITTLE CHALLENGE FOR YOU, NIKKI!',
    subtitle: 'Memories, Favorite hobbies, our picture puzzle and 23 birthday candles!',
    continueButton: "LET'S OPEN YOUR SURPRISE!",
  },

  memories: {
    eyebrow: 'Straight from the memory box',
    title: 'Our pictures',
    subtitle: 'Tap a polaroid to flip it — the little arrow opens it up close.',
    placeholderHint:
      'Flip a photo to see its little note. More pictures are just a page away.',
  },

  reasons: {
    eyebrow: 'From the people who love you',
    title: 'Messages from your friends',
    subtitle:
      'Tap each envelope to read a message just for you.',
  },

  letter: {
    eyebrow: 'Sealed with a Love',
    title: 'A birthday letter',
    subtitle: 'Tap this envelope to open it.',
    greeting: 'Happy Birthday, RPh Nikki (Langg)! ♡',
    paragraphs: [
      'Today is your day, and I hope you get to enjoy every little moment of it. You deserve all the happiness, laughter, and beautiful things life has to offer.',
      'I just want to remind you how special you are and how much you are appreciated. Thank you for being your wonderful self, for your kindness, your laughter, and for bringing so much joy into the ordinary days. I hope you never lose the things that make you uniquely you.',
      "As you welcome another year, I hope life brings you more reasons to smile, more opportunities to grow, and countless moments that make you genuinely happy. May you achieve the dreams you've been working towards, discover new things that excite you, and experience beautiful memories worth keeping. I hope this year is kinder to you, filled with good health, peace of mind, answered prayers, and unexpected blessings.",
      "And whenever things get difficult, I hope you never forget how capable and strong you are. Don't be too hard on yourself, take your time, celebrate your little achievements, and always remember to enjoy the journey. You deserve to be happy, not just today, but every single day.",
      "To my pharmacist:\n\nThank you for everything—salamat sa tanan, labi na tong na-disgrasya ko. Thank you kaayo kay ni-adto ka. I felt so loved and cared for, and I really felt your concern para sa ako. Thank you for always telling me kung unsa akong mga tambal, and for comforting me every time naa koy gina-huna-huna. Thank you for always being there to listen to my thoughts. Thank you for listening, thank you for existing, thank you sa tanan.",
      "And just so you know:\n\nI'm always here for you—I'm always listening to your rants, your personal life, and everything else. Meron kang kasangga lagi. Kung ayaw mo sa kanila, ayaw ko din sa kanila. I've always got your back.",
      'Enjoy your special day, Lalang. Keep smiling, keep growing, and never stop being the wonderful person you are.',
    ],
    closingEmphasis: 'Happy 23rd Birthday once again!',
    closingText:
      " I'm always cheering for you, today and in everything that comes your way.",
    signature: 'Made with far too much love,',
    signOff: 'Xan ♡',
    openHint: 'Tap the envelope',
  },

  surprise: {
    eyebrow: 'Unlocked, just for you',
    title: 'A LITTLE SOMETHING MADE JUST FOR YOU',
    subtitle:
      'Every picture, every memory, and every word here is a little reminder of how special you are to me.',
    tabs: {
      pictures: 'PICTURES',
      letters: 'LETTERS',
      videos: 'VIDEOS',
      music: 'MUSIC',
    },
    picturesLabel: 'OUR PICTURES',
    lettersLabel: 'YOUR LETTERS',
    reasonsLabel: 'MORE MESSAGES FOR YOU',
    videosLabel: 'OUR VIDEOS',
    continueHint: 'There is one last thing waiting for you.',
    continueButton: 'ON TO YOUR FINALE',
  },

  finale: {
    eyebrow: 'The grand finale',
    /** The exact headline that closes the whole experience. */
    headline: 'HAPPY 23RD BIRTHDAY, MY NIKKI!',
    subtitle:
      'One last little tradition before you go — make a wish and blow out the candles.',
    candlesOut: 'All candles out. That wish is officially in the universe now.',
    wish: 'I hope this year gives you a thousand reasons to smile.',
    giftHint: 'One more thing before you go…',
    giftButton: 'OPEN YOUR FINAL SURPRISE',
    giftTitle: 'The real gift is you.',
    giftMessage:
      'Thank you for letting God bring you into this world. You are the kindest soul I have ever met—gentle with children, and even stray dogs come close to sniff you because they can sense how pure and soft your heart is. Thank you for existing, for us.',
    giftSignature: 'Made with far too much love,',
    replayButton: 'Play it all again',
  },
} as const

export type Birthday = typeof birthday
