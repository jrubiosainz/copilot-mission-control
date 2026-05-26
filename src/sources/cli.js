import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DEFAULT_DIR = join(homedir(), '.copilot-cli', 'sessions');

export class CLISource {
  constructor(dir) {
    this.dir = dir || DEFAULT_DIR;
  }

  async list() {
    let files;
    try {
      files = readdirSync(this.dir).filter(f => f.endsWith('.json'));
    } catch {
      return [];
    }

    return files.map(f => {
      try {
        const data = JSON.parse(readFileSync(join(this.dir, f), 'utf8'));
        return {
          id: data.id || f.replace('.json', ''),
          status: data.status || 'unknown',
          task: data.task || data.prompt || 'untitled',
          startedAt: data.startedAt ? new Date(data.startedAt).getTime() : null,
          duration: data.duration || '-',
          credits: data.credits ?? null,
        };
      } catch {
        return null;
      }
    }).filter(Boolean);
  }

  async inspect(id) {
    try {
      const data = JSON.parse(readFileSync(join(this.dir, `${id}.json`), 'utf8'));
      return { ...data, source: 'cli' };
    } catch {
      return null;
    }
  }
}
