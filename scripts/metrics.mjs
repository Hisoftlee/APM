#!/usr/bin/env node
// 可选度量：node scripts/metrics.mjs [--days 30]
// 依赖已登录的 gh CLI；缺失时只提示，不报错。不引入 Story Points，只算周期时间与在制品。

import { execFileSync } from 'node:child_process';

const argv = process.argv.slice(2);
const di = argv.indexOf('--days');
const days = di >= 0 ? Number(argv[di + 1]) || 30 : 30;

let ghAvailable = true;
const gh = (args) => {
  try {
    return JSON.parse(execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  } catch (e) {
    ghAvailable = false;
    console.error('gh 调用失败（请先 gh auth login）：', (e.stderr || e.message || '').toString().split('\n')[0]);
    return null;
  }
};

const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
const closed = gh(['issue', 'list', '--state', 'closed', '--limit', '200', '--json', 'number,title,createdAt,closedAt']);
if (!ghAvailable) process.exit(0);

const open = gh(['issue', 'list', '--state', 'open', '--limit', '200', '--json', 'number,title,createdAt,labels']);

const cycle = (closed || [])
  .filter((i) => i.closedAt && i.createdAt && i.closedAt.slice(0, 10) >= since)
  .map((i) => ({
    number: i.number,
    title: i.title,
    days: (new Date(i.closedAt) - new Date(i.createdAt)) / 86400000,
  }))
  .sort((a, b) => a.days - b.days);

const avg = (arr) => (arr.reduce((s, x) => s + x, 0) / arr.length);
const fmt = (n) => (Number.isFinite(n) ? n.toFixed(1) : '—');

console.log(`\n周期度量（近 ${days} 天，基于 Issue 时间戳）`);
if (!cycle.length) {
  console.log('窗口内没有已关闭工作项。');
} else {
  console.log(`已完成：${cycle.length} 项｜均值 ${fmt(avg(cycle.map((c) => c.days)))} 天｜中位 ${fmt(cycle[Math.floor(cycle.length / 2)].days)} 天`);
  console.log(`最快 ${fmt(cycle[0].days)} 天（#${cycle[0].number}）｜最慢 ${fmt(cycle[cycle.length - 1].days)} 天（#${cycle[cycle.length - 1].number}）`);
}

const wip = (open || []).filter((i) => (i.labels || []).some((l) => /^status\/(doing|review)$/.test(l.name)));
console.log(`在制品（status/doing|review）：${wip.length} 项`);
if (wip.length > Math.max(3, Math.round(open.length * 0.5))) {
  console.log('⚠ 在制品偏多：建议每人同时不超过 1–2 项。');
}

const stale = (open || []).filter((i) => (Date.now() - new Date(i.createdAt)) / 86400000 > 30);
if (stale.length) {
  console.log(`⚠ 超过 30 天未完成的 open 项：${stale.length} 项（考虑拆分或降范围）`);
}
console.log('');
