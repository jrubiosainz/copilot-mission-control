import { describe, it } from 'node:test';
import assert from 'node:assert';
import { renderTable, renderJson } from '../src/render.js';

describe('renderTable', () => {
  it('returns message when no sessions', () => {
    assert.match(renderTable([]), /No active sessions/);
  });

  it('renders rows correctly', () => {
    const sessions = [
      { source: 'cli', status: 'running', task: 'Fix bug', duration: '2m 10s', credits: 1.2 },
      { source: 'github', status: 'complete', task: 'Add tests', duration: '5m', credits: 3.0 },
    ];
    const out = renderTable(sessions);
    assert.match(out, /cli/);
    assert.match(out, /github/);
    assert.match(out, /Fix bug/);
  });
});

describe('renderJson', () => {
  it('outputs valid JSON', () => {
    const sessions = [{ source: 'cli', status: 'running', task: 'test' }];
    const parsed = JSON.parse(renderJson(sessions));
    assert.strictEqual(parsed.length, 1);
  });
});
