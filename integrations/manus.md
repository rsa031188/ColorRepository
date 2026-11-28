# Manus Integration

Start from the compact task workflow. Do not load the full design director, specialist roles, or skills by default; retrieve their files only when ambiguity, material risk, or the user's request requires more detail.

Register `mcp/server.js` as a local stdio MCP server in the Manus environment when MCP connectors are available. Call `get_design_workflow` before doing the task and follow its compact ordered checklists. If the Manus workspace does not support stdio MCP, run `runtime/context-packer.js` and use the same compact route.

## Routing map

| Task | Retrieve on demand |
|---|---|
| Choose a palette or create tokens | `skills/palette-composition/SKILL.md` |
| Add or review bilingual mood/color search terms | `skills/term-library-manager/SKILL.md` |
| Edit an existing image | `skills/image-editing/SKILL.md` |
| Build layers or motion graphics hierarchy | `skills/layer-composition/SKILL.md` |
| Optimize an image/video prompt | `skills/image-generation-optimizer/SKILL.md` |

Use palette MCP/API tools instead of loading `data/palettes.json` into model context. Retrieve contracts only when needed for a structured handoff. Attach generated artifacts as appropriate.
The server prepares image prompts only; image rendering must use a separate tool provided by Manus.

## Agent instruction

```text
Act as the Design Director. Use the compact workflow from `get_design_workflow` or `runtime/context-packer.js`; do not preload full agent/skill files or the palette catalog. Retrieve full resources only when needed. Preserve the selected five-color palette across downstream work and report verification notes.
```
