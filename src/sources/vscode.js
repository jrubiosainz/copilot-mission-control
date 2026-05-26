import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { createConnection } from 'net';

const SOCKET_PATHS = [
  join(homedir(), '.vscode', 'copilot-agent.sock'),
  '/tmp/vscode-copilot-agent.sock',
];

export class VSCodeSource {
  async list() {
    const socketPath = SOCKET_PATHS.find(p => existsSync(p));
    if (!socketPath) return [];

    return new Promise((resolve) => {
      const client = createConnection(socketPath, () => {
        client.write(JSON.stringify({ method: 'sessions/list' }) + '\n');
      });

      let data = '';
      client.on('data', chunk => { data += chunk; });
      client.on('end', () => {
        try {
          const sessions = JSON.parse(data);
          resolve(sessions.map(s => ({
            id: s.id,
            status: s.status,
            task: s.task || 'untitled',
            startedAt: s.startedAt,
            duration: s.duration || '-',
            credits: s.credits ?? null,
          })));
        } catch {
          resolve([]);
        }
      });
      client.on('error', () => resolve([]));
      setTimeout(() => { client.destroy(); resolve([]); }, 3000);
    });
  }

  async inspect(id) {
    return null;
  }
}
