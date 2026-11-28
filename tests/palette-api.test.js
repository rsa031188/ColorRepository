'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { findPalettes, tokensFor } = require('../api/palette-api.js');
const repository = require('../data/palettes.json');

test('API semantic search ranks a brief into mapped palette families', () => {
  const result = findPalettes(new URL('http://localhost/palettes?query=luxury%20futuristic%20purple&limit=2'));
  assert.equal(result.total, 4000);
  assert.equal(result.results.length, 2);
  assert.equal(result.results[0].category, 'Purple');
  assert.deepEqual(result.matchedTerms.map((match) => match.label), ['Purple', 'Luxury', 'Futuristic']);
});

test('API retains literal lookup for unrecognized queries', () => {
  const result = findPalettes(new URL('http://localhost/palettes?query=4201'));
  assert.equal(result.results[0].id, 4201);
});

test('palette tokens report measured contrast and consistent semantic roles', () => {
  const palette = repository.palettes.find((item) => item.id === 4201);
  const tokens = tokensFor(palette);
  assert.ok(palette.colors.includes(tokens.roles.background));
  assert.ok(palette.colors.includes(tokens.roles.text));
  assert.equal(typeof tokens.contrast.ratio, 'number');
  assert.equal(tokens.contrast.passesAA, tokens.contrast.ratio >= 4.5);
  assert.match(tokens.css, /--color-background:/);
});
