# Generic Agent Integration

This repository is provider-neutral. Any agent framework can use the design team by following the manifest and loading role instructions as system prompts.

## Minimum integration

1. Load `agent-manifest.json`.
2. Set `agents/design-director.md` as the lead instruction.
3. Load the relevant specialist `agents/*.md` and `skills/*/SKILL.md`.
4. Give the agent access to `data/palettes.json` or the local REST API.
5. Validate handoffs against `contracts/design-handoff.schema.json` and `contracts/agent-result.schema.json`.

## Tool mapping

```text
search_palettes       → GET /palettes
get_palette           → GET /palettes/:id
generate_tokens       → GET /palettes/:id/tokens
compose_palette       → color-director role + palette-composition skill
edit_image            → image-editor role + image-editing skill
compose_layers        → layer-compositor role + layer-composition skill
optimize_prompt       → prompt-optimizer role + image-generation-optimizer skill
```

## Provider rule

If a target provider has native image, video, design, or repository tools, the agent may call them. The team instructions define the creative process; the provider supplies execution.
