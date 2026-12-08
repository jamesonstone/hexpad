const assert = require('node:assert/strict');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { startChat } = require('../src/copilot.cjs');

(async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'hexpad-chat-test-'));
  const chat = startChat(cwd);
  try {
    const question = 'What is the current fictional status label in the latest draft’s HTML comment? Report the current label only.';
    const labels = ['cobalt-penguin', 'saffron-otter'];
    for (const label of labels) {
      const draft = '<!-- HexPad instructions\nThe status label is ' + label + '.\n-->\n\n## Problem\n\nThe dashboard needs a status label.';
      const answer = (await chat.send({ draft, question }, () => {})).trim();
      assert.ok(answer.includes(label), 'Copilot did not identify the current label.');
      assert.ok(!labels.some(other => other !== label && answer.includes(other)), 'Copilot also reported a stale label.');
      process.stdout.write('Verified current unsaved draft: ' + label + '\n');
    }
  } finally {
    chat.stop();
    await rm(cwd, { recursive: true, force: true });
  }
})().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
