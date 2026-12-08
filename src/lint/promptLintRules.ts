export interface PromptLintWarning {
  section: string;
  code: 'missing-section' | 'incomplete-section';
  message: string;
  line: number;
}

const REQUIRED_SECTIONS = ['Purpose', 'Scope', 'Constraints', 'Validation', 'Output Format'] as const;
type SectionName = typeof REQUIRED_SECTIONS[number];

interface PromptSection {
  name: SectionName;
  line: number;
  level: number;
  hasContent: boolean;
  placeholderLine?: number;
}

function stripComments(line: string, comment: { open: boolean }): string {
  const text = comment.open ? `<!--${line}` : line;
  return text.replace(/<!--.*?(?:-->|$)/g, (match) => {
    comment.open = !match.endsWith('-->');
    return '';
  });
}

function readSectionContent(section: PromptSection, line: string, lineIndex: number): void {
  const text = line.trim().replace(/^(?:[-+*]|\d+[.)])[ \t]+(?:\[[ x]\][ \t]*)?/i, '').trim();
  if (!text || /^(?:=+|([-*_])(?:[ \t]*\1)*)$/.test(text)) {
    return;
  }

  // Older bugfix and spec templates emitted a label before an unfilled task.
  const task = text.replace(/^(?:Fix the bug|Implement spec):[ \t]*/i, '');
  if (/^(?:TBD|\*\*TBD\*\*|`TBD`)\.?$/i.test(task)) {
    section.placeholderLine ??= lineIndex;
  } else {
    section.hasContent = true;
  }
}

function readPromptSections(text: string): PromptSection[] {
  const sections: PromptSection[] = [];
  const comment = { open: false };
  let current: PromptSection | undefined;
  let fence: string | undefined;
  let previousLine = '';

  for (const [lineIndex, source] of text.split(/\r\n?|\n/).entries()) {
    if (fence) {
      const close = source.match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/)?.[1];
      if (close && close[0] === fence[0] && close.length >= fence.length) {
        fence = undefined;
      } else if (current && source.trim()) {
        // A block can provide real section content, such as a validation command.
        current.hasContent = true;
      }
      continue;
    }

    const line = stripComments(source, comment);
    const openingFence = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (openingFence && (openingFence[1][0] === '~' || !openingFence[2].includes('`'))) {
      fence = openingFence[1];
      previousLine = '';
      continue;
    }

    const heading = line.match(/^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/);
    let label = '';
    if (heading) {
      label = (heading[2] ?? '').replace(/(?:^|[ \t]+)#+[ \t]*$/, '');
    } else if (/^ {0,3}[^ \t]/.test(line) && !/^#+$/.test(previousLine)) {
      label = line;
    }
    previousLine = line.trim();
    const separator = label.indexOf(':');
    const title = (separator === -1 ? label : label.slice(0, separator)).trim().toLowerCase();
    const name = REQUIRED_SECTIONS.find((section) => section.toLowerCase() === title);

    if (name) {
      current = { name, line: lineIndex, level: heading?.[1].length ?? 6, hasContent: false };
      sections.push(current);
      if (separator !== -1) {
        readSectionContent(current, label.slice(separator + 1), lineIndex);
      }
    } else if (heading) {
      if (current && heading[1].length <= current.level) {
        current = undefined;
      }
    } else if (current) {
      readSectionContent(current, line, lineIndex);
    }
  }

  return sections;
}

export function lintPromptText(text: string): PromptLintWarning[] {
  const sections = readPromptSections(text);
  const warnings: PromptLintWarning[] = [];

  for (const section of REQUIRED_SECTIONS) {
    const matches = sections.filter((match) => match.name === section);
    if (matches.length === 0) {
      warnings.push({ section, code: 'missing-section', message: `Missing recommended section: ${section}`, line: 0 });
    }

    for (const match of matches) {
      if (match.hasContent && match.placeholderLine === undefined) {
        continue;
      }
      warnings.push({
        section,
        code: 'incomplete-section',
        message: `Incomplete section: ${section}. Add instructions or replace the TBD placeholder.`,
        line: match.placeholderLine ?? match.line
      });
    }
  }

  return warnings;
}
