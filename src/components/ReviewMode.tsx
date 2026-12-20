import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './ReviewMode.css';

// Review mode, for preview builds only (see ReviewGate in App.tsx): tap
// "review", tap anything on any page and write what should change. Notes
// pin to the element, live in this browser, and "copy all notes" turns
// them into one message to paste into the conversation with Claude.

type Note = {
  id: number;
  path: string;
  selector: string;
  // What the element is, in words: its tag and the start of its text.
  label: string;
  text: string;
  width: number;
  at: string;
};

const KEY = 'tagsmiths-review-notes';

function load(): Note[] {
  try {
    const notes: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(notes) ? notes.filter((n) => n && typeof n.path === 'string' && typeof n.selector === 'string' && typeof n.text === 'string') : [];
  } catch {
    return [];
  }
}

function save(notes: Note[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(notes));
  } catch {
    // storage blocked: notes last until the tab closes
  }
}

// A selector that finds this element again: ids where there are any,
// otherwise tag, classes and position among same-tag siblings, up to five
// levels deep.
function selectorFor(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== document.body && parts.length < 5) {
    if (node.id) {
      parts.unshift(`#${CSS.escape(node.id)}`);
      break;
    }
    let part = node.tagName.toLowerCase();
    const cls = [...node.classList].filter((c) => !c.startsWith('review-')).slice(0, 2);
    if (cls.length) part += cls.map((c) => `.${CSS.escape(c)}`).join('');
    const parent: Element | null = node.parentElement;
    if (parent) {
      const same = [...parent.children].filter((c) => c.tagName === node!.tagName);
      if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
    }
    parts.unshift(part);
    node = parent;
  }
  return parts.join(' > ');
}

function labelFor(el: Element): string {
  // innerText keeps the spaces between blocks that textContent runs together.
  const text = ((el as HTMLElement).innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim();
  const name = el.getAttribute('aria-label') || el.getAttribute('alt') || text;
  return `<${el.tagName.toLowerCase()}>${name ? ` "${name.slice(0, 70)}${name.length > 70 ? '…' : ''}"` : ''}`;
}

const isOwn = (el: Element | null) => !!el?.closest('.review-ui');

// A tap on the word inside a button or link means the button or link.
const target = (el: Element): Element => el.closest('a, button, summary, label, input, select, textarea') ?? el;

export default function ReviewMode() {
  const [on, setOn] = useState(false);
  const [notes, setNotes] = useState<Note[]>(load);
  const [draft, setDraft] = useState<{ el: Element; x: number; y: number } | null>(null);
  const [draftText, setDraftText] = useState('');
  const [panel, setPanel] = useState(false);
  const [copied, setCopied] = useState('');
  const [, setTick] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => save(notes), [notes]);

  // Pins follow their elements as the page scrolls or changes size.
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener('scroll', bump, { passive: true });
    window.addEventListener('resize', bump);
    const id = window.setInterval(bump, 1000);
    return () => {
      window.removeEventListener('scroll', bump);
      window.removeEventListener('resize', bump);
      window.clearInterval(id);
    };
  }, []);

  // While reviewing, a tap picks an element instead of using it.
  useEffect(() => {
    if (!on) return;
    let hovered: Element | null = null;
    const over = (e: MouseEvent) => {
      const t = e.target as Element;
      if (isOwn(t)) return;
      hovered?.classList.remove('review-hover');
      hovered = target(t);
      hovered.classList.add('review-hover');
    };
    const pick = (e: MouseEvent) => {
      const t = e.target as Element;
      if (isOwn(t)) return;
      e.preventDefault();
      e.stopPropagation();
      hovered?.classList.remove('review-hover');
      setDraft({ el: target(t), x: Math.min(e.clientX, window.innerWidth - 300), y: Math.min(e.clientY + 12, window.innerHeight - 190) });
      setDraftText('');
    };
    const block = (e: Event) => {
      if (!isOwn(e.target as Element)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDraft(null);
        setOn(false);
      }
    };
    document.addEventListener('mouseover', over, true);
    document.addEventListener('click', pick, true);
    document.addEventListener('pointerdown', block, true);
    document.addEventListener('submit', block, true);
    document.addEventListener('keydown', key);
    document.documentElement.classList.add('review-on');
    return () => {
      hovered?.classList.remove('review-hover');
      document.removeEventListener('mouseover', over, true);
      document.removeEventListener('click', pick, true);
      document.removeEventListener('pointerdown', block, true);
      document.removeEventListener('submit', block, true);
      document.removeEventListener('keydown', key);
      document.documentElement.classList.remove('review-on');
    };
  }, [on]);

  const addNote = () => {
    if (!draft || !draftText.trim()) return;
    const note: Note = {
      id: Date.now(),
      path: location.pathname,
      selector: selectorFor(draft.el),
      label: labelFor(draft.el),
      text: draftText.trim(),
      width: window.innerWidth,
      at: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setNotes((n) => [...n, note]);
    setDraft(null);
  };

  const message = useCallback(
    () =>
      `Review notes for tagsmiths (${notes.length}):\n\n` +
      notes
        .map(
          (n, i) =>
            `${i + 1}. ${n.path} — ${n.label}\n   note: ${n.text}\n   element: ${n.selector}\n   screen: ${n.width}px wide${n.width <= 480 ? ' (phone)' : ''}`,
        )
        .join('\n\n'),
    [notes],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message());
      setCopied('Copied. Paste it into the chat with Claude.');
    } catch {
      setCopied('Copy blocked here: select the text below and copy it.');
    }
  };

  const here = notes.filter((n) => n.path === location.pathname);

  return (
    <div className="review-ui">
      {here.map((n) => {
        let el: Element | null = null;
        try {
          el = document.querySelector(n.selector);
        } catch {
          el = null;
        }
        const r = el?.getBoundingClientRect();
        if (!r || (r.width === 0 && r.height === 0)) return null;
        return (
          <button
            key={n.id}
            type="button"
            className="review-pin"
            style={{ left: Math.max(4, r.left - 10), top: Math.max(4, r.top - 10) }}
            title={n.text}
            onClick={() => setPanel(true)}
          >
            {notes.indexOf(n) + 1}
          </button>
        );
      })}

      {draft && (
        <div className="review-draft" style={{ left: Math.max(8, draft.x), top: Math.max(8, draft.y) }} role="dialog" aria-label="New note">
          <p className="review-target">{labelFor(draft.el)}</p>
          <textarea
            autoFocus
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            placeholder="What should change here?"
            rows={3}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) addNote();
            }}
          />
          <div className="review-row">
            <button type="button" className="review-btn review-primary" onClick={addNote} disabled={!draftText.trim()}>
              add note
            </button>
            <button type="button" className="review-btn" onClick={() => setDraft(null)}>
              cancel
            </button>
          </div>
        </div>
      )}

      {panel && (
        <div className="review-panel" role="dialog" aria-label="Review notes">
          <div className="review-panel-head">
            <strong>Notes ({notes.length})</strong>
            <button type="button" className="review-btn" onClick={() => setPanel(false)} aria-label="Close notes">
              ✕
            </button>
          </div>
          {notes.length === 0 ? (
            <p className="review-empty">No notes yet. Turn on review, then tap anything on the page.</p>
          ) : (
            <ol className="review-list">
              {notes.map((n, i) => (
                <li key={n.id}>
                  <button
                    type="button"
                    className="review-go"
                    onClick={() => {
                      setPanel(false);
                      navigate(n.path);
                    }}
                  >
                    {i + 1}. {n.path}
                  </button>
                  <span className="review-label">{n.label}</span>
                  <span className="review-text">{n.text}</span>
                  <button type="button" className="review-del" onClick={() => setNotes((all) => all.filter((x) => x.id !== n.id))}>
                    delete
                  </button>
                </li>
              ))}
            </ol>
          )}
          {notes.length > 0 && (
            <>
              <div className="review-row">
                <button type="button" className="review-btn review-primary" onClick={copy}>
                  copy all notes
                </button>
                <button
                  type="button"
                  className="review-btn"
                  onClick={() => {
                    if (window.confirm('Delete all notes?')) setNotes([]);
                  }}
                >
                  clear all
                </button>
              </div>
              {copied && <p className="review-copied">{copied}</p>}
              {copied.startsWith('Copy blocked') && <textarea className="review-export" readOnly value={message()} rows={6} />}
            </>
          )}
        </div>
      )}

      <div className="review-bar">
        <button type="button" className={`review-btn ${on ? 'review-primary' : ''}`} aria-pressed={on} onClick={() => setOn((v) => !v)}>
          {on ? 'reviewing: tap anything' : 'review'}
        </button>
        <button type="button" className="review-btn" onClick={() => setPanel((v) => !v)}>
          notes {notes.length > 0 ? `(${notes.length})` : ''}
        </button>
      </div>
    </div>
  );
}
