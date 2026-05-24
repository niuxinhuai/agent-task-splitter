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

### Usage

Pass a prompt directly or with --file.

```bash
agent-task-splitter "Add OAuth login and update docs"
agent-task-splitter --file task.md --json
```

### Status

This is an MVP designed to be useful immediately and easy to extend. It has no runtime dependencies and targets Node.js 18+.

### Test

```bash
npm test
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

### 用法

直接传需求，或用 --file 读取需求文件。

```bash
agent-task-splitter "Add OAuth login and update docs"
agent-task-splitter --file task.md --json
```

### 当前状态

这是一个可以直接使用的 MVP，重点是小、清晰、容易二次开发。运行时无第三方依赖，要求 Node.js 18+。

### 测试

```bash
npm test
```
