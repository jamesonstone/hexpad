# Contributing to hexpad

Thanks for contributing.

## Local setup

```bash
npm install
npm run lint
npm run build
npm test
```

## Adding templates

1. Edit `/home/runner/work/hexpad/hexpad/src/templates/builtinTemplates.ts`.
2. Add a new template object to `BUILTIN_TEMPLATES` with a unique `id` and descriptive `label`.
3. Use supported tokens (`{{task}}`, `{{scope}}`, `{{constraints}}`, `{{validation}}`) where appropriate.
4. If needed, wire a new command in `/home/runner/work/hexpad/hexpad/src/extension.ts` and `package.json` contributes.

## Adding lint rules

1. Update `/home/runner/work/hexpad/hexpad/src/lint/promptLintRules.ts`.
2. Keep rules advisory (warnings) rather than blocking behavior.
3. Add/adjust tests in `/home/runner/work/hexpad/hexpad/test/promptLintRules.test.ts`.

## Pull request expectations

- Keep changes focused and minimal.
- Add or update tests for behavior changes.
- Run lint, build, and test before submitting.
