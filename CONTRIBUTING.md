# Contributing to hexpad

Issues and focused pull requests are welcome. For bug reports, include your VS Code version and the steps, template, or sample prompt that reproduces the problem.

## Local setup

```sh
make run
```

Use Node.js 22.12 or newer and VS Code Insiders. The command opens an Extension Development Host with the current checkout loaded. For validation:

```sh
npm ci
npm run lint
npm run build
npm test
npm run test:integration
npm run package
```

The integration suite uses VS Code 1.90.2 by default. On headless Linux, run `xvfb-run --auto-servernum npm run test:integration`.

## Adding templates

1. Edit `src/templates/builtinTemplates.ts`.
2. Add a new template object to `BUILTIN_TEMPLATES` with a unique `id` and descriptive `label`.
3. Use supported tokens (`{{task}}`, `{{scope}}`, `{{constraints}}`, `{{validation}}`) where appropriate.
4. If needed, register its command in `src/extension.ts` and declare it under `contributes.commands` in `package.json`.

## Adding lint rules

1. Update `src/lint/promptLintRules.ts`.
2. Keep rules advisory.
3. Cover the change in `test/promptLintRules.test.ts`.

## Pull request expectations

- Keep changes focused and minimal.
- Add or update tests for behavior changes.
- Run the validation above before submitting.
- Use a Conventional Commit PR title. Mint uses release-relevant commits on `main` to resolve the next version and generate release notes. After the checks pass, CI publishes the GitHub Release and its matching VSIX.
