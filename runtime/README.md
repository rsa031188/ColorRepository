# Token-Efficient Runtime

The runtime prevents an agent from loading the entire palette catalog, every skill, and every specialist role for a single visual task.

## Context packer

```bash
node runtime/context-packer.js --medium image --query "luxury futuristic purple" --category Purple --format prompt
```

Supported media profiles:

- `image`
- `edit`
- `video`
- `website`

Useful options:

```bash
--query "futuristic trustworthy"
--category Blue
--palette-id 4201
--limit 3
--format json
--format prompt
```

Queries use the shared English/Portuguese library in `data/term-library.js` to rank matching families. The selected palette's background/text roles use its highest-contrast color pair; the measured ratio is reported and does not guarantee WCAG compliance for an actual design. Unknown terms and category conflicts are explicitly reported as fallbacks.

The JSON mode returns the selected palette, recognized terms, semantic roles, measured contrast, a compact ordered workflow, optional full-resource paths, and an efficiency estimate. It does not print the 2.6 MB catalog or full Markdown files. Invalid media, formats, limits, and palette IDs return an error rather than silently selecting a different palette.

The estimate compares the serialized packet with route-specific full agent, skill, and contract files using `ceil(characters / 4)`. It excludes the routing manifest, brief, assets, palette catalog, and provider system prompt; actual provider tokenization and billing can differ. The supported workflows are tested against the configured 70% target, but this estimate is not a guarantee of billed-token savings.

This tool creates a compact prompt package; it does not call an image model or produce image files.

## MCP workflow routing

For connected agent hosts, run `node mcp/server.js` as a stdio MCP server and call `get_design_workflow` before loading specialist context. The returned compact steps identify ordered roles, short checklists, skill resource URIs, handoff contracts, and the same route-specific estimate. Load full resources only when needed. If the host cannot delegate to agents, execute the listed steps in order within the lead agent.

## Recommended agent behavior

1. Use the compact workflow from `agent-manifest.json` or MCP routing.
2. Call the context packer for each task.
3. Do not load full agent or skill files by default.
4. Retrieve only the specific full resources needed for a complex task.
5. Query the REST API or local JSON only when a second palette is needed.
6. Return the requested artifact and a compact verification note.

## Why this saves tokens

The catalog remains on disk. The model receives a small retrieval result instead of the entire dataset. Specialist instructions are loaded on demand, and the same palette packet can be cached across image variations.
