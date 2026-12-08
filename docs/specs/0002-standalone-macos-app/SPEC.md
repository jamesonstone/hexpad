---
kit_metadata_version: 1
artifact: "spec"
workflow_version: 3
phase: "complete"
feature:
  id: "0002"
  slug: "standalone-macos-app"
  dir: "0002-standalone-macos-app"
---
# SPEC

## PURPOSE

Run and test HexPad's standalone macOS editor from the project checkout with one command.

## CONTEXT

The local prototype already provides a CodeMirror Markdown editor in Electron. It uses the GitHub Copilot Language Server for completions and the GitHub Copilot CLI for chat. The VS Code extension has its own package and release workflow.

## REQUIREMENTS

- Put the app and its locked dependencies under `standalone/`. Keep the app out of the VSIX.
- Make `make standalone` install dependencies and open the standalone editor on macOS.
- Keep the draft untitled. Verify that Copilot uses folded instructions for inline suggestions and that chat sees each new draft snapshot.
- Keep installer distribution and extension changes outside this work.

## ACCEPTED PLAN

1. Copy the prototype source, package lock, and checked-in test fixtures into the isolated subdirectory.
2. Connect the root Makefile to the standalone package. Document startup and exclude the app from extension packaging.
3. Test the launch from the worktree. Verify live Copilot behavior and check the extension package.

## DECISIONS

Keep two npm packages so launching the standalone app does not install the VS Code extension's dependencies and releasing a VSIX does not depend on Electron. Use GitHub's device sign-in for inline completions and the user's Copilot CLI sign-in for chat.

## DISCOVERIES

The Copilot Language Server's `signIn` request requires an empty parameters object. The prototype includes that fix.

Chat responses can include an explanation even when asked for a single value. The live check looks for the current label and rejects the prior label. The chat prompt also gives the current draft precedence over earlier turns.

## VALIDATION

- `make standalone` installed the app's locked dependencies, built the editor, and opened the app from the repository.
- `npm --prefix standalone test` passed all four tests. Both live Copilot scripts passed. In the macOS window, typing triggered a suggestion with the label in the folded comment, and Tab inserted it.
- In the same window, Chat reported the label from the folded comment on both turns, including after an unsaved edit changed the label.
- The extension passed lint, 11 unit tests, VSIX packaging, and the VS Code 1.90.2 Extension Host smoke test. The VSIX contained no files under `standalone/`.

## OUTCOME

The macOS editor can be run from the repository independently of the extension. A standalone installer is outside this change.

## REPOSITORY MEMORY

Keep standalone startup and sign-in details in `standalone/README.md`. Use the root README to link to the two local launch paths.
