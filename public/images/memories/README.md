# Nicole's pictures 🖼️

The birthday gallery uses `1.jpg` through `16.jpg` and `18.jpg` in `PICTURES/`.
`17.jpg` is used for the final jigsaw puzzle. The gallery shows four polaroids
at a time with pagination; the grid adapts to smaller screens.

Captions and image paths are configured in `src/data/memories.ts`.

## Final challenge picture

The final jigsaw uses `public/images/memories/PICTURES/17.jpg` at
`/images/memories/PICTURES/17.jpg`. To replace it, update `puzzleImagePath` in
`src/data/challenge.ts` to the new public image URL.

Suggested file names (already used by the placeholder slots):

- `our-first-photo.jpg`
- `a-favorite-of-ours.jpg`
- `our-first-clip.jpg`
- `cozy-night-in.jpg`
- `something-silly.jpg`
- `just-you.jpg`
- `a-blurry-favorite.jpg`
- `this-year.jpg`

The polaroids crop to a square-ish frame, so portrait or landscape photos
both work.
