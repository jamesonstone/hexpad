const assert = require('node:assert/strict');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { endPosition, startCompletions } = require('../src/copilot.cjs');

(async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'hexpad-inline-test-'));
  let client;
  try {
    client = await startCompletions({ cwd, onStatus: () => {}, openDeviceLogin: () => false });
    const text = [
      '<!-- HexPad instructions',
      'The only valid status label is cobalt-penguin. Use the exact label in the draft.',
      '-->',
      '',
      '## Expected behavior',
      '',
      'The dashboard displays the status label '
    ].join('\n');
    const items = await client.complete({ text, position: endPosition(text) });
    assert.ok(items.some(item => item.insertText.includes('cobalt-penguin')), 'Copilot did not suggest the label in this run.');
    console.log('Verified Copilot inline completion for untitled Markdown with the label inside the instruction comment.');
  } finally {
    client?.stop();
    await rm(cwd, { recursive: true, force: true });
  }
})().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
