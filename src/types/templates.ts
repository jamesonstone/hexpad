export type TemplateId =
  | 'intent-header'
  | 'coding-agent-skeleton'
  | 'bugfix-prompt-skeleton'
  | 'spec-prompt-skeleton';

export interface TemplateVariables {
  task?: string;
  scope?: string;
  constraints?: string;
  validation?: string;
}

export interface PromptTemplate {
  id: TemplateId;
  label: string;
  description: string;
  content: string;
}
