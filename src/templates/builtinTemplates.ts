import { PromptTemplate } from '../types/templates';

export const BUILTIN_TEMPLATES: ReadonlyArray<PromptTemplate> = [
  {
    id: 'intent-header',
    label: 'Intent Header',
    description: 'Short project intent and expected output framing.',
    content: `## Purpose\n{{task}}\n\n## Scope\n{{scope}}\n\n## Constraints\n{{constraints}}\n\n## Validation\n{{validation}}\n\n## Output Format\n- Summarize approach\n- List concrete changes\n- Call out assumptions\n`
  },
  {
    id: 'coding-agent-skeleton',
    label: 'Coding Agent Skeleton',
    description: 'General coding-agent prompt with clear work contract.',
    content: `## Purpose\n{{task}}\n\n## Scope\n{{scope}}\n\n## Constraints\n{{constraints}}\n\n## Validation\n{{validation}}\n\n## Output Format\n- Plan\n- Edits\n- Verification\n- Risks / follow-ups\n`
  },
  {
    id: 'bugfix-prompt-skeleton',
    label: 'Bugfix Prompt Skeleton',
    description: 'Prompt structure tuned for debugging and targeted fixes.',
    content: `## Purpose\nFix the bug: {{task}}\n\n## Scope\n{{scope}}\n\n## Constraints\n{{constraints}}\n\n## Validation\n{{validation}}\n\n## Output Format\n- Root cause\n- Minimal patch\n- Tests changed\n- Regression risks\n`
  },
  {
    id: 'spec-prompt-skeleton',
    label: 'Spec Prompt Skeleton',
    description: 'Prompt scaffold for implementation planning from a spec.',
    content: `## Purpose\nImplement spec: {{task}}\n\n## Scope\n{{scope}}\n\n## Constraints\n{{constraints}}\n\n## Validation\n{{validation}}\n\n## Output Format\n- Assumptions\n- Design\n- Implementation steps\n- Verification checklist\n`
  }
];

export function getTemplateById(id: string): PromptTemplate | undefined {
  return BUILTIN_TEMPLATES.find((template) => template.id === id);
}
