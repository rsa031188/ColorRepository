# Color Repository MCP Server

`server.js` is a dependency-free, provider-neutral Model Context Protocol (MCP) server. It exposes the repository's palette operations, workflow routing, and curated instructions to MCP-compatible hosts such as Claude and Manus.

The server runs locally over stdio, reads only repository data, makes no network requests, and does not edit files. `build_image_prompt` prepares text only; rendering requires a separate image tool supplied by the host.

## Requirements and setup

- Node.js 18 or newer
- An MCP-compatible client that supports stdio servers

Configure the client to launch `node` with the absolute path to this repository's `mcp/server.js`. For example:

```json
{
  "mcpServers": {
    "color-repository": {
      "command": "node",
      "args": ["<absolute-repository-path>/mcp/server.js"]
    }
  }
}
```

Replace the placeholder with the actual file path. Do not start the server in a separate terminal when the client is configured to launch it; MCP messages use the server process's standard input and output.

For a local protocol smoke check, send newline-delimited JSON-RPC `initialize` and `tools/list` requests to `node mcp/server.js`. Standard output is reserved for MCP messages; diagnostics are not printed there.

## Tools

| Tool | Purpose |
|---|---|
| `get_design_workflow` | Return the compact ordered specialist checklists, optional skill resources, contracts, review rules, and context estimate for a task |
| `search_palettes` | Search palette data with bilingual semantic ranking and bounded pagination |
| `get_palette` | Retrieve a palette by exact ID |
| `generate_design_tokens` | Return roles, measured background/text contrast, and CSS tokens |
| `build_image_prompt` | Build a brief- and palette-aware prompt package without calling an image service |

`get_design_workflow` accepts `image_generation`, `image_edit`, `website_design`, `video_generation`, `palette_selection`, and `manage_terms`. Workflow definitions are read from `agent-manifest.json`, which is also used by the local context packer. The compact route is the default; load linked full role/skill resources only when ambiguity, material risk, or an explicit request requires more detail. The context estimate uses a `ceil(characters / 4)` heuristic against the route's full agent/skill/contract baseline; it excludes routing configuration, brief/assets/catalog/provider system prompt, and does not guarantee provider billing savings. The design director stays responsible for routing and final review. If the host cannot spawn agents, follow the route sequentially as role instructions rather than claiming delegation occurred.

## Resources

The MCP resource list includes the manifest, design director and specialist instructions, skills, handoff contracts, provider guides, runtime instructions, and term-library source. The large palette catalog is deliberately not exposed as a resource; use the bounded palette tools instead.

Resource URIs use the `color-repository:///` scheme, for example:

```text
color-repository:///agents/design-director.md
color-repository:///skills/palette-composition/SKILL.md
color-repository:///skills/term-library-manager/SKILL.md
```

## Interoperability

Any host that can launch a local stdio MCP server can discover the same tool and resource definitions. The host supplies its own agent execution and optional image/video/design connectors; this repository supplies consistent workflow routes, terms, palettes, and contracts. No Claude-, Manus-, or image-provider-specific API key is required by this server.
