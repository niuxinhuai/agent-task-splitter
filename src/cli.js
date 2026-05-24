#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const VERSION = '0.1.0';
const args = process.argv.slice(2);
function has(flag) { return args.includes(flag); }
function value(flag, fallback) { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : fallback; }
if (has('--help') || has('-h')) {
  console.log(`agent-task-splitter v${VERSION}

Usage:
  agent-task-splitter <request text> [--repo .] [--max-tasks 5] [--json]
  agent-task-splitter --file task.md --repo .`);
  process.exit(0);
}
if (has('--version')) { console.log(VERSION); process.exit(0); }
const json = has('--json');
const file = value('--file', '');
const repo = value('--repo', '');
const maxTasks = Number(value('--max-tasks', '6'));
const text = file ? fs.readFileSync(file, 'utf8') : args.filter((a, i) => !a.startsWith('-') && args[i - 1] !== '--repo' && args[i - 1] !== '--max-tasks').join(' ');
if (!text.trim()) { console.error('Provide a development request.'); process.exit(1); }
function listTopDirs(root) {
  if (!root || !fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !['.git', 'node_modules', 'dist', 'build'].includes(entry.name)).map((entry) => entry.name).slice(0, 20);
}
const topDirs = listTopDirs(repo);
const domains = [
  ['backend', /api|server|database|migration|auth|service|endpoint|schema/i, 'Backend/API worker', 'API routes, services, migrations, data models'],
  ['frontend', /ui|page|component|form|screen|style|css|react|vue|arkui/i, 'Frontend/UI worker', 'Pages, components, styles, UI states'],
  ['tests', /test|qa|coverage|regression|verify/i, 'Test worker', 'Unit, integration, regression, fixtures'],
  ['docs', /doc|readme|guide|changelog|release/i, 'Docs worker', 'README, docs, examples, release notes'],
  ['infra', /ci|deploy|docker|k8s|workflow|config|env/i, 'Infra worker', 'CI, deployment, config, environment'],
  ['security', /auth|token|secret|permission|privacy|encryption/i, 'Security review worker', 'Auth, permissions, secrets, privacy, abuse cases']
];
let selected = domains.filter(([, re]) => re.test(text));
if (!selected.length) selected = [domains[0], domains[1], domains[2], domains[3]];
if (!selected.some(([id]) => id === 'tests')) selected.push(domains[2]);
selected = selected.slice(0, maxTasks);
const tasks = selected.map(([id, , title, scope], index) => ({
  id: index + 1,
  title,
  ownership: scope,
  suggestedPaths: topDirs.filter((dir) => new RegExp(id === 'frontend' ? 'src|app|web|ui|page|component|feature' : id === 'backend' ? 'src|server|api|service|common|lib' : id === 'docs' ? 'docs|README' : id === 'infra' ? '.github|docker|scripts|config' : 'test|spec', 'i').test(dir)),
  prompt: `You are not alone in this repository. Own only the ${id} slice. Do not revert unrelated edits. Request: ${text}`,
  acceptance: ['List changed files.', 'Document verification run.', 'Call out remaining risks or blocked questions.']
}));
const result = { request: text, repo: repo ? path.resolve(repo) : null, discoveredTopDirs: topDirs, tasks, coordination: 'Run workers on disjoint ownership areas, then integrate after reviewing changed files and verification output.' };
if (json) console.log(JSON.stringify(result, null, 2));
else console.log(`# Agent Task Split

## Request
${text}

## Repository hints
${topDirs.length ? topDirs.map((dir) => `- ${dir}`).join('\n') : '- No repository scan provided. Use --repo for path hints.'}

## Tasks
${tasks.map((task) => `### ${task.id}. ${task.title}\n- Ownership: ${task.ownership}\n- Suggested paths: ${task.suggestedPaths.length ? task.suggestedPaths.join(', ') : 'inspect repo before editing'}\n- Prompt: ${task.prompt}\n- Acceptance: ${task.acceptance.join('; ')}`).join('\n\n')}

## Coordination
${result.coordination}
`);
