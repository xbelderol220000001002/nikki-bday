# Nikki Birthday Surprise 💗

An interactive birthday experience for Nikki, built as five gated stops:

1. **Introduction** — the big portrait, the headline and the "Are you ready?"
   question. One shy **YES! I'M READY!** button escapes five times, settles in
   the centre, then confirms as soon as it is clicked.
2. **Our song** — the first `OPEN YOUR SURPRISE` button only appears after
   `audio.play()` confirms that the song really started.
3. **A little challenge** — two personalized quizzes, a hobby-ranking game,
   an easy 2×2 picture puzzle, and the 23-candle birthday mini-game. The
   challenge completion screen appears after all candles are blown out.
4. **Your real surprise** — PICTURES / LETTERS / VIDEOS tabs with the polaroid
   gallery, the birthday letter, reasons, and all 22 supplied videos, shown
   four per page in wide video players.
5. **Grand finale** — cake + candles, confetti, balloons, the gift message and
   a full replay.

Built with **React 19 + TypeScript + Vite + Tailwind CSS 4 + Motion + Lucide
icons**. There is no backend and no extra dependency.

## Quick start

```bash
npm install       # first time only
npm run dev       # local dev server (http://localhost:5173)
npm run build     # type-check + production build into dist/
npm run preview   # preview the production build
npm run lint      # ESLint
npm run format    # Prettier
```

## What you still need to add

The experience is complete, but the real couple photo for the final puzzle and
the main background song still need to be supplied:

| What                | Where                                     | Why it is empty                                                                                        |
| ------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Intro music         | `public/music/shushubobo silly core.mp3`  | Attempts to autoplay on the intro screen; use its play button if the browser blocks autoplay.          |
| The song            | `public/music/background-music.mp3`       | Must be your real song. Until then the page shows an honest error and a retry button.                  |
| Couple puzzle photo | `public/images/Puzzle.jpg`                | Used for the 2×2 drag-and-drop puzzle in round 4. The path is configurable in `src/data/challenge.ts`. |
| Gallery photos      | `public/images/memories/PICTURES/`        | Displays the 16 supplied photos, four per page, with responsive polaroid cards.                        |
| Videos              | `public/videos/` and `src/data/videos.ts` | All 22 supplied clips are listed; rotation metadata is configured per clip.                            |

The portrait is already in place at `public/images/INTRO.png` and is displayed
uncropped at its original aspect ratio.

## Personalize everything

Almost all of the words live in **`src/data/`**:

| What                        | File                                | Notes                                                                 |
| --------------------------- | ----------------------------------- | --------------------------------------------------------------------- |
| Name, intro, letter, finale | `src/data/birthday.ts`              | Exact intro/finale copy, letter paragraphs, button labels, music path |
| Photos + captions           | `src/data/memories.ts`              | Configure the 16 supplied picture paths, captions, and card details   |
| Reasons you love her        | `src/data/reasons.ts`               | Front title + hidden message + emoji                                  |
| Quiz questions and answers  | `src/data/quiz.ts`                  | Edit the two questions, options, and correct choices                  |
| Challenge settings          | `src/data/challenge.ts`             | Configure candle count, puzzle size, expected ranking, and photo path |
| Videos                      | `src/data/videos.ts`                | Add `src`, optional `poster`                                          |
| Background music            | `public/music/background-music.mp3` | The exact file name the app expects                                   |

If `birthday.birthdayLabel` is left empty, the date is hidden everywhere. The
`ageLabel` (`'23rd'`) drives the `23rd birthday` labels.

## Structure

```
src/
├── components/          # reusable UI (buttons, confetti, modal, music, nav…)
│   ├── ui/              # Button, SectionHeading, Reveal
│   └── confetti-context.ts
├── hooks/useAudio.ts    # single audio element, promise-based play + retry
├── hooks/useSoundEffects.ts # small synthesized interaction and celebration sounds
├── data/                # ALL editable content
│   ├── birthday.ts      # ← start here
│   ├── challenge.ts     # hobby ranking + final puzzle image path
│   ├── quiz.ts
│   ├── memories.ts
│   ├── reasons.ts
│   └── videos.ts
├── sections/            # the five stops
│   ├── Introduction.tsx
│   ├── MusicStep.tsx
│   ├── Challenge.tsx
│   ├── Surprise.tsx     # wraps Memories, BirthdayLetter, Reasons, Videos
│   └── Finale.tsx
├── App.tsx              # gated journey state, header, progress, navigation
└── index.css            # design tokens, fonts, base styles
```

## How the gates work

- The header progress segments and the bottom Back/Next bar only offer steps
  that have already been unlocked. There is no way to skip the song or the
  challenge.
- The first `OPEN YOUR SURPRISE` is driven by `audio.started`, which is only
  set after the real `HTMLAudioElement.play()` promise resolves. There is no
  synthesized fallback and nothing autoplays.
- Intro music starts from the first YES-button interaction to respect browser
  autoplay rules, and the app also attempts autoplay whenever the intro screen
  opens. Browsers may block audible autoplay until a user gesture; its play
  button is available as a fallback. It stops as soon as the main song is played.
- The challenge contains five in-order rounds; round progress is internal to
  the challenge and cannot be skipped. The picture puzzle is round 4; the
  candle game is the final round.
- The second `LET'S OPEN YOUR SURPRISE!` button is only rendered after all five
  rounds are complete. Add the configured real photo to play the puzzle round.
- The single audio element lives in `App`, so playback survives section
  changes and can be paused/resumed from the header at any time. Pausing after
  playback started keeps the surprise unlocked.
- Challenge sound effects are synthesized in the browser and play only after
  an interaction; no extra sound files or autoplay permission are required.
- Replaying the finale re-locks the journey but leaves the music alive.

## Notes

- Decorative motion respects `prefers-reduced-motion`.
- Layout was verified at 320, 360, 375, 390, 430, 768, 1024 and 1440 px wide
  across all five stages: no horizontal scroll, no clipped content, and tap
  targets stay at least 24 px.
- Keyboard accessible: focus styles, dialog focus trapping, `Enter`/`Space`
  on cards and candles, and `←` / `→` between unlocked sections.
- Keep media files reasonably small (music under ~4 MB, photos compressed,
  clips short) so the surprise opens quickly.

## Deployment

The build output is a static site in `dist/`.

- **Vercel / Netlify** — build command `npm run build`, output directory
  `dist`.
- **GitHub Pages** — add the repo name as `base` in `vite.config.ts` if it is
  served from a sub-path, then publish `dist`.
- Any static host works; there is no backend.
