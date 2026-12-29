# HexPad Standalone

A local macOS prototype for drafting a bug-fix prompt with Copilot. The app opens a fresh, untitled Markdown draft with folded instructions and a chat pane.

## Run

On macOS, install Node.js 22.12 or newer, npm, Make, and the GitHub Copilot CLI. From the HexPad repository root, run:

    make standalone

Side chat uses the Copilot CLI's existing sign-in. Run `copilot login` if the CLI needs to sign in. For inline suggestions, click **Sign in to Copilot** in the toolbar, copy the device code before you click **Open GitHub**, and authorize the same account.

## Try the draft

- Start typing under **Problem** or **Expected behavior**. Press **Tab** to accept ghost text or **Escape** to dismiss it. **⌘⇧Space** retries a completion.
- Use **Show instructions** to reveal the folded Markdown comment.
- Ask in **Copilot Chat** about the draft. **Send** or **⌘Return** sends a snapshot of the text as it exists at that moment, including the folded instructions.

The draft is held in memory. Copy anything you want to keep before closing the app. When you copy the full draft, the folded comment tells the receiving coding agent to ignore the comment and follow the Markdown body below it. The app sends draft text to GitHub Copilot to request completions and to answer questions you submit.

## Checks

    npm --prefix standalone test
    npm --prefix standalone run build
    node standalone/scripts/check-live-chat.cjs
    node standalone/scripts/check-live-inline.cjs

The live chat check sends two synthetic drafts to the signed-in Copilot CLI and verifies that the second answer uses the new draft text. After signing in to the inline service in the app, the inline check requests a suggestion for an untitled draft using a label that appears only in its instructions.
