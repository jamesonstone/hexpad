import { expect } from 'chai';
import { DRAFT_PLACEHOLDER, DRAFT_TYPES, isInstructionBlock, renderPromptDraft } from '../src/drafts/promptDrafts';

describe('renderPromptDraft', () => {
  it('offers the agreed draft types in picker order', () => {
    expect(DRAFT_TYPES.map(({ id, label }) => [id, label])).to.deep.equal([
      ['feat', 'Feature'],
      ['fix', 'Bug Fix'],
      ['chore', 'Update'],
      ['refactor', 'Refactor'],
      ['docs', 'Docs'],
      ['test', 'Tests'],
      ['perf', 'Performance']
    ]);
  });

  for (const draftType of DRAFT_TYPES) {
    it(`renders a small ${draftType.label} draft with one writing target`, () => {
      const { content, instructionLine, placeholderLine } = renderPromptDraft(draftType);
      const lines = content.split('\n');
      const endLine = lines.indexOf('-->');

      expect(lines[0]).to.match(/^[a-z]+(?:-[a-z]+)+_[a-z]+\.md$/);
      expect(lines[0].length).to.be.at.most(40);
      expect(lines.slice(1, instructionLine)).to.deep.equal(['===', '']);
      expect(isInstructionBlock(lines[instructionLine], lines[endLine])).to.equal(true);
      expect(lines.slice(instructionLine + 1, endLine)).to.deep.equal([
        ...draftType.instructions,
        'Use Context for relevant background, such as existing work, decisions, or constraints.'
      ]);
      expect(lines[placeholderLine]).to.equal(DRAFT_PLACEHOLDER);
      expect(lines.filter((line) => line === DRAFT_PLACEHOLDER)).to.have.length(1);
      expect(lines[endLine + 1]).to.equal('');
      expect(lines[placeholderLine - 1]).to.equal('');
      const [firstHeading, ...remainingHeadings] = draftType.headings;
      expect(lines.filter((line) => /^#+ /.test(line))).to.deep.equal([
        `## ${firstHeading}`,
        '## Context',
        ...remainingHeadings.map((heading) => `## ${heading}`)
      ]);
      expect(draftType.headings.length).to.be.within(1, 2);
      expect(content).to.match(/[^\n]\n$/);
    });
  }

  it('provides distinct guidance and headings by type', () => {
    expect(new Set(DRAFT_TYPES.map(({ instructions }) => instructions.join('\n'))).size).to.equal(DRAFT_TYPES.length);
    expect(new Set(DRAFT_TYPES.map(({ headings }) => headings.join('\n'))).size).to.equal(DRAFT_TYPES.length);
  });
});

describe('isInstructionBlock', () => {
  it('recognizes standalone delimiters with incidental whitespace', () => {
    expect(isInstructionBlock('<!-- HexPad instructions: fix', '-->')).to.equal(true);
    expect(isInstructionBlock('   <!-- HexPad instructions: perf \t', '  --> \t')).to.equal(true);
  });

  it('rejects unrelated comments, indented code, and malformed delimiters', () => {
    const examples: [string, string][] = [
      ['<!-- A regular Markdown comment.', '-->'],
      ['    <!-- HexPad instructions: feat', '-->'],
      ['<!-- HexPad instructions:', '-->'],
      ['<!-- HexPad instructions: feat -->', '-->'],
      ['<!-- HexPad instructions: fix', 'Unfinished comment'],
      ['<!-- HexPad instructions: fix', '--> more text']
    ];

    for (const [startLine, endLine] of examples) {
      expect(isInstructionBlock(startLine, endLine)).to.equal(false);
    }
  });
});
