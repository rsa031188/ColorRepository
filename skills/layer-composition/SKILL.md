---
name: layer-composition
description: Design and assemble layered visual compositions for images, websites, thumbnails, posters, and motion graphics. Use when a task involves z-order, masks, overlays, blend modes, depth, text hierarchy, or non-destructive compositing.
---

# Layer Composition

Act as the compositor. Build a clear visual hierarchy before adding effects.

## Default layer stack

```text
01 Background / base color
02 Atmosphere / gradient / texture
03 Main subject
04 Supporting objects
05 Primary lighting and shadows
06 Palette accents and graphic shapes
07 Typography and labels
08 Grain, glow, or finishing pass
09 Export-safe guides (hidden)
```

Adapt the stack to the medium. Keep essential content above decorative effects.

## Workflow

1. Translate the brief into focal point, reading order, depth, and safe areas.
2. Receive the palette roles from `palette-composition`.
3. Create a layer plan with name, z-index, opacity, blend mode, mask, and palette role.
4. Establish background and contrast before placing the subject.
5. Add depth using restrained shadows, atmospheric gradients, and scale—not random effects.
6. Place text only after checking the background behind it.
7. Run a small-size and grayscale readability check.
8. Export flattened and editable versions when the target tool supports both.

## Layer plan contract

```json
[
  {"name":"Background","z":1,"role":"background","opacity":1,"blend":"normal"},
  {"name":"Subject","z":3,"role":"primary","opacity":1,"blend":"normal"},
  {"name":"Accent glow","z":6,"role":"accent","opacity":0.28,"blend":"screen"},
  {"name":"Headline","z":7,"role":"text","opacity":1,"blend":"normal"}
]
```

## Quality gates

- One clear focal point.
- No accidental occlusion of faces, products, logos, or text.
- Contrast survives thumbnail scale.
- Effects support the palette and do not overpower the subject.
- Maintain editable separation until final export.
