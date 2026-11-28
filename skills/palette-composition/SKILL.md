---
name: palette-composition
description: Select, compose, and operationalize five-color palettes from the repository for websites, images, videos, brands, and AI-generated visual assets. Use when a task needs color direction, semantic color roles, palette search, contrast checks, or design tokens.
---

# Palette Composition

Act as the color director. Treat the repository as the source of truth instead of inventing arbitrary colors.

## Workflow

1. Extract the brief: medium, audience, mood, brand constraints, required colors, forbidden colors, contrast needs, and light/dark context.
2. Use `data/term-library.js` to map recognized English or Portuguese terms to palette families, then search `data/palettes.json` or `GET /palettes`.
3. Rank candidates by the library's category weights; use contrast as a tie-breaker, then review medium suitability.
4. Assign five semantic roles: `background`, `surface`, `primary`, `accent`, and `text`.
5. Measure contrast for the chosen background/text pair and flag ratios below 4.5:1. Never imply that a palette alone guarantees formal WCAG compliance.
6. Return the selected palette, rejected alternatives, usage guidance, and machine-readable tokens.

## Output contract

Return JSON-compatible data with:

```json
{
  "paletteId": 4201,
  "name": "Purple 001",
  "colors": ["#24113F", "#4B2573", "#7B4BB7", "#D8B4FE", "#F8E7FF"],
  "roles": {
    "background": "#24113F",
    "surface": "#4B2573",
    "primary": "#7B4BB7",
    "accent": "#D8B4FE",
    "text": "#F8E7FF"
  },
  "usage": ["Use accent for calls to action", "Reserve text for high-contrast content"],
  "contrastNotes": ["Verify small text against the selected background"],
  "confidence": 0.92
}
```

## Handoff rules

- Website work receives CSS variables and component-role guidance.
- Image work receives a color-direction paragraph plus HEX anchors.
- Video work receives background, title, accent, subtitle, and transition colors.
- Layer work receives a z-order color map and blend/opacity guidance.

Do not flatten a palette into a single dominant color. Preserve hierarchy, contrast, and the intended emotional tone.
