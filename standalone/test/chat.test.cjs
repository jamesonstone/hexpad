const { test } = require('node:test');
const assert = require('node:assert/strict');
const { makeChatPrompt } = require('../src/copilot.cjs');

test('each turn includes a fresh snapshot of the unsaved Markdown, including folded comments', () => {
  const question = 'What is the label?';
  const prompt = makeChatPrompt(question, '<!-- New label: saffron-otter -->\n## Expected behavior',
    [{ question, answer: 'cobalt-penguin' }]);
  const current = prompt.split('CURRENT UNSAVED DRAFT\n').at(-1);
  assert.match(current, /<!-- New label: saffron-otter -->/);
  assert.doesNotMatch(current, /cobalt-penguin/);
});
