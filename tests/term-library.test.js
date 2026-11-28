'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const terms = require('../data/term-library.js');

const palettes = [
  { id: 2, category: 'Blue', colors: ['#06142A', '#102A43', '#1D4E89', '#56CCF2', '#D9F3FF'] },
  { id: 1, category: 'Purple', colors: ['#120A20', '#3B1D5A', '#7B4BB7', '#D8B4FE', '#F8E7FF'] },
  { id: 3, category: 'Black', colors: ['#050505', '#151515', '#252525', '#353535', '#454545'] }
];

test('matches accented Portuguese and English aliases without partial-word matches', () => {
  assert.deepEqual(terms.matchTerms('luxury cyberpunk roxo').map((match) => match.id), ['purple', 'luxury', 'futuristic']);
  assert.equal(terms.matchTerms('artificial scenery').length, 0);
});

test('keeps the intentional Portuguese navy alias mapped to both blue and ocean concepts', () => {
  assert.deepEqual(terms.matchTerms('marinho').map((match) => match.id), ['blue', 'ocean']);
});

test('allows no other duplicate normalized aliases', () => {
  const owners = new Map();
  for (const concept of terms.concepts) {
    for (const alias of concept.terms) {
      const normalized = terms.normalize(alias);
      owners.set(normalized, [...(owners.get(normalized) || []), concept.id]);
    }
  }
  const duplicates = [...owners].filter(([, ids]) => ids.length > 1).map(([alias]) => alias).sort();
  assert.deepEqual(duplicates, ['marinho']);
});

test('ranks palettes using weighted visual concepts and category filters', () => {
  const ranked = terms.rankPalettes(palettes, 'luxury futuristic purple');
  assert.equal(ranked[0].palette.category, 'Purple');
  assert.equal(terms.rankPalettes(palettes, 'peaceful', 'Blue')[0].palette.category, 'Blue');
  assert.deepEqual(terms.rankPalettes(palettes, 'unrecognized words').map((item) => item.palette.id), [1, 2, 3]);
});

test('assigns the highest-contrast pair to background and text and reports its ratio', () => {
  const contrast = terms.paletteContrast(palettes[0].colors);
  const roles = terms.rolesFor(palettes[0].colors);
  assert.equal(roles.background, contrast.darker);
  assert.equal(roles.text, contrast.lighter);
  assert.equal(contrast.passesAA, contrast.ratio >= 4.5);
  assert.ok(contrast.ratio > 4.5);
});

test('keeps roles defined when a palette contains repeated colors', () => {
  const roles = terms.rolesFor(['#111111', '#111111', '#111111', '#111111', '#111111']);
  assert.deepEqual(Object.keys(roles), ['background', 'surface', 'primary', 'accent', 'text']);
  assert.ok(Object.values(roles).every((color) => color === '#111111'));
});
