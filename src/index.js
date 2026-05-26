import { GitHubSource } from './sources/github.js';
import { CLISource } from './sources/cli.js';
import { VSCodeSource } from './sources/vscode.js';
import { renderTable, renderJson } from './render.js';

const SOURCES = {
  github: GitHubSource,
  cli: CLISource,
  vscode: VSCodeSource,
};

export async function run(args) {
  const command = args[0] || 'status';
  const flags = parseFlags(args.slice(1));

  if (command === 'status') {
    await status(flags);
  } else if (command === 'inspect') {
    await inspect(args[1], flags);
  } else {
    console.error(`Unknown command: ${command}`);
    process.exit(1);
  }
}

async function status(flags) {
  const sourceFilter = flags.source;
  const sessions = [];

  for (const [name, Source] of Object.entries(SOURCES)) {
    if (sourceFilter && sourceFilter !== name) continue;
    try {
      const source = new Source();
      const results = await source.list();
      sessions.push(...results.map(s => ({ ...s, source: name })));
    } catch (err) {
      if (!flags.quiet) {
        console.error(`[${name}] ${err.message}`);
      }
    }
  }

  sessions.sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0));

  if (flags.json) {
    console.log(renderJson(sessions));
  } else {
    console.log(renderTable(sessions));
  }

  if (flags.watch) {
    const interval = (flags.refresh || 10) * 1000;
    setInterval(() => status({ ...flags, watch: false }), interval);
  }
}

async function inspect(sessionId, flags) {
  if (!sessionId) {
    console.error('Usage: mc inspect <session-id>');
    process.exit(1);
  }

  for (const [name, Source] of Object.entries(SOURCES)) {
    try {
      const source = new Source();
      const detail = await source.inspect(sessionId);
      if (detail) {
        if (flags.json) {
          console.log(JSON.stringify(detail, null, 2));
        } else {
          printDetail(detail);
        }
        return;
      }
    } catch { /* try next */ }
  }
  console.error(`Session ${sessionId} not found`);
}

function printDetail(d) {
  console.log(`Source:   ${d.source}`);
  console.log(`ID:       ${d.id}`);
  console.log(`Status:   ${d.status}`);
  console.log(`Task:     ${d.task}`);
  console.log(`Started:  ${d.startedAt ? new Date(d.startedAt).toISOString() : 'unknown'}`);
  console.log(`Duration: ${d.duration || 'n/a'}`);
  console.log(`Credits:  ${d.credits ?? 'n/a'}`);
  if (d.output) console.log(`\nOutput:\n${d.output}`);
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') flags.json = true;
    else if (args[i] === '--watch') flags.watch = true;
    else if (args[i] === '--quiet') flags.quiet = true;
    else if (args[i] === '--source' && args[i + 1]) flags.source = args[++i];
    else if (args[i] === '--refresh' && args[i + 1]) flags.refresh = parseInt(args[++i]);
  }
  return flags;
}
