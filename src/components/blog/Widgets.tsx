import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { TransitionLink } from '../TransitionLink';
import { playSuccessChime } from '../../lib/celebrate';
import { getBook, sandboxLink } from '../../lib/reference';
import type { BlogWidget } from '../../data/blog';

// The things to play with inside blog posts. Each one works without any
// saved state, so the prerendered page and the first browser render match.

// A little burst of paper when something is finished. Purely decorative,
// and still for anyone who asks for less motion (see Blog.css).
function Confetti() {
  const bits = Array.from({ length: 18 }, (_, i) => i);
  return (
    <span className="confetti" aria-hidden="true">
      {bits.map((i) => (
        <span key={i} className="confetti-bit" style={{ '--i': i } as React.CSSProperties} />
      ))}
    </span>
  );
}

function Frame({ tag = 'try it', title, lead, children }: { tag?: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="demo blog-widget">
      <div className="demo-head">
        <span className="demo-tag">{tag}</span>
        <h3 className="demo-title">{title}</h3>
        {lead && <p className="demo-lead">{lead}</p>}
      </div>
      {children}
    </div>
  );
}

// ------------------------------------------------------------ toolkit

const TOOLKIT = ['A computer (any computer)', 'A web browser', 'A place to type code (this page has one)', 'Ten minutes of curiosity'];

function Toolkit() {
  const [have, setHave] = useState<boolean[]>(() => TOOLKIT.map(() => false));
  const all = have.every(Boolean);
  return (
    <Frame tag="checklist" title="Do you have what it takes?">
      <ul className="toolkit">
        {TOOLKIT.map((item, i) => (
          <li key={item}>
            <label className={`toolkit-item ${have[i] ? 'done' : ''}`}>
              <input
                type="checkbox"
                checked={have[i]}
                onChange={(e) => {
                  const next = have.map((h, j) => (j === i ? e.target.checked : h));
                  if (next.every(Boolean) && !all) playSuccessChime();
                  setHave(next);
                }}
              />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="demo-status blog-result" aria-live="polite">
        {all ? (
          <>
            <Confetti />
            You have everything you need. Seriously. <a href="#try-it">Write your first line ↓</a>
          </>
        ) : (
          `${have.filter(Boolean).length} of ${TOOLKIT.length} ticked.`
        )}
      </p>
    </Frame>
  );
}

// ------------------------------------------------------------ try it

const STARTER = '<h1>Hello, world!</h1>\n<p>I am learning to code.</p>';
const SURPRISES = [
  '<h1 style="color: tomato">Hello in red!</h1>\n<p>A <strong>bold</strong> word and an <em>italic</em> one.</p>',
  '<h2>My favorite snacks</h2>\n<ul>\n  <li>Mango</li>\n  <li>Popcorn</li>\n  <li>Cheese</li>\n</ul>',
  '<button>Press me</button>\n<details>\n  <summary>Open the secret</summary>\n  <p>You found it!</p>\n</details>',
  '<p>Pick a color: <input type="color"></p>\n<p>Pick a day: <input type="date"></p>\n<p>Slide me: <input type="range"></p>',
  '<h1 style="text-align: center; font-size: 64px">🎉</h1>\n<p style="text-align: center">Three tags, one party.</p>',
];

const page = (code: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;margin:14px;color:#1e2440;line-height:1.5}</style></head><body>${code}</body></html>`;

function TryIt() {
  const [code, setCode] = useState(STARTER);
  const [n, setN] = useState(0);
  const html = getBook('html');
  return (
    <Frame title="Your first code" lead="Edit the code on the left. The page on the right is a real web page, drawn by your browser.">
      <div className="tryit">
        <label className="sr-only" htmlFor="tryit-code">
          Your HTML
        </label>
        <textarea
          id="tryit-code"
          className="tryit-code"
          value={code}
          spellCheck={false}
          onChange={(e) => setCode(e.target.value)}
          rows={7}
        />
        {/* No scripts, no forms: only what the tags themselves draw. */}
        <iframe className="tryit-out" title="What your code draws" sandbox="" srcDoc={page(code)} />
      </div>
      <div className="demo-row">
        <button
          type="button"
          className="demo-btn demo-btn-primary"
          onClick={() => {
            setCode(SURPRISES[n % SURPRISES.length]);
            setN(n + 1);
          }}
        >
          surprise me
        </button>
        <button type="button" className="demo-btn" onClick={() => setCode(STARTER)}>
          start over
        </button>
        {html && (
          <a className="demo-btn blog-btn-link" href={sandboxLink(html, code)}>
            open in the full editor →
          </a>
        )}
      </div>
    </Frame>
  );
}

// ------------------------------------------------------------ myths

const MYTHS: { claim: string; fact: boolean; why: string }[] = [
  { claim: 'You have to be good at math.', fact: false, why: 'Most coding is closer to writing clear instructions than to doing sums. A web page needs about as much math as a recipe.' },
  { claim: 'You need an expensive computer.', fact: false, why: 'Web code runs in any browser. A ten-year-old laptop is plenty to learn on.' },
  { claim: 'You must install lots of software first.', fact: false, why: 'You can start in a browser today. Install things later, when a project actually asks for them.' },
  { claim: "You're too old, or too young, to start.", fact: false, why: 'People start at 8 and at 80. Learning to code is like learning any language: it just takes practice.' },
  { claim: 'Real coders remember everything.', fact: false, why: 'Coders look things up all day long. Knowing what to search for is the real skill.' },
  { claim: 'Coding takes patience.', fact: true, why: 'True! Things break a lot at first. The good news: patience grows with practice, like everything else.' },
];

function Myths() {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  return (
    <Frame tag="myth or fact?" title="Tap a card to flip it">
      <ul className="myths">
        {MYTHS.map((m, i) => {
          const shown = open.has(i);
          return (
            <li key={m.claim}>
              <button
                type="button"
                className={`myth ${shown ? 'flipped' : ''} ${m.fact ? 'is-fact' : 'is-myth'}`}
                aria-expanded={shown}
                onClick={() => setOpen((s) => new Set(s).add(i))}
              >
                <span className="myth-claim">“{m.claim}”</span>
                {shown ? (
                  <span className="myth-back">
                    <strong className="myth-verdict">{m.fact ? 'Fact' : 'Myth'}</strong> {m.why}
                  </span>
                ) : (
                  <span className="myth-hint">myth or fact?</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="demo-small" aria-live="polite">
        {open.size === MYTHS.length ? 'All flipped. Five myths and one fact: you are more ready than you thought.' : `${open.size} of ${MYTHS.length} flipped.`}
      </p>
    </Frame>
  );
}

// ------------------------------------------------------------ language quiz

type Lean = { web: number; python: number };
const QUESTIONS: { q: string; options: { label: string; lean: Lean }[] }[] = [
  {
    q: 'What do you want to make first?',
    options: [
      { label: 'A web page about something I love', lean: { web: 2, python: 0 } },
      { label: 'A little game in the browser', lean: { web: 2, python: 0 } },
      { label: 'Something that sorts files or crunches numbers', lean: { web: 0, python: 2 } },
      { label: 'No idea yet', lean: { web: 1, python: 0 } },
    ],
  },
  {
    q: 'How do you like to learn?',
    options: [
      { label: 'Seeing results right away', lean: { web: 1, python: 0 } },
      { label: 'Solving puzzles step by step', lean: { web: 0, python: 1 } },
      { label: 'Either is fine', lean: { web: 0, python: 0 } },
    ],
  },
  {
    q: 'Do you want to send what you make to friends as a link?',
    options: [
      { label: 'Yes, show it off', lean: { web: 1, python: 0 } },
      { label: 'Not really', lean: { web: 0, python: 1 } },
    ],
  },
];

function LanguageQuiz() {
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUESTIONS.map(() => null));
  const done = answers.every((a) => a !== null);
  const lean = answers.reduce<Lean>(
    (acc, a, qi) => (a === null ? acc : { web: acc.web + QUESTIONS[qi].options[a].lean.web, python: acc.python + QUESTIONS[qi].options[a].lean.python }),
    { web: 0, python: 0 },
  );
  return (
    <Frame tag="quiz" title="Which language should you learn first?">
      {QUESTIONS.map((q, qi) => (
        <fieldset key={q.q} className="quiz-q">
          <legend>
            {qi + 1}. {q.q}
          </legend>
          <div className="demo-row">
            {q.options.map((o, oi) => (
              <label key={o.label} className={`demo-chip quiz-option ${answers[qi] === oi ? 'active' : ''}`}>
                <input
                  type="radio"
                  className="sr-only"
                  name={`quiz-${qi}`}
                  checked={answers[qi] === oi}
                  onChange={() => setAnswers((as) => as.map((a, j) => (j === qi ? oi : a)))}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="blog-result" aria-live="polite">
        {!done ? (
          <p className="demo-small">Answer all three to see your match.</p>
        ) : lean.web >= lean.python ? (
          <p className="demo-status">
            <Confetti />
            Start with HTML, then CSS. You will see something on screen in your first minute, and every web page you build can be shared
            as a link. JavaScript comes next, for games and things that move. <TransitionLink to="/html/website">Start the free HTML course →</TransitionLink>
          </p>
        ) : (
          <p className="demo-status">
            <Confetti />
            Python looks like a great fit. It reads almost like English and is brilliant for files, numbers and automation. tagsmiths does not
            teach Python yet, so try the{' '}
            <a href="https://wiki.python.org/moin/BeginnersGuide" rel="noopener">
              official beginner's guide
            </a>
            . An hour of HTML is still a fun warm-up: <TransitionLink to="/html/website">try it here</TransitionLink>.
          </p>
        )}
      </div>
    </Frame>
  );
}

// ------------------------------------------------------------ spot the bug

const BUGS: { lang: string; lines: string[]; bug: number; why: string }[] = [
  { lang: 'HTML', lines: ['<h1>My dog</h1>', '<p>His name is Rex.', '<p>He loves walks.</p>'], bug: 1, why: 'This <p> never closes. It needs a </p> at the end of the line.' },
  { lang: 'CSS', lines: ['h1 {', '  color: tomato', '  font-size: 32px;', '}'], bug: 1, why: 'A missing semicolon. Each line inside the braces ends with ; or the next line gets swallowed.' },
  { lang: 'JavaScript', lines: ['let name = "Ana";', 'console.log(nmae);'], bug: 1, why: 'A typo: nmae instead of name. The computer reads names letter by letter, so close is not enough.' },
  { lang: 'HTML', lines: ['<ul>', '  <li>Apples</li>', '  <li>Pears</li>', '<ul>'], bug: 3, why: 'The last line opens a new list instead of closing this one. It should be </ul>, with a slash.' },
];

function SpotTheBug() {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const [score, setScore] = useState(0);
  const finished = round >= BUGS.length;
  const b = BUGS[Math.min(round, BUGS.length - 1)];
  const right = picked === b.bug;

  if (finished)
    return (
      <Frame tag="game" title="Spot the bug">
        <p className="demo-status blog-result">
          <Confetti />
          {score} of {BUGS.length} on the first try. {score === BUGS.length ? 'Bug hunter!' : 'Every miss is practice. That is how everyone gets good at this.'}
        </p>
        <button
          type="button"
          className="demo-btn"
          onClick={() => {
            setRound(0);
            setScore(0);
            setPicked(null);
            setMisses(0);
          }}
        >
          play again
        </button>
      </Frame>
    );

  return (
    <Frame tag="game" title="Spot the bug" lead={`Round ${round + 1} of ${BUGS.length} · ${b.lang}`}>
      <ol className="bug-code">
        {b.lines.map((line, i) => (
          <li key={`${round}-${i}`}>
            <button
              type="button"
              className={`bug-line ${picked === i ? (right ? 'right' : 'wrong') : ''}`}
              disabled={right}
              onClick={() => {
                setPicked(i);
                if (i === b.bug) {
                  playSuccessChime();
                  if (misses === 0) setScore((s) => s + 1);
                } else setMisses((m) => m + 1);
              }}
            >
              <span className="bug-num" aria-hidden="true">
                {i + 1}
              </span>
              <code>{line}</code>
            </button>
          </li>
        ))}
      </ol>
      <p className="demo-status" aria-live="polite">
        {picked === null ? 'Which line is wrong?' : right ? `Yes! ${b.why}` : misses >= 2 ? `Not that one. Hint: look at line ${b.bug + 1}.` : 'Not that one. Look again.'}
      </p>
      {right && (
        <button
          type="button"
          className="demo-btn demo-btn-primary"
          onClick={() => {
            setRound(round + 1);
            setPicked(null);
            setMisses(0);
          }}
        >
          {round + 1 < BUGS.length ? 'next bug →' : 'see your score'}
        </button>
      )}
    </Frame>
  );
}

// ------------------------------------------------------------ error decoder

const PARTS: { text: string; means: string }[] = [
  { text: 'Uncaught', means: 'Nothing in your code was set up to handle this problem, so the program stopped here.' },
  { text: 'ReferenceError', means: 'The kind of error. "Reference" means a name: your code used a name the computer does not know.' },
  { text: 'nmae is not defined', means: 'The clue. You used nmae, but nothing called nmae exists. Did you mean name?' },
  { text: 'at script.js', means: 'The file where it happened. Big projects have many files, so this saves a lot of hunting.' },
  { text: ':3', means: 'The line number. Go to line 3. This is the most useful part of almost any error.' },
  { text: ':13', means: 'The column: 13 characters along line 3. That is exactly where nmae starts.' },
];

const SCRIPT = ['let name = "Ana";', '', 'console.log(nmae);'];

function ErrorDecoder() {
  const [at, setAt] = useState<number | null>(null);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  return (
    <Frame tag="decode it" title="What is this error telling you?">
      <p className="decoder-error" role="group" aria-label="The error message, in parts">
        {PARTS.map((p, i) => (
          <button
            key={p.text}
            type="button"
            className={`decoder-part ${at === i ? 'active' : ''} ${seen.has(i) ? 'seen' : ''}`}
            aria-pressed={at === i}
            onClick={() => {
              setAt(i);
              setSeen((s) => new Set(s).add(i));
            }}
          >
            {p.text}
          </button>
        ))}
      </p>
      <p className="demo-status decoder-means" aria-live="polite">
        {at === null ? 'Tap any part of the red message.' : PARTS[at].means}
      </p>
      <ol className="decoder-script" aria-label="script.js">
        {SCRIPT.map((line, i) => (
          <li key={i} className={i === 2 && seen.has(4) ? 'hit' : ''}>
            <code>{line || ' '}</code>
          </li>
        ))}
      </ol>
      <p className="demo-small" aria-live="polite">
        {seen.size === PARTS.length ? 'You just read a whole error message. Most of them follow this exact pattern.' : `${seen.size} of ${PARTS.length} parts decoded.`}
      </p>
    </Frame>
  );
}

// ------------------------------------------------------------ minutes

const hours = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h === 0 ? `${m} minutes` : m === 0 ? `${h} hour${h === 1 ? '' : 's'}` : `${h} h ${m} min`;
};

function Minutes() {
  const [perDay, setPerDay] = useState(20);
  const month = perDay * 30;
  const year = perDay * 365;
  const build =
    month < 300
      ? 'your first page, with headings, links and pictures'
      : month < 900
        ? 'a styled page about you, online for anyone to see'
        : 'a few linked pages that work on phones, and your first steps in JavaScript';
  return (
    <Frame tag="calculator" title="What does a little time add up to?">
      <label className="gamefeel-slider minutes-slider">
        <span>
          minutes a day: <strong className="demo-mono">{perDay}</strong>
        </span>
        <input type="range" min={5} max={60} step={5} value={perDay} onChange={(e) => setPerDay(Number(e.target.value))} />
      </label>
      <div className="minutes-grid" aria-live="polite">
        <div className="minutes-card">
          <span className="minutes-num">{hours(perDay * 7)}</span>
          <span className="demo-small">a week</span>
        </div>
        <div className="minutes-card">
          <span className="minutes-num">{hours(month)}</span>
          <span className="demo-small">a month</span>
        </div>
        <div className="minutes-card">
          <span className="minutes-num">{Math.round(year / 60)} hours</span>
          <span className="demo-small">a year, about {Math.round(year / 120)} movies</span>
        </div>
      </div>
      <p className="demo-status">In a month, that is enough for {build}.</p>
    </Frame>
  );
}

// ------------------------------------------------------------ 30-day plan

type Day = { text: string; to?: string };
const WEEKS: { title: string; days: Day[] }[] = [
  {
    title: 'Week 1: your first page',
    days: [
      { text: 'Write your first tag: <h1>hello</h1>', to: '/html/website' },
      { text: 'Headings and paragraphs', to: '/reference/html/h1-h6' },
      { text: 'Make words bold and italic', to: '/reference/html/strong' },
      { text: 'Link to a site you like', to: '/reference/html/a-href' },
      { text: 'Add a picture, with alt text', to: '/reference/html/img-src-alt' },
      { text: 'Make a list of your favorite things', to: '/reference/html/ul-li' },
      { text: 'Rest day: look back at what you made' },
    ],
  },
  {
    title: 'Week 2: give it structure',
    days: [
      { text: 'The page skeleton: doctype, html, head, body', to: '/reference/html/doctype-html' },
      { text: 'Give your page a title', to: '/reference/html/title' },
      { text: 'Header, main and footer', to: '/reference/html/main' },
      { text: 'Fix a broken page in the solve puzzles', to: '/html/website/solve' },
      { text: 'Add a table', to: '/reference/html/table-tr-td' },
      { text: 'Add a simple form', to: '/reference/html/form' },
      { text: 'Rest day: show your page to someone' },
    ],
  },
  {
    title: 'Week 3: make it look good',
    days: [
      { text: 'Your first CSS rule', to: '/css/website' },
      { text: 'Colors and backgrounds', to: '/reference/css/color-background-color' },
      { text: 'Fonts and text size', to: '/reference/css/font-family-font-size' },
      { text: 'Padding, margin and border', to: '/reference/css/margin' },
      { text: 'Classes, to style only some things', to: '/reference/css/class' },
      { text: 'Rounded corners and shadows', to: '/reference/css/border-radius' },
      { text: 'Rest day: restyle one thing you do not love' },
    ],
  },
  {
    title: 'Week 4: layout, phones and going live',
    days: [
      { text: 'Put things side by side with flexbox', to: '/reference/css/display-flex' },
      { text: 'Space them out with gap', to: '/reference/css/flex-wrap-gap' },
      { text: 'Make it work on a phone', to: '/reference/css/media' },
      { text: 'Add a hover effect', to: '/reference/css/hover-first-child' },
      { text: 'Read an error message calmly', to: '/blog/how-to-read-error-messages' },
      { text: 'Tidy up: every picture has alt text', to: '/reference/html/img-src-alt' },
      { text: 'Put your page online with GitHub Pages', to: 'https://pages.github.com/' },
    ],
  },
  {
    title: 'The finish line',
    days: [{ text: 'Share your link with someone' }, { text: 'Celebrate, then pick your next project', to: '/reference' }],
  },
];

// Ticks live in this browser only. Read through useSyncExternalStore so the
// prerendered page (no ticks) and the first browser render agree; saved
// ticks appear right after.
const PLAN_KEY = 'tagsmiths-blog-plan30';
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
};
const readPlan = () => {
  try {
    return localStorage.getItem(PLAN_KEY) ?? '[]';
  } catch {
    return '[]';
  }
};
const writePlan = (days: number[]) => {
  try {
    localStorage.setItem(PLAN_KEY, JSON.stringify(days));
  } catch {
    // storage blocked: ticks just won't survive a reload
  }
  listeners.forEach((l) => l());
};

function Plan30() {
  const raw = useSyncExternalStore(subscribe, readPlan, () => '[]');
  const done = useMemo(() => {
    try {
      const days: unknown = JSON.parse(raw);
      return new Set<number>(Array.isArray(days) ? days.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 30) : []);
    } catch {
      return new Set<number>();
    }
  }, [raw]);
  const total = WEEKS.reduce((n, w) => n + w.days.length, 0);
  let day = 0;
  return (
    <Frame tag="your plan" title="30 days, 20 minutes each">
      <div className="plan-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done.size} aria-label="Days done">
        <span className="plan-bar" style={{ width: `${(done.size / total) * 100}%` }} />
      </div>
      <p className="demo-status blog-result" aria-live="polite">
        {done.size === total ? (
          <>
            <Confetti />
            All 30 days. You are a person who codes now.
          </>
        ) : (
          `${done.size} of ${total} days done.`
        )}
      </p>
      {WEEKS.map((w) => (
        <div key={w.title} className="plan-week">
          <h4 className="ref-cat">{w.title}</h4>
          <ul className="plan-days">
            {w.days.map((d) => {
              const n = ++day;
              const checked = done.has(n);
              return (
                <li key={n} className={checked ? 'done' : ''}>
                  <label className="plan-check">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const next = new Set(done);
                        if (e.target.checked) next.add(n);
                        else next.delete(n);
                        if (next.size === total) playSuccessChime();
                        writePlan([...next].sort((a, b) => a - b));
                      }}
                    />
                    <span className="plan-day">day {n}</span>
                    <span className="plan-text">{d.text}</span>
                  </label>
                  {d.to &&
                    (d.to.startsWith('http') ? (
                      <a className="plan-link" href={d.to} rel="noopener">
                        open ↗
                      </a>
                    ) : (
                      <TransitionLink className="plan-link" to={d.to}>
                        open →
                      </TransitionLink>
                    ))}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {done.size > 0 && (
        <button type="button" className="demo-btn" onClick={() => writePlan([])}>
          clear my ticks
        </button>
      )}
    </Frame>
  );
}

const WIDGETS: Record<BlogWidget, () => ReactNode> = {
  toolkit: () => <Toolkit />,
  tryit: () => <TryIt />,
  myths: () => <Myths />,
  'language-quiz': () => <LanguageQuiz />,
  'spot-the-bug': () => <SpotTheBug />,
  'error-decoder': () => <ErrorDecoder />,
  minutes: () => <Minutes />,
  plan30: () => <Plan30 />,
};

export function BlogWidgetView({ widget }: { widget: BlogWidget }) {
  return <>{WIDGETS[widget]()}</>;
}
