# hexpad

Hexpad is a local-first VS Code extension for drafting high-quality coding-agent prompts directly inside Markdown or text documents.

## Features

- No API keys, model setup, or network dependency for core workflows.
- Command palette actions for creating prompt drafts and inserting template sections.
- Sidebar template picker (**hexpad Templates**) with click-to-insert behavior.
- Tokenized templates using `{{task}}`, `{{scope}}`, `{{constraints}}`, and `{{validation}}`.
- Advisory prompt linting with warnings for missing key sections.

## Commands

- `Hexpad: New Prompt Draft`
- `Hexpad: Insert Intent Header`
- `Hexpad: Insert Coding Agent Skeleton`
- `Hexpad: Insert Bugfix Prompt Skeleton`
- `Hexpad: Insert Spec Prompt Skeleton`
- `Hexpad: Lint Current Prompt`

## Usage

1. Open a `.md` or `.txt` document.
2. Run **Hexpad: New Prompt Draft** from the Command Palette.
3. Choose a template type.
4. Optionally fill prompt variables.
5. Continue writing from the inserted scaffold.

You can also insert templates from the **hexpad Templates** sidebar tree.

## Development

```bash
npm install
npm run lint
npm run build
npm test
```

Press `F5` in VS Code to run the extension in an Extension Development Host.

## Screenshots (placeholders)

![Command Palette flow](docs/screenshots/command-palette-placeholder.png)
![Template sidebar](docs/screenshots/sidebar-placeholder.png)
![Lint warnings](docs/screenshots/lint-placeholder.png)

## License

[MIT](LICENSE)
