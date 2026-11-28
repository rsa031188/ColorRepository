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
GET /palettes?query=luxury&category=Purple&limit=10&offset=0
```

### Design tokens

```text
GET /palettes/4201/tokens
```

The token response contains the original five colors, semantic roles, and ready-to-use CSS variables.
