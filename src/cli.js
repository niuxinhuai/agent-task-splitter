#!/usr/bin/env node
import fs from 'node:fs';
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`agent-task-splitter

Usage:
  agent-task-splitter <request text>
  agent-task-splitter --file task.md [--json]`);
  process.exit(0);
}
const json = args.includes('--json');
const fileIndex = args.indexOf('--file');
const text = fileIndex >= 0 ? fs.readFileSync(args[fileIndex + 1], 'utf8') : args.filter((a) => !a.startsWith('-')).join(' ');
if (!text.trim()) {
  console.error('Provide a development request.');
  process.exit(1);
}
const domains = [
  ['backend', /api|server|database|migration|auth|service|endpoint|schema/i, 'Backend/API worker', 'API routes, services, migrations, data models'],
  ['frontend', /ui|page|component|form|screen|style|css|react|vue|arkui/i, 'Frontend/UI worker', 'Pages, components, styles, UI states'],
  ['tests', /test|qa|coverage|regression|verify/i, 'Test worker', 'Unit, integration, regression, fixtures'],
  ['docs', /doc|readme|guide|changelog|release/i, 'Docs worker', 'README, docs, examples, release notes'],
  ['infra', /ci|deploy|docker|k8s|workflow|config|env/i, 'Infra worker', 'CI, deployment, config, environment']
];
let selected = domains.filter(([, re]) => re.test(text));
if (!selected.length) selected = [domains[0], domains[2], domains[3]];
if (!selected.some(([id]) => id === 'tests')) selected.push(domains[2]);
const tasks = selected.map(([id, , title, scope], index) => ({
  id: index + 1,
  title,
  ownership: scope,
  prompt: `Handle the ${id} slice of this request. Do not edit unrelated areas. Coordinate around public contracts and tests. Request: ${text}`,
  acceptance: [
    'Changes are scoped to the owned area.',
    'Relevant verification is documented.',
    'No unrelated rewrites or formatting churn.'
  ]
}));
const result = { request: text, tasks, coordination: 'Assign disjoint file ownership. Integrate after each worker reports changed files and verification.' };
if (json) { console.log(JSON.stringify(result, null, 2)); process.exit(0); }
console.log(`# Agent Task Split

## Request
${text}

## Tasks
${tasks.map((task) => `### ${task.id}. ${task.title}\n- Ownership: ${task.ownership}\n- Prompt: ${task.prompt}\n- Acceptance: ${task.acceptance.join('; ')}`).join('\n\n')}

## Coordination
${result.coordination}
`);
