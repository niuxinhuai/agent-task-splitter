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
  agent-task-splitter <request text> [--repo .] [--mode codex|claude|cursor] [--out-dir tasks]
  agent-task-splitter --file task.md --repo . --json`);
  process.exit(0);
}
if (has('--version')) { console.log(VERSION); process.exit(0); }
const json = has('--json');
const file = value('--file', '');
const repo = value('--repo', '');
const mode = value('--mode', 'codex');
const outDir = value('--out-dir', '');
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
  prompt: buildPrompt(mode, id, text),
  acceptance: ['List changed files.', 'Document verification run.', 'Call out remaining risks or blocked questions.']
}));
function buildPrompt(targetMode, id, request) {
  const shared = `Own only the ${id} slice. Do not revert unrelated edits. Request: ${request}`;
  if (targetMode === 'claude') return `You are working in a shared repository. ${shared} Return changed files and verification.`;
  if (targetMode === 'cursor') return `Apply a focused edit for the ${id} slice. ${shared} Keep changes scoped and explain verification.`;
  return `You are not alone in this repository. ${shared} Coordinate around public contracts and tests.`;
}
function taskMarkdown(task) {
  return `# ${task.title}

## Ownership
${task.ownership}

## Suggested Paths
${task.suggestedPaths.length ? task.suggestedPaths.map((p) => `- ${p}`).join('\n') : '- Inspect repo before editing.'}

## Prompt
${task.prompt}

## Acceptance
${task.acceptance.map((item) => `- ${item}`).join('\n')}
`;
}
if (outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const task of tasks) {
    const name = `${String(task.id).padStart(2, '0')}-${task.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.md`;
    fs.writeFileSync(path.join(outDir, name), taskMarkdown(task));
  }
}
const result = { request: text, repo: repo ? path.resolve(repo) : null, mode, outDir: outDir || null, discoveredTopDirs: topDirs, tasks, coordination: 'Run workers on disjoint ownership areas, then integrate after reviewing changed files and verification output.' };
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

${outDir ? `Task files written to ${outDir}` : ''}
`);
