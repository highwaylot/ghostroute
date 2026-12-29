import { TransitionLink } from '../components/TransitionLink';
import { Logo } from '../components/Logo';
import { SiteFooter } from '../components/SiteFooter';
import { usePageMeta } from '../lib/pageMeta';
import { usePreloadWorkspace } from '../lib/usePreloadWorkspace';
import './Home.css';

const TRACKS = [
  {
    id: 'website',
    label: 'website',
    desc: 'Build a complete page: structure, text, lists, links, images and layout.',
    to: '/html/website',
    ready: true,
  },
  {
    id: 'email',
    label: 'email template',
    desc: 'Build a promotional email with table layouts and inline styles, coded for Gmail and Outlook.',
    to: '/html/email',
    ready: true,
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
    <div className="landing">
      <TransitionLink to="/" className="landing-brand">
        <Logo size={20} />
      </TransitionLink>
      <main className="landing-inner view-settle">
        <TransitionLink to="/" className="landing-back">
          ← code.
        </TransitionLink>
        <span className="landing-eyebrow">html</span>
        <h1 className="landing-hero landing-hero-sub">choose a course.</h1>
        <div className="landing-tiles landing-tiles-grid">
          {TRACKS.map((track) => (
            <TransitionLink key={track.id} to={track.to} className="landing-tile landing-tile-card">
              <span className="landing-tile-label">{track.label}</span>
              <span className="landing-tile-desc">{track.desc}</span>
              {!track.ready && <span className="landing-tile-badge">coming soon</span>}
            </TransitionLink>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
