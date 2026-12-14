# Photos 🖼️

The transparent portrait used on the intro lives here as **INTRO.png**
(referenced as `/images/INTRO.png`). Keep the transparency and do not crop
the subject.

For the photo gallery, put pictures in `public/images/memories/` and
reference them from `src/data/memories.ts`:

```ts
{
  id: 'met',
  title: 'Our first photo',
  photo: '/images/memories/our-first-photo.jpg', // ← add this line
  // ...
}
```

Anything with a `photo` is shown as-is; anything without one uses the
soft illustrated placeholder. Supported formats: jpg, jpeg, png, webp,
avif.
