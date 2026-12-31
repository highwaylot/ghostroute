import { flushSync } from 'react-dom';
import { Link, useNavigate, type LinkProps } from 'react-router-dom';
import { loadWorkspace } from '../lib/workspaceLoader';
import { loadStory } from '../lib/storyLoader';
import { loadReference } from '../lib/referenceLoader';
import { loadBlog } from '../lib/blogLoader';

type StartViewTransition = (update: () => void) => { finished: Promise<void> };

const isWorkspacePath = (to: string) => /^\/(html\/website|html\/email|css\/website|security\/web)(\/|$)/.test(to);
const isStoryPath = (to: string) => /^\/(ai|game-design)(\/|#|$)/.test(to);
const isReferencePath = (to: string) => /^\/reference(\/|#|$)/.test(to);
const isBlogPath = (to: string) => /^\/blog(\/|#|$)/.test(to);

// A page keeps the security policy it was loaded with. The reading pages and
// the landing pages load with a strict one, which the output preview would
// inherit: scripts a learner writes would not run. So the first move into the
// workspace from those pages is a full page load (index.css fades it too).
const loadedStrict = typeof window !== 'undefined' && !isWorkspacePath(window.location.pathname);

// Moving between the landing pages and the workspace used to be a hard cut:
// in light mode the whole navy screen turned white at once. With the
// browser's view-transition API, the old page fades out to navy and the
// new one fades in with a slight settle, while the logo stays exactly
// where it is (see index.css).
// Browsers without the API, and people who ask for reduced motion, get the
// plain navigation.
export async function navigateWithTransition(navigate: (to: string) => void, to: string) {
  if (loadedStrict && isWorkspacePath(to)) {
    window.location.assign(to);
    return;
  }
  // Lazy pages are loaded first, so the transition never captures a
  // "loading" screen as the new page.
  if (isWorkspacePath(to)) await loadWorkspace();
  if (isStoryPath(to)) await loadStory();
  if (isReferencePath(to)) await loadReference();
  if (isBlogPath(to)) await loadBlog();
  const start = (document as Document & { startViewTransition?: StartViewTransition }).startViewTransition;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!start || reduce) {
    navigate(to);
    return;
  }
  // The new page must be in the DOM when the callback returns, or the
  // browser would capture the old page as the "after" picture too. The
  // class goes on only after the old page is captured: it makes the colour
  // the two pages fade through navy, so the white wordmark never sits on a
  // light background mid-fade.
  const root = document.documentElement;
  // Set before the old page is captured (see .logo-unpinned in index.css).
  const ownBar = (path: string) => !(isWorkspacePath(path) || isStoryPath(path) || isReferencePath(path) || isBlogPath(path));
  if (ownBar(to) || ownBar(window.location.pathname)) root.classList.add('logo-unpinned');
  const transition = start.call(document, () => {
    root.classList.add('page-transition');
    flushSync(() => navigate(to));
  });
  void transition.finished.finally(() => root.classList.remove('page-transition', 'logo-unpinned'));
}

// A drop-in for <Link> between the landing pages and the workspace. Keeps a
// real href, so opening in a new tab, copying the link and crawlers all
// behave exactly as before; only a plain left click is intercepted.
export function TransitionLink({ to, onClick, ...rest }: LinkProps & { to: string }) {
  const navigate = useNavigate();
  return (
    <Link
      to={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        void navigateWithTransition(navigate, to);
      }}
    />
  );
}
