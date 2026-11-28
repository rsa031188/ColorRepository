# Claude Integration

Use `agents/design-director.md` as the main project instruction and make the four files in `skills/` available as project knowledge or skill resources.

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
Return the design handoff format defined in contracts/design-handoff.schema.json.
```

For large catalogs, expose the REST API instead of pasting the full JSON file into context:

```bash
node api/palette-api.js
```
