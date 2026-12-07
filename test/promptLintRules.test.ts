import { expect } from 'chai';
import { findPromptSectionLine, lintPromptText } from '../src/lint/promptLintRules';

describe('lintPromptText', () => {
  it('returns no warnings when all required sections exist', () => {
    const text = `## Purpose\nDo X\n\n## Scope\nDo Y\n\n## Constraints\nDo Z\n\n## Validation\nRun tests\n\n## Output Format\nSummary`;

    expect(lintPromptText(text)).to.deep.equal([]);
  });

  it('returns warnings for missing sections', () => {
    const warnings = lintPromptText('## Purpose\nOnly one section');
    const sections = warnings.map((warning) => warning.section);

    expect(sections).to.include.members(['Scope', 'Constraints', 'Validation', 'Output Format']);
    expect(sections).to.not.include('Purpose');
  });

  it('does not treat hyphenated words as required section headings', () => {
    const text = `Purpose-built systems are useful.\nValidation-focused edits are safer.\n\n## Scope\nrepo-wide`;
    const warnings = lintPromptText(text);
    const sections = warnings.map((warning) => warning.section);

    expect(sections).to.include.members(['Purpose', 'Constraints', 'Validation', 'Output Format']);
    expect(sections).to.not.include('Scope');
  });

  it('accepts section headings with no whitespace after a colon', () => {
    const text = `Purpose:Do X\nScope:Do Y\nConstraints:Do Z\nValidation:Run tests\nOutput Format:Summary`;

    expect(lintPromptText(text)).to.deep.equal([]);
  });

  it('reports the line containing a matching section', () => {
    const text = `# Intro\n\n## Purpose\nDo X\n\n## Scope\nDo Y`;

    expect(findPromptSectionLine(text, 'Purpose')).to.equal(2);
    expect(findPromptSectionLine(text, 'Validation')).to.equal(undefined);
  });
});
