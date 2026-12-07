import { expect } from 'chai';
import { renderTemplate } from '../src/templates/templateEngine';

describe('renderTemplate', () => {
  it('replaces template variables when values are provided', () => {
    const rendered = renderTemplate('Task: {{task}} | Scope: {{scope}}', {
      task: 'Ship feature',
      scope: 'src/ui'
    });

    expect(rendered).to.equal('Task: Ship feature | Scope: src/ui');
  });

  it('falls back gracefully when values are missing', () => {
    const rendered = renderTemplate('Task: {{task}}\nConstraints: {{constraints}}\nValidation: {{validation}}', {});

    expect(rendered).to.equal('Task: TBD\nConstraints: - TBD\nValidation: - TBD');
  });
});
