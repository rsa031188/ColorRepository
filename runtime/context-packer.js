#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'palettes.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'agent-manifest.json'), 'utf8'));
const terms = require(path.join(ROOT, 'data', 'term-library.js'));

const profiles = {
  image: { agent: 'agents/prompt-optimizer.md', skills: ['skills/palette-composition/SKILL.md', 'skills/image-generation-optimizer/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'image prompt package' },
  edit: { agent: 'agents/image-editor.md', skills: ['skills/palette-composition/SKILL.md', 'skills/image-editing/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'image edit plan' },
  video: { agent: 'agents/prompt-optimizer.md', skills: ['skills/palette-composition/SKILL.md', 'skills/image-generation-optimizer/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'video prompt package' },
  website: { agent: 'agents/color-director.md', skills: ['skills/palette-composition/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'website design token package' }
};

function args(argv) {
  const out = { medium: 'image', query: '', category: '', id: 0, limit: 3, format: 'json' };
  for (let i = 0; i < argv.length; i += 1) {
    const option = argv[i];
    if (!['--medium', '--query', '--category', '--palette-id', '--limit', '--format'].includes(option)) {
      throw new Error(`Unknown option: ${option}`);
    }
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for ${option}`);
    i += 1;
    if (option === '--medium') out.medium = value;
    if (option === '--query') out.query = value;
    if (option === '--category') out.category = value;
    if (option === '--palette-id') out.id = Number(value);
    if (option === '--limit') out.limit = Number(value);
    if (option === '--format') out.format = value;
  }
  if (!profiles[out.medium]) throw new Error(`Unsupported medium "${out.medium}". Use image, edit, video, or website.`);
  if (!['json', 'prompt'].includes(out.format)) throw new Error(`Unsupported format "${out.format}". Use json or prompt.`);
  if (!Number.isInteger(out.limit) || out.limit < 1 || out.limit > 5) throw new Error('--limit must be an integer from 1 to 5.');
  if (!Number.isInteger(out.id) || out.id < 0) throw new Error('--palette-id must be a positive integer.');
  if (out.id === 0 && argv.includes('--palette-id')) throw new Error('--palette-id must be a positive integer.');
  return out;
}

function choose(options) {
  const profile = profiles[options.medium];
  if (options.category && !data.families.some((family) => terms.normalize(family) === terms.normalize(options.category))) {
    throw new Error(`Unknown palette category "${options.category}".`);
  }
  let candidates = terms.rankPalettes(data.palettes, options.query, options.category);
  if (options.id) candidates = candidates.filter((entry) => entry.palette.id === options.id);
  if (!candidates.length) {
    throw new Error(options.id
      ? `Palette ${options.id} was not found${options.category ? ` in category "${options.category}"` : ''}.`
      : `No palettes found${options.category ? ` in category "${options.category}"` : ''}.`);
  }
  candidates = candidates.slice(0, options.limit);
  const palette = candidates[0].palette;
  const matches = terms.matchTerms(options.query);
  const contrast = terms.paletteContrast(palette.colors);
  const roles = terms.rolesFor(palette.colors);
  const matchedCategories = matches.length
    ? [...new Set(matches.flatMap((match) => match.categories))]
    : [];
  const semanticFit = candidates[0].score > 0;
  const selectionReason = options.id
    ? 'Selected by explicit palette ID.'
    : matches.length && semanticFit
      ? `Ranked by recognized terms: ${matches.map((match) => match.label).join(', ')}.`
      : matches.length
        ? 'Recognized terms have no mapped fit in the requested category; used a deterministic fallback.'
        : 'No library terms matched; selected the first palette in the requested category.';
  return {
    version: '1.0',
    mode: options.medium,
    output: profile.output,
    palette: { id: palette.id, name: palette.name, category: palette.category, colors: palette.colors, roles, contrast: { ratio: Number(contrast.ratio.toFixed(2)), passesAA: contrast.passesAA } },
    selection: { reason: selectionReason, matchedTerms: matches.map(({ label, term }) => ({ label, term })), suggestedCategories: matchedCategories },
    load: { agent: profile.agent, skills: profile.skills, contracts: ['contracts/design-handoff.schema.json'], paletteSource: 'data/palettes.json', termSource: 'data/term-library.js' },
    instructions: ['Preserve the five selected colors.', 'Use semantic roles instead of inventing colors.', 'Return only the requested artifact and verification notes.'],
    alternatives: candidates.slice(1).map(({ palette: item, score }) => ({ id: item.id, name: item.name, category: item.category, score, colors: item.colors })),
    budget: manifest.contextPolicy
  };
}

try {
  const options = args(process.argv.slice(2));
  const packet = choose(options);
  if (options.format === 'prompt') {
    const p = packet.palette;
    const matched = packet.selection.matchedTerms.map((match) => `${match.label} (${match.term})`).join(', ') || 'none';
    const contrastNote = `Measured palette contrast: ${p.contrast.ratio}:1 (${p.contrast.passesAA ? 'at least AA for this color pair' : 'below AA for this color pair'}).`;
    console.log(`Role: ${packet.mode} designer\nRecognized terms: ${matched}\nPalette ${p.id} ${p.name}: ${p.colors.join(', ')}\nRoles: background ${p.roles.background}; surface ${p.roles.surface}; primary ${p.roles.primary}; accent ${p.roles.accent}; text ${p.roles.text}\n${contrastNote}\nSelection: ${packet.selection.reason}\nLoad only: ${packet.load.skills.join(', ')}\nOutput: ${packet.output}. Preserve the palette and include a short verification note.`);
  } else {
    const compact = JSON.stringify(packet);
    console.log(compact);
    console.error(`context_chars=${compact.length} estimated_tokens=${Math.ceil(compact.length / 4)}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
