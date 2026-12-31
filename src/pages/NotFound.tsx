import { TransitionLink } from '../components/TransitionLink';
import { LandingFrame } from '../components/LandingFrame';
import { Arrow } from '../components/Arrow';
import { usePageMeta } from '../lib/pageMeta';
import { usePreloadWorkspace } from '../lib/usePreloadWorkspace';

// Unknown paths used to fall through to the landing page with no hint
// that the address was wrong. Now they say so, and are kept out of search.
export default function NotFound() {
  usePreloadWorkspace();
  usePageMeta({
    title: 'Page not found · tagsmiths',
    description: 'That page does not exist on tagsmiths.',
    path: '/404',
    noindex: true,
  });
  return (
    <LandingFrame back={{ to: '/', label: 'home' }}>
      <span className="landing-eyebrow">404</span>
      <h1 className="landing-hero hub-title">page not found.</h1>
      <p className="hub-sub">No page exists at this address.</p>
      <ul className="hub-links">
        <li>
          <TransitionLink to="/html/website" className="home-link">
            html course <Arrow />
          </TransitionLink>
        </li>
        <li>
          <TransitionLink to="/reference" className="home-link">
            reference <Arrow />
          </TransitionLink>
        </li>
      </ul>
    </LandingFrame>
  );
}
