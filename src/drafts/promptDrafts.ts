import { randomInt } from 'node:crypto';

interface DraftType {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly headings: readonly [string, ...string[]];
  readonly instructions: readonly string[];
}

export const DRAFT_TYPES: readonly DraftType[] = [
  {
    id: 'feat',
    label: 'Feature',
    description: 'Add new behavior',
    headings: ['Goal', 'Done when'],
    instructions: [
      'Describe who needs the feature and what they should be able to do.',
      'Give an observable example that shows the feature is complete.'
    ]
  },
  {
    id: 'fix',
    label: 'Bug Fix',
    description: 'Correct behavior that is broken',
    headings: ['Problem', 'Expected behavior'],
    instructions: [
      'Describe what happens today and how to reproduce it.',
      'State the correct behavior and the smallest check that would catch a regression.'
    ]
  },
  {
    id: 'chore',
    label: 'Update',
    description: 'Maintain dependencies, configuration, or tooling',
    headings: ['What to update'],
    instructions: [
      'Name what should change and the desired version or state.',
      'Mention any compatibility or migration checks the update needs.'
    ]
  },
  {
    id: 'refactor',
    label: 'Refactor',
    description: 'Improve structure with existing behavior preserved',
    headings: ['Change', 'Behavior to preserve'],
    instructions: [
      'Name the code that needs to change and the problem in its current structure.',
      'Identify the observable behavior or interfaces that should stay stable.'
    ]
  },
  {
    id: 'docs',
    label: 'Docs',
    description: 'Make information easier to find or use',
    headings: ['Audience and goal'],
    instructions: [
      'Name the reader, the document or topic, and what the reader needs to do or understand.',
      'Point to the source of truth for any facts that need verification.'
    ]
  },
  {
    id: 'test',
    label: 'Tests',
    description: 'Cover a behavior or edge case',
    headings: ['Behavior to cover'],
    instructions: [
      'Name the behavior or regression that needs coverage.',
      'Give a representative input and the expected result or side effect.'
    ]
  },
  {
    id: 'perf',
    label: 'Performance',
    description: 'Improve a measurable bottleneck',
    headings: ['Bottleneck', 'Target'],
    instructions: [
      'Name the operation, the workload, and the current measurement if known.',
      'State the target and how to measure it under comparable conditions.'
    ]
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
): { content: string; instructionLine: number; placeholderLine: number } {
  const title = `${SCIENTISTS[randomInt(SCIENTISTS.length)]}_${VERBS[randomInt(VERBS.length)]}.md`;
  const [firstHeading, ...remainingHeadings] = draftType.headings;
  // A Setext heading leaves the first line available as the suggested filename.
  const lines = [title, '===', ''];
  const instructionLine = lines.length;
  lines.push(
    `<!-- HexPad instructions: ${draftType.id}`,
    ...draftType.instructions,
    'Use Context for relevant background, such as existing work, decisions, or constraints.',
    '-->',
    '',
    `## ${firstHeading}`,
    ''
  );
  const placeholderLine = lines.length;
  lines.push(DRAFT_PLACEHOLDER, '', '## Context');
  for (const heading of remainingHeadings) {
    lines.push('', `## ${heading}`);
  }
  return { content: `${lines.join('\n')}\n`, instructionLine, placeholderLine };
}

export function isInstructionBlock(startLine: string, endLine: string): boolean {
  return /^ {0,3}<!-- HexPad instructions: [a-z][a-z0-9-]*[ \t]*$/.test(startLine)
    && /^[ \t]*-->[ \t]*$/.test(endLine);
}
