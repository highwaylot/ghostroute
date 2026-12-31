import { useEffect, useId, useMemo, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { html } from '@codemirror/lang-html';
import { linter, lintGutter, type Diagnostic as CMDiagnostic } from '@codemirror/lint';
import { EditorView } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { runDiagnostics } from '../lib/diagnostics';
import { useTheme } from '../lib/ThemeContext';

type Props = {
  value: string;
  onChange: (value: string) => void;
  // What a screen reader announces for the editor. Every editor on the site
  // had no name at all ("edit text"); each pane can say what this one is.
  label?: string;
};

// Feeds the full diagnostics engine into CodeMirror's own linter, so every
// issue gets a colored squiggle (red for errors, amber for warnings), a dot
// in the gutter, and the same plain-English explanation on hover that the
// DiagnosticsPanel shows in full below the editor.
const diagnosticsLinter = linter((view) => {
  const code = view.state.doc.toString();
  const docLength = view.state.doc.length;
  const diagnostics: CMDiagnostic[] = runDiagnostics(code).map((d) => ({
    from: Math.min(d.from, docLength),
    to: Math.min(Math.max(d.to, d.from + 1), docLength),
    severity: d.severity,
    message: `${d.title} — ${d.explain}`,
  }));
  return diagnostics;
});

// The site's code colors, the same ones the home page example uses: green
// tags, sand attribute names, lavender for what is written between them.
const codeColors = (tag: string, name: string, text: string, comment: string) =>
  Prec.highest(
    syntaxHighlighting(
      HighlightStyle.define([
        { tag: [tags.angleBracket, tags.tagName], color: tag },
        { tag: [tags.attributeName, tags.propertyName, tags.className], color: name },
        { tag: [tags.attributeValue, tags.string, tags.atom, tags.number], color: text },
        { tag: tags.comment, color: comment },
      ]),
    ),
  );
const COLORS = {
  dark: codeColors('#b9dfac', '#f3dca2', '#cfc6fb', '#9a9dc6'),
  light: codeColors('#1d6b3c', '#855800', '#5646c0', '#62657f'),
};

const chrome = EditorView.theme({
  '&': { fontSize: '14px', height: '100%' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.7' },
  '.cm-content': { padding: '12px 0' },
  '.cm-gutters': { paddingTop: 0 },
  '.cm-lint-marker-error': { color: 'var(--error)' },
  '.cm-lint-marker-warning': { color: 'var(--diff-medium)' },
});

// On a phone a puzzle's starter lines run past the screen and the editor
// scrolls sideways, which is miserable to read. Wrap there; keep desktop
// unwrapped so indentation stays legible. Read once at mount — the set of
// extensions is not meant to change under a live view.
const narrow = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 700px)').matches;

export function CodeEditor({ value, onChange, label = 'Code editor' }: Props) {
  const viewRef = useRef<EditorView | null>(null);
  const { theme } = useTheme();
  const hintId = useId();
  // Tab indents inside the editor, so a keyboard user needs the way out
  // spelled out (WCAG 2.1.2): Esc, then Tab. The note is visible while the
  // editor has focus and is always linked for screen readers.
  const a11y = useMemo(
    () => EditorView.contentAttributes.of({ 'aria-label': label, 'aria-describedby': hintId }),
    [label, hintId],
  );

  // @uiw/react-codemirror can silently fail to push an external `value`
  // change into the view once the user has typed in it themselves — the
  // prop updates, but the visible document doesn't (confirmed: "Reset this
  // step" and Sandbox's "clear all" both left old text on screen while the
  // underlying value was already correct). Bypassing the wrapper's own
  // diffing and dispatching the change directly against the real
  // EditorView fixes it at the source, for every consumer.
  //
  // This effect still runs on every keystroke, though, since `value` is the
  // same prop the user's own typing updates. Skipping the dispatch whenever
  // the view is focused matters: a full from-0 replace resets scroll and
  // cursor position even when the text ends up identical, which is exactly
  // what was happening — the editor snapping back to the top on every
  // keystroke while scrolled down. Only genuine external changes (Reset,
  // Clear) happen while the editor isn't focused, so gating on focus keeps
  // the fix for those while leaving normal typing alone.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.hasFocus) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div className="code-editor-wrap">
      <CodeMirror
        value={value}
        height="100%"
        theme={theme}
        // autoCloseTags off — auto-inserting closing tags as you type was
        // fighting the point of the route, which is writing the tag yourself.
        extensions={[html({ autoCloseTags: false }), diagnosticsLinter, lintGutter(), chrome, a11y, COLORS[theme], ...(narrow ? [EditorView.lineWrapping] : [])]}
        onChange={onChange}
        onCreateEditor={(view) => {
          viewRef.current = view;
        }}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
          // Same reasoning: no auto-closing brackets/quotes, no autocomplete
          // popups taking over what you're typing.
          closeBrackets: false,
          autocompletion: false,
        }}
      />
      <p id={hintId} className="editor-kbd-hint">
        Tab indents. To leave the editor, press Esc, then Tab.
      </p>
    </div>
  );
}
