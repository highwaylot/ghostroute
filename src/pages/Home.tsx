import { useState, type ReactNode } from 'react';
import { TransitionLink } from '../components/TransitionLink';
import { Logo } from '../components/Logo';
import { Arrow } from '../components/Arrow';
import { CodeFlow } from '../components/CodeFlow';
import { SiteFooter } from '../components/SiteFooter';
import { usePageMeta } from '../lib/pageMeta';
import { usePreloadWorkspace } from '../lib/usePreloadWorkspace';
import './Home.css';
import './HomeMain.css';

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const COURSES: { id: string; label: string; sub: string; to: string; icon: ReactNode }[] = [
  { id: 'html', label: 'html', sub: 'Structure the web', to: '/html', icon: <path d="M15 8 4 16l11 8M25 8l11 8-11 8" /> },
  // CSS and security have one track each, so they open their workspace
  // directly rather than a chooser the way html does.
  {
    id: 'css',
    label: 'css',
    sub: 'Give it style',
    to: '/css/website',
    icon: <path d="M14 4c-4 0-5 2-5 5v3c0 2.500-1.500 4-4 4 2.500 0 4 1.500 4 4v3c0 3 1 5 5 5M26 4c4 0 5 2 5 5v3c0 2.500 1.500 4 4 4-2.500 0-4 1.500-4 4v3c0 3-1 5-5 5" />,
  },
  { id: 'security', label: 'security', sub: 'Understand the risks', to: '/security/web', icon: <path d="M20 3 6 8v8c0 7 5.500 11 14 14 8.500-3 14-7 14-14V8Z" /> },
  { id: 'javascript', label: 'javascript', sub: 'Coming soon', to: '/javascript', icon: <path d="m5 7 12 9-12 9M21 26h15" /> },
];

const EXPLORE = [
  { label: 'ai', to: '/ai' },
  { label: 'game design', to: '/game-design' },
  { label: 'reference', to: '/reference' },
  { label: 'blog', to: '/blog' },
];

// A working example: the text inside <body> can be edited and the preview
// follows. Only text, drawn by React, so nothing typed here can run.
const EXAMPLE_TEXT = 'Hello, world.';

function Example() {
  const [text, setText] = useState(EXAMPLE_TEXT);
  return (
    <div className="home-example" role="group" aria-label="Example: a short HTML page and its result">
      <div className="home-example-code">
        <span className="home-example-label">
          HTML <span className="home-example-hint">edit line 5</span>
        </span>
        <ol>
          <li>
            <code className="hx-tag">{'<html>'}</code>
          </li>
          <li>
            <code className="hx-tag">{'  <head>'}</code>
          </li>
          <li>
            <code className="hx-tag">
              {'    <title>'}
              <span className="hx-title">Hello</span>
              {'</title>'}
            </code>
          </li>
          <li>
            <code className="hx-tag">{'  </head>'}</code>
          </li>
          <li className="hx-live">
            <code className="hx-tag">
              {'  <body>'}
              <input
                className="hx-input"
                aria-label="Text inside the body tag"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={40}
                style={{ width: `${Math.max(text.length, 1)}ch` }}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              {'</body>'}
            </code>
          </li>
          <li>
            <code className="hx-tag">{'</html>'}</code>
          </li>
        </ol>
      </div>
      <div className="home-example-out">
        <span className="home-example-label">Preview</span>
        <p>{text}</p>
      </div>
    </div>
  );
}

export default function Home() {
  usePreloadWorkspace();
  usePageMeta({
    title: 'Learn HTML, CSS and web security, free · tagsmiths',
    description:
      'Free courses in HTML, CSS, HTML email and web security. Write code in your browser, see the result as you type and have each step checked. No account required.',
    path: '/',
  });
  return (
    <div className="landing home">
      <CodeFlow />
      <div className="landing-inner view-settle">
        <header className="home-bar">
          <TransitionLink to="/" className="home-brand" aria-label="tagsmiths home">
            <Logo size={24} />
          </TransitionLink>
          <nav className="home-nav" aria-label="Main">
            <a href="#learn">learn</a>
            <TransitionLink to="/reference">reference</TransitionLink>
            <TransitionLink to="/blog">blog</TransitionLink>
          </nav>
        </header>

        <main>
          <section className="home-intro">
            <div>
              <h1 className="landing-hero">code.</h1>
              <p className="home-tagline">Learn by writing it.</p>
              <p className="home-offer">Free, interactive lessons in HTML, CSS and web security. No account. No installation.</p>
              <TransitionLink to="/html/website" className="home-start">
                Start learning <Arrow />
              </TransitionLink>
            </div>
            <Example />
          </section>

          <section className="home-learn" id="learn" aria-labelledby="learn-h">
            <h2 id="learn-h">Learn</h2>
            <div className="home-cards">
              {COURSES.map((c) => (
                <TransitionLink key={c.id} to={c.to} className={`home-card home-card-${c.id}`}>
                  <svg className="home-card-icon" viewBox="0 0 40 32" aria-hidden="true" {...stroke}>
                    {c.icon}
                  </svg>
                  <span className="home-card-title">{c.label}</span>
                  <span className="home-card-sub">{c.sub}</span>
                </TransitionLink>
              ))}
            </div>
          </section>

          <nav className="home-explore" aria-labelledby="explore-h">
            <h2 id="explore-h">Explore</h2>
            <ul>
              {EXPLORE.map((l) => (
                <li key={l.to}>
                  <TransitionLink to={l.to} className="home-link">
                    {l.label} <Arrow />
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
