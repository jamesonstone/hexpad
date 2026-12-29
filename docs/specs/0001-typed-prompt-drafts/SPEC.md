---
kit_metadata_version: 1
artifact: "spec"
workflow_version: 3
phase: "complete"
feature:
  id: "0001"
  slug: "typed-prompt-drafts"
  dir: "0001-typed-prompt-drafts"
---
# SPEC

## PURPOSE

Get the writer into a Markdown editor after one type choice so Copilot inline suggestions can help while the prompt is taking shape.

## CONTEXT

HexPad 0.3.0 used four templates with the same five headings, plus separate insertion, lint, and prefill commands. Prefill moved the writing into input boxes, away from editor completions.

## REQUIREMENTS

- Expose **HexPad: New** and **HexPad: Show Instructions**.
- Offer Feature, Bug Fix, Update, Refactor, Docs, Tests, and Performance, with concise headings and a purpose tailored to each type.
- Offer Scratchpad with a blank writing area for freeform notes and ideas.
- Include an editable Context section after the first writing section in each structured draft.
- After selection, show an untitled Markdown draft with one folded instruction comment and the first writing position active.
- Start the folded comment in each new draft with guidance for coding agents that receive the full Markdown copy. Tell them to skip the comment and follow the body.
- In structured drafts, address the folded instructions to the inline-suggestion model. Describe the selected type's purpose and ask the model to continue the current section using the author's facts and Context.
- Give Scratchpad brief guidance that invites the agent to brainstorm and iterate from the notes. Let the notes and the author determine the direction and format.
- Give each new VS Code draft a random `scientist-name_verb.md` title on the first line.
- Reveal the actual block from the active draft, including saved drafts, while leaving other Markdown files alone.
- Open the configured VS Code Chat view for new drafts where supported, add the draft as composer context where available, and return focus to the editor. Chat requests require user submission.

## ACCEPTED PLAN

Replace the template and lint paths with a typed draft catalog and the two commands. Keep the generated Markdown and embedded instructions as the source of truth. Verify rendering, saved-file behavior, folding, and host-specific Chat support.

## DECISIONS

- The instruction block belongs to the document so it survives saving, editing, and reopening the draft. Markdown preview hides the comment while the text remains available to editor completions as context.
- Underline the first line to make it a Markdown heading while keeping the filename bare for VS Code's content-based tab label and save suggestion.
- Chat is a companion to the editor. Use VS Code's own commands and layout so HexPad can still create drafts when Chat is unavailable or disabled.
- Scratchpad uses the same Markdown draft flow. A blank body lets the author paste fragments or build ideas without first organizing them into a task template.

## DISCOVERIES

VS Code 1.90.2 and current Insiders fold standalone Markdown comments natively. Using their syntax ranges lets Show Instructions find the block after a title or front matter and skip examples inside fenced code. Current Insiders exposes a sidebar focus command and a Chat command that can attach an untitled document to the composer. The older host can open Chat through its workbench command.

## VALIDATION

- `npm run lint`, `npm run build`, and all 11 unit tests passed.
- The Extension Host smoke test passed on VS Code 1.90.2 and on local Insiders with the extension extracted from the clean VSIX. It covers picker cancellation, typing, folded instructions, and revealing the comment from a saved draft.
- The packaged manifest provides exactly the two new commands. Signed-in Copilot responses require manual validation.
- The Scratchpad change passed lint, 12 unit tests, and VSIX packaging. The VS Code 1.90.2 Extension Host test ran against the packaged extension and verified selection from the picker, blank writing position, folded guidance, text editing, and saving and reopening the scratchpad.

## OUTCOME

The type picker opens Markdown with a single typing target and one folded instruction block. Show Instructions reveals the persisted block after saving, including when a title or YAML front matter precedes it. Chat runs beside the editor where supported, and draft creation works on the older VS Code host.

Scratchpad opens an empty writing area in the same editor. Its instruction block invites the agent to follow the notes and explore ideas in a format that fits.

## REPOSITORY MEMORY

The README describes the new commands and Chat behavior. CONTRIBUTING describes how to add a draft type. The testing reference records the new smoke checks and manual Copilot check.
