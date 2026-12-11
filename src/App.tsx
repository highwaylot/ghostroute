import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import HtmlHub from './pages/HtmlHub';
import ComingSoon from './pages/ComingSoon';
import NotFound from './pages/NotFound';
import { getLoadedWorkspace, loadWorkspace } from './lib/workspaceLoader';
import { getLoadedStory, loadStory } from './lib/storyLoader';
import { getLoadedReference, loadReference } from './lib/referenceLoader';
import { getLoadedBlog, loadBlog } from './lib/blogLoader';
import { isProduction } from './lib/env';

// The workspace carries the code editor, every lesson and both Nest books,
// which is most of the app's weight. Loading it on demand keeps the landing
// pages small; the editor arrives with the first workspace route.
// The landing pages also preload it in the background (usePreloadWorkspace),
// so clicking a track is instant instead of a silent 1-2s wait.
const LazyWorkspace = lazy(loadWorkspace);

// Decided once per mount, so a cold load (through lazy) never swaps to the
// direct component mid-session and remounts the workspace.
function Workspace() {
  const [Component] = useState(() => getLoadedWorkspace()?.default ?? LazyWorkspace);
  return <Component />;
}

// The history pages: their own chunk, same once-per-mount choice as above.
const LazyStory = lazy(loadStory);
function StoryRoute({ id }: { id: 'ai' | 'game-design' }) {
  const [Component] = useState(() => getLoadedStory()?.default ?? LazyStory);
  return <Component id={id} />;
}

// The reference pages: their own chunk too.
const LazyReference = lazy(loadReference);
function ReferenceRoute() {
  const [Component] = useState(() => getLoadedReference()?.default ?? LazyReference);
  return <Component />;
}

// The blog: its own chunk too.
const LazyBlog = lazy(loadBlog);
function BlogRoute() {
  const [Component] = useState(() => getLoadedBlog()?.default ?? LazyBlog);
  return <Component />;
}

// Review mode (tap anything, leave a note) is for preview links only. It
// is a separate chunk that is only requested after the page has loaded and
// only where the host is not tagsmiths.com, so production never downloads
// it and prerendered pages are unaffected.
const ReviewMode = lazy(() => import('./components/ReviewMode'));
function ReviewGate() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!isProduction()) setShow(true);
  }, []);
  return show ? (
    <Suspense fallback={null}>
      <ReviewMode />
    </Suspense>
  ) : null;
}

function Loading() {
  return (
    <div className="route-loading" role="status">
      loading…
    </div>
  );
}

function App() {
  return (
    <>
    <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/html" element={<HtmlHub />} />
      <Route path="/html/website" element={<Workspace />} />
      <Route path="/html/website/:mode" element={<Workspace />} />
      <Route path="/html/website/:mode/:sub" element={<Workspace />} />
      <Route path="/html/website/:mode/:sub/:item" element={<Workspace />} />
      {/* CSS track — same Workspace component, same everything, just a
          different URL prefix so Workspace knows which data set to load.
          No new pages were built for this; see Workspace's `track`. */}
      <Route path="/css/website" element={<Workspace />} />
      <Route path="/css/website/:mode" element={<Workspace />} />
      <Route path="/css/website/:mode/:sub" element={<Workspace />} />
      <Route path="/css/website/:mode/:sub/:item" element={<Workspace />} />
      {/* Web security track — same Workspace again. */}
      <Route path="/security" element={<Navigate to="/security/web" replace />} />
      <Route path="/security/web" element={<Workspace />} />
      <Route path="/security/web/:mode" element={<Workspace />} />
      <Route path="/security/web/:mode/:sub" element={<Workspace />} />
      <Route path="/security/web/:mode/:sub/:item" element={<Workspace />} />
      {/* Email track — same Workspace, same reasoning as CSS above. */}
      <Route path="/html/email" element={<Workspace />} />
      <Route path="/html/email/:mode" element={<Workspace />} />
      <Route path="/html/email/:mode/:sub" element={<Workspace />} />
      <Route path="/html/email/:mode/:sub/:item" element={<Workspace />} />
      {/* The css track shipped — anything still pointing at /css (old
          bookmarks, the former "coming soon" tile) lands on the real thing. */}
      <Route path="/css" element={<Navigate to="/css/website" replace />} />
      {/* Reading sections: the whole story of AI and of game design. */}
      <Route path="/ai" element={<StoryRoute id="ai" />} />
      <Route path="/game-design" element={<StoryRoute id="game-design" />} />
      {/* One page per Nest entry, plus the list of them all. */}
      <Route path="/reference" element={<ReferenceRoute />} />
      <Route path="/reference/:book/:slug" element={<ReferenceRoute />} />
      <Route path="/blog" element={<BlogRoute />} />
      <Route path="/blog/:slug" element={<BlogRoute />} />
      <Route
        path="/javascript"
        element={<ComingSoon title="javascript" backTo="/" backLabel="code." />}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
      <ReviewGate />
    </>
  );
}

export default App;
