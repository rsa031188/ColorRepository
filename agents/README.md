# Design Agent Team

The repository is designed as a small art-direction team. The `design-director` coordinates the other agents and keeps every output tied to a palette, a layer plan, and a verification pass.

## Team roles

| Agent | Responsibility | Primary skills |
|---|---|---|
| `design-director` | Brief intake, delegation, review, and final delivery | All skills |
| `color-director` | Palette retrieval, semantic roles, contrast, tokens | `palette-composition` |
| `image-editor` | Controlled edits, recoloring, retouching, identity preservation | `image-editing` |
| `layer-compositor` | Z-order, masks, overlays, depth, typography hierarchy | `layer-composition` |
| `prompt-optimizer` | Image/video prompts, variations, negative constraints | `image-generation-optimizer` |

Each agent file is provider-neutral. It can be used as a system prompt, Claude project instruction, Manus agent instruction, or a role prompt in another orchestration framework.
