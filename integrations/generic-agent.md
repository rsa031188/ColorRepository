# Generic Agent Integration

This repository is provider-neutral. Any MCP-compatible agent host can connect to `mcp/server.js`; a framework without MCP can follow the same manifest and load role instructions directly.

## Minimum integration

1. Register `node <absolute-repository-path>/mcp/server.js` as a local stdio MCP server.
2. Call `get_design_workflow` and follow the compact ordered checklists; if MCP is unavailable, use `runtime/context-packer.js`.
3. Retrieve full role, skill, or contract resources only when ambiguity, material risk, or the user's request requires more detail.
4. Use the MCP palette tools, or the REST API when MCP is unavailable; do not preload the full palette catalog.
5. Validate handoffs against `contracts/design-handoff.schema.json` and `contracts/agent-result.schema.json`.

## Tool mapping

```text
get_design_workflow  → ordered roles, skill resource URIs, contracts, and review checklist
search_palettes       → MCP search_palettes (REST fallback: GET /palettes)
get_palette           → MCP get_palette (REST fallback: GET /palettes/:id)
generate_tokens       → MCP generate_design_tokens (REST fallback: GET /palettes/:id/tokens)
build_image_prompt    → local prompt package (no image service call)
compose_palette       → color-director role + palette-composition skill
edit_image            → image-editor role + image-editing skill
compose_layers        → layer-compositor role + layer-composition skill
optimize_prompt       → prompt-optimizer role + image-generation-optimizer skill
manage_terms          → term-library-manager skill
```

## Provider rule

The host supplies agent delegation and any external image/video/design connectors; the server supplies local palette data and workflow resources. If delegation is unavailable, execute specialist steps sequentially. Never claim an external artifact was generated unless the host tool confirms it.
