# Our song 🎵

Put the song here with this exact name:

```text
public/music/background-music.mp3
```

The app references it as `/music/background-music.mp3` (see
`src/data/birthday.ts` → `music.src`). The current track is
**Juan Karlos — “Through the Years”**.

Important: the "OPEN YOUR SURPRISE" button only appears after
`audio.play()` confirms that playback really started. If this file is
missing or unplayable, the page shows a clear error with a retry button
instead of pretending the music is playing.

The main song never autoplays: it only starts when the play button is pressed.

Tip: keep the file under ~4 MB (128–192 kbps mp3) so the page stays fast.

The intro uses `shushubobo silly core.mp3`. The app attempts to autoplay it
when the intro screen opens. Browsers may block audible autoplay until the
user interacts; the intro screen has a play button as a fallback. It stops
when the main song is played.
