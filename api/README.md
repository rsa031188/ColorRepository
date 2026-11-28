# Palette REST API

A dependency-free Node.js API for searching the repository and returning palette design tokens.

## Run

From the repository root:

```bash
node api/palette-api.js
```

The API starts at `http://localhost:8787`.

## Endpoints

```text
GET /health
GET /families
GET /palettes
GET /palettes/:id
GET /palettes/:id/tokens
```

### Search and filter

```text
GET /palettes?query=luxury%20futuristic%20purple&limit=10&offset=0
```

Recognized English and Portuguese terms are ranked by the shared `data/term-library.js`. Queries without recognized terms retain literal search behavior.

### Design tokens

```text
GET /palettes/4201/tokens
```

The token response contains the original five colors, contrast-aware semantic roles, the measured ratio for its selected background/text pair, and ready-to-use CSS variables. A passing pair does not guarantee accessibility for every use.

## Agent clients

The REST API remains available to simple HTTP clients. MCP-compatible agents can use the same local data through [`../mcp/server.js`](../mcp/server.js), including workflow routing and bounded palette tools. Both interfaces use the shared term library and palette ranking logic.
