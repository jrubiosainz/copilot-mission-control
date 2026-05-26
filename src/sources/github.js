import { execSync } from 'child_process';

export class GitHubSource {
  async list() {
    try {
      const raw = execSync(
        'gh api repos/{owner}/{repo}/copilot/agent-sessions --paginate 2>/dev/null || echo "[]"',
        { encoding: 'utf8', timeout: 15000 }
      );
      const data = JSON.parse(raw);
      if (!Array.isArray(data)) return [];
      return data.map(s => ({
        id: s.id,
        status: s.status || 'unknown',
        task: s.title || s.issue?.title || 'untitled',
        startedAt: s.created_at ? new Date(s.created_at).getTime() : null,
        duration: formatDuration(s.created_at),
        credits: s.credits_used ?? null,
      }));
    } catch {
      return this.listFromPRs();
    }
  }

  async listFromPRs() {
    try {
      const raw = execSync(
        `gh search prs --author="@me" --state=open --label="copilot" --json number,title,repository,createdAt --limit 10`,
        { encoding: 'utf8', timeout: 15000 }
      );
      const prs = JSON.parse(raw);
      return prs.map(pr => ({
        id: `pr-${pr.repository.nameWithOwner}#${pr.number}`,
        status: 'pr-open',
        task: pr.title,
        startedAt: new Date(pr.createdAt).getTime(),
        duration: formatDuration(pr.createdAt),
        credits: null,
      }));
    } catch {
      return [];
    }
  }

  async inspect(id) {
    return null; // TODO: detail view
  }
}

function formatDuration(startISO) {
  if (!startISO) return '-';
  const ms = Date.now() - new Date(startISO).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}
