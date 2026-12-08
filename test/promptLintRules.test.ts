import { expect } from 'chai';
import { lintPromptText } from '../src/lint/promptLintRules';
import { BUILTIN_TEMPLATES } from '../src/templates/builtinTemplates';
import { renderTemplate } from '../src/templates/templateEngine';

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

  it('accepts Markdown headings with closing hashes', () => {
    const text = `## Purpose ##\nDo X\n\n### Scope ###\nDo Y\n\n## Constraints ##\nDo Z\n\n## Validation ##\nRun tests\n\n## Output Format ##\nSummary`;

    expect(lintPromptText(text)).to.deep.equal([]);
  });

  it('does not accept invalid Markdown heading hashes', () => {
    const text = `##Purpose\nOnly a missing-space heading\n\n####### Purpose\nOnly a seven-hash heading\n\n##\nPurpose\nSplit opening hash\n\nPurpose ###\nPlain-text closing hash`;
    const warnings = lintPromptText(text);
    const sections = warnings.map((warning) => warning.section);

    expect(sections).to.include.members(['Purpose', 'Validation']);
  });

  it('does not locate a section after a split opening-hash line', () => {
    const text = `##\nPurpose\nDo X`;

    expect(lintPromptText(text)[0]).to.include({ section: 'Purpose', code: 'missing-section' });
  });

  it('ignores section headings inside fenced examples', () => {
    const text = [
      '````markdown',
      '## Purpose',
      '```',
      '## Scope',
      '````',
      '~~~markdown',
      '## Constraints',
      '~~~',
      '## Validation',
      '```sh',
      'npm test',
      '```',
      '## Output Format',
      'Summary'
    ].join('\n');

    expect(lintPromptText(text).map(({ section }) => section)).to.deep.equal(['Purpose', 'Scope', 'Constraints']);
  });

  it('anchors empty sections and placeholders on the relevant lines', () => {
    const text = [
      '## Purpose',
      'Fix the bug: TBD',
      '## Scope',
      '<!-- List the files that may change.',
      '### Revision notes',
      '-->',
      '## Constraints',
      'Keep the API compatible.',
      '- [ ] TBD',
      '## Validation: Run unit tests',
      '## Output Format',
      '### Summary',
      'State what changed.'
    ].join('\r\n');

    expect(lintPromptText(text).map(({ section, code, line }) => ({ section, code, line }))).to.deep.equal([
      { section: 'Purpose', code: 'incomplete-section', line: 1 },
      { section: 'Scope', code: 'incomplete-section', line: 2 },
      { section: 'Constraints', code: 'incomplete-section', line: 8 }
    ]);
  });

  it('stops an empty section at the next peer heading', () => {
    const text = `## Purpose\n## Notes\nA separate section.\n## Scope\nOnly one file.`;

    expect(lintPromptText(text)[0]).to.include({ section: 'Purpose', code: 'incomplete-section', line: 0 });
  });

  it('reports unfilled sections for every built-in scaffold', () => {
    for (const template of BUILTIN_TEMPLATES) {
      const warnings = lintPromptText(renderTemplate(template.content, {}));

      expect(warnings.map(({ section }) => section), template.id).to.deep.equal([
        'Purpose',
        'Scope',
        'Constraints',
        'Validation'
      ]);
      expect(warnings.every(({ code }) => code === 'incomplete-section'), template.id).to.equal(true);
    }
  });

  it('reports an incomplete repeated section even when the first is complete', () => {
    const text = `## Scope\nOne file.\n## Scope\nTBD`;
    const warnings = lintPromptText(text).filter(({ section }) => section === 'Scope');

    expect(warnings).to.have.length(1);
    expect(warnings[0]).to.include({ code: 'incomplete-section', line: 3 });
  });
});
