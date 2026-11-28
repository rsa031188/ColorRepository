# Palette MCP Connector

This folder defines the recommended MCP integration layer for AI agents. The current repository already exposes the same data through `data/palettes.json` and the dependency-free REST API in `api/palette-api.js`.

## Recommended tools

An MCP server can expose these tools:

- `search_palettes` — search by query, category, HEX value, or limit
- `get_palette` — retrieve one palette by ID
- `generate_design_tokens` — return semantic roles and CSS tokens
- `compose_palette` — select the best palette for a mood, industry, or media type
- `export_palette` — return CSS, JSON, Tailwind, or prompt-ready output

## Suggested agent flow

```text
User brief → search_palettes → get_palette → generate_design_tokens → target connector
```

Target connectors may include web development, image generation, video generation, GitHub, Figma, Canva, or Adobe workflows.

## Data source

The MCP layer should read from:

```text
../data/palettes.json
```

For a quick local integration, consume the REST API instead:

```text
http://localhost:8787/palettes
http://localhost:8787/palettes/:id/tokens
```
