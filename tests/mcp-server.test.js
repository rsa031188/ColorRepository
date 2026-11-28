'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

const server = path.join(__dirname, '..', 'mcp', 'server.js');

function request(messages) {
  const input = messages.map((message) => JSON.stringify(message)).join('\n') + '\n';
  const result = spawnSync(process.execPath, [server], { input, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

test('MCP server negotiates a supported protocol and exposes shared workflow tools', () => {
  const responses = request([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' }
  ]);
  assert.equal(responses[0].result.protocolVersion, '2025-03-26');
  assert.equal(responses[0].result.serverInfo.name, 'color-repository');
  assert.deepEqual(responses[1].result.tools.map((tool) => tool.name), [
    'get_design_workflow',
    'search_palettes',
    'get_palette',
    'generate_design_tokens',
    'build_image_prompt'
  ]);
});

test('workflow routes cover all repository skills with ordered specialist steps', () => {
  const responses = request([
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_design_workflow', arguments: { task: 'image_generation' } } },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'get_design_workflow', arguments: { task: 'image_edit' } } },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_design_workflow', arguments: { task: 'website_design' } } },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'get_design_workflow', arguments: { task: 'video_generation' } } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'get_design_workflow', arguments: { task: 'manage_terms' } } },
    { jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'get_design_workflow', arguments: { task: 'palette_selection' } } }
  ]);
  const skillPaths = new Set(responses.flatMap((response) => response.result.structuredContent.steps.map((step) => step.skill)));
  assert.deepEqual([...skillPaths].sort(), [
    'skills/image-editing/SKILL.md',
    'skills/image-generation-optimizer/SKILL.md',
    'skills/layer-composition/SKILL.md',
    'skills/palette-composition/SKILL.md',
    'skills/term-library-manager/SKILL.md'
  ]);
  assert.ok(responses.every((response) => response.result.structuredContent.efficiency.estimatedReductionPercent >= 70));
  const imageWorkflow = responses[0].result.structuredContent;
  assert.equal(imageWorkflow.contextMode, 'compact');
  assert.ok(imageWorkflow.steps.every((step) => Array.isArray(step.checklist)));
  assert.ok(imageWorkflow.efficiency.estimatedReductionPercent >= 70, JSON.stringify(imageWorkflow.efficiency));
  assert.match(imageWorkflow.efficiency.method, /Approximation/);
});

test('MCP resources expose instructions without exposing the full palette catalog', () => {
  const responses = request([
    { jsonrpc: '2.0', id: 1, method: 'resources/list' },
    { jsonrpc: '2.0', id: 2, method: 'resources/read', params: { uri: 'color-repository:///skills/term-library-manager/SKILL.md' } }
  ]);
  const listed = responses[0].result.resources.map((resource) => resource.uri);
  assert.ok(listed.includes('color-repository:///agents/design-director.md'));
  assert.ok(listed.includes('color-repository:///skills/term-library-manager/SKILL.md'));
  assert.ok(listed.includes('color-repository:///data/term-library.js'));
  assert.ok(!listed.includes('color-repository:///data/palettes.json'));
  assert.match(responses[1].result.contents[0].text, /Maintain `data\/term-library.js`/);
});

test('MCP tools semantically select palettes and disclose prompt-only rendering', () => {
  const responses = request([
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_palettes', arguments: { query: 'luxury futuristic purple', limit: 2 } } },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'build_image_prompt', arguments: { brief: 'luxury bottle, roxo', aspect_ratio: '4:5' } } }
  ]);
  const search = responses[0].result.structuredContent;
  const prompt = responses[1].result.structuredContent;
  assert.equal(search.results[0].category, 'Purple');
  assert.equal(prompt.rendering, 'prompt_only');
  assert.equal(prompt.prompt.aspectRatio, '4:5');
  assert.equal(prompt.palette.category, 'Purple');
  assert.ok(prompt.contrast.ratio > 0);
});
