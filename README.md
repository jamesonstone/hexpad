```text
  _   _  _____ __   __  ____    ___   ____
 | | | | | ____|\ \ / / |  _ \  / _ \ |  _ \
 | |_| | |  _|   \ V /  | |_) || | | || | | |
 |  _  | | |___   | |   |  __/ | |_| || |_| |
 |_| |_| |_____|\|_|  |_|     \___/ |____/
```

Hexpad is a local-first VS Code extension for creating structured prompts for coding agents. It inserts reusable prompt templates directly into Markdown or text documents and checks the result for the sections it expects.

## What it does

- Inserts coding-agent, bugfix, spec, and intent templates.
- Provides a prompt-template view in the Explorer sidebar.
- Lints open `.md` or `.txt` documents for Purpose, Scope, Constraints, Validation, and Output Format sections.
- Keeps prompt authoring local; no account or network service is required.

## Commands

Open the Command Palette and run:

- `Hexpad: New Prompt Draft`
- `Hexpad: Insert Intent Header`
- `Hexpad: Insert Coding Agent Skeleton`
- `Hexpad: Insert Bugfix Prompt Skeleton`
- `Hexpad: Insert Spec Prompt Skeleton`
- `Hexpad: Lint Current Prompt`

## Run locally

```bash
npm install
npm run lint
npm run build
npm test
```

Open this repository in VS Code and press `F5` to launch an Extension Development Host.

## License

[MIT](LICENSE)
