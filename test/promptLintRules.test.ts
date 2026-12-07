import { expect } from 'chai';
import { lintPromptText } from '../src/lint/promptLintRules';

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
});
