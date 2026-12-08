```text
 _   _   _____  __  __  ____     _     ____
| | | | | ____| \ \/ / |  _ \   / \   |  _ \
| |_| | |  _|    \  /  | |_) | / _ \  | | | |
|  _  | | |___   /  \  |  __/ / ___ \ | |_| |
|_| |_| |_____| /_/\_\ |_|   /_/   \_\|____/
```

# HexPad

HexPad is an open-source VS Code extension for writing coding-agent prompts alongside your code. Start with a reusable Markdown scaffold, describe the work and how to verify it, then check the draft before giving it to an agent.

## Install

Requires VS Code 1.90 or later. Download a `.vsix` from [GitHub Releases](https://github.com/jamesonstone/hexpad/releases). In the VS Code Command Palette, run **Extensions: Install from VSIX…** and choose the downloaded file.

## Write a prompt

1. Run **Hexpad: New Prompt Draft** and choose a template. HexPad opens an untitled Markdown document and selects the first placeholder so you can start typing. **Hexpad: New Prompt Draft with Prefill** collects optional values before opening the draft.
2. Fill in the purpose, scope, constraints, validation, and expected output. The scaffold includes short Markdown comments to guide you as you write. In an existing document, use an **Insert** command or choose a template in **Explorer → hexpad Templates** to insert at the primary cursor or replace its selection.
3. Run **Hexpad: Lint Current Prompt** to find missing or unfinished sections. The warnings update as you edit that document. Save the draft as Markdown or copy it to your coding agent when it is ready.

Templates cover general coding work, bug fixes, work from a spec, and a short intent header. A useful validation line says what a check proves. For example, “Add a regression test that verifies the request stops after three attempts and returns an error.”

### Use Copilot inline suggestions

If you use GitHub Copilot, enable inline suggestions for Markdown in the Copilot status menu while a draft is open. Start typing over a placeholder under a section heading. Copilot can use the surrounding draft and open files as context. Review each suggestion against your task before accepting it. [VS Code inline suggestions guide](https://code.visualstudio.com/docs/editing/ai-powered-suggestions)

HexPad's templates and lint run locally and require no account or API key. Copilot is optional and uses its own account and service.

## Develop locally

Install Node.js 22.12 or newer, npm, Make, and VS Code Insiders. From the checkout, run:

```sh
make run
```

This installs locked dependencies, builds HexPad, and opens an Extension Development Host in Insiders. You can also open the checkout in VS Code and press **F5** to debug. If Insiders is installed in a custom location, pass its CLI path as `make run CODE_INSIDERS=/path/to/code-insiders`.

## Contribute

Bug reports, template ideas, and focused pull requests are welcome. [Open an issue](https://github.com/jamesonstone/hexpad/issues/new) with an example prompt or reproducible steps. See [CONTRIBUTING.md](CONTRIBUTING.md) for local checks and the release workflow. Use the [security policy](SECURITY.md) to report security issues privately.

## License

[MIT](LICENSE)

## Maintainer

[Jameson Stone](https://github.com/jamesonstone)
