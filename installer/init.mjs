#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = { command: 'init', target: './stock-review-dhg', force: false };
  const rest = argv.slice(2);
  if (rest[0] && !rest[0].startsWith('-')) args.command = rest.shift();
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--target' && rest[i + 1]) {
      args.target = rest[++i];
    } else if (arg === '--force') {
      args.force = true;
    } else if (arg === '-h' || arg === '--help') {
      args.command = 'help';
    }
  }
  return args;
}

function help() {
  console.log(`stock-review-dhg\n\nUsage:\n  npx stock-review-dhg init [--target <dir>] [--force]\n\nCommands:\n  init     Copy the public skill files and generate config templates\n  help     Show this message\n`);
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
    return;
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function writeIfMissing(filePath, content, force = false) {
  if (!force && fs.existsSync(filePath)) return false;
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

function commandExists(cmd) {
  try {
    execSync(`command -v ${cmd}`, { stdio: 'ignore', shell: '/bin/zsh' });
    return true;
  } catch {
    return false;
  }
}

function pythonCanImportTushare() {
  try {
    execSync(`python3 - <<'PY'\nimport tushare\nprint('ok')\nPY`, { stdio: 'ignore', shell: '/bin/zsh' });
    return true;
  } catch {
    return false;
  }
}

function init(targetArg, force) {
  const targetDir = path.resolve(process.cwd(), targetArg);
  ensureDir(targetDir);

  const itemsToCopy = ['SKILL.md', 'references', 'scripts'];
  for (const item of itemsToCopy) {
    const src = path.join(rootDir, item);
    const dest = path.join(targetDir, item);
    if (fs.existsSync(dest)) {
      if (!force) {
        console.log(`[skip] ${dest} already exists`);
        continue;
      }
      fs.rmSync(dest, { recursive: true, force: true });
    }
    copyRecursive(src, dest);
    console.log(`[copy] ${item} -> ${dest}`);
  }

  const envExample = fs.readFileSync(path.join(rootDir, 'templates', 'env.example'), 'utf8');
  const configExample = fs.readFileSync(path.join(rootDir, 'templates', 'config.example.json'), 'utf8');

  writeIfMissing(path.join(targetDir, '.env.example'), envExample, force);
  writeIfMissing(path.join(targetDir, 'CONFIG.example.json'), configExample, force);

  console.log('\n[env-check]');
  console.log(`- python3: ${commandExists('python3') ? 'found' : 'missing'}`);
  console.log(`- tushare import: ${pythonCanImportTushare() ? 'ok' : 'missing / not importable'}`);

  console.log('\n[next-steps]');
  console.log(`1. cd ${targetDir}`);
  console.log('2. Copy .env.example to .env and fill TUSHARE_TOKEN if using Tushare');
  console.log('3. Review CONFIG.example.json and choose hotspotProvider: search | eastmoney | manual');
  console.log('4. Optionally test the sample scripts:');
  console.log('   - python3 scripts/tushare_market_overview_example.py 20260429');
  console.log('   - python3 scripts/tushare_limit_structure_example.py 20260429');
  console.log('5. Install the skill into your target agent/runtime according to that environment\'s skill loading rules');
}

const args = parseArgs(process.argv);
if (args.command === 'help') {
  help();
} else if (args.command === 'init') {
  init(args.target, args.force);
} else {
  console.error(`Unknown command: ${args.command}`);
  help();
  process.exit(1);
}
