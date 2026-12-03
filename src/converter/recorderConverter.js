const fs = require('fs');
const path = require('path');

/**
 * Extracts individual `{ ... }` action blocks from a Chrome DevTools Recorder
 * Puppeteer script and converts them into an execution-ready `.perf.js` test.
 */
function extractActionBlocks(source) {
  // Chrome Recorder wraps each step inside `{ ... }` blocks inside an async IIFE
  const blocks = [];
  const lines = source.split(/\r?\n/);

  let inBlock = false;
  let depth = 0;
  let current = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip boilerplate lines outside action blocks
    if (
      !inBlock &&
      (trimmed.startsWith('const puppeteer') ||
        trimmed.startsWith('import puppeteer') ||
        trimmed.startsWith('import {') ||
        trimmed.startsWith('(async ()') ||
        trimmed.startsWith('const browser') ||
        trimmed.startsWith('const page =') ||
        trimmed.startsWith('const timeout') ||
        trimmed.startsWith('page.setDefaultTimeout') ||
        trimmed.startsWith('await browser.close') ||
        trimmed.startsWith('})().catch') ||
        trimmed === '};' ||
        trimmed === '})' ||
        trimmed === '')
    ) {
      continue;
    }

    if (!inBlock && trimmed === '{') {
      inBlock = true;
      depth = 1;
      current = [];
      continue;
    }

    if (inBlock) {
      for (const ch of line) {
        if (ch === '{') depth++;
        if (ch === '}') depth--;
      }

      if (depth <= 0) {
        inBlock = false;
        const body = current.join('\n').trim();
        if (body) blocks.push(body);
        current = [];
      } else {
        current.push(line);
      }
    }
  }

  return blocks;
}

function inferStepName(block, index) {
  if (/setViewport/.test(block)) {
    return `Step ${index}: Set Viewport`;
  }
  const gotoMatch = block.match(/\.goto\(['"`]([^'"`]+)['"`]/);
  if (gotoMatch) {
    return `Step ${index}: Navigate to ${gotoMatch[1]}`;
  }
  if (/\.fill\(['"`]([^'"`]*)['"`]\)/.test(block)) {
    const selectorHint = block.match(/['"`]([^'"`]{2,40})['"`]/)?.[1] || 'input';
    return `Step ${index}: Fill ${selectorHint}`;
  }
  if (/\.click\(/.test(block)) {
    const labelHint =
      block.match(/aria\/([^'"`\]]+)/)?.[1] ||
      block.match(/text\/([^'"`\]]+)/)?.[1] ||
      block.match(/#([a-zA-Z0-9_-]+)/)?.[1] ||
      'element';
    return `Step ${index}: Click ${labelHint}`;
  }
  if (/keyboard\.(down|up|press)/.test(block)) {
    const keyMatch = block.match(/keyboard\.\w+\(['"`]([^'"`]+)['"`]\)/);
    return `Step ${index}: Press Key ${keyMatch ? keyMatch[1] : ''}`.trim();
  }
  return `Step ${index}: Action`;
}

function transformBlock(block, baseUrl) {
  let code = block
    .replace(/\bconst targetPage = page;\s*/g, '')
    .replace(/\btargetPage\b/g, 'page')
    .replace(/(?<!puppeteer\.)\bLocator\.race\b/g, 'puppeteer.Locator.race')
    .replace(/\bconst timeout = \d+;\s*/g, '')
    .replace(/\btimeout\b/g, 'ctx.config.timeoutMs');

  if (baseUrl) {
    const escapedBase = baseUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    code = code.replace(
      new RegExp(`['"\`]${escapedBase}([^'"\`]*)['"\`]`, 'g'),
      '`${ctx.config.baseUrl}$1`'
    );
  }

  // Indent every line for placement inside ctx.step(...)
  return code
    .split('\n')
    .map((l) => `      ${l.trimStart()}`)
    .join('\n');
}

function convertRecorderScript(rawSource, options = {}) {
  const testName = options.name || 'converted-flow';
  const baseUrl = options.baseUrl || process.env.BASE_URL || '';
  const blocks = extractActionBlocks(rawSource);

  if (blocks.length === 0) {
    throw new Error(
      'No Chrome Recorder `{ ... }` action blocks found in the provided script.'
    );
  }

  const usesLocator = blocks.some(
    (b) => b.includes('puppeteer.Locator') || b.includes('Locator.race')
  );

  const stepSnippets = blocks.map((block, idx) => {
    const stepName = inferStepName(block, idx + 1).replace(/'/g, "\\'");
    const transformed = transformBlock(block, baseUrl);
    return `    await ctx.step('${stepName}', async (page, ctx) => {\n${transformed}\n    });`;
  });

  const imports = usesLocator
    ? `const puppeteer = require('puppeteer-core');\n\n`
    : '';

  return `${imports}/**
 * Auto-converted from Chrome DevTools Recorder script.
 * Review step names, add smart waits where needed, and parameterize credentials via .env.
 */
module.exports = {
  name: '${testName}',

  // Optional per-test overrides:
  // config: { iterations: 3, networkProfile: 'fast3g', cacheMode: 'both' },
  // budgets: { lcp: 2500, fcp: 1800, cls: 0.1, ttfb: 800 },

  async run(ctx) {
${stepSnippets.join('\n\n')}
  },
};
`;
}

function convertFile(inputPath, outputPath, options = {}) {
  const raw = fs.readFileSync(inputPath, 'utf8');
  const testName =
    options.name ||
    path.basename(inputPath, path.extname(inputPath)).replace(/[^a-zA-Z0-9_-]/g, '-');

  const generated = convertRecorderScript(raw, {
    ...options,
    name: testName,
  });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, generated, 'utf8');
  return { outputPath, testName };
}

module.exports = {
  extractActionBlocks,
  convertRecorderScript,
  convertFile,
};
