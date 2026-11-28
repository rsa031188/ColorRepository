# Token-Efficient Runtime

The runtime prevents an agent from loading the entire palette catalog, every skill, and every specialist role for a single visual task.

## Context packer

```bash
node runtime/context-packer.js --medium image --query "luxury purple" --category Purple --format prompt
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

The JSON mode returns only the selected palette, semantic roles, the relevant agent and skills, contracts, instructions, alternatives, and token budget. It does not print the 2.4 MB catalog or full Markdown files.

## Recommended agent behavior

1. Load `agent-manifest.json` only once and cache it.
2. Call the context packer for each task.
3. Load the named agent file.
4. Load only the listed skills, not the whole `skills/` folder.
5. Query the REST API or local JSON only when a second palette is needed.
6. Return the requested artifact and a compact verification note.

## Why this saves tokens

The catalog remains on disk. The model receives a small retrieval result instead of the entire dataset. Specialist instructions are loaded on demand, and the same palette packet can be cached across image variations.
