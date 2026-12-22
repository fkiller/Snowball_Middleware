import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readHarnessCli, resolveHarnessExecutable } from '../scripts/harness-runtime.mjs';

test('macOS OpenCode queries leave no extracted libraries or private folders', t => {
  if (process.platform !== 'darwin') return t.skip('macOS only');
  try { resolveHarnessExecutable('opencode'); } catch { return t.skip('OpenCode unavailable'); }
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-test-'));
  const previous = process.env.TMPDIR;
  try {
    process.env.TMPDIR = parent;
    fs.writeFileSync(path.join(parent, 'keep'), '');
    for (let i = 0; i < 3; i++) {
      assert.ok(readHarnessCli('opencode', ['--version']).trim());
      assert.deepEqual(fs.readdirSync(parent), ['keep']);
    }
    assert.throws(() => readHarnessCli('opencode', ['--snowball-invalid-option']));
    assert.deepEqual(fs.readdirSync(parent), ['keep']);
  } finally {
    if (previous === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = previous;
    fs.rmSync(parent, { recursive: true, force: true });
  }
});
