'use strict';

const fs = require('node:fs');
const path = require('node:path');

const CHARS_PER_TOKEN_ESTIMATE = 4;

function addContextEfficiency(packet, baselineFiles, root) {
  const files = [...new Set(baselineFiles)];
  const baselineCharacters = files.reduce((total, file) => {
    const contents = fs.readFileSync(path.join(root, file), 'utf8');
    return total + contents.length;
  }, 0);
  const baselineEstimatedTokens = Math.ceil(baselineCharacters / CHARS_PER_TOKEN_ESTIMATE);
  packet.efficiency = {
    method: 'Approximation: 1 token per 4 characters; actual provider tokenizers vary.',
    scope: 'Selected full workflow role/skill instructions and contracts; excludes the manifest, user brief, assets, palette catalog, and provider system prompt.',
    baselineFiles: files.length,
    baselineCharacters,
    baselineEstimatedTokens,
    optimizedCharacters: 0,
    optimizedEstimatedTokens: 0,
    estimatedReductionPercent: 0
  };
  for (let iteration = 0; iteration < 4; iteration += 1) {
    const optimizedCharacters = JSON.stringify(packet).length;
    const optimizedEstimatedTokens = Math.ceil(optimizedCharacters / CHARS_PER_TOKEN_ESTIMATE);
    packet.efficiency.optimizedCharacters = optimizedCharacters;
    packet.efficiency.optimizedEstimatedTokens = optimizedEstimatedTokens;
    packet.efficiency.estimatedReductionPercent = baselineEstimatedTokens
      ? Math.round((1 - optimizedEstimatedTokens / baselineEstimatedTokens) * 100)
      : 0;
  }
  return packet;
}

module.exports = { addContextEfficiency };
