# HabitHero design tokens (JSON)

Generated from `css/tokens.css` on 2026-11-26, so it includes every change made in code
(code-only component tokens, ice/800 text/secondary, icon/primary, space-56, restored body/large sizes).
Format: W3C Design Tokens (DTCG). One file per collection mode:

| File | Figma collection | Mode |
|---|---|---|
| `primitives.json` | primitives | one mode: colours, space, radius, font sizes, line heights, weights |
| `semantic.light.json` | semantic | Light |
| `semantic.dark.json` | semantic | Dark |

Semantic tokens are aliases (e.g. `{blue.700}` → `blue/700`), so import **primitives first**.
`$description` on a token explains why it changed or marks it as code-only.

Not included (not Figma variables): elevation (effect styles), the gradient, font families, motion.
