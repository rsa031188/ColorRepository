---
name: term-library-manager
description: Maintain and apply the repository's bilingual visual-term library for palette discovery and prompt preparation. Use when adding, reviewing, translating, or debugging mood, style, or color search terms.
---

# Term Library Manager

Maintain `data/term-library.js` as the single source of truth for English and Portuguese visual-search terms. The library is shared by the browser prompt builder and `runtime/context-packer.js`.

## Workflow

1. Read the current concepts and identify the closest existing concept before adding a new one.
2. Normalize new aliases mentally using lowercase, accent removal, punctuation-to-space conversion, and collapsed whitespace.
3. Add aliases to an existing concept when they are genuine synonyms; create a concept only for a distinct visual intent.
4. Map each concept to relevant existing palette family names, ordered from strongest to weaker fit.
5. Keep aliases concise and unambiguous. Add common English and Portuguese forms without adding unrelated stylistic preferences.
6. Run `node --test tests/term-library.test.js` and verify both language variants select the intended family.
7. Update the term-library documentation when the concept schema or maintenance process changes.

## Concept contract

Each concept has a stable kebab-case `id`, a readable `label`, a `terms` array of aliases, and a `categories` array of existing palette family names. Category order affects ranking: earlier families receive more weight. Do not invent categories or edit generated palette colors to encode a search term.

## Quality gates

- Aliases must not duplicate another normalized alias unless the overlap is intentionally tested.
- `marinho` intentionally maps to both Blue and Ocean; keep its ambiguity test if changing that mapping.
- Matching must respect word boundaries; short terms must not match inside unrelated words.
- Accents and punctuation must normalize consistently in both the browser and Node.js.
- A query with no recognized terms must be reported as unmatched, not presented as a semantic match.
- Do not claim that a palette is accessible based on its name or family. Use the measured contrast ratio and report when it falls below 4.5:1.
- Keep the library local and dependency-free; do not send user briefs or terms to external services.
