# Manus Integration

Use `agents/design-director.md` as the orchestration instruction and load only the specialist skill required by the current task.

## Routing map

| Task | Load |
|---|---|
| Choose a palette or create tokens | `skills/palette-composition/SKILL.md` |
| Edit an existing image | `skills/image-editing/SKILL.md` |
| Build layers or motion graphics hierarchy | `skills/layer-composition/SKILL.md` |
| Optimize an image/video prompt | `skills/image-generation-optimizer/SKILL.md` |

Keep `data/palettes.json` available as a project file, or run the local API and query it through HTTP. Attach generated artifacts and use the contracts in `contracts/` for handoffs between agent roles.

## Agent instruction

```text
Act as the Design Director. Use the repository's agent-manifest.json, design-director.md, relevant SKILL.md, and data/palettes.json. Preserve the selected five-color palette across all downstream work and report verification notes.
```
