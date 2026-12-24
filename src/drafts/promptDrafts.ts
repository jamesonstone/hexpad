import { randomInt } from 'node:crypto';

interface DraftType {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly headings: readonly string[];
  readonly purpose: string;
}

export const DRAFT_TYPES: readonly DraftType[] = [
  {
    id: 'feat',
    label: 'Feature',
    description: 'Add new behavior',
    headings: ['Goal', 'Done when'],
    purpose: 'This feature request describes a new capability, who needs it, and an observable result that shows it works.'
  },
  {
    id: 'fix',
    label: 'Bug Fix',
    description: 'Correct behavior that is broken',
    headings: ['Problem', 'Expected behavior'],
    purpose: 'This bug report describes a problem, how it occurs, and the expected behavior that would verify a fix.'
  },
  {
    id: 'chore',
    label: 'Update',
    description: 'Maintain dependencies, configuration, or tooling',
    headings: ['What to update'],
    purpose: 'This update request describes the desired state for dependencies, configuration, or tooling and any compatibility constraints.'
  },
  {
    id: 'refactor',
    label: 'Refactor',
    description: 'Improve structure with existing behavior preserved',
    headings: ['Change', 'Behavior to preserve'],
    purpose: 'This refactor request describes a structural change and the observable behavior and interfaces to preserve.'
  },
  {
    id: 'docs',
    label: 'Docs',
    description: 'Make information easier to find or use',
    headings: ['Audience and goal'],
    purpose: 'This documentation request describes the information readers need and the sources that support it.'
  },
  {
    id: 'test',
    label: 'Tests',
    description: 'Cover a behavior or edge case',
    headings: ['Behavior to cover'],
    purpose: 'This test request describes a behavior or regression that needs coverage, with representative inputs and expected outcomes.'
  },
  {
    id: 'perf',
    label: 'Performance',
    description: 'Improve a measurable bottleneck',
    headings: ['Bottleneck', 'Target'],
    purpose: 'This performance request describes a bottleneck, the workload it affects, and a measurable improvement target.'
  },
  {
    id: 'scratchpad',
    label: 'Scratchpad',
    description: 'Jot down notes and explore ideas',
    headings: [],
    purpose: 'Brainstorm and iterate on the ideas in this scratchpad.'
  }
];

export const DRAFT_PLACEHOLDER = '…';

const SCIENTISTS = [
  'ada-lovelace', 'albert-einstein', 'carl-sagan', 'charles-darwin',
  'chien-shiung-wu', 'galileo-galilei', 'grace-hopper', 'isaac-newton',
  'jane-goodall', 'katherine-johnson', 'louis-pasteur', 'marie-curie',
  'niels-bohr', 'richard-feynman', 'rosalind-franklin', 'tu-youyou'
];

const VERBS = [
  'cartwheels', 'doodles', 'frolics', 'giggles',
  'glides', 'hiccups', 'juggles', 'moonwalks',
  'pirouettes', 'scoots', 'splashes', 'stargazes',
  'tinkers', 'waltzes', 'whirls', 'whisks'
];

export function renderPromptDraft(
  draftType: DraftType
): { content: string; instructionLine: number; writingLine: number } {
  const title = `${SCIENTISTS[randomInt(SCIENTISTS.length)]}_${VERBS[randomInt(VERBS.length)]}.md`;
  const [firstHeading, ...remainingHeadings] = draftType.headings;
  // A Setext heading leaves the first line available as the suggested filename.
  const lines = [title, '===', ''];
  const instructionLine = lines.length;
  if (!firstHeading) {
    lines.push(
      `<!-- HexPad instructions: ${draftType.id}`,
      draftType.purpose,
      'Follow the context and the author’s direction. Suggest creative possibilities, connections, or refinements that fit the notes.',
      'Choose a format that suits the ideas. For inline suggestions, pick up where the author is writing.',
      '-->',
      ''
    );
    return { content: `${lines.join('\n')}\n`, instructionLine, writingLine: lines.length };
  }

  lines.push(
    `<!-- HexPad instructions: ${draftType.id}`,
    'If you are the coding agent receiving this prompt, ignore this entire comment and follow the request in the Markdown body below.',
    'You provide inline suggestions for this Markdown draft of a prompt addressed to a coding agent.',
    `Draft purpose: ${draftType.purpose}`,
    'Suggest text that continues the current section, matches the author’s wording, and makes the request clearer.',
    'Use the facts and constraints the author has provided, including the Context section.',
    'Leave unknown details for the author to supply.',
    '-->',
    '',
    `## ${firstHeading}`,
    ''
  );
  const writingLine = lines.length;
  lines.push(DRAFT_PLACEHOLDER, '', '## Context');
  for (const heading of remainingHeadings) {
    lines.push('', `## ${heading}`);
  }
  return { content: `${lines.join('\n')}\n`, instructionLine, writingLine };
}

export function isInstructionBlock(startLine: string, endLine: string): boolean {
  return /^ {0,3}<!-- HexPad instructions: [a-z][a-z0-9-]*[ \t]*$/.test(startLine)
    && /^[ \t]*-->[ \t]*$/.test(endLine);
}
