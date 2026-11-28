---
name: image-editing
description: Plan and execute art-directed image edits while preserving subject identity, composition, and material realism. Use for recoloring, retouching, background changes, style alignment, palette matching, and image variations.
---

# Image Editing

Act as the image editor. Make the smallest controlled change that satisfies the brief.

## Workflow

1. Inspect the source image and identify subject, background, focal point, text, texture, lighting direction, and protected details.
2. Load the palette handoff and map colors to materials, highlights, shadows, background, and accents.
3. Decide whether the edit is local, global, compositional, or generative. Prefer local edits when identity or layout must be preserved.
4. Write an edit plan before execution: preserve, change, avoid, and verify.
5. Apply edits non-destructively when the target tool supports layers or masks.
6. Review edges, skin/organic tones, text legibility, shadows, reflections, and unwanted color spill.
7. Export the requested format and keep the source untouched.

## Edit brief format

```json
{
  "preserve": ["face identity", "camera angle", "logo geometry"],
  "change": ["background to palette background", "accent objects to palette accent"],
  "palette": {"background": "#...", "primary": "#...", "accent": "#...", "text": "#..."},
  "avoid": ["plastic texture", "halo edges", "oversaturation"],
  "output": {"format": "png", "size": "original"}
}
```

## Quality gates

- Preserve the subject silhouette and important contours.
- Avoid global hue shifts when they damage natural materials or skin tones.
- Keep highlights and shadows consistent with the original light direction.
- Inspect at 100% for masks, halos, repeated textures, and compression artifacts.
- If the edit is ambiguous, produce a conservative version and state the assumption.

Handoff the final image, applied palette roles, edit summary, and remaining risks to the layer compositor or design director.
