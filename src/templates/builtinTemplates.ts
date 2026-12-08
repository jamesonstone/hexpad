import { PromptTemplate } from '../types/templates';

function scaffold(purposeHint: string, output: string[]): string {
  return `## Purpose
<!-- ${purposeHint} -->
{{task}}

## Scope
<!-- Name the files or behavior in scope. List any exclusions that matter. -->
{{scope}}

## Constraints
<!-- State what the agent must preserve and any limits on the change. -->
{{constraints}}

## Validation
<!-- Name the checks to run and the behavior that proves the task is complete. -->
{{validation}}

## Output Format
${output.map((item) => `- ${item}`).join('\n')}
`;
}

export const BUILTIN_TEMPLATES: ReadonlyArray<PromptTemplate> = [
  {
    id: 'intent-header',
    label: 'Intent Header',
    description: 'Short project intent and expected output framing.',
    content: scaffold('Describe the intended outcome and why it matters.', [
      'Summarize the approach',
      'List concrete changes',
      'Call out assumptions'
    ])
  },
  {
    id: 'coding-agent-skeleton',
    label: 'Coding Agent Skeleton',
    description: 'General coding-agent prompt with clear work contract.',
    content: scaffold('Describe the change the agent should make and its expected outcome.', [
      'Plan',
      'Edits',
      'Verification',
      'Risks and follow-ups'
    ])
  },
  {
    id: 'bugfix-prompt-skeleton',
    label: 'Bugfix Prompt Skeleton',
    description: 'Prompt structure tuned for debugging and targeted fixes.',
    content: scaffold('Describe the bug, how to reproduce it, and what should happen instead.', [
      'Root cause',
      'Minimal patch',
      'Tests changed',
      'Regression risks'
    ])
  },
  {
    id: 'spec-prompt-skeleton',
    label: 'Spec Prompt Skeleton',
    description: 'Prompt scaffold for implementation planning from a spec.',
    content: scaffold('Link the spec and describe the outcome the agent should plan or implement.', [
      'Assumptions',
      'Design',
      'Implementation steps',
      'Verification checklist'
    ])
  }
];

export function getTemplateById(id: string): PromptTemplate | undefined {
  return BUILTIN_TEMPLATES.find((template) => template.id === id);
}
