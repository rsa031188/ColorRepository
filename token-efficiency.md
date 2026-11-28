# Token Efficiency Policy

## Goal

Target at least 70% less route-specific instruction context for typical image-generation requests. The runtime reports a local estimate for each packet; this is not a provider-tokenizer benchmark or a guarantee of billed-token savings.

## Rules

1. **Route from the manifest.** Use the compact workflow for the task; do not preload the director, all agents, or all skills.
2. **Use task profiles.** Select `image`, `edit`, `video`, or `website` before retrieving palette context.
3. **Load full instructions lazily.** Read linked agent or skill files only when ambiguity, material risk, or the user's request needs more detail.
4. **Retrieve palettes, never dump them.** Use `runtime/context-packer.js` or the REST API. Do not paste `data/palettes.json` into model context.
5. **Use the shared term index.** `data/term-library.js` maps bilingual mood and color terms to palette families locally; extend it with `skills/term-library-manager/SKILL.md`.
6. **Return compact handoffs.** Use the schemas in `contracts/` and omit repeated prose.
7. **Cache palette decisions.** Reuse the same `palette.id` and semantic roles for variations unless the brief changes.
8. **Separate planning from execution.** Send a short prompt package to the image/video tool rather than the entire agent history.
9. **Keep post-production deterministic.** Add exact typography, logos, and final HEX corrections after generation.

## Context tiers

| Tier | Load | Use |
|---|---|---|
| 0 | Compact manifest workflow + task brief | Default routing and standard tasks |
| 1 | Tier 0 + selected compact palette packet | Palette-aware image generation |
| 2 | Tier 1 + only the necessary full skills and handoff contract | Complex editing, layers, or prompt optimization |
| 3 | Full team + source reports | Exceptional review only |

Default to Tier 0. Escalate only when the task requires additional detail; use Tier 3 only for a final art-direction review.

## How the estimate works

`runtime/context-efficiency.js` compares the serialized compact packet with the route-specific full agent, skill, and contract files listed in `agent-manifest.json`. The manifest itself is excluded because it is routing configuration, not part of the prompt sent by the context packer. Both sizes are estimated as `ceil(characters / 4)`. The scope excludes the user brief, assets, palette catalog, and provider system prompt. The metric includes the packet's own estimate fields.

Character-count estimates are useful for consistent local comparisons, but actual tokenization differs between providers, languages, and content. Treat the configured 70% value as a target; inspect each packet's `efficiency.estimatedReductionPercent` rather than assuming every workflow meets it. No external tokenizer or image-generation API is used.

This repository prepares prompts only; image rendering must happen in a separately selected tool.
