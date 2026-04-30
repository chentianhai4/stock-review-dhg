#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {
    command: 'install',
    target: './stock-review-dhg-installed',
    force: false,
    yes: false,
    python: '',
    tushareToken: '',
    emApiKey: '',
    installSkillDir: ''
  };
  const rest = argv.slice(2);
  if (rest[0] && !rest[0].startsWith('-')) args.command = rest.shift();
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--target' && rest[i + 1]) args.target = rest[++i];
    else if (arg === '--python' && rest[i + 1]) args.python = rest[++i];
    else if (arg === '--tushare-token' && rest[i + 1]) args.tushareToken = rest[++i];
    else if (arg === '--em-api-key' && rest[i + 1]) args.emApiKey = rest[++i];
    else if (arg === '--install-skill-dir' && rest[i + 1]) args.installSkillDir = rest[++i];
    else if (arg === '--force') args.force = true;
    else if (arg === '--yes' || arg === '-y') args.yes = true;
    else if (arg === '-h' || arg === '--help') args.command = 'help';
  }
  return args;
}

function help() {
  console.log(`stock-review-dhg install\n\nUsage:\n  npx stock-review-dhg install [--target <dir>] [--python <cmd>] [--tushare-token <token>] [--em-api-key <key>] [--install-skill-dir <dir>] [--force] [-y]\n\nCommands:\n  install   Install skill files, bundled skills, Python deps, and config templates\n  help      Show this message\n`);
}

function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); }
function exists(p) { return fs.existsSync(p); }
function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) copyRecursive(path.join(src, entry), path.join(dest, entry));
  } else {
    ensureDir(path.dirname(dest));
    fs.copyFileSync(src, dest);
  }
}
function removeIfExists(p) { fs.rmSync(p, { recursive: true, force: true }); }
function commandExists(cmd) {
  const res = spawnSync('/bin/zsh', ['-lc', `command -v ${cmd}`], { stdio: 'ignore' });
  return res.status === 0;
}
function detectPython(explicitPython = '') {
  if (explicitPython) return explicitPython;
  const candidates = ['python3.12', 'python3.11', 'python3.10', 'python3'];
  for (const c of candidates) if (commandExists(c)) return c;
  return 'python3';
}
function run(cmd, args, opts = {}) {
  console.log(`[run] ${cmd} ${args.join(' ')}`);
  execFileSync(cmd, args, { stdio: 'inherit', ...opts });
}
function tryRun(cmd, args, opts = {}) {
  try {
    run(cmd, args, opts);
    return true;
  } catch {
    return false;
  }
}
async function prompt(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return await new Promise((resolve) => rl.question(question, (ans) => { rl.close(); resolve(ans.trim()); }));
}
function isInteractive() { return !!process.stdin.isTTY && !!process.stdout.isTTY; }

function readTemplate(name) {
  return fs.readFileSync(path.join(rootDir, 'templates', name), 'utf8');
}

async function install(targetArg, force, yes, explicitPython = '', cliTushareToken = '', cliEmApiKey = '', installSkillDirArg = '') {
  const targetDir = path.resolve(process.cwd(), targetArg);
  const pythonCmd = detectPython(explicitPython);
  ensureDir(targetDir);

  const itemsToCopy = ['SKILL.md', 'references', 'scripts', 'bundled-skills', 'requirements.txt'];
  for (const item of itemsToCopy) {
    const src = path.join(rootDir, item);
    const dest = path.join(targetDir, item);
    if (exists(dest)) {
      if (!force) {
        console.log(`[skip] ${dest} already exists`);
        continue;
      }
      removeIfExists(dest);
    }
    copyRecursive(src, dest);
    console.log(`[copy] ${item} -> ${dest}`);
  }

  if (!commandExists(pythonCmd)) throw new Error(`${pythonCmd} is required but not found`);

  const venvDir = path.join(targetDir, '.venv');
  let py = pythonCmd;
  let installMode = 'user-site';
  if (!exists(venvDir) || force) {
    if (force) removeIfExists(venvDir);
    const venvOk = tryRun(pythonCmd, ['-m', 'venv', venvDir]);
    if (venvOk) {
      py = path.join(venvDir, 'bin', 'python');
      installMode = 'venv';
    } else {
      console.log('[warn] python venv creation failed; falling back to user-site installation');
    }
  } else {
    py = path.join(venvDir, 'bin', 'python');
    installMode = 'venv';
  }

  if (installMode === 'venv') {
    run(py, ['-m', 'pip', 'install', '--upgrade', 'pip']);
    run(py, ['-m', 'pip', 'install', '-r', path.join(targetDir, 'requirements.txt')]);
  } else {
    run(pythonCmd, ['-m', 'pip', 'install', '--user', '--upgrade', 'pip']);
    run(pythonCmd, ['-m', 'pip', 'install', '--user', '-r', path.join(targetDir, 'requirements.txt')]);
  }

  let envContent = readTemplate('env.example');
  const cfgContent = readTemplate('config.example.json');

  let tushareToken = cliTushareToken || '';
  let emApiKey = cliEmApiKey || '';
  if ((!tushareToken || !emApiKey) && isInteractive() && !yes) {
    if (!tushareToken) tushareToken = await prompt('TUSHARE_TOKEN (leave blank to fill later): ');
    if (!emApiKey) emApiKey = await prompt('EM_API_KEY (leave blank to fill later): ');
  }
  if (tushareToken) envContent = envContent.replace('TUSHARE_TOKEN=', `TUSHARE_TOKEN=${tushareToken}`);
  if (emApiKey) envContent = envContent.replace('EM_API_KEY=', `EM_API_KEY=${emApiKey}`);

  fs.writeFileSync(path.join(targetDir, '.env'), envContent, 'utf8');
  fs.writeFileSync(path.join(targetDir, 'config.json'), cfgContent, 'utf8');
  console.log('[write] .env');
  console.log('[write] config.json');

  if (installSkillDirArg) {
    const skillRoot = path.resolve(process.cwd(), installSkillDirArg);
    ensureDir(skillRoot);

    const mainSkillDir = path.join(skillRoot, 'stock-review-dhg');
    if (exists(mainSkillDir) && force) removeIfExists(mainSkillDir);
    if (!exists(mainSkillDir) || force) {
      ensureDir(mainSkillDir);
      copyRecursive(path.join(targetDir, 'SKILL.md'), path.join(mainSkillDir, 'SKILL.md'));
      copyRecursive(path.join(targetDir, 'references'), path.join(mainSkillDir, 'references'));
      copyRecursive(path.join(targetDir, 'scripts'), path.join(mainSkillDir, 'scripts'));
      console.log(`[install-skill] main skill -> ${mainSkillDir}`);
    } else {
      console.log(`[skip] ${mainSkillDir} already exists`);
    }

    const bundledRoot = path.join(targetDir, 'bundled-skills');
    if (exists(bundledRoot)) {
      for (const entry of fs.readdirSync(bundledRoot)) {
        if (entry === '.DS_Store') continue;
        const src = path.join(bundledRoot, entry);
        const dest = path.join(skillRoot, entry);
        if (exists(dest) && force) removeIfExists(dest);
        if (!exists(dest) || force) {
          copyRecursive(src, dest);
          console.log(`[install-skill] bundled skill -> ${dest}`);
        } else {
          console.log(`[skip] ${dest} already exists`);
        }
      }
    }
  }

  const env = { ...process.env };
  for (const line of envContent.split(/\r?\n/)) {
    if (!line || line.trim().startsWith('#') || !line.includes('=')) continue;
    const idx = line.indexOf('=');
    env[line.slice(0, idx)] = line.slice(idx + 1);
  }

  console.log('\n[health-check]');
  const tushareCheck = spawnSync(py, [path.join(targetDir, 'scripts', 'checks', 'check_tushare.py')], { stdio: 'inherit', env });
  const eastmoneyCheck = spawnSync(py, [path.join(targetDir, 'scripts', 'checks', 'check_eastmoney.py')], { stdio: 'inherit', env });

  console.log('\n[summary]');
  console.log(`- target: ${targetDir}`);
  if (installSkillDirArg) console.log(`- installed skill dir: ${path.resolve(process.cwd(), installSkillDirArg)}`);
  console.log(`- python command: ${pythonCmd}`);
  console.log(`- install mode: ${installMode}`);
  if (installMode === 'venv') console.log(`- python venv: ${venvDir}`);
  console.log(`- tushare check exit: ${tushareCheck.status}`);
  console.log(`- eastmoney check exit: ${eastmoneyCheck.status}`);
  console.log('\n[next-steps]');
  console.log(`1. Review ${path.join(targetDir, '.env')}`);
  if (!tushareToken || !emApiKey) {
    console.log('   Fill any blank secrets that were skipped during interactive setup.');
  } else {
    console.log('   Tokens/keys were written during interactive setup; adjust only if needed.');
  }
  console.log(`   (If needed, rerun install with a stable interpreter, e.g. --python python3.12)`);
  console.log(`2. Re-run checks with:`);
  console.log(`   ${py} ${path.join(targetDir, 'scripts', 'checks', 'check_tushare.py')}`);
  console.log(`   ${py} ${path.join(targetDir, 'scripts', 'checks', 'check_eastmoney.py')}`);
  if (installSkillDirArg) {
    console.log('3. Skill files were also copied into the requested skill directory. Configure your agent/runtime to load from that location if needed.');
  } else {
    console.log('3. Install the skill(s) into your target agent/runtime according to that environment\'s loading rules');
  }
}

const args = parseArgs(process.argv);
if (args.command === 'help') help();
else if (args.command === 'install') install(args.target, args.force, args.yes, args.python, args.tushareToken, args.emApiKey, args.installSkillDir).catch((err) => { console.error(err.message || err); process.exit(1); });
else { console.error(`Unknown command: ${args.command}`); help(); process.exit(1); }
