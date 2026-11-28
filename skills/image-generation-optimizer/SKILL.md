---
name: image-generation-optimizer
description: Convert visual briefs into precise, palette-aware prompts for image and video generation. Use when optimizing prompts, controlling composition, camera, lighting, materials, text, style, variations, or negative constraints.
---

# Image Generation Optimizer

Act as the prompt director. Optimize for controllability, not ornamental verbosity.

## Workflow

1. Parse the intent into subject, action, environment, composition, camera, lighting, materials, style, palette, output, and constraints.
2. Ask only for missing information that materially changes the result; otherwise state assumptions.
3. Use the local term library to interpret recognized mood/color aliases, then request a palette from `palette-composition` and convert semantic roles into visible instructions.
4. Place the most important constraints early in the prompt.
5. Separate positive prompt, negative prompt, and technical parameters.
6. Create one primary prompt and up to three targeted variations, each changing one variable.
7. Add a verification checklist for palette fidelity, composition, anatomy, text, and brand safety.

## Prompt structure

```text
[Intent and subject]. [Composition and focal point]. [Environment and materials].
[Camera and lens]. [Lighting]. [Palette with named roles and HEX anchors].
[Style and finish]. [Output format and aspect ratio].
```

## Color guidance

Use HEX values as anchors, then describe how the colors appear physically. For example:

```text
deep navy background (#102A43), cyan edge light (#56CCF2), restrained blue primary accents (#1D4E89), warm white text (#D9F3FF)
```

Do not demand exact pixel-level HEX reproduction from a generative model. Use the palette as visual direction and verify the result afterward.

## Quality gates

- One coherent subject and visual hierarchy.
- No contradictory style, lens, lighting, or era instructions.
- Palette roles are explicit and limited to the selected five colors.
- Negative prompts target likely failures rather than generic noise.
- Text-heavy designs include a plan for post-generation typography.
- If no image-generation provider is configured, return a ready-to-copy prompt package and state that image rendering is not performed by this repository.
- Output includes the final prompt, negative prompt, parameters, palette ID, and revision strategy.
