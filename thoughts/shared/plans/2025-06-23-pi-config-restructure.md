# Plan: Restructure pi-config for Native Pi Discovery

**Date**: 2025-06-23
**Status**: Draft - Awaiting Approval
**Goal**: Convert SDK wrapper repo into distributable npm package using Pi's native file discovery

---

## Context

This repo (`.pi`) was built as an SDK wrapper around `@mariozechner/pi-coding-agent`. However, Pi already has native file-based discovery for hooks, tools, agents, and commands. The SDK wrapper is unnecessary complexity.

**Target**: Restructure into `@vtemian/pi-config` npm package that users install, which symlinks configuration to `~/.pi/agent/`.

---

## Current State

```
.pi/
├── src/                          # SDK WRAPPER - DELETE
│   ├── cli.ts                    # Main entry point
│   ├── tui.ts                    # TUI interface
│   ├── index.ts                  # Exports
│   ├── context.ts                # Context loader
│   ├── hooks/
│   │   ├── index.ts
│   │   ├── comment-checker.ts    # KEEP - migrate
│   │   └── token-aware-truncation.ts  # KEEP - migrate
│   └── tools/
│       ├── index.ts
│       ├── look-at.ts            # KEEP - migrate
│       └── ast-grep.ts           # KEEP - migrate
├── hooks/                        # DUPLICATES - DELETE
│   ├── comment-checker.ts
│   └── token-truncation.ts
├── tools/
│   ├── ast-grep.ts               # DUPLICATE - DELETE
│   ├── look-at.ts                # DUPLICATE - DELETE
│   └── subagent/                 # KEEP - already correct
│       ├── index.ts
│       └── agents.ts
├── agents/                       # KEEP - already correct
│   ├── brainstormer.md
│   ├── codebase-analyzer.md
│   ├── codebase-locator.md
│   ├── commander.md
│   ├── implementer.md
│   ├── pattern-finder.md
│   └── reviewer.md
├── commands/                     # KEEP - already correct
│   ├── analyze.md
│   ├── brainstorm.md
│   ├── implement.md
│   ├── research.md
│   ├── review.md
│   └── scout.md
├── dist/                         # BUILD OUTPUT - DELETE
├── node_modules/                 # DEPENDENCIES - DELETE
├── package.json                  # REPLACE with new one
├── package-lock.json             # DELETE
├── tsconfig.json                 # DELETE
├── vpi.sh                        # DELETE
├── README.md                     # REPLACE with new one
├── ARCHITECTURE.md               # DELETE
└── CODE_STYLE.md                 # DELETE
```

---

## Target State

```
.pi/
├── bin/
│   ├── cli.js                    # NEW: CLI for install/uninstall/status
│   └── install.js                # NEW: Postinstall symlink script
├── hooks/
│   ├── comment-checker.ts        # FROM: src/hooks/comment-checker.ts
│   └── token-aware-truncation.ts # FROM: src/hooks/token-aware-truncation.ts
├── tools/
│   ├── look-at/
│   │   └── index.ts              # FROM: src/tools/look-at.ts
│   ├── ast-grep/
│   │   └── index.ts              # FROM: src/tools/ast-grep.ts
│   └── subagent/
│       ├── index.ts              # KEEP (fix imports)
│       └── agents.ts             # KEEP
├── agents/
│   ├── brainstormer.md           # KEEP
│   ├── codebase-analyzer.md      # KEEP
│   ├── codebase-locator.md       # KEEP
│   ├── commander.md              # KEEP
│   ├── implementer.md            # KEEP
│   ├── pattern-finder.md         # KEEP
│   └── reviewer.md               # KEEP
├── commands/
│   ├── analyze.md                # KEEP
│   ├── brainstorm.md             # KEEP
│   ├── implement.md              # KEEP
│   ├── research.md               # KEEP
│   ├── review.md                 # KEEP
│   └── scout.md                  # KEEP
├── package.json                  # NEW: npm package config
├── README.md                     # NEW: install/usage docs
└── thoughts/                     # Can keep or delete
```

---

## Implementation Phases

### Phase 1: Restructure Hooks

**Task 1.1**: Create new hooks directory structure
- Read `/Users/whitemonk/projects/config/.pi/src/hooks/comment-checker.ts`
- Write to `/Users/whitemonk/projects/config/.pi/hooks/comment-checker.ts` (overwrite existing)
- Verify the file exports a default function (Pi hook format)

**Task 1.2**: Migrate token-aware-truncation hook
- Read `/Users/whitemonk/projects/config/.pi/src/hooks/token-aware-truncation.ts`
- Write to `/Users/whitemonk/projects/config/.pi/hooks/token-aware-truncation.ts`

**Task 1.3**: Fix hook imports
- Both hooks import `HookFactory` from `@mariozechner/pi-coding-agent`
- Change to: `import type { HookAPI } from "@mariozechner/pi-coding-agent/hooks"`
- Change export from `export const xxxHook: HookFactory = (api) => {` to `export default function(api: HookAPI) {`

**Verification**: Each hook file must:
- Have a default export function
- Import types from `@mariozechner/pi-coding-agent/hooks`
- Use `api.on("tool_result", ...)` pattern

---

### Phase 2: Restructure Tools

**Task 2.1**: Create look-at tool directory
- Create directory: `/Users/whitemonk/projects/config/.pi/tools/look-at/`
- Read `/Users/whitemonk/projects/config/.pi/src/tools/look-at.ts`
- Write to `/Users/whitemonk/projects/config/.pi/tools/look-at/index.ts`

**Task 2.2**: Create ast-grep tool directory
- Create directory: `/Users/whitemonk/projects/config/.pi/tools/ast-grep/`
- Read `/Users/whitemonk/projects/config/.pi/src/tools/ast-grep.ts`
- Write to `/Users/whitemonk/projects/config/.pi/tools/ast-grep/index.ts`

**Task 2.3**: Fix tool exports
- Tools must use `CustomToolFactory` pattern with default export
- Current format: `export const lookAtTool: CustomAgentTool = { ... }`
- Target format:
  ```typescript
  import type { CustomToolFactory } from "@mariozechner/pi-coding-agent";
  
  const factory: CustomToolFactory = (pi) => ({
    name: "look_at",
    // ... rest of tool definition
  });
  
  export default factory;
  ```

**Task 2.4**: Fix subagent tool imports
- File: `/Users/whitemonk/projects/config/.pi/tools/subagent/index.ts`
- Current broken import: `import type { AgentToolResult, Message } from "@mariozechner/pi-ai"`
- Fix: Import from `@mariozechner/pi-coding-agent` instead (or remove if not needed)
- Check all imports in this file and `agents.ts`

**Task 2.5**: Delete duplicate tool files
- Delete `/Users/whitemonk/projects/config/.pi/tools/ast-grep.ts`
- Delete `/Users/whitemonk/projects/config/.pi/tools/look-at.ts`

**Verification**: Each tool directory must:
- Have `index.ts` with default export factory function
- Import from `@mariozechner/pi-coding-agent` only
- Use `Type` from `@sinclair/typebox` for parameters

---

### Phase 3: Delete SDK Wrapper

**Task 3.1**: Delete src directory
- Delete entire `/Users/whitemonk/projects/config/.pi/src/` directory

**Task 3.2**: Delete build artifacts
- Delete `/Users/whitemonk/projects/config/.pi/dist/` directory
- Delete `/Users/whitemonk/projects/config/.pi/node_modules/` directory

**Task 3.3**: Delete old config files
- Delete `/Users/whitemonk/projects/config/.pi/package-lock.json`
- Delete `/Users/whitemonk/projects/config/.pi/tsconfig.json`
- Delete `/Users/whitemonk/projects/config/.pi/vpi.sh`
- Delete `/Users/whitemonk/projects/config/.pi/ARCHITECTURE.md`
- Delete `/Users/whitemonk/projects/config/.pi/CODE_STYLE.md`

**Task 3.4**: Delete duplicate hooks directory files (if different from migrated)
- Compare and delete old `/Users/whitemonk/projects/config/.pi/hooks/` contents if they differ from migrated versions

---

### Phase 4: Create NPM Package Infrastructure

**Task 4.1**: Create bin directory
- Create `/Users/whitemonk/projects/config/.pi/bin/`

**Task 4.2**: Create install.js
- File: `/Users/whitemonk/projects/config/.pi/bin/install.js`
- Purpose: Symlink hooks/, tools/, agents/, commands/ to ~/.pi/agent/
- Logic:
  ```javascript
  #!/usr/bin/env node
  const fs = require('fs');
  const path = require('path');
  const os = require('os');

  const AGENT_DIR = path.join(os.homedir(), '.pi', 'agent');
  const PACKAGE_DIR = path.dirname(__dirname);
  const COMPONENTS = ['hooks', 'tools', 'agents', 'commands'];

  // Ensure ~/.pi/agent exists
  fs.mkdirSync(AGENT_DIR, { recursive: true });

  for (const component of COMPONENTS) {
    const source = path.join(PACKAGE_DIR, component);
    const target = path.join(AGENT_DIR, component);
    
    // Skip if source doesn't exist
    if (!fs.existsSync(source)) continue;
    
    // Remove existing (file, symlink, or directory)
    if (fs.existsSync(target) || fs.lstatSync(target).isSymbolicLink()) {
      // Backup if it's a real directory with content
      const stat = fs.lstatSync(target);
      if (stat.isDirectory() && !stat.isSymbolicLink()) {
        const backupPath = `${target}.backup.${Date.now()}`;
        fs.renameSync(target, backupPath);
        console.log(`Backed up existing ${component} to ${backupPath}`);
      } else {
        fs.rmSync(target, { recursive: true, force: true });
      }
    }
    
    // Create symlink
    fs.symlinkSync(source, target, 'dir');
    console.log(`Linked ${component} -> ${target}`);
  }

  console.log('\n@vtemian/pi-config installed successfully!');
  console.log('Run `pi` to start using your enhanced workflow.');
  ```

**Task 4.3**: Create cli.js
- File: `/Users/whitemonk/projects/config/.pi/bin/cli.js`
- Commands: `pi-config install`, `pi-config uninstall`, `pi-config status`
- Content:
  ```javascript
  #!/usr/bin/env node
  const fs = require('fs');
  const path = require('path');
  const os = require('os');

  const AGENT_DIR = path.join(os.homedir(), '.pi', 'agent');
  const PACKAGE_DIR = path.dirname(__dirname);
  const COMPONENTS = ['hooks', 'tools', 'agents', 'commands'];

  const command = process.argv[2];

  function install() {
    require('./install.js');
  }

  function uninstall() {
    for (const component of COMPONENTS) {
      const target = path.join(AGENT_DIR, component);
      
      try {
        const stat = fs.lstatSync(target);
        if (stat.isSymbolicLink()) {
          const linkTarget = fs.readlinkSync(target);
          if (linkTarget.includes('pi-config') || linkTarget.includes(PACKAGE_DIR)) {
            fs.unlinkSync(target);
            console.log(`Removed ${component} symlink`);
          } else {
            console.log(`Skipped ${component} (not managed by pi-config)`);
          }
        }
      } catch (e) {
        // Doesn't exist, skip
      }
    }
    console.log('\n@vtemian/pi-config uninstalled.');
  }

  function status() {
    console.log('pi-config status:\n');
    for (const component of COMPONENTS) {
      const target = path.join(AGENT_DIR, component);
      
      try {
        const stat = fs.lstatSync(target);
        if (stat.isSymbolicLink()) {
          const linkTarget = fs.readlinkSync(target);
          const isOurs = linkTarget.includes('pi-config') || linkTarget.includes(PACKAGE_DIR);
          console.log(`  ${component}: ${isOurs ? '✓ linked' : '⚠ linked (other)'} -> ${linkTarget}`);
        } else if (stat.isDirectory()) {
          console.log(`  ${component}: ⚠ directory (not symlink)`);
        }
      } catch (e) {
        console.log(`  ${component}: ✗ not installed`);
      }
    }
  }

  switch (command) {
    case 'install':
      install();
      break;
    case 'uninstall':
      uninstall();
      break;
    case 'status':
      status();
      break;
    default:
      console.log('Usage: pi-config <install|uninstall|status>');
      process.exit(1);
  }
  ```

**Task 4.4**: Create package.json
- File: `/Users/whitemonk/projects/config/.pi/package.json`
- Content:
  ```json
  {
    "name": "@vtemian/pi-config",
    "version": "0.1.0",
    "description": "Extended workflow configuration for Pi coding agent - includes subagents, custom tools, and workflow commands",
    "author": "Vlad Temian",
    "license": "MIT",
    "repository": {
      "type": "git",
      "url": "https://github.com/vtemian/pi-config.git"
    },
    "keywords": [
      "pi",
      "coding-agent",
      "ai",
      "workflow",
      "subagent"
    ],
    "bin": {
      "pi-config": "bin/cli.js"
    },
    "scripts": {
      "postinstall": "node bin/install.js"
    },
    "files": [
      "bin",
      "hooks",
      "tools",
      "agents",
      "commands",
      "README.md"
    ],
    "engines": {
      "node": ">=18"
    },
    "peerDependencies": {
      "@mariozechner/pi-coding-agent": ">=0.7.0"
    }
  }
  ```

---

### Phase 5: Update README

**Task 5.1**: Write new README.md
- File: `/Users/whitemonk/projects/config/.pi/README.md`
- Content: See appendix below

---

### Phase 6: Verify and Test

**Task 6.1**: Verify file structure
- Run `find . -type f -name "*.ts" | head -20` to list TypeScript files
- Ensure no files in src/ remain
- Ensure tools have correct directory structure

**Task 6.2**: Verify imports compile
- The hooks and tools will be loaded by Pi at runtime
- Check that imports reference existing packages

**Task 6.3**: Test installation locally
- Run `npm pack` to create tarball
- Run `npm install -g ./vtemian-pi-config-0.1.0.tgz`
- Run `pi-config status` to verify symlinks
- Run `pi` and verify tools/hooks are discovered

---

## Appendix: README.md Content

```markdown
# @vtemian/pi-config

Extended workflow configuration for [Pi coding agent](https://github.com/badlogic/pi-mono).

Adds multi-agent orchestration, custom tools, and workflow commands to Pi.

## Installation

```bash
npm install -g @vtemian/pi-config
```

The package automatically symlinks its configuration to `~/.pi/agent/`.

## What's Included

### Subagents

Specialized agents for different tasks:

| Agent | Purpose |
|-------|---------|
| `commander` | Orchestrator - delegates to specialists |
| `brainstormer` | Design exploration and ideation |
| `codebase-locator` | Fast file/pattern finding |
| `codebase-analyzer` | Deep code analysis |
| `pattern-finder` | Find existing patterns to follow |
| `implementer` | Execute implementation plans |
| `reviewer` | Code review |

### Custom Tools

| Tool | Purpose |
|------|---------|
| `look_at` | Extract file structure without loading full content |
| `ast_grep_search` | AST-aware code pattern search |
| `ast_grep_replace` | AST-aware code replacement |
| `subagent` | Delegate tasks to specialized agents |

### Workflow Commands

| Command | Description |
|---------|-------------|
| `/implement <task>` | Full workflow: scout -> plan -> implement -> review |
| `/review <files>` | Code review |
| `/scout <query>` | Quick codebase reconnaissance |
| `/analyze <module>` | Deep module analysis |
| `/brainstorm <topic>` | Design exploration session |
| `/research <topic>` | Parallel research with multiple agents |

### Hooks

| Hook | Purpose |
|------|---------|
| `comment-checker` | Warns about comments that explain "what" instead of "why" |
| `token-aware-truncation` | Truncates large outputs to prevent context overflow |

## Usage

After installation, just run `pi`:

```bash
pi
```

Use subagents directly:
```
Use the codebase-locator to find all authentication code
```

Or use workflow commands:
```
/implement add Redis caching to the session store
```

## Managing Installation

```bash
# Check status
pi-config status

# Reinstall (after updates)
pi-config install

# Uninstall
pi-config uninstall
```

## Updating

```bash
npm update -g @vtemian/pi-config
```

## Requirements

- Node.js 18+
- [@mariozechner/pi-coding-agent](https://www.npmjs.com/package/@mariozechner/pi-coding-agent) installed globally

## License

MIT
```

---

## Execution Order

1. Phase 1 (Hooks) - Can run independently
2. Phase 2 (Tools) - Can run independently  
3. Phase 3 (Delete) - Must run AFTER phases 1 and 2
4. Phase 4 (NPM) - Can run independently
5. Phase 5 (README) - Can run independently
6. Phase 6 (Verify) - Must run LAST

Phases 1, 2, 4, 5 can run in parallel.
Phase 3 depends on 1 and 2.
Phase 6 depends on all others.

---

## Rollback Plan

If something goes wrong:
1. Git reset: `git checkout .`
2. The original files are in git history

---

## Approval

- [ ] Vlad approves this plan
- [ ] Ready for implementation
