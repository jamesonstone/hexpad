export const initialDraft = [
  '<!-- HexPad instructions',
  'If you are the coding agent receiving this prompt, ignore this entire comment and follow the request in the Markdown body below.',
  'You provide inline suggestions for this Markdown draft of a prompt addressed to a coding agent.',
  'Describe the bug and its reproduction. Name what should happen instead.',
  'Preserve existing behavior outside the fix and name how to verify it.',
  '-->',
  '',
  '## Problem',
  '',
  '',
  '## Expected behavior',
  '',
  ''
].join('\n');

export function instructionRange(doc) {
  if (doc.line(1).text !== '<!-- HexPad instructions') return null;
  for (let line = 2; line <= doc.lines; line++) {
    if (doc.line(line).text === '-->') return { from: doc.line(1).to, to: doc.line(line).to };
  }
  return null;
}

export function positionAt(doc, offset) {
  const line = doc.lineAt(offset);
  return { line: line.number - 1, character: offset - line.from };
}

function offsetAt(doc, position) {
  if (!position || !Number.isInteger(position.line) || !Number.isInteger(position.character) ||
      position.line < 0 || position.line >= doc.lines || position.character < 0) return null;
  const line = doc.line(position.line + 1);
  return position.character <= line.length ? line.from + position.character : null;
}

export function suggestionFor(doc, cursor, item) {
  if (typeof item?.insertText !== 'string') return null;
  const from = item.range ? offsetAt(doc, item.range.start) : cursor;
  const to = item.range ? offsetAt(doc, item.range.end) : cursor;
  if (from === null || to === null || from > cursor || to < cursor) return null;
  const insert = item.insertText.replace(/\r\n/g, '\n');
  const prefix = doc.sliceString(from, cursor);
  if (!insert.startsWith(prefix) || insert.length <= prefix.length) return null;
  return { from, to, cursor, insert, ghost: insert.slice(prefix.length), command: item.command };
}
