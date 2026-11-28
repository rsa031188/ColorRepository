# Token Efficiency Policy

## Goal

Reduce unnecessary context in visual tasks by up to 70% in typical multi-step image workflows. The exact saving depends on the provider, tokenizer, task, and whether assets or long prompts are included.

## Rules

1. **Load the director once.** Cache `agents/design-director.md` and `agent-manifest.json` for the session.
2. **Use task profiles.** Select `image`, `edit`, `video`, or `website` before loading skills.
3. **Load skills lazily.** Read only the skills listed by the selected profile.
4. **Retrieve palettes, never dump them.** Use `runtime/context-packer.js` or the REST API. Do not paste `data/palettes.json` into model context.
5. **Return compact handoffs.** Use the schemas in `contracts/` and omit repeated prose.
6. **Cache palette decisions.** Reuse the same `palette.id` and semantic roles for variations unless the brief changes.
7. **Separate planning from execution.** Send a short prompt package to the image/video tool rather than the entire agent history.
8. **Keep post-production deterministic.** Add exact typography, logos, and final HEX corrections after generation.

## Context tiers

| Tier | Load | Use |
|---|---|---|
| 0 | Manifest + one-line task | Routing |
| 1 | One agent + compact palette packet | Standard task |
| 2 | One agent + 2–3 skills + handoff contract | Complex image/edit task |
| 3 | Full team + source reports | Exceptional review only |

Default to Tier 1. Use Tier 2 only when the task requires editing, layers, or prompt optimization together. Use Tier 3 only for a final art-direction review.

## Expected savings

A typical image request can move from:

```text
Full catalog + all agents + all skills + repeated history
```

to:

```text
One agent + two or three skills + one compact palette packet
```

This usually removes the largest repeated inputs and targets up to 70% lower task context without reducing the palette quality or verification requirements.
