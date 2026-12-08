type BlogModule = typeof import('../pages/Blog');

// Same pattern as the other reading pages: the blog is its own chunk,
// kept once loaded so later visits render without a Suspense fallback.
let loaded: BlogModule | null = null;

export const loadBlog = () =>
  import('../pages/Blog').then((m) => {
    loaded = m;
    return m;
  });

export const getLoadedBlog = () => loaded;
