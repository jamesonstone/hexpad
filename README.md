```text
#   #  #####  #   #  #####   ##    ####
#   #  #      #   #  #      #  #   #   #
#####  #####   ###   ####   #  #   #   #
#   #  #      #   #  #      #  #   #   #
#   #  #####  #   #  #####  #  #   ####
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
git clone https://github.com/jamesonstone/hexpad.git
cd hexpad
npm install
npm run build
code .
```

In VS Code, press `F5` to launch an Extension Development Host. Open or create a Markdown (`.md`) or text (`.txt`) file, then open the Command Palette:

1. Run `Hexpad: New Prompt Draft` and choose a template.
2. Run `Hexpad: Lint Current Prompt` and confirm missing or present sections.

For development checks, run:

```bash
npm run lint
npm run build
npm test
npm run package
```

## License

[MIT](LICENSE)
