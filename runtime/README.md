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

The JSON mode returns only the selected palette, recognized terms, semantic roles, measured contrast, relevant agent and skills, contracts, instructions, alternatives, and token budget. It does not print the 2.6 MB catalog or full Markdown files. Invalid media, formats, limits, and palette IDs return an error rather than silently selecting a different palette.

This tool creates a compact prompt package; it does not call an image model or produce image files.

## MCP workflow routing

For connected agent hosts, run `node mcp/server.js` as a stdio MCP server and call `get_design_workflow` before loading specialist context. The returned steps identify the ordered roles, skill resource URIs, and handoff contracts. If the host cannot delegate to agents, execute the listed steps in order within the lead agent.

## Recommended agent behavior

1. Load `agent-manifest.json` only once and cache it.
2. Call the context packer for each task.
3. Load the named agent file.
4. Load only the listed skills, not the whole `skills/` folder.
5. Query the REST API or local JSON only when a second palette is needed.
6. Return the requested artifact and a compact verification note.

## Why this saves tokens

The catalog remains on disk. The model receives a small retrieval result instead of the entire dataset. Specialist instructions are loaded on demand, and the same palette packet can be cached across image variations.
