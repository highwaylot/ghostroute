import { TransitionLink } from '../components/TransitionLink';
import { Logo } from '../components/Logo';
import { CodeFlow } from '../components/CodeFlow';
import { SiteFooter } from '../components/SiteFooter';
import { usePageMeta } from '../lib/pageMeta';
import { usePreloadWorkspace } from '../lib/usePreloadWorkspace';
import './Home.css';

const LANGUAGES = [
  { id: 'html', label: 'html', to: '/html', ready: true },
  // CSS has no hub page (one track, not several), so it goes straight to
  // its workspace rather than through a chooser the way html does.
  { id: 'css', label: 'css', to: '/css/website', ready: true },
  // Security goes straight to its workspace too: one track, no chooser.
  { id: 'security', label: 'security', to: '/security/web', ready: true },
  { id: 'js', label: 'javascript', to: '/javascript', ready: false },
];

// Reading sections: the stories behind the code, with a few hands-on
// demos, and the reference.
const READING = [
  { id: 'ai', label: 'ai', to: '/ai', sub: 'history and demos' },
  { id: 'game-design', label: 'game design', to: '/game-design', sub: 'history and demos' },
  { id: 'reference', label: 'reference', to: '/reference', sub: 'tags and properties' },
  { id: 'blog', label: 'blog', to: '/blog', sub: 'beginner guides' },
];

export default function Home() {
  usePreloadWorkspace();
  usePageMeta({
    title: 'Learn HTML, CSS and web security, free · tagsmiths',
    description:
      'Free courses in HTML, CSS, HTML email and web security. Write code in your browser, see the result as you type and have each step checked. No account required.',
    path: '/',
  });
  return (
    <div className="landing">
      <CodeFlow />
      <TransitionLink to="/" className="landing-brand">
        <Logo size={20} />
      </TransitionLink>
      <main className="landing-inner view-settle">
        <h1 className="landing-hero">code.</h1>
        <p className="landing-mission">we bring the complexity of code to the average person</p>
        <p className="landing-what">
          Free courses in HTML, CSS and web security. Write the code in your browser, see the result as you type and
          have each step checked. No account or installation required.
        </p>
        <div className="landing-tiles">
          {LANGUAGES.map((lang) => (
            <TransitionLink key={lang.id} to={lang.to} className="landing-tile">
              <span className="landing-tile-label">{lang.label}</span>
              {!lang.ready && <span className="landing-tile-badge">coming soon</span>}
            </TransitionLink>
          ))}
        </div>
        <p className="landing-stories-label">read</p>
        <div className="landing-tiles landing-tiles-stories">
          {READING.map((s) => (
            <TransitionLink key={s.id} to={s.to} className="landing-tile landing-tile-story">
              <span className="landing-tile-label">{s.label}</span>
              <span className="landing-tile-sub">{s.sub}</span>
            </TransitionLink>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
