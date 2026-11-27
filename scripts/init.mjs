#!/usr/bin/env node
// 一次性初始化：node scripts/init.mjs --repo <owner>/<repo> [--project <number>]
//                        [--platform github|ghes] [--host <host>] [--branch main]
//                        [--areas "frontend,backend"] [--with-remote] [--dry-run]
// 只做本地文件替换；--with-remote 时尝试用 gh 建 label 与迭代，失败不阻塞。

import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(`--${n}`);
const opt = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  if (i < 0) return d;
  const v = argv[i + 1];
  return v && !v.startsWith('--') ? v : d;
};

const repo = opt('repo');
const project = opt('project', '');
const platform = opt('platform', 'github');
const host = opt('host', platform === 'ghes' ? '' : 'github.com');
const branch = opt('branch', 'main');
const areas = opt('areas');
const dry = flag('dry-run');
const withRemote = flag('with-remote');

if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
  console.error('用法：node scripts/init.mjs --repo <owner>/<repo> [--project <number>] [--platform ghes --host <host>]');
  process.exit(2);
}
if (!host) {
  console.error('GHES 必须提供 --host <host>');
  process.exit(2);
}

const [owner, name] = repo.split('/');
const repoUrl = `https://${host}/${owner}/${name}`;
const map = {
  '{{OWNER}}': owner,
  '{{REPO}}': name,
  '{{OWNER_REPO}}': repo,
  '{{PROJECT_NUMBER}}': project,
  '{{REPO_URL}}': repoUrl,
  '{{DEFAULT_BRANCH}}': branch,
  '{{HOST}}': host,
};

const FILES = ['.agile/config.yaml', '.github/ISSUE_TEMPLATE/config.yml'];
const changes = [];

for (const f of FILES) {
  const p = join(ROOT, f);
  let text;
  try {
    text = readFileSync(p, 'utf8');
  } catch {
    console.warn(`跳过（不存在）：${f}`);
    continue;
  }
  let next = text;
  for (const [k, v] of Object.entries(map)) next = next.split(k).join(v);

  if (f === '.agile/config.yaml') {
    next = next.replace(/^platform:.*$/m, `platform: ${platform}`);
    next = next.replace(/^host:.*$/m, `host: ${host}`);
    next = next.replace(/^default_branch:.*$/m, `default_branch: ${branch}`);
    if (areas) {
      const list = areas.split(',').map((s) => s.trim()).filter(Boolean);
      next = next.replace(/^areas:.*$/m, `areas: [${list.join(', ')}]`);
    }
  }

  if (next !== text) {
    changes.push({ file: f, text: next });
  }
}

if (!changes.length) {
  console.log('没有需要替换的占位符（可能已初始化过）。');
} else {
  for (const c of changes) {
    if (dry) {
      console.log(`[dry-run] 将更新 ${c.file}`);
    } else {
      writeFileSync(join(ROOT, c.file), c.text, 'utf8');
      console.log(`已更新 ${c.file}`);
    }
  }
}

if (withRemote) {
  const run = (args) => {
    try {
      execFileSync('gh', args, { stdio: 'pipe', encoding: 'utf8', env: { ...process.env, GH_HOST: host } });
      console.log(`✔ gh ${args.join(' ')}`);
    } catch (e) {
      console.warn(`⚠ gh ${args.join(' ')} 失败：${(e.stderr || e.message || '').toString().split('\n')[0]}`);
    }
  };
  const cfgText = readFileSync(join(ROOT, '.agile/config.yaml'), 'utf8');
  const areasLine = /^areas:\s*\[(.*)\]$/m.exec(cfgText);
  const areaList = areasLine ? areasLine[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
  for (const a of areaList) run(['label', 'create', `area/${a}`, '--color', 'BFD4F2', '--force', '--repo', repo]);
  for (const t of ['feature', 'bug', 'task']) run(['label', 'create', `type/${t}`, '--color', 'D4C5F9', '--force', '--repo', repo]);
  for (const s of ['todo', 'doing', 'review', 'done']) run(['label', 'create', `status/${s}`, '--color', 'C2E0C6', '--force', '--repo', repo]);
  run(['label', 'create', 'priority/high', '--color', 'E99695', '--force', '--repo', repo]);
  run(['label', 'create', 'priority/medium', '--color', 'FBCA04', '--force', '--repo', repo]);
  run(['label', 'create', 'priority/low', '--color', '0E8A16', '--force', '--repo', repo]);
}

const cfgNow = readFileSync(join(ROOT, '.agile/config.yaml'), 'utf8');
const unit = /iteration:[\s\S]*?unit:\s*(\w+)/.exec(cfgNow)?.[1] || '见配置';

console.log(`\n仓库：${repoUrl}`);
console.log(`Project：${project || '（未设置 → labels 模式）'}`);
console.log(`迭代单位：${unit}`);
console.log('\n下一步：');
console.log('  1) node scripts/check.mjs --strict');
console.log('  2) 用 VS Code 单独打开本仓库，输入 /idea 建第一张单');
console.log('  3) 若不用 Copilot：照 docs/process.md 执行');
if (!project) console.log('  提示：未设置 project.number，状态请用 status/* 标签维护。');
