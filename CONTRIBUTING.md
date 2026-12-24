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

## Adding a draft type

1. Add an entry to `DRAFT_TYPES` in `src/drafts/promptDrafts.ts`. Give it a stable Conventional Commits-style ID and a label that makes sense in the picker.
2. Use one or two task-specific headings for a structured draft. An empty headings list creates a blank Scratchpad body with brainstorming guidance. The renderer puts the guidance in a folded Markdown comment and places the cursor at the first writing position.
3. Verify the draft shape with `npm test` and the editor flow with `npm run test:integration`.

## Pull request expectations

- Keep changes focused and minimal.
- Add or update tests for behavior changes.
- Run the validation above before submitting.
- Use a Conventional Commit PR title. Mint uses release-relevant commits on `main` to resolve the next version and generate release notes. After the checks pass, CI publishes the GitHub Release and its matching VSIX.
