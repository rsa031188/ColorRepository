#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'palettes.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'agent-manifest.json'), 'utf8'));

const profiles = {
  image: { agent: 'agents/prompt-optimizer.md', skills: ['skills/palette-composition/SKILL.md', 'skills/image-generation-optimizer/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'image prompt package' },
  edit: { agent: 'agents/image-editor.md', skills: ['skills/palette-composition/SKILL.md', 'skills/image-editing/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'image edit plan' },
  video: { agent: 'agents/prompt-optimizer.md', skills: ['skills/palette-composition/SKILL.md', 'skills/image-generation-optimizer/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'video prompt package' },
  website: { agent: 'agents/color-director.md', skills: ['skills/palette-composition/SKILL.md', 'skills/layer-composition/SKILL.md'], output: 'website design token package' }
};

function args(argv) {
  const out = { medium: 'image', query: '', category: '', id: 0, limit: 3, format: 'json' };
  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i + 1];
    if (argv[i] === '--medium') out.medium = value;
    if (argv[i] === '--query') out.query = value || '';
    if (argv[i] === '--category') out.category = value || '';
    if (argv[i] === '--palette-id') out.id = Number(value || 0);
    if (argv[i] === '--limit') out.limit = Math.min(Math.max(Number(value || 3), 1), 5);
    if (argv[i] === '--format') out.format = value || 'json';
  }
  return out;
}

function score(palette, query) {
  if (!query) return 0;
  const terms = query.toLowerCase().split(/[,\s]+/).filter(Boolean);
  const text = `${palette.name} ${palette.category} ${palette.description} ${palette.colors.join(' ')}`.toLowerCase();
  return terms.reduce((total, term) => total + (text.includes(term) ? 1 : 0), 0);
}

function choose(options) {
  const profile = profiles[options.medium] || profiles.image;
  let candidates = data.palettes.filter((palette) => !options.category || palette.category.toLowerCase() === options.category.toLowerCase());
  if (options.id) candidates = candidates.filter((palette) => palette.id === options.id);
  candidates = candidates.sort((a, b) => score(b, options.query) - score(a, options.query) || a.id - b.id).slice(0, options.limit);
  const palette = candidates[0] || data.palettes[0];
  const [background, surface, primary, accent, text] = palette.colors;
  return {
    version: '1.0',
    mode: options.medium,
    output: profile.output,
    palette: { id: palette.id, name: palette.name, colors: palette.colors, roles: { background, surface, primary, accent, text } },
    load: { agent: profile.agent, skills: profile.skills, contracts: ['contracts/design-handoff.schema.json'], paletteSource: 'data/palettes.json' },
    instructions: ['Preserve the five selected colors.', 'Use semantic roles instead of inventing colors.', 'Return only the requested artifact and verification notes.'],
    alternatives: candidates.slice(1).map((item) => ({ id: item.id, name: item.name, colors: item.colors })),
    budget: manifest.contextPolicy
  };
}

const options = args(process.argv.slice(2));
const packet = choose(options);
if (options.format === 'prompt') {
  const p = packet.palette;
  console.log(`Role: ${packet.mode} designer\nPalette ${p.id} ${p.name}: ${p.colors.join(', ')}\nRoles: background ${p.roles.background}; surface ${p.roles.surface}; primary ${p.roles.primary}; accent ${p.roles.accent}; text ${p.roles.text}\nLoad only: ${packet.load.skills.join(', ')}\nOutput: ${packet.output}. Preserve the palette and include a short verification note.`);
} else {
  const compact = JSON.stringify(packet);
  console.log(compact);
  console.error(`context_chars=${compact.length} estimated_tokens=${Math.ceil(compact.length / 4)}`);
}
