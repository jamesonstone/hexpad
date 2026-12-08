import { EditorState, Prec, StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, WidgetType, keymap } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { codeFolding, foldEffect, foldService, foldedRanges, unfoldEffect } from '@codemirror/language';
import { markdown } from '@codemirror/lang-markdown';
import { initialDraft, instructionRange, positionAt, suggestionFor } from './draft.mjs';

const api = window.hexpad;
const status = document.querySelector('#status');
const login = document.querySelector('#sign-in');
const instructions = document.querySelector('#instructions');
const setSuggestion = StateEffect.define();
let revision = 0;
let timer;
let enabled = true;

class Ghost extends WidgetType {
  constructor(text) { super(); this.text = text; }
  eq(other) { return other.text === this.text; }
  toDOM() {
    const span = document.createElement('span');
    span.className = 'ghost';
    span.textContent = this.text.split('\n')[0] + (this.text.includes('\n') ? ' …' : '');
    span.setAttribute('aria-hidden', 'true');
    return span;
  }
}

const suggestion = StateField.define({
  create: () => null,
  update(previous, transaction) {
    let current = transaction.docChanged || transaction.selection ? null : previous;
    for (const effect of transaction.effects) {
      if (effect.is(setSuggestion)) current = effect.value;
    }
    return current;
  },
  provide: field => EditorView.decorations.from(field, current =>
    current ? Decoration.set([Decoration.widget({ widget: new Ghost(current.ghost), side: 1 }).range(current.cursor)]) : Decoration.none)
});

function cancelPending() {
  clearTimeout(timer);
  api.cancelCompletion();
  return ++revision;
}

function schedule(view) {
  const request = cancelPending();
  const { doc, selection } = view.state;
  const point = selection.main;
  if (!enabled || !point.empty || !view.hasFocus) return;
  const header = instructionRange(doc);
  if (header && point.head <= header.to) return;
  timer = setTimeout(async () => {
    try {
      const items = await api.complete({ text: doc.toString(), position: positionAt(doc, point.head) });
      if (request !== revision || view.state.doc !== doc || view.state.selection.main.head !== point.head || !view.hasFocus) return;
      const item = items.map(entry => suggestionFor(doc, point.head, entry)).find(Boolean);
      view.dispatch({ effects: setSuggestion.of(item ?? null) });
    } catch (error) {
      if (revision === request && !/not authenticated/i.test(error.message)) {
        status.textContent = 'Completion unavailable. Keep writing or try again.';
      }
    }
  }, 280);
}

const view = new EditorView({
  parent: document.querySelector('#editor'),
  state: EditorState.create({
    doc: initialDraft,
    selection: { anchor: initialDraft.indexOf('## Problem') + '## Problem\n\n'.length },
    extensions: [
      markdown(),
      history(),
      codeFolding(),
      foldService.of((state, lineStart) => lineStart === 0 ? instructionRange(state.doc) : null),
      EditorView.lineWrapping,
      suggestion,
      EditorView.contentAttributes.of({ 'aria-label': 'Untitled Markdown draft', spellcheck: 'false' }),
      Prec.highest(keymap.of([
        { key: 'Tab', run(editor) {
          const item = editor.state.field(suggestion);
          if (!item) return false;
          editor.dispatch({ changes: { from: item.from, to: item.to, insert: item.insert }, selection: { anchor: item.from + item.insert.length } });
          if (item.command) void api.accept(item.command).catch(() => {});
          return true;
        } },
        { key: 'Escape', run(editor) {
          const hadSuggestion = Boolean(editor.state.field(suggestion));
          cancelPending();
          if (hadSuggestion) editor.dispatch({ effects: setSuggestion.of(null) });
          return hadSuggestion;
        } },
        { key: 'Mod-Shift-Space', run(editor) { schedule(editor); return true; } }
      ])),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      EditorView.updateListener.of(update => {
        if (update.docChanged || update.selectionSet || update.focusChanged) {
          schedule(update.view);
          if (!update.view.hasFocus && update.state.field(suggestion)) {
            queueMicrotask(() => {
              if (!update.view.hasFocus) update.view.dispatch({ effects: setSuggestion.of(null) });
            });
          }
        }
        const range = instructionRange(update.state.doc);
        if (!range) {
          instructions.disabled = true;
          return;
        }
        instructions.disabled = false;
        const collapsed = isFolded(update.state, range);
        instructions.textContent = collapsed ? 'Show instructions' : 'Hide instructions';
        instructions.setAttribute('aria-expanded', String(!collapsed));
      })
    ]
  })
});

function isFolded(state, range) {
  let folded = false;
  foldedRanges(state).between(range.from, range.to, (from, to) => {
    if (from === range.from && to === range.to) folded = true;
  });
  return folded;
}

const original = instructionRange(view.state.doc);
if (original) view.dispatch({ effects: foldEffect.of(original) });
view.focus();
instructions.addEventListener('click', () => {
  const range = instructionRange(view.state.doc);
  if (!range) return;
  const collapsed = isFolded(view.state, range);
  view.dispatch({ effects: (collapsed ? unfoldEffect : foldEffect).of(range) });
  if (collapsed) view.dispatch({ effects: EditorView.scrollIntoView(0, { y: 'start' }) });
  view.focus();
});

function showStatus(info) {
  const wasEnabled = enabled;
  enabled = info.kind !== 'Error';
  login.hidden = info.kind !== 'Error' || /stopped|restart/i.test(info.message);
  status.textContent = info.kind === 'Normal' || info.kind === 'Warning' ? 'Copilot inline ready' : info.kind === 'Error'
    ? (login.hidden ? info.message : 'Inline suggestions need sign-in')
    : 'Connecting Copilot…';
  if (!wasEnabled && enabled && view.hasFocus) schedule(view);
}
api.onStatus(showStatus);
api.status().then(showStatus, () => { status.textContent = 'Could not start Copilot Language Server.'; });
login.addEventListener('click', async () => {
  login.disabled = true;
  try { await api.signIn(); }
  catch { status.textContent = 'Copilot sign-in did not complete. Try again.'; }
  finally { login.disabled = false; }
});

const form = document.querySelector('#chat-form');
const question = document.querySelector('#question');
const messages = document.querySelector('#messages');
const send = document.querySelector('#send');
const cancel = document.querySelector('#cancel');
let reply;

function printMessage(label, text) {
  const box = document.createElement('div');
  box.className = 'message';
  const name = document.createElement('strong');
  name.textContent = label;
  const body = document.createElement('span');
  body.textContent = text;
  box.append(name, body);
  messages.append(box);
  messages.scrollTop = messages.scrollHeight;
  return body;
}
api.onChat(chunk => {
  if (!reply) return;
  reply.textContent += chunk;
  messages.scrollTop = messages.scrollHeight;
});
cancel.addEventListener('click', () => { void api.cancelChat().catch(() => {}); });
question.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) form.requestSubmit();
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const prompt = question.value.trim();
  if (!prompt || send.disabled) return;
  const draft = view.state.doc.toString();
  printMessage('You', prompt);
  reply = printMessage('Copilot', '');
  question.value = '';
  send.disabled = true;
  cancel.hidden = false;
  try {
    const answer = await api.chat({ question: prompt, draft });
    if (!reply.textContent.trim()) reply.textContent = answer;
  } catch (error) {
    if (!reply.textContent) reply.textContent = error.message.replace(/^Error invoking remote method .*?: Error: /, '');
  } finally {
    reply = null;
    send.disabled = false;
    cancel.hidden = true;
    messages.scrollTop = messages.scrollHeight;
  }
});
