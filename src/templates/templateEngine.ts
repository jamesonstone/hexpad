import { TemplateVariables } from '../types/templates';

const VARIABLE_FALLBACK: Record<keyof Required<TemplateVariables>, string> = {
  task: 'TBD',
  scope: 'TBD',
  constraints: '- TBD',
  validation: '- TBD'
};

export function renderTemplate(content: string, variables: TemplateVariables): string {
  return content.replace(/{{\s*(task|scope|constraints|validation)\s*}}/g, (_, key: keyof TemplateVariables) => {
    const value = variables[key]?.trim();
    return value && value.length > 0 ? value : VARIABLE_FALLBACK[key];
  });
}
