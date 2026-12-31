import type { ReactNode } from 'react';
import { TransitionLink } from '../components/TransitionLink';
import { Logo } from '../components/Logo';
import { CodeFlow } from '../components/CodeFlow';
import { Arrow } from '../components/Arrow';
import { SiteFooter } from '../components/SiteFooter';
import { usePageMeta } from '../lib/pageMeta';
import { usePreloadWorkspace } from '../lib/usePreloadWorkspace';
import './Home.css';
import './HomeMain.css';

// Small drawings of what each course builds. Decoration: hidden from screen
// readers and kept out of search snippets.
const sitePicture = (
  <div className="hub-pic hub-pic-site">
    <div className="hub-pic-bar">
      <b>my site.</b>
      <span>home</span>
      <span>about</span>
      <span>contact</span>
    </div>
    <div className="hub-pic-hero">
      <div>
        <strong>a simple website.</strong>
        <p>A clean, structured page built with HTML.</p>
      </div>
      <svg viewBox="0 0 166 88" preserveAspectRatio="xMidYMid slice">
        <path fill="#c9c1b6" d="M0 0h166v88H0z" />
        <circle cx="130" cy="27" r="12" fill="#f8f1e4" />
        <path fill="#aea69b" d="m4 88 52-50 24 22 24-24 58 52z" />
      </svg>
    </div>
    <div className="hub-pic-cols">
      <div>
        <b>features</b>
        <ul>
          <li>clear structure</li>
          <li>linked pages</li>
          <li>images and layout</li>
        </ul>
      </div>
      <div>
        <b>get started</b>
        <p>Build a complete page from scratch.</p>
      </div>
    </div>
  </div>
);

const emailPicture = (
  <div className="hub-pic hub-pic-email">
    <div className="hub-pic-bar">
      <span>
        <b>Subject:</b> A special offer for you
      </span>
    </div>
    <b>my brand.</b>
    <strong>A special offer.</strong>
    <p>Save on your next order with this exclusive offer.</p>
    <i>Shop now</i>
  </div>
);

const TRACKS: { id: string; label: string; desc: string; to: string; picture: ReactNode }[] = [
  {
    id: 'website',
    label: 'website',
    desc: 'Build a complete page with structure, text, lists, links, images and layout.',
    to: '/html/website',
    picture: sitePicture,
  },
  {
    id: 'email',
    label: 'email template',
    desc: 'Build a promotional email with table layouts and inline styles, coded for Gmail and Outlook.',
    to: '/html/email',
    picture: emailPicture,
  },
];

export default function HtmlHub() {
  usePreloadWorkspace();
  usePageMeta({
    title: 'Learn HTML: build a web page or an email · tagsmiths',
    description:
      'Two free HTML courses: build a complete web page from the first tag, or code an HTML email for Gmail and Outlook with table layouts and inline styles.',
    path: '/html',
  });
  return (
    <div className="landing home">
      <CodeFlow />
      <div className="landing-inner view-settle">
        <header className="home-bar">
          <TransitionLink to="/" className="home-brand" aria-label="tagsmiths home">
            <Logo size={24} />
          </TransitionLink>
        </header>
        <main className="hub">
          <TransitionLink to="/" className="hub-back">
            <Arrow /> code.
          </TransitionLink>
          <span className="landing-eyebrow">html</span>
          <h1 className="landing-hero hub-title">choose a course.</h1>
          <p className="hub-sub">Learn HTML by building something real.</p>
          <div className="hub-cards">
            {TRACKS.map((t) => (
              <TransitionLink key={t.id} to={t.to} className="home-card hub-card">
                <div className="hub-stage" aria-hidden="true" data-nosnippet="">
                  {t.picture}
                </div>
                <span className="home-card-title">{t.label}</span>
                <span className="home-card-sub">{t.desc}</span>
                <span className="hub-begin">
                  Begin course <Arrow />
                </span>
              </TransitionLink>
            ))}
          </div>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
