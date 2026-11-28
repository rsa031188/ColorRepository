# Design Skills

These skills form the reusable creative pipeline:

```text
term-library-manager → palette-composition
        ↓
image-generation-optimizer ──→ layer-composition
        ↓                         ↑
image-editing ───────────────────┘
```

- `term-library-manager`: maintain bilingual terms, aliases, and their palette-family mappings.
- `palette-composition`: select palettes, assign semantic roles, and create tokens.
- `image-editing`: plan controlled image edits and protect source identity.
- `layer-composition`: organize z-order, masks, depth, typography, and finishing.
- `image-generation-optimizer`: convert briefs into controllable image/video prompts.

Each skill contains a `SKILL.md` with metadata, trigger description, workflow, and quality gates. The term library is shared by the browser, REST API, MCP tools, and Node.js context packer; use the manager skill when changing it.

MCP clients should call `get_design_workflow` and load only the skill resources selected for the requested task. The skills are provider-neutral instructions; the connected host supplies model execution and optional image/video tools.
