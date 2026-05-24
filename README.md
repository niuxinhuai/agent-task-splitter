# agent-task-splitter

[![CI](https://github.com/niuxinhuai/agent-task-splitter/actions/workflows/ci.yml/badge.svg)](https://github.com/niuxinhuai/agent-task-splitter/actions/workflows/ci.yml)

Split a development request into parallel AI-agent tasks with ownership, inputs, and acceptance checks.

把开发需求拆成适合 AI agent 并行执行的任务，包含文件范围、输入和验收标准。

## English

### Install

```bash
npm install -g agent-task-splitter
```

For local development:

```bash
npm install
npm link
agent-task-splitter --help
```

### Features

- Accepts inline requests or task files.
- Optionally scans repository top-level directories for path hints.
- Creates disjoint worker prompts for backend, frontend, tests, docs, infra, and security slices.
- Supports `--mode codex|claude|cursor` and can write task Markdown files with `--out-dir`.
- Includes ownership, acceptance checks, and coordination guidance.

### Usage

```bash
agent-task-splitter "Add OAuth login and update docs" --repo .
agent-task-splitter --file examples/task.md --max-tasks 4
agent-task-splitter --file examples/task.md --mode claude --out-dir tasks
agent-task-splitter --file task.md --repo . --json
```

### Automation

This tool is meant for planning before delegation, not as a CI gate.

### Test

```bash
npm test
npm --cache /tmp/npm-cache pack --dry-run .
```

## 中文

### 安装

```bash
npm install -g agent-task-splitter
```

本地开发：

```bash
npm install
npm link
agent-task-splitter --help
```

### 功能

- 支持直接输入需求或读取任务文件。
- 可扫描仓库顶层目录，给出路径提示。
- 按后端、前端、测试、文档、基础设施和安全拆分 worker prompt。
- 支持 `--mode codex|claude|cursor`，也可以通过 `--out-dir` 输出多个任务 Markdown 文件。
- 包含责任范围、验收标准和协作说明。

### 用法

```bash
agent-task-splitter "Add OAuth login and update docs" --repo .
agent-task-splitter --file examples/task.md --max-tasks 4
agent-task-splitter --file task.md --repo . --json
```

### 自动化

This tool is meant for planning before delegation, not as a CI gate.

### 测试

```bash
npm test
npm --cache /tmp/npm-cache pack --dry-run .
```
