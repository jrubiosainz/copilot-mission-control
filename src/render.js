export function renderTable(sessions) {
  if (!sessions.length) return 'No active sessions found.';

  const cols = ['Source', 'Status', 'Task', 'Duration', 'Credits'];
  const rows = sessions.map(s => [
    s.source,
    s.status,
    truncate(s.task || 'untitled', 40),
    s.duration || '-',
    s.credits != null ? String(s.credits) : '-',
  ]);

  const widths = cols.map((c, i) =>
    Math.max(c.length, ...rows.map(r => r[i].length))
  );

  const sep = '+-' + widths.map(w => '-'.repeat(w)).join('-+-') + '-+';
  const header = '| ' + cols.map((c, i) => c.padEnd(widths[i])).join(' | ') + ' |';
  const body = rows.map(r =>
    '| ' + r.map((cell, i) => cell.padEnd(widths[i])).join(' | ') + ' |'
  );

  return [sep, header, sep, ...body, sep].join('\n');
}

export function renderJson(sessions) {
  return JSON.stringify(sessions, null, 2);
}

function truncate(s, max) {
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}
