(function (root, factory) {
  const library = factory();
  if (typeof module === 'object' && module.exports) module.exports = library;
  else root.TermLibrary = library;
}(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const concepts = [
    { id: 'black', label: 'Black', terms: ['black', 'dark', 'charcoal', 'preto', 'preta', 'escuro', 'escura'], categories: ['Black', 'Gray', 'Monochromatic'] },
    { id: 'red', label: 'Red', terms: ['red', 'crimson', 'scarlet', 'vermelho', 'vermelha', 'rubro'], categories: ['Red', 'Terracotta', 'Magenta'] },
    { id: 'orange', label: 'Orange', terms: ['orange', 'amber', 'warm', 'laranja', 'ambar', 'quente'], categories: ['Orange', 'Terracotta', 'Yellow'] },
    { id: 'yellow', label: 'Yellow', terms: ['yellow', 'gold', 'golden', 'sunshine', 'amarelo', 'amarela', 'dourado', 'dourada'], categories: ['Yellow', 'Orange', 'Nature'] },
    { id: 'green', label: 'Green', terms: ['green', 'emerald', 'verdant', 'verde', 'esmeralda'], categories: ['Green', 'Nature', 'Turquoise'] },
    { id: 'turquoise', label: 'Turquoise', terms: ['turquoise', 'teal', 'cyan', 'aqua', 'turquesa', 'ciano'], categories: ['Turquoise', 'Ocean', 'Blue'] },
    { id: 'blue', label: 'Blue', terms: ['blue', 'navy', 'azure', 'azul', 'marinho'], categories: ['Blue', 'Ocean', 'Indigo'] },
    { id: 'indigo', label: 'Indigo', terms: ['indigo', 'midnight', 'anil'], categories: ['Indigo', 'Blue', 'Purple'] },
    { id: 'purple', label: 'Purple', terms: ['purple', 'violet', 'lilac', 'lavender', 'roxo', 'roxa', 'violeta', 'lilas', 'lavanda'], categories: ['Purple', 'Indigo', 'Magenta'] },
    { id: 'magenta', label: 'Magenta', terms: ['magenta', 'fuchsia', 'fucsia', 'pink purple'], categories: ['Magenta', 'Pink', 'Purple'] },
    { id: 'pink', label: 'Pink', terms: ['pink', 'rose', 'blush', 'rosa', 'rosado', 'rosada'], categories: ['Pink', 'Magenta', 'Pastel'] },
    { id: 'brown', label: 'Brown', terms: ['brown', 'earth', 'earthy', 'chocolate', 'marrom', 'terra', 'terroso'], categories: ['Brown', 'Nature', 'Terracotta'] },
    { id: 'terracotta', label: 'Terracotta', terms: ['terracotta', 'clay', 'copper', 'terracota', 'argila', 'cobre'], categories: ['Terracotta', 'Orange', 'Brown'] },
    { id: 'gray', label: 'Gray', terms: ['gray', 'grey', 'silver', 'cinza', 'prata'], categories: ['Gray', 'Monochromatic', 'Blue'] },
    { id: 'white', label: 'White', terms: ['white', 'ivory', 'cream', 'branco', 'branca', 'marfim', 'creme'], categories: ['White', 'Pastel', 'Gray'] },
    { id: 'pastel', label: 'Pastel', terms: ['pastel', 'soft', 'gentle', 'delicate', 'suave', 'delicado', 'delicada'], categories: ['Pastel', 'Pink', 'Turquoise'] },
    { id: 'neon', label: 'Neon', terms: ['neon', 'electric', 'glow', 'vibrant', 'eletrico', 'eletrica', 'vibrante'], categories: ['Neon', 'Magenta', 'Turquoise'] },
    { id: 'ocean', label: 'Ocean', terms: ['ocean', 'sea', 'marine', 'aquatic', 'oceano', 'mar', 'marinho'], categories: ['Ocean', 'Blue', 'Turquoise'] },
    { id: 'nature', label: 'Nature', terms: ['nature', 'natural', 'forest', 'organic', 'natureza', 'floresta', 'organico', 'organica'], categories: ['Nature', 'Green', 'Brown'] },
    { id: 'monochromatic', label: 'Monochromatic', terms: ['monochrome', 'monochromatic', 'tonal', 'monocromatico', 'monocromatica', 'tons de'], categories: ['Monochromatic', 'Gray', 'Black'] },
    { id: 'luxury', label: 'Luxury', terms: ['luxury', 'luxurious', 'elegant', 'premium', 'luxo', 'luxuoso', 'luxuosa', 'elegante', 'sofisticado', 'sofisticada'], categories: ['Purple', 'Black', 'Brown', 'Monochromatic'] },
    { id: 'futuristic', label: 'Futuristic', terms: ['futuristic', 'cyberpunk', 'sci fi', 'science fiction', 'digital', 'futurista', 'ciberpunk', 'ficcao cientifica'], categories: ['Neon', 'Blue', 'Purple', 'Black'] },
    { id: 'calm', label: 'Calm', terms: ['calm', 'peaceful', 'serene', 'tranquil', 'calmo', 'calma', 'sereno', 'serena', 'tranquilo', 'tranquila'], categories: ['Blue', 'Green', 'Pastel', 'Ocean'] },
    { id: 'romantic', label: 'Romantic', terms: ['romantic', 'romance', 'love', 'romantico', 'romantica', 'amor'], categories: ['Pink', 'Red', 'Purple'] },
    { id: 'minimal', label: 'Minimal', terms: ['minimal', 'minimalist', 'clean', 'minimalista', 'limpo', 'limpa'], categories: ['White', 'Gray', 'Monochromatic', 'Black'] },
    { id: 'summer', label: 'Summer', terms: ['summer', 'tropical', 'sunny', 'verao', 'ensolarado', 'ensolarada'], categories: ['Yellow', 'Orange', 'Turquoise', 'Pink'] }
  ];
  const contrastCache = new Map();

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  function matchTerms(text) {
    const normalized = ` ${normalize(text)} `;
    if (!normalized.trim()) return [];
    return concepts.reduce((matches, concept) => {
      const term = concept.terms
        .map(normalize)
        .sort((a, b) => b.length - a.length)
        .find((candidate) => normalized.includes(` ${candidate} `));
      if (term) matches.push({ id: concept.id, label: concept.label, term, categories: concept.categories });
      return matches;
    }, []);
  }

  function relativeLuminance(hex) {
    const channels = hex.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16) / 255);
    const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  function contrast(first, second) {
    const values = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  }

  function paletteContrast(colors) {
    const key = colors.join('|');
    if (contrastCache.has(key)) return contrastCache.get(key);
    let best = { ratio: 1, darker: colors[0], lighter: colors[1] || colors[0], darkerIndex: 0, lighterIndex: colors.length > 1 ? 1 : 0 };
    for (let first = 0; first < colors.length; first += 1) {
      for (let second = first + 1; second < colors.length; second += 1) {
        const ratio = contrast(colors[first], colors[second]);
        if (ratio > best.ratio) {
          const firstLuminance = relativeLuminance(colors[first]);
          const secondLuminance = relativeLuminance(colors[second]);
          const firstIsDarker = firstLuminance <= secondLuminance;
          best = {
            ratio,
            darker: firstIsDarker ? colors[first] : colors[second],
            lighter: firstIsDarker ? colors[second] : colors[first],
            darkerIndex: firstIsDarker ? first : second,
            lighterIndex: firstIsDarker ? second : first
          };
        }
      }
    }
    const result = { ...best, passesAA: best.ratio >= 4.5 };
    contrastCache.set(key, result);
    return result;
  }

  function rolesFor(colors) {
    const contrastPair = paletteContrast(colors);
    const remaining = colors.filter((color, index) => index !== contrastPair.darkerIndex && index !== contrastPair.lighterIndex);
    const ordered = remaining.slice();
    return {
      background: contrastPair.darker,
      surface: ordered[0],
      primary: ordered[1],
      accent: ordered[2],
      text: contrastPair.lighter
    };
  }

  function categoryScores(matches) {
    const weights = {};
    matches.forEach((match) => {
      match.categories.forEach((category, index) => {
        weights[category] = (weights[category] || 0) + Math.max(1, 4 - index);
      });
    });
    return weights;
  }

  function rankPalettes(palettes, query, preferredCategory) {
    const matches = matchTerms(query);
    const weights = categoryScores(matches);
    const category = normalize(preferredCategory);
    const candidates = palettes.filter((palette) => !category || normalize(palette.category) === category);
    return candidates.map((palette) => {
      const score = weights[palette.category] || 0;
      return { palette, score, contrast: score ? paletteContrast(palette.colors).ratio : 0 };
    })
      .sort((a, b) => b.score - a.score || (matches.length ? b.contrast - a.contrast : 0) || a.palette.id - b.palette.id);
  }

  return { version: '1.0', concepts, normalize, matchTerms, paletteContrast, rolesFor, rankPalettes };
}));
