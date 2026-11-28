'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

const packer = path.join(__dirname, '..', 'runtime', 'context-packer.js');

function runPacker(...args) {
  return spawnSync(process.execPath, [packer, ...args], { encoding: 'utf8' });
}

test('context packer selects a semantically ranked palette and measured roles', () => {
  const result = runPacker('--medium', 'image', '--query', 'luxury futuristic purple', '--format', 'json');
  assert.equal(result.status, 0, result.stderr);
  const packet = JSON.parse(result.stdout);
  assert.equal(packet.palette.category, 'Purple');
  assert.deepEqual(packet.selection.matchedTerms.map((match) => match.label), ['Purple', 'Luxury', 'Futuristic']);
  assert.equal(packet.palette.contrast.passesAA, packet.palette.contrast.ratio >= 4.5);
  assert.equal(packet.load.termSource, 'data/term-library.js');
  assert.equal(packet.load.mode, 'compact');
  assert.ok(packet.workflow.steps.every((step) => Array.isArray(step.focus)));
  assert.equal(packet.efficiency.method.startsWith('Approximation:'), true);
  assert.ok(packet.efficiency.estimatedReductionPercent >= 70, JSON.stringify(packet.efficiency));
  assert.ok(packet.efficiency.baselineEstimatedTokens > packet.efficiency.optimizedEstimatedTokens);
  assert.match(packet.efficiency.scope, /excludes the manifest, user brief, assets, palette catalog, and provider system prompt/);
});

test('all supported profiles meet the configured compact-context target', () => {
  for (const medium of ['image', 'edit', 'video', 'website']) {
    const result = runPacker('--medium', medium, '--query', 'luxury futuristic purple', '--format', 'json');
    assert.equal(result.status, 0, result.stderr);
    const packet = JSON.parse(result.stdout);
    assert.ok(packet.efficiency.estimatedReductionPercent >= 70, `${medium}: ${JSON.stringify(packet.efficiency)}`);
  }
});

test('context packer rejects invalid IDs and categories instead of returning an unrelated palette', () => {
  const missingPalette = runPacker('--palette-id', '90000');
  assert.notEqual(missingPalette.status, 0);
  assert.match(missingPalette.stderr, /Palette 90000 was not found/);

  const missingCategory = runPacker('--category', 'not-a-family');
  assert.notEqual(missingCategory.status, 0);
  assert.match(missingCategory.stderr, /Unknown palette category/);
});

test('context packer labels unrecognized and category-conflicting terms as fallbacks', () => {
  const unknown = runPacker('--query', 'unmapped concept');
  const unknownPacket = JSON.parse(unknown.stdout);
  assert.match(unknownPacket.selection.reason, /No library terms matched/);

  const conflict = runPacker('--query', 'luxury', '--category', 'Blue');
  const conflictPacket = JSON.parse(conflict.stdout);
  assert.equal(conflictPacket.palette.category, 'Blue');
  assert.match(conflictPacket.selection.reason, /no mapped fit/);
});
