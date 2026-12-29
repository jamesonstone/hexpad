```text
██╗  ██╗███████╗██╗  ██╗██████╗  █████╗ ██████╗
██║  ██║██╔════╝╚██╗██╔╝██╔══██╗██╔══██╗██╔══██╗
███████║█████╗   ╚███╔╝ ██████╔╝███████║██║  ██║
██╔══██║██╔══╝   ██╔██╗ ██╔═══╝ ██╔══██║██║  ██║
██║  ██║███████╗██╔╝ ██╗██║     ██║  ██║██████╔╝
╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝  ╚═╝╚═════╝

     inline intelligence for writing prompts
```

# HexPad

HexPad is an open-source VS Code extension for writing coding-agent prompts alongside your code. Start with a structured Markdown draft or a Scratchpad for freeform ideas.

[Visit the HexPad website](https://jamesonstone.io/hexpad/).

## Install

Requires VS Code 1.90 or later. Download a `.vsix` from [GitHub Releases](https://github.com/jamesonstone/hexpad/releases). In the VS Code Command Palette, run **Extensions: Install from VSIX…** and choose the downloaded file.

## Write a prompt

1. Run **HexPad: New** and pick Feature, Bug Fix, Update, Refactor, Docs, Tests, Performance, or Scratchpad.
2. For a structured draft, type over the selected placeholder and add background under **Context**. For a Scratchpad, type or paste anywhere in the blank body. Its folded instructions invite the agent to brainstorm and build on your notes.
3. Run **HexPad: Show Instructions** to view the folded instructions for Copilot. It works after saving and reopening the Markdown file.

The first line is a random Markdown filename such as `marie-curie_juggles.md`. With VS Code's default untitled editor label, **Save** suggests that filename. You can change it in the save dialog.

For a bug fix, start with the problem and expected behavior. “After three failed attempts, the request returns an error” gives the agent a specific result to check.

When you copy a full draft, the folded comment tells the receiving coding agent to ignore the comment and follow the Markdown body below it.

### Write with Copilot

Enable **Markdown** in the Copilot status menu to get inline suggestions as you type. The folded comment guides the inline-suggestion model for the selected draft type. Copilot chooses which editor context to use. [VS Code inline suggestions guide](https://code.visualstudio.com/docs/editing/ai-powered-suggestions)

Where supported, HexPad opens VS Code Chat beside the draft and adds the draft to the composer. You can ask about it whenever you're ready. HexPad creates drafts locally. Copilot is optional and uses its own account and service. [VS Code chat context](https://code.visualstudio.com/docs/chat/copilot-chat-context)

## Develop locally

Install Node.js 22.12 or newer, npm, Make, and VS Code Insiders. From the checkout, run:

```sh
make run
```

This installs locked dependencies, builds HexPad, and opens an Extension Development Host in Insiders. You can also open the checkout in VS Code and press **F5** to debug. If Insiders is installed in a custom location, pass its CLI path as `make run CODE_INSIDERS=/path/to/code-insiders`.

### Run the standalone macOS prototype

Run `make standalone` from the checkout to install its dependencies and open the editor. It uses your GitHub Copilot account for inline suggestions and the Copilot CLI for side chat. [Standalone setup and testing](standalone/README.md)

## Contribute

Bug reports, template ideas, and focused pull requests are welcome. [Open an issue](https://github.com/jamesonstone/hexpad/issues/new) with an example prompt or reproducible steps. See [CONTRIBUTING.md](CONTRIBUTING.md) for local checks and the release workflow. Use the [security policy](SECURITY.md) to report security issues privately.

## License

[MIT](LICENSE)

## Maintainer

[Jameson Stone](https://github.com/jamesonstone)
