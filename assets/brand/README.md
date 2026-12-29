# MindBridge mark

An M drawn as a bridge: two towers with a cable slung between them, holding a round "mind".

| File | Use |
| --- | --- |
| `mark-tile.svg` | Default. The mark on its green tile, for light surfaces |
| `mark-on-green.svg` | No tile, for `green-700` surfaces such as the splash |
| `mark-green.svg` | No tile, for white or cream surfaces such as documents |
| `mark-white.svg` | One colour, for notification and themed icons |

In the app, use `BrandMark` from `src/components/brand/BrandMark.tsx`. The PNGs in
`assets/images` (icon, favicon, splash, Android layers, notification) are drawn from the
same geometry, so redraw them if the mark changes.

Keep clear space of at least the dot's width on every side, and do not go below 16px.
Do not stretch, rotate, recolour or outline it.
