# 10,000 Color Palette Repository

> A fast, self-contained browser tool for discovering, saving, copying, and exporting color palettes.

[![Palettes](https://img.shields.io/badge/palettes-10%2C000-8b7cff?style=for-the-badge)](#at-a-glance) [![Colors](https://img.shields.io/badge/colors-50%2C000-5eead4?style=for-the-badge)](#at-a-glance) [![Dependencies](https://img.shields.io/badge/dependencies-none-22c55e?style=for-the-badge)](#quick-start)

## At a glance

| Metric | Value |
|---|---:|
| Total palettes | **10,000** |
| Colors per palette | **5** |
| Total cataloged colors | **50,000** |
| Color families | **20** |
| Browser app | [`index.html`](./index.html) |
| Machine-readable data | [`data/palettes.json`](./data/palettes.json) |
| Local REST API | [`api/palette-api.js`](./api/palette-api.js) |

Every palette is generated deterministically. This means the same palette ID always produces the same five HEX colors unless the generation algorithm is changed.

## Preview of the experience

```text
SEARCH → FILTER → SORT → EXPLORE → COPY / FAVORITE / EXPORT
```

1. **Search** by ID, name, family, description, or HEX value.
2. **Filter** the collection by one of the 20 color families.
3. **Sort** by sequence, category, lightness, or favorite status.
4. **Explore** five-color cards and hover to reveal each HEX value.
5. **Save, copy, or export** the palettes you want to use.

## Quick start

### 1. Open the application

Open [`index.html`](./index.html) directly in a modern browser.

### 2. Or start a local server

A local server provides the most consistent clipboard and browser-download behavior.

**Python**

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000/index.html
```

**Node.js**

```bash
npx serve .
```

## Repository structure

```text
.
├── index.html                  # Visual browser application
├── README.md                   # Main project documentation
├── repository.json              # Package metadata
├── data/
│   ├── palettes.json            # 10,000 palettes in machine-readable JSON
│   └── palette.schema.json      # JSON Schema for validation
├── api/
│   ├── palette-api.js           # Dependency-free REST API
│   └── README.md                # API endpoints and usage
├── agents/
│   ├── design-director.md       # Lead orchestrator
│   ├── color-director.md        # Palette specialist
│   ├── image-editor.md          # Image editing specialist
│   ├── layer-compositor.md      # Layer and depth specialist
│   ├── prompt-optimizer.md      # Image/video prompt specialist
│   └── README.md                # Team overview
├── skills/
│   ├── palette-composition/     # Color selection and semantic tokens
│   ├── image-editing/           # Controlled image edits
│   ├── layer-composition/       # Masks, z-order, and visual hierarchy
│   ├── image-generation-optimizer/ # Prompt optimization
│   └── README.md                # Skill map
├── contracts/                  # JSON handoff schemas
├── examples/                   # End-to-end design handoff example
├── integrations/               # Claude, Manus, and generic agent adapters
├── runtime/
│   ├── context-packer.js        # Compact task-specific context builder
│   └── README.md                # Progressive loading instructions
├── prompts/                     # Short reusable provider prompts
├── token-efficiency.md          # Context budget and caching policy
├── agent-manifest.json         # Machine-readable team manifest
└── mcp/
    └── README.md               # MCP connector design for AI agents
```

The visual application is self-contained in [`index.html`](./index.html). The JSON catalog, REST API, and MCP guidance make the same repository consumable by websites, images, videos, and AI agents.

## Quick API start

No package installation is required:

```bash
node api/palette-api.js
```

The API starts at `http://localhost:8787`.

```bash
curl http://localhost:8787/palettes/4201
curl 'http://localhost:8787/palettes?query=luxury&category=Purple&limit=5'
curl http://localhost:8787/palettes/4201/tokens
```

See [`api/README.md`](./api/README.md) for all endpoints and [`mcp/README.md`](./mcp/README.md) for the AI connector design.

## Agent design team

This repository is also an English, provider-neutral design agent team. The entry point is [`agents/design-director.md`](./agents/design-director.md). It coordinates specialist roles instead of treating palette selection, image editing, layering, and prompt writing as one undifferentiated task.

```text
Design brief
    ↓
Design Director
    ↓
Color Director → Image Editor → Layer Compositor
    ↓                  ↑              ↓
Palette tokens     source safety   final hierarchy
    └────────────→ Prompt Optimizer ──┘
```

### Specialist roles

| Agent | Responsibility |
|---|---|
| `design-director` | Intake, routing, review, and final handoff |
| `color-director` | Palette search, semantic roles, contrast, and tokens |
| `image-editor` | Recoloring, retouching, background changes, and source preservation |
| `layer-compositor` | Z-order, masks, overlays, depth, typography, and finishing |
| `prompt-optimizer` | Controllable image/video prompts, variations, and negative constraints |

The reusable instructions live in [`skills/`](./skills/), while the machine-readable team definition lives in [`agent-manifest.json`](./agent-manifest.json).

### Handoff contracts

Every specialist can pass structured work to the next specialist using:

- [`contracts/design-handoff.schema.json`](./contracts/design-handoff.schema.json)
- [`contracts/agent-result.schema.json`](./contracts/agent-result.schema.json)

An example end-to-end handoff is available at [`examples/brief-to-handoff.json`](./examples/brief-to-handoff.json).

### Provider adapters

The team can be loaded into different agent environments using the guides in [`integrations/`](./integrations/):

- [`integrations/claude.md`](./integrations/claude.md)
- [`integrations/manus.md`](./integrations/manus.md)
- [`integrations/generic-agent.md`](./integrations/generic-agent.md)

The instructions are provider-neutral: the agent framework supplies execution tools, while this repository supplies the creative process, palette source of truth, specialist roles, and quality gates.

### Token-efficient image workflow

The repository is optimized to reduce repeated context in image tasks. Do not load the 2.4 MB palette catalog or every agent and skill into a model request. Use the compact runtime packet instead:

```bash
node runtime/context-packer.js \
  --medium image \
  --query "luxury futuristic purple" \
  --category Purple \
  --format prompt
```

The packer returns only the selected palette, five semantic roles, the required specialist paths, the minimum contract, and a short verification policy. Supported profiles are `image`, `edit`, `video`, and `website`.

Recommended loading tiers:

| Tier | Context | Use |
|---|---|---|
| 0 | Manifest and task summary | Routing |
| 1 | One agent and one compact palette packet | Standard image generation |
| 2 | One agent, two or three skills, and one handoff contract | Editing, layers, or complex prompts |
| 3 | Full team and reports | Final review only |

The default is Tier 1. Palette packets can be cached across variations. This targets **up to 70% lower context usage** in typical multi-step visual tasks; the exact reduction depends on the model tokenizer, provider, and task complexity. Read [`token-efficiency.md`](./token-efficiency.md) for the full policy.

## Color families

The repository follows a logical sequence of 20 families, with 500 variations per family:

| Family | Focus | Family | Focus |
|---|---|---|---|
| Black | Dark and charcoal | Red | Energy and passion |
| Orange | Warmth and creativity | Yellow | Light and optimism |
| Green | Nature and balance | Turquoise | Freshness and clarity |
| Blue | Trust and calm | Indigo | Depth and focus |
| Purple | Imagination and luxury | Magenta | Expression and impact |
| Pink | Affection and softness | Brown | Earth and comfort |
| Terracotta | Artisanal and sunny | Gray | Urban neutrals |
| White | Clarity and minimalism | Pastel | Soft and welcoming |
| Neon | Vibrant and digital | Ocean | Deep and aquatic |
| Nature | Organic and alive | Monochromatic | Tonal scale |

```text
20 families × 500 variations = 10,000 palettes
```

## Main features

### Search and discovery

Search across the complete generated collection using:

- Palette number
- Palette name
- Color family
- Family description
- HEX color value

### Filtering and sorting

Use the controls above the palette grid to:

- View all palettes
- View one color family
- View saved Favorites
- Sort by original sequence
- Sort alphabetically by category
- Sort by average lightness
- Place Favorites first

### Favorites

Click the star on any palette card to save it. Favorites are stored locally in the browser with `localStorage`; no data is sent to a server.

The storage key is:

```text
palette-repo-favorites-v2
```

### Copy actions

| Action | Result |
|---|---|
| Click a color | Copies one HEX value |
| Click **Copy 5 colors** | Copies the complete palette |
| Click **Copy page** | Copies all palettes on the current page |
| Click **Export CSV** | Downloads the current filtered collection |

### Random palette

Click **Random** to select a palette from the current filtered collection. This makes it possible to explore a specific family or search result randomly instead of browsing sequentially.

### CSV export

The export includes one row per palette with these columns:

```text
ID, Name, Category, Description, Color 1, Color 2, Color 3, Color 4, Color 5
```

The generated CSV is UTF-8 encoded and works with Excel, Google Sheets, LibreOffice Calc, and Apple Numbers.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `/` | Focus the search field |
| `R` | Pick a random palette |
| `F` | Show Favorites |

Shortcuts are ignored while typing in an input or selecting an option from a dropdown.

## How the generator works

The application creates all palette objects from a compact JavaScript algorithm rather than storing 50,000 HEX values in a separate data file.

Each palette ID maps to:

```text
family index = floor((palette ID - 1) / 500)
variation index = (palette ID - 1) % 500
```

The generator uses HSL-inspired values and controlled variations of:

- Hue
- Saturation
- Lightness

Additional rules preserve the visual identity of special families such as **Black**, **White**, **Gray**, **Pastel**, **Neon**, and **Monochromatic**.

## Customization guide

All customization happens inside [`index.html`](./index.html).

### Change the collection size

Update these constants:

```javascript
const TOTAL = 10000;
const PER_CATEGORY = 500;
```

Keep the relationship consistent:

```text
TOTAL = number of families × PER_CATEGORY
```

### Add a new family

Add an entry to the `families` array:

```javascript
['Coral', 8, 72, 58, 'Warm and expressive']
```

The five values represent:

```text
[name, baseHue, baseSaturation, baseLightness, description]
```

### Change the visual theme

Edit the CSS variables near the top of [`index.html`](./index.html):

```css
:root {
  --bg: #0b1020;
  --accent: #8b7cff;
  --accent-2: #5eead4;
}
```

## Browser support

The repository is designed for modern versions of:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox
- Apple Safari

It uses standard browser capabilities including ES6 JavaScript, CSS Grid, CSS custom properties, the Clipboard API, `localStorage`, and Blob-based downloads.

## Performance notes

The collection is generated in memory, but only the current page is rendered into the DOM. Pagination prevents all 10,000 palette cards from being displayed simultaneously, keeping the interface responsive on common desktop and mobile devices.

## Privacy

This is a client-side project. It does not require:

- An account
- A backend
- A database
- An analytics service
- An external API

Favorites are stored only in the current browser profile.

## License

No license has been specified yet. Add an explicit license file before distributing this repository publicly or using it as a third-party dependency.
