# KSL brand introduction (25 s, 1920×1080, 30 fps)

`index.html` is the animation itself: an HTML/CSS timeline drawn from a single
`render(t)` function. Open it in a browser to preview it (Replay button bottom-left).
`render.cjs` renders it frame by frame to `ksl-brand-intro.mp4` with Playwright and ffmpeg.

```
node render.cjs ksl-brand-intro.mp4 30
```

## Scenes
| Time | Scene |
|---|---|
| 0–4 s | Cobalt line, KSL logo rises from behind it, "Korex Smart Luxury" |
| 4–8 s | "Style is an expression. Confidence is the statement." → cobalt wipe |
| 8–12 s | Sneakers: slit-mask image reveal, "Step into your style." |
| 12–16 s | Wristwatches: circular dial reveal, bezel ticks, light sweep, "Timeless style. Distinctive presence." |
| 16–20 s | Accessories: three staggered panels, "Every detail. Your signature." |
| 20–25 s | Logo, "Style into confidence.", "Explore KSL" |

All key content sits inside the central title-safe area (roughly 1280 px wide) so it can be re-cut for mobile.

## Replacing the placeholder images
The image scenes show **placeholder line drawings** until real photos are supplied.
Drop photos into `images/` with these names and re-render, no code changes needed:

| File | Scene | Shape |
|---|---|---|
| `images/sneakers.jpg` | 3 | portrait, about 800×900 |
| `images/wristwatch.jpg` | 4 | square, watch centred (shown in a circle) |
| `images/accessory-1.jpg` | 5 (left) | portrait 400×520 (cap) |
| `images/accessory-2.jpg` | 5 (middle) | portrait 400×600 |
| `images/accessory-3.jpg` | 5 (right) | portrait 400×520 |

Use photos at 2× those sizes for sharpness. Open `index.html?labels` to see each slot labelled.

The logo is the official file (`images/ksl-logo-white.png`, copied from `public/images/brand/`), unaltered.
Fonts: Archivo, Manrope, JetBrains Mono (SIL Open Font License).
