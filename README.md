# HabitHero: design system in code

HabitHero is a habit and fitness tracking app I designed in Figma. This repository takes its design system from Figma into working code, then builds an interactive prototype of the app's progress-tracking flow using only those coded components.

- **Prototype:** https://brett-whatley.github.io/habithero/
- **Design system:** https://brett-whatley.github.io/habithero/design-system/

## What's here

| | |
|---|---|
| `index.html` | The prototype: log a workout from the home screen, record it, add a journal, and see the week update. |
| `design-system/` | Documentation for every foundation and component, in light and dark mode. |
| `css/tokens.css` | Design tokens: colour primitives, semantic tokens (light and dark), spacing, radius, elevation and type. |
| `css/components/` | One stylesheet per component, named after its Figma component. |
| `js/` | Screen navigation, demo data and component behaviour. |
| `design-tokens/` | The same tokens as JSON (Design Tokens Community Group format). |
| `assets/` | Logo, icons and activity illustrations, exported from Figma as SVG. |

## How it's built

- Plain HTML, CSS and JavaScript. No framework and no build step.
- Components use semantic tokens only, so light and dark mode come from the tokens.
- Checked against WCAG AA: contrast, keyboard focus, 44px touch targets and reduced motion.
- Demo data is saved in your browser. **Reset demo** under the phone starts the flow again.

## Run it locally

Serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Fonts

The designs use Futura and SF Pro. Where they aren't installed, the pages fall back to Jost and Inter from Google Fonts.

---

© 2026 Brett Whatley. All rights reserved.
