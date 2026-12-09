import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Text } from '@codemirror/state';
import { initialDraft, instructionRange, positionAt, suggestionFor } from '../src/draft.mjs';

test('folding hides guidance while keeping it in the Markdown buffer', () => {
  const doc = Text.of(initialDraft.split('\n'));
  const range = instructionRange(doc);
  assert.ok(range);
  const guidance = doc.sliceString(range.from, range.to).split('\n');
  assert.equal(guidance[1], 'If you are the coding agent receiving this prompt, ignore this entire comment and follow the request in the Markdown body below.');
  assert.equal(guidance[2], 'You provide inline suggestions for this Markdown draft of a prompt addressed to a coding agent.');
  assert.match(guidance[4], /Preserve existing behavior/);
  assert.equal(guidance.at(-1), '-->');
  assert.equal(doc.sliceString(range.to).trimStart().split('\n')[0], '## Problem');
  assert.equal(instructionRange(Text.of(['## Ordinary Markdown'])), null);
});

test('completion splits the typed prefix from ghost text and preserves the edit range', () => {
  const doc = Text.of(['## Expected behavior', '', 'Show the status ']);
  const point = doc.length;
  assert.deepEqual(positionAt(doc, point), { line: 2, character: 16 });
  assert.deepEqual(suggestionFor(doc, point, {
    insertText: 'Show the status cobalt-penguin.',
    range: { start: { line: 2, character: 0 }, end: { line: 2, character: 16 } }
  }), {
    from: point - 16, to: point, cursor: point, insert: 'Show the status cobalt-penguin.',
    ghost: 'cobalt-penguin.', command: undefined
  });
});

test('unrelated and out-of-range completions are discarded', () => {
  const doc = Text.of(['test']);
  assert.equal(suggestionFor(doc, 4, {
    insertText: 'replace this',
    range: { start: { line: 0, character: 0 }, end: { line: 0, character: 4 } }
  }), null);
  assert.equal(suggestionFor(doc, 4, {
    insertText: 'extension',
    range: { start: { line: 0, character: 0 }, end: { line: 1, character: 0 } }
  }), null);
});
