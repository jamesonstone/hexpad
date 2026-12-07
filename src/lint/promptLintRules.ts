export interface PromptLintWarning {
  section: string;
  message: string;
}

const REQUIRED_SECTIONS = ['Purpose', 'Scope', 'Constraints', 'Validation', 'Output Format'] as const;

function hasSection(text: string, section: string): boolean {
  const escapedSection = section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sectionRegex = new RegExp(`^\\s{0,3}(?:#+\\s*)?${escapedSection}(?=\\s*:?(?:\\s|$))`, 'im');
  return sectionRegex.test(text);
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
