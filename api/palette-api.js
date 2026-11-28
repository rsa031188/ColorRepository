#!/usr/bin/env node
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const PORT = Number(process.env.PORT || 8787);
const DATA_PATH = path.join(__dirname, '..', 'data', 'palettes.json');
const repository = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const palettes = repository.palettes;

function send(res, status, body) {
  const payload = JSON.stringify(body, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store'
  });
  res.end(payload);
}

function findPalettes(url) {
  const query = (url.searchParams.get('query') || '').toLowerCase().trim();
  const category = url.searchParams.get('category');
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 24), 1), 500);
  const offset = Math.max(Number(url.searchParams.get('offset') || 0), 0);
  const filtered = palettes.filter((palette) => {
    const matchesCategory = !category || category === 'all' || palette.category.toLowerCase() === category.toLowerCase();
    const haystack = `${palette.id} ${palette.name} ${palette.category} ${palette.description} ${palette.colors.join(' ')}`.toLowerCase();
    return matchesCategory && (!query || haystack.includes(query));
  });
  return { total: filtered.length, offset, limit, results: filtered.slice(offset, offset + limit) };
}

function tokensFor(palette) {
  const [background, surface, primary, accent, text] = palette.colors;
  return {
    paletteId: palette.id,
    name: palette.name,
    category: palette.category,
    colors: palette.colors,
    roles: { background, surface, primary, accent, text },
    css: `:root {\n  --color-background: ${background};\n  --color-surface: ${surface};\n  --color-primary: ${primary};\n  --color-accent: ${accent};\n  --color-text: ${text};\n}`
  };
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method !== 'GET') return send(res, 405, { error: 'Only GET is supported.' });
  if (url.pathname === '/health') return send(res, 200, { status: 'ok', total: palettes.length });
  if (url.pathname === '/families') return send(res, 200, repository.families);
  if (url.pathname === '/palettes') return send(res, 200, findPalettes(url));
  const paletteMatch = url.pathname.match(/^\/palettes\/(\d+)$/);
  if (paletteMatch) {
    const palette = palettes.find((item) => item.id === Number(paletteMatch[1]));
    return palette ? send(res, 200, palette) : send(res, 404, { error: 'Palette not found.' });
  }
  const tokenMatch = url.pathname.match(/^\/palettes\/(\d+)\/tokens$/);
  if (tokenMatch) {
    const palette = palettes.find((item) => item.id === Number(tokenMatch[1]));
    return palette ? send(res, 200, tokensFor(palette)) : send(res, 404, { error: 'Palette not found.' });
  }
  return send(res, 404, { error: 'Route not found.' });
});

server.listen(PORT, () => {
  console.log(`Palette API listening at http://localhost:${PORT}`);
});
