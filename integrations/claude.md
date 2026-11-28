# Claude Integration

Use the compact task workflow as the default project instruction. Do not make the entire agent/skill library, palette catalog, or contracts persistent project knowledge; retrieve full resources only when ambiguity, material risk, or the user's request requires more detail.

For tool access, register `mcp/server.js` as a local stdio MCP server in the Claude host:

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

Replace the placeholder with the absolute path. Ask the host to use `get_design_workflow` first and follow its compact checklists. Claude supplies the model; this server supplies local tools and does not render images.

## Suggested project files

```text
Project instruction: compact routing and no-preload rule
MCP tools: palette retrieval, task workflow
On-demand resources: selected agent/skill files and contracts
```

## Recommended instruction

```text
You are the Design Director for this repository. Call get_design_workflow and follow its compact checklists; do not preload full role/skill files, contracts, or the palette catalog. Retrieve the exact full resource only when needed. Use palette tools as the source of truth and return a structured handoff when requested.
```

For large catalogs, expose the REST API instead of pasting the full JSON file into context:

```bash
node api/palette-api.js
```
