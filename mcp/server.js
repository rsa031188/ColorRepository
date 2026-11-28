#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { findPalettes, palettes, tokensFor } = require('../api/palette-api.js');
const terms = require('../data/term-library.js');

const ROOT = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'agent-manifest.json'), 'utf8'));
const SERVER_NAME = 'color-repository';
const PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const ASPECT_RATIOS = ['1:1', '4:5', '3:2', '16:9', '9:16'];
const paletteFamilies = [...new Set(palettes.map((palette) => palette.category))];

const workflows = {
  image_generation: [
    { agent: 'agents/color-director.md', skill: 'skills/palette-composition/SKILL.md', output: 'palette handoff with roles and contrast notes' },
    { agent: 'agents/prompt-optimizer.md', skill: 'skills/image-generation-optimizer/SKILL.md', output: 'primary prompt, negative prompt, parameters, and verification checklist' },
    { agent: 'agents/layer-compositor.md', skill: 'skills/layer-composition/SKILL.md', output: 'layer order, hierarchy, and post-production notes' }
  ],
  image_edit: [
    { agent: 'agents/color-director.md', skill: 'skills/palette-composition/SKILL.md', output: 'palette handoff with roles and contrast notes' },
    { agent: 'agents/image-editor.md', skill: 'skills/image-editing/SKILL.md', output: 'non-destructive image edit plan' },
    { agent: 'agents/layer-compositor.md', skill: 'skills/layer-composition/SKILL.md', output: 'layer order, masks, and finishing notes' }
  ],
  website_design: [
    { agent: 'agents/color-director.md', skill: 'skills/palette-composition/SKILL.md', output: 'palette and semantic design tokens' },
    { agent: 'agents/layer-compositor.md', skill: 'skills/layer-composition/SKILL.md', output: 'visual hierarchy, layout, and component guidance' }
  ],
  video_generation: [
    { agent: 'agents/color-director.md', skill: 'skills/palette-composition/SKILL.md', output: 'palette handoff with motion-color roles' },
    { agent: 'agents/prompt-optimizer.md', skill: 'skills/image-generation-optimizer/SKILL.md', output: 'video prompt, negative constraints, and shot variation' },
    { agent: 'agents/layer-compositor.md', skill: 'skills/layer-composition/SKILL.md', output: 'layer and scene-transition plan' }
  ],
  palette_selection: [
    { agent: 'agents/color-director.md', skill: 'skills/palette-composition/SKILL.md', output: 'ranked palette options with contrast notes' }
  ],
  manage_terms: [
    { agent: 'agents/color-director.md', skill: 'skills/term-library-manager/SKILL.md', output: 'reviewed bilingual aliases and family mappings' }
  ]
};

const resourcePaths = [
  'agent-manifest.json',
  'agents/design-director.md',
  ...manifest.agents.filter((file) => file !== 'agents/design-director.md'),
  ...manifest.skills,
  ...manifest.contracts,
  ...manifest.integrationGuides,
  'data/term-library.js',
  'runtime/README.md',
  'token-efficiency.md'
];
const resources = new Map(resourcePaths.map((file) => [`color-repository:///${file}`, file]));

const tools = [
  {
    name: 'get_design_workflow',
    description: 'Route a visual task to the repository coordinator, the minimal ordered specialist roles, and the exact skill resources to load.',
    inputSchema: {
      type: 'object',
      properties: { task: { type: 'string', enum: Object.keys(workflows) } },
      required: ['task'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true }
  },
  {
    name: 'search_palettes',
    description: 'Search or semantically rank palettes using bilingual terms; returns a bounded page and recognized terms.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        category: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
        offset: { type: 'integer', minimum: 0 }
      },
      additionalProperties: false
    },
    annotations: { readOnlyHint: true }
  },
  {
    name: 'get_palette',
    description: 'Retrieve one exact palette by ID.',
    inputSchema: {
      type: 'object',
      properties: { palette_id: { type: 'integer', minimum: 1 } },
      required: ['palette_id'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true }
  },
  {
    name: 'generate_design_tokens',
    description: 'Return semantic color roles, a measured background/text contrast pair, and CSS variables for one palette.',
    inputSchema: {
      type: 'object',
      properties: { palette_id: { type: 'integer', minimum: 1 } },
      required: ['palette_id'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true }
  },
  {
    name: 'build_image_prompt',
    description: 'Build a local, palette-aware prompt package. This prepares prompt text only and never calls an image-generation service.',
    inputSchema: {
      type: 'object',
      properties: {
        brief: { type: 'string', minLength: 1 },
        aspect_ratio: { type: 'string', enum: ASPECT_RATIOS },
        category: { type: 'string' },
        palette_id: { type: 'integer', minimum: 1 }
      },
      required: ['brief'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true }
  }
];

function workflowFor(task) {
  const steps = workflows[task];
  if (!steps) throw new Error(`Unknown task "${task}".`);
  const contractUris = [
    'color-repository:///contracts/agent-result.schema.json',
    'color-repository:///contracts/design-handoff.schema.json'
  ];
  return {
    coordinator: 'agents/design-director.md',
    coordinatorUri: 'color-repository:///agents/design-director.md',
    task,
    rendering: manifest.imageRendering,
    steps: steps.map((step, index) => ({
      order: index + 1,
      agent: step.agent,
      skill: step.skill,
      skillUri: `color-repository:///${step.skill}`,
      output: step.output
    })),
    contracts: contractUris,
    review: ['preserve the chosen five-color palette', 'verify contrast and technical constraints', 'state assumptions and provider limitations'],
    integration: 'If agent delegation is unavailable, execute the listed roles sequentially and merge their outputs in the coordinator.'
  };
}

function promptFor(args) {
  const brief = typeof args.brief === 'string' ? args.brief.trim() : '';
  if (!brief) throw new Error('brief must be a non-empty string.');
  const aspectRatio = args.aspect_ratio || '1:1';
  if (!ASPECT_RATIOS.includes(aspectRatio)) throw new Error(`Unsupported aspect_ratio "${aspectRatio}".`);
  if (args.palette_id !== undefined && (!Number.isInteger(args.palette_id) || args.palette_id < 1)) {
    throw new Error('palette_id must be a positive integer.');
  }

  const category = args.category || '';
  const family = paletteFamilies.find((item) => terms.normalize(item) === terms.normalize(category));
  if (category && !family) {
    throw new Error(`Unknown palette category "${category}".`);
  }
  const matches = terms.matchTerms(brief);
  let selected;
  if (args.palette_id !== undefined) {
    const palette = palettes.find((item) => item.id === args.palette_id);
    if (!palette) throw new Error(`Palette ${args.palette_id} was not found.`);
    if (family && palette.category !== family) throw new Error(`Palette ${args.palette_id} is not in category "${category}".`);
    selected = { palette, score: 0 };
  } else {
    const ranked = terms.rankPalettes(palettes, brief, family);
    if (!ranked.length) throw new Error(family ? `No palettes found in category "${family}".` : 'No palettes are available.');
    selected = ranked[0];
  }

  const palette = selected.palette;
  const roles = terms.rolesFor(palette.colors);
  const contrast = terms.paletteContrast(palette.colors);
  const roleText = `Background ${roles.background}; surface ${roles.surface}; primary ${roles.primary}; accent ${roles.accent}; text ${roles.text}.`;
  const matched = matches.map(({ label, term }) => ({ label, term }));
  const positivePrompt = `${brief}. Make the described subject the clear focal point, with a coherent visual hierarchy and composition suited to a ${aspectRatio} image. Use this five-color palette as visual direction: ${palette.colors.join(', ')}. Color roles: ${roleText} Keep lighting and materials consistent with the brief. Do not invent extra brand colors; exact HEX reproduction is not guaranteed. Add precise typography or logos in post-production.`;
  const negativePrompt = 'Unrequested text, logos, watermarks, clutter, duplicate focal subjects, conflicting color palette, inconsistent lighting.';
  return {
    rendering: 'prompt_only',
    prompt: { positive: positivePrompt, negative: negativePrompt, aspectRatio },
    palette: { id: palette.id, name: palette.name, category: palette.category, colors: palette.colors, roles },
    contrast: { ratio: Number(contrast.ratio.toFixed(2)), passesAA: contrast.passesAA },
    selection: {
      matchedTerms: matched,
      reason: args.palette_id !== undefined
        ? 'Selected by explicit palette ID.'
        : selected.score > 0
          ? 'Ranked by recognized library terms.'
          : matches.length
            ? 'Recognized terms have no mapped fit; selected a deterministic fallback.'
            : 'No library terms matched; selected a deterministic fallback.'
    }
  };
}

function callTool(name, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Tool arguments must be a JSON object.');
  if (name === 'get_design_workflow') return workflowFor(args.task);
  if (name === 'search_palettes') {
    const limit = args.limit === undefined ? 24 : args.limit;
    const offset = args.offset === undefined ? 0 : args.offset;
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('limit must be an integer from 1 to 100.');
    if (!Number.isInteger(offset) || offset < 0) throw new Error('offset must be a non-negative integer.');
    const url = new URL('http://localhost/palettes');
    if (args.query) url.searchParams.set('query', String(args.query));
    if (args.category) url.searchParams.set('category', String(args.category));
    url.searchParams.set('limit', String(limit));
    url.searchParams.set('offset', String(offset));
    return findPalettes(url);
  }
  if (name === 'get_palette' || name === 'generate_design_tokens') {
    if (!Number.isInteger(args.palette_id) || args.palette_id < 1) throw new Error('palette_id must be a positive integer.');
    const palette = palettes.find((item) => item.id === args.palette_id);
    if (!palette) throw new Error(`Palette ${args.palette_id} was not found.`);
    return name === 'get_palette' ? palette : tokensFor(palette);
  }
  if (name === 'build_image_prompt') return promptFor(args);
  throw new Error(`Unknown tool "${name}".`);
}

function resourceList() {
  return [...resources].map(([uri, file]) => ({
    uri,
    name: file,
    mimeType: file.endsWith('.json') ? 'application/json' : file.endsWith('.md') ? 'text/markdown' : 'text/plain',
    description: `Repository resource: ${file}`
  }));
}

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function rpcError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

async function handle(message) {
  if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    if (message && message.id !== undefined) rpcError(message.id, -32600, 'Invalid JSON-RPC request.');
    return;
  }
  const id = message.id;
  const params = message.params || {};
  const notification = id === undefined;
  if (notification && message.method !== 'notifications/initialized' && message.method !== 'notifications/cancelled' && message.method !== 'notifications/exit') {
    return;
  }
  if (message.method === 'notifications/exit') {
    process.exit(0);
    return;
  }
  if (notification) return;

  try {
    let result;
    switch (message.method) {
      case 'initialize': {
        const requested = params.protocolVersion;
        result = {
          protocolVersion: PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0],
          capabilities: { tools: { listChanged: false }, resources: { subscribe: false, listChanged: false } },
          serverInfo: { name: SERVER_NAME, version: manifest.version }
        };
        break;
      }
      case 'ping':
      case 'shutdown':
        result = {};
        break;
      case 'tools/list':
        result = { tools };
        break;
      case 'tools/call': {
        try {
          const output = callTool(params.name, params.arguments || {});
          result = { content: [{ type: 'text', text: JSON.stringify(output) }], structuredContent: output, isError: false };
        } catch (error) {
          result = { content: [{ type: 'text', text: error.message }], isError: true };
        }
        break;
      }
      case 'resources/list':
        result = { resources: resourceList() };
        break;
      case 'resources/read': {
        const file = resources.get(params.uri);
        if (!file) {
          rpcError(id, -32602, 'Unknown or unsupported resource URI.');
          return;
        }
        result = {
          contents: [{
            uri: params.uri,
            mimeType: file.endsWith('.json') ? 'application/json' : file.endsWith('.md') ? 'text/markdown' : 'text/plain',
            text: fs.readFileSync(path.join(ROOT, file), 'utf8')
          }]
        };
        break;
      }
      default:
        rpcError(id, -32601, `Method not found: ${message.method}`);
        return;
    }
    send({ jsonrpc: '2.0', id, result });
  } catch (error) {
    rpcError(id, -32603, error.message);
  }
}

const input = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
input.on('line', (line) => {
  try {
    handle(JSON.parse(line));
  } catch (error) {
    rpcError(null, -32700, `Parse error: ${error.message}`);
  }
});
