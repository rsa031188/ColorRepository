# 10,000 Color Palette Repository

A searchable, lightweight color palette repository containing **10,000 deterministic palettes**, with **5 colors per palette**. The collection is organized into 20 color families and can be explored directly in the browser through a single self-contained HTML file.

## Features

- 10,000 generated palettes
- 5 colors in every palette
- 50,000 cataloged color values
- 20 color families, including:
  - Black
  - Red
  - Orange
  - Yellow
  - Green
  - Turquoise
  - Blue
  - Indigo
  - Purple
  - Magenta
  - Pink
  - Brown
  - Terracotta
  - Gray
  - White
  - Pastel
  - Neon
  - Ocean
  - Nature
  - Monochromatic
- Search by palette number, name, category, description, or HEX value
- Filter palettes by color family
- Sort by sequence, category, lightness, or favorite status
- Save favorite palettes with browser local storage
- Choose a random palette from the current filtered collection
- Copy an individual HEX color with one click
- Copy all five colors from a palette
- Copy the palettes currently shown on the page
- Export filtered results as a CSV file
- Responsive layout for desktop, tablet, and mobile screens
- No framework, build process, database, or external dependency required

## Project Structure

```text
.
├── Paleta_Cores.html   # Complete browser application
└── README.md           # Project documentation
```

The application is intentionally self-contained. The palette data is generated deterministically in JavaScript instead of being stored as a large static data file. This keeps the repository lightweight while ensuring that the same palette ID always produces the same five colors.

## Getting Started

### Option 1: Open directly

Double-click `Paleta_Cores.html` or open it with any modern browser.

### Option 2: Run a local server

A local server is recommended for the most consistent clipboard and browser behavior.

With Python:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/Paleta_Cores.html
```

With Node.js and `npx`:

```bash
npx serve .
```

## How Palette Generation Works

Each palette is identified by an ID from `1` to `10,000`.

The ID maps to one of 20 color families, with 500 palette variations per family:

```text
20 families × 500 variations = 10,000 palettes
```

Each palette contains five colors generated from HSL-based color parameters. The generator applies controlled variations to hue, saturation, and lightness. Special rules are used for families such as Black, White, Gray, Pastel, Neon, and Monochromatic so that their visual characteristics remain consistent.

Because the algorithm is deterministic, palette `#00001` will always return the same colors unless the generation rules are changed in the source code.

## Using the Interface

### Search

Use the search field to find palettes by:

- Palette ID
- Palette name
- Color family
- Description
- HEX color value

### Categories

Use the category selector to browse one color family at a time. The **Favorites** option displays only palettes saved in the current browser.

### Sorting

Available sorting modes:

- **Sequence** — original logical repository order
- **Category** — alphabetical color-family order
- **Lightness** — brightest palettes first
- **Favorites first** — saved palettes before the rest

### Favorites

Click the star icon on a palette card to add or remove it from Favorites. Favorite IDs are stored in `localStorage` under the key:

```text
palette-repo-favorites-v2
```

Favorites are local to the browser and are not uploaded to a server.

### Copying Colors

- Hover over a color to reveal its HEX value.
- Click a color to copy its HEX code.
- Click **Copy 5 colors** to copy the complete palette.
- Click **Copy page** to copy all palettes displayed on the current page.

### CSV Export

The **Export CSV** button exports the current filtered collection. The file includes:

- ID
- Name
- Category
- Description
- Color 1
- Color 2
- Color 3
- Color 4
- Color 5

The export uses UTF-8 encoding and can be opened in spreadsheet applications such as Excel, Google Sheets, LibreOffice Calc, or Numbers.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `/` | Focus the search field |
| `R` | Select a random palette |
| `F` | Show Favorites |

Shortcuts are disabled while typing in an input or using a select control.

## Customization

The application can be customized by editing `Paleta_Cores.html` directly.

### Change the number of palettes per family

Update the `PER_CATEGORY` constant:

```javascript
const TOTAL = 10000;
const PER_CATEGORY = 500;
```

The total number of palettes must remain consistent with the number of families:

```text
TOTAL = number of families × PER_CATEGORY
```

### Add a new color family

Add a new item to the `families` array:

```javascript
['Coral', 8, 72, 58, 'Warm and expressive']
```

Each family entry contains:

```text
[name, baseHue, baseSaturation, baseLightness, description]
```

### Change the visual theme

The main interface colors are defined as CSS variables at the top of the stylesheet:

```css
:root {
  --bg: #0b1020;
  --accent: #8b7cff;
  --accent-2: #5eead4;
}
```

## Browser Support

The repository is designed for modern browsers with support for:

- ES6 JavaScript
- CSS Grid
- CSS custom properties
- Clipboard API
- `localStorage`
- Blob-based file downloads

Recommended browsers include current versions of Chrome, Edge, Firefox, and Safari.

## Privacy

This project runs entirely in the browser. It does not require an account, backend, database, analytics service, or external API. Favorite palettes are stored locally in the browser only.

## Performance Notes

The full palette collection is generated once in memory, but only the palettes for the current page are rendered to the DOM. Pagination prevents all 10,000 cards from being displayed at the same time, keeping navigation practical on standard devices.

## License

No license has been specified for this repository yet. Add an explicit license file before distributing the project publicly or using it as a third-party dependency.
