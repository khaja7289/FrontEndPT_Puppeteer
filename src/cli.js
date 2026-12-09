#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { runPerfTest } = require('./core/runner');
const { convertFile } = require('./converter/recorderConverter');

function parseArgs(argv) {
  const positional = [];
  const flags = {};

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function resolveTestFile(target) {
  if (fs.existsSync(target)) return path.resolve(target);
  const inTests = path.resolve(process.cwd(), 'tests', target);
  if (fs.existsSync(inTests)) return inTests;
  const withExt = path.resolve(process.cwd(), 'tests', `${target}.perf.js`);
  if (fs.existsSync(withExt)) return withExt;
  throw new Error(`Test file not found: ${target}`);
}

function buildOverrides(flags) {
  const overrides = {};
  if (flags.iterations) overrides.iterations = Number(flags.iterations);
  if (flags.profile) overrides.networkProfile = flags.profile;
  if (flags.cache) overrides.cacheMode = flags.cache;
  if (flags.headless !== undefined) {
    overrides.headless = flags.headless !== 'false';
  }
  if (flags.trace !== undefined) {
    overrides.trace = flags.trace !== 'false';
  }
  if (flags.lighthouse !== undefined) {
    overrides.lighthouse = flags.lighthouse !== 'false';
  }
  return overrides;
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const { positional, flags } = parseArgs(rest);

  if (!command || command === '--help' || command === '-h') {
    console.log(`
Frontend Performance Testing Framework CLI

Usage:
  node src/cli.js convert <raw-recorder.js> [--name <test-name>] [--out <output.perf.js>]
  node src/cli.js run <test-name-or-path> [--iterations 3] [--profile desktop|4g|fast3g|slow3g] [--cache cold|warm|both] [--headless true|false] [--trace] [--lighthouse]
  node src/cli.js run-all [same flags as run]
`);
    process.exit(0);
  }

  if (command === 'convert') {
    const input = positional[0];
    if (!input) {
      console.error('Error: Please provide an input Chrome Recorder script path.');
      process.exit(1);
    }
    const inputPath = path.resolve(input);
    const baseName =
      flags.name ||
      path.basename(inputPath, path.extname(inputPath)).replace(/[^a-zA-Z0-9_-]/g, '-');
    const outputPath = flags.out
      ? path.resolve(flags.out)
      : path.resolve(process.cwd(), 'tests', `${baseName}.perf.js`);

    const result = convertFile(inputPath, outputPath, { name: baseName });
    console.log(`Converted "${inputPath}" -> "${result.outputPath}" (test name: ${result.testName})`);
    return;
  }

  if (command === 'run') {
    const target = positional[0];
    if (!target) {
      console.error('Error: Please provide a test name or path.');
      process.exit(1);
    }
    const testPath = resolveTestFile(target);
    const testModule = require(testPath);
    const report = await runPerfTest(testModule, buildOverrides(flags));
    if (!report.budgetResult.allPassed) {
      process.exitCode = 1;
    }
    return;
  }

  if (command === 'run-all') {
    const testsDir = path.resolve(process.cwd(), 'tests');
    if (!fs.existsSync(testsDir)) {
      console.error('No tests/ directory found.');
      process.exit(1);
    }
    const files = fs
      .readdirSync(testsDir)
      .filter((f) => f.endsWith('.perf.js'))
      .map((f) => path.join(testsDir, f));

    if (files.length === 0) {
      console.log('No *.perf.js files found in tests/.');
      return;
    }

    let anyFailed = false;
    for (const file of files) {
      const testModule = require(file);
      const report = await runPerfTest(testModule, buildOverrides(flags));
      if (!report.budgetResult.allPassed) anyFailed = true;
    }
    if (anyFailed) process.exitCode = 1;
    return;
  }

  console.error(`Unknown command: ${command}`);
  process.exit(1);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
