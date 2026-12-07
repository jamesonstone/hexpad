export interface PromptLintWarning {
  section: string;
  message: string;
}

const REQUIRED_SECTIONS = ['Purpose', 'Scope', 'Constraints', 'Validation', 'Output Format'] as const;

function hasSection(text: string, section: string): boolean {
  return findPromptSectionLine(text, section) !== undefined;
}

export function findPromptSectionLine(text: string, section: string): number | undefined {
  const escapedSection = section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const plainSectionRegex = new RegExp(
    `^[ \\t]{0,3}${escapedSection}(?:[ \\t]*:[ \\t]*.*|[ \\t]*)$`,
    'i'
  );
  const headingRegex = new RegExp(
    `^[ \\t]{0,3}#{1,6}[ \\t]+${escapedSection}(?:[ \\t]*:[ \\t]*.*|[ \\t]+#+[ \\t]*|[ \\t]*)$`,
    'i'
  );
  const lines = text.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (headingRegex.test(line)) {
      return index;
    }
    if (plainSectionRegex.test(line)) {
      const previousLine = index > 0 ? lines[index - 1].trim() : '';
      if (!/^#+$/.test(previousLine)) {
        return index;
      }
    }
  }

  return undefined;
}

export function lintPromptText(text: string): PromptLintWarning[] {
  const warnings: PromptLintWarning[] = [];

  for (const section of REQUIRED_SECTIONS) {
    if (!hasSection(text, section)) {
      warnings.push({
        section,
        message: `Missing recommended section: ${section}`
      });
    }
  }

  return warnings;
}
