#!/usr/bin/env node
// 结构校验：node scripts/check.mjs [--strict]
// 零依赖、不访问网络。--strict 用于 CI：占位符未替换即失败。

import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STRICT = process.argv.includes('--strict');
const errors = [];
const warns = [];
const fail = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const has = (p) => existsSync(join(ROOT, p));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

// ---------- 极简 YAML 解析（仅支持本骨架用到的子集） ----------
function dropComment(line) {
  let out = '';
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) { out += c; if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; out += c; continue; }
    if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) break;
    out += c;
  }
  return out.replace(/\s+$/, '');
}

function parseYaml(text) {
  const lines = text.split(/\r?\n/).map(dropComment).filter((l) => l.trim() !== '');
  let i = 0;

  const scalar = (raw) => {
    const v = raw.trim();
    if (v === '') return undefined;
    if (/^".*"$/.test(v) || /^'.*'$/.test(v)) return v.slice(1, -1);
    if (v === 'null' || v === '~') return null;
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
    if (/^\[.*\]$/.test(v)) {
      return v.slice(1, -1).split(',').map((s) => scalar(s)).filter((x) => x !== undefined);
    }
    return v;
  };

  const indentOf = (l) => /^(\s*)/.exec(l)[1].length;

  function readArray(indent) {
    const arr = [];
    while (i < lines.length) {
      const line = lines[i];
      if (indentOf(line) !== indent || !line.trim().startsWith('- ')) break;
      arr.push(scalar(line.trim().slice(2)));
      i++;
    }
    return arr;
  }

  function readBlock(indent) {
    const obj = {};
    while (i < lines.length) {
      const line = lines[i];
      const ind = indentOf(line);
      if (ind < indent) break;
      if (ind > indent) { i++; continue; }
      const body = line.trim();
      if (body.startsWith('- ')) break;
      const m = /^([^:]+):(.*)$/.exec(body);
      if (!m) { i++; continue; }
      const key = m[1].trim();
      const rest = m[2];
      i++;
      if (rest.trim() === '') {
        if (i < lines.length && indentOf(lines[i]) > indent) {
          const nextInd = indentOf(lines[i]);
          obj[key] = lines[i].trim().startsWith('- ') ? readArray(nextInd) : readBlock(nextInd);
        } else {
          obj[key] = null;
        }
      } else {
        obj[key] = scalar(rest);
      }
    }
    return obj;
  }

  return readBlock(0);
}

// ---------- 1. 配置存在且可解析 ----------
const CFG = '.agile/config.yaml';
let cfg = null;
if (!has(CFG)) {
  fail(`${CFG} 缺失`);
} else {
  try {
    cfg = parseYaml(read(CFG));
  } catch (e) {
    fail(`${CFG} 解析失败：${e.message}`);
  }
}

// ---------- 2. 必填键 ----------
if (cfg) {
  const must = [
    ['repo', cfg.repo],
    ['platform', cfg.platform],
    ['project.fields.status', cfg.project?.fields?.status],
    ['iteration.unit', cfg.iteration?.unit],
    ['delivery.max_failed_rounds', cfg.delivery?.max_failed_rounds],
  ];
  must.forEach(([k, v]) => { if (v === undefined || v === null || v === '') fail(`配置缺少 ${k}`); });

  ['todo', 'in_progress', 'done'].forEach((k) => {
    if (!cfg.statuses?.[k]) fail(`statuses.${k} 未定义`);
  });

  if (!Array.isArray(cfg.areas) || cfg.areas.length === 0) fail('areas 必须是非空数组');
  else if (cfg.areas.length < 3 || cfg.areas.length > 6) warn(`areas 建议 3–6 个，当前 ${cfg.areas.length} 个`);

  if (!['milestone', 'release'].includes(cfg.iteration?.unit)) {
    fail('iteration.unit 只能是 milestone 或 release');
  }
  if (typeof cfg.project?.number === 'string' && cfg.project.number.trim() === '' && !STRICT) {
    warn('project.number 为空：labels 模式（不写 Project 字段，用 status/* 标签）');
  }
}

// ---------- 3. 占位符残留 ----------
const PLACEHOLDER_FILES = ['.agile/config.yaml', '.github/ISSUE_TEMPLATE/config.yml'];
PLACEHOLDER_FILES.forEach((f) => {
  if (!has(f)) { fail(`${f} 缺失`); return; }
  const m = read(f).match(/\{\{[A-Z_]+\}\}/g);
  if (m) {
    const msg = `${f} 仍有未替换占位符：${[...new Set(m)].join(', ')}（运行 node scripts/init.mjs）`;
    STRICT ? fail(msg) : warn(msg);
  }
});

// ---------- 4. 宪法 applyTo ----------
const CONST = '.github/instructions/agile.instructions.md';
if (!has(CONST)) {
  fail(`${CONST} 缺失`);
} else {
  const t = read(CONST);
  if (!/applyTo:\s*"\*\*"/.test(t)) fail('宪法 frontmatter 必须是 applyTo: "**"');
  // ---------- 5. 关键词 ----------
  ['facts', '事实源'].slice(1).concat(['永不合并', '三轮']).forEach((kw) => {
    if (!t.includes(kw)) fail(`宪法缺少关键词：${kw}`);
  });
  if (!/secret/i.test(t)) fail('宪法缺少关键词：secret');
}

// ---------- 6. 命令与技能 ----------
const PROMPTS = ['idea', 'plan', 'build', 'ship', 'close'];
PROMPTS.forEach((p) => {
  const f = `.github/prompts/${p}.prompt.md`;
  if (!has(f)) { fail(`${f} 缺失`); return; }
  if (!read(f).includes('## 硬停止')) fail(`${f} 缺少 "## 硬停止" 段`);
});
const SKILLS = ['agile-intake', 'agile-tracking', 'agile-delivery'];
SKILLS.forEach((s) => {
  const f = `.github/skills/${s}/SKILL.md`;
  if (!has(f)) fail(`${f} 缺失`);
  else if (!/user-invocable:\s*false/.test(read(f))) fail(`${f} 必须 user-invocable: false`);
});
['agile-lead', 'agile-tracker'].forEach((a) => {
  const f = `.github/agents/${a}.agent.md`;
  if (!has(f)) fail(`${f} 缺失`);
});

// ---------- 7. 相对链接存在性 ----------
const LINK_FILES = [
  'README.md',
  'docs/process.md',
  'docs/status.md',
  'docs/decisions/README.md',
  '.github/copilot-instructions.md',
  CONST,
];
LINK_FILES.forEach((f) => {
  if (!has(f)) return;
  const text = read(f);
  const re = /\[[^\]]*\]\(([^)\s]+)\)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    if (/\/(pull|issues|blob|tree|discussions)\//.test(target)) continue; // 平台 Web 路由
    const path = decodeURI(target.split('#')[0]);
    const abs = resolve(dirname(join(ROOT, f)), path);
    if (!existsSync(abs)) fail(`${f} 存在死链：${target}`);
  }
});

// ---------- 8. 台账列一致性 ----------
const STATUS = 'docs/status.md';
if (!has(STATUS)) {
  fail(`${STATUS} 缺失`);
} else {
  const rows = read(STATUS).split(/\r?\n/).filter((l) => l.trim().startsWith('|'));
  const cells = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').length;
  if (rows.length < 2) fail(`${STATUS} 未找到表格`);
  else {
    const width = cells(rows[0]);
    if (width !== 8) fail(`${STATUS} 表头应为 8 列，实际 ${width} 列`);
    rows.forEach((r, idx) => {
      if (/^[|\s-]+$/.test(r)) return; // 分隔行
      if (cells(r) !== width) fail(`${STATUS} 第 ${idx + 1} 行列数 ${cells(r)} ≠ 表头 ${width}`);
    });
  }
}

// ---------- 汇总 ----------
const list = (arr, mark) => arr.forEach((m) => console.log(`${mark} ${m}`));
console.log(`\nagile-kit 结构校验（--strict ${STRICT ? '开' : '关'}）`);
if (warns.length) list(warns, '⚠');
if (errors.length) list(errors, '✖');
if (!warns.length && !errors.length) console.log('✔ 全部通过');
else if (!errors.length) console.log('✔ 无错误（有警告）');
console.log(`\n合计：${errors.length} 个错误，${warns.length} 个警告\n`);
process.exit(errors.length ? 1 : 0);
