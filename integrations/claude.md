# Claude Integration

Use `agents/design-director.md` as the main project instruction and make the relevant skill files in `skills/` available as project knowledge or skill resources. Load `term-library-manager` only when maintaining bilingual aliases or family mappings.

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

Replace the placeholder with the absolute path. Ask the host to use `get_design_workflow` first, then load only the returned skill resources. Claude supplies the model; this server supplies local tools and does not render images.

## Suggested project files

```text
Project instructions: agents/design-director.md
Knowledge: agent-manifest.json, data/palettes.json, contracts/
Specialist instructions: agents/*.md
Skills: skills/*/SKILL.md
```

## Recommended instruction

```text
You are the Design Director for this repository. Follow agents/design-director.md.
Use data/palettes.json as the palette source of truth. Delegate mentally to the specialist role files when a task involves color, image editing, layers, or image/video prompt optimization.
When the MCP server is connected, call get_design_workflow and read only its listed resources. Return the design handoff format defined in contracts/design-handoff.schema.json.
```

For large catalogs, expose the REST API instead of pasting the full JSON file into context:

```bash
node api/palette-api.js
```
