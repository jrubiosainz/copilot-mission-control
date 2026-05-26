# copilot-mission-control

Local CLI that aggregates Copilot agent sessions across VS Code, GitHub (coding agent), and the CLI into a single unified view.

GitHub announced **Mission Control** as a central command center for tracking agents. This tool gives you a lightweight, self-hosted version you can run today: poll your active agent sessions, see their status, and get notified when they finish or fail.

## Why

If you use Copilot agents in VS Code, the CLI, and the GitHub coding agent simultaneously, there is no single place to see what they are all doing. This CLI solves that by querying each source and presenting a unified table.

## Install

```bash
npm install -g copilot-mission-control
```

Or run locally:

```bash
git clone https://github.com/jrubiosainz/copilot-mission-control
cd copilot-mission-control
npm install
node bin/mc.js status
```

## Requirements

- Node.js 20+
- GitHub CLI (`gh`) authenticated
- VS Code Copilot extension (for local session discovery)

## Usage

```bash
# Show all active agent sessions
mc status

# Watch mode (refresh every 10s)
mc status --watch

# Filter by source
mc status --source cli
mc status --source vscode
mc status --source github

# Show session details
mc inspect <session-id>

# Export as JSON
mc status --json
```

## Example Output

```
┌─────────┬──────────┬────────────────────────────────┬──────────┬───────────┐
│ Source  │ Status   │ Task                           │ Duration │ Credits   │
├─────────┼──────────┼────────────────────────────────┼──────────┼───────────┤
│ CLI     │ running  │ Refactor auth module           │ 4m 12s   │ 2.3       │
│ GitHub  │ pending  │ Fix #234: null pointer in API  │ 1m 03s   │ 0.8       │
│ VS Code │ complete │ Add unit tests for parser      │ 12m 45s  │ 5.1       │
└─────────┴──────────┴────────────────────────────────┴──────────┴───────────┘
```

## How It Works

1. **GitHub Coding Agent**: queries `gh api` for Copilot agent runs on your repos
2. **Copilot CLI**: reads local session state from `~/.copilot-cli/sessions/`
3. **VS Code**: connects to the Copilot extension's local socket when available

Each source is a plugin. You can add custom sources by implementing the `SessionSource` interface.

## Configuration

```yaml
# ~/.config/copilot-mc/config.yml
sources:
  github:
    repos: ["owner/repo1", "owner/repo2"]  # or "all" for all accessible
  cli:
    sessionDir: ~/.copilot-cli/sessions
  vscode:
    socket: auto  # auto-detect or provide path
refresh: 10  # seconds for watch mode
credits:
  warn: 50  # warn when credits used > threshold
```

## License

MIT
