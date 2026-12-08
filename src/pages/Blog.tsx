import { Fragment, useEffect, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { TransitionLink } from '../components/TransitionLink';
import { ReadingTopbar } from '../components/ReadingTopbar';
import { BlogWidgetView } from '../components/blog/Widgets';
import { usePageMeta } from '../lib/pageMeta';
import { formatDate } from '../lib/dates';
import { BLOG_POSTS, findPost, readMinutes, type BlogBlock, type BlogPost } from '../data/blog';
import NotFound from './NotFound';
import './Story.css';
import './Reference.css';
import './Blog.css';

// `code` in post text becomes <code>.
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

function Block({ block }: { block: BlogBlock }): ReactNode {
  switch (block.kind) {
    case 'p':
      return (
        <p className="ref-p blog-p">
          <Inline text={block.text} />
        </p>
      );
    case 'h2':
      return (
        <h2 id={block.id} className="ref-h2 blog-h2">
          {block.text}
        </h2>
      );
    case 'list':
      return (
        <ul className="ref-mistakes blog-list">
          {block.items.map((item) => (
            <li key={item}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      );
    case 'tip':
      return (
        <aside className="blog-tip">
          <strong className="blog-tip-title">{block.title}</strong>
          <p>
            <Inline text={block.text} />
          </p>
        </aside>
      );
    case 'widget':
      return <BlogWidgetView widget={block.widget} />;
    case 'links':
      return (
        <nav className="blog-links" aria-label={block.title}>
          <h2 className="ref-h2">{block.title}</h2>
          <ul>
            {block.items.map((l) => (
              <li key={l.to}>
                <TransitionLink to={l.to} className="blog-links-link">
                  {l.label} <span aria-hidden="true">→</span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      );
  }
}

function Footer() {
  return (
    <footer className="ref-footer">
      <p className="story-small">
        <TransitionLink to="/">← code.</TransitionLink> · <TransitionLink to="/blog">blog</TransitionLink> ·{' '}
        <TransitionLink to="/reference">reference</TransitionLink> · <TransitionLink to="/ai">the story of ai</TransitionLink> ·{' '}
        <TransitionLink to="/game-design">the story of games</TransitionLink>
        <br />
        tagsmiths is a hobby project by{' '}
        <a href="https://fenwickvale.com" rel="noopener">
          Fenwick &amp; Vale
        </a>
        . No accounts, no cookies, no analytics.
      </p>
    </footer>
  );
}

function PostCard({ post }: { post: BlogPost }) {
  return (
    <TransitionLink to={`/blog/${post.slug}`} className="blog-card">
      <span className="story-eyebrow blog-card-meta">
        {readMinutes(post)} min read · {formatDate(post.published)}
      </span>
      <span className="blog-card-title">{post.title}</span>
      <span className="blog-card-text">{post.shortAnswer}</span>
      <span className="blog-card-go">read it →</span>
    </TransitionLink>
  );
}

function Hub() {
  usePageMeta({
    title: 'Learn to code blog: friendly, hands-on guides · tagsmiths',
    description:
      'Friendly, hands-on guides for people starting to code: what you need, how to read errors and a 30-day plan. Every post has something to try right on the page.',
    path: '/blog',
  });
  return (
    <main className="ref-main view-settle" id="blog-main">
      <span className="story-eyebrow">blog</span>
      <h1 className="story-h1">Starting to code? Start here.</h1>
      <p className="story-intro">
        Short, friendly guides for the very beginning, written for people who have never coded before. Every post has something to play with:
        a quiz, a game or a tiny editor, right on the page. No sign-up, nothing to install.
      </p>
      <div className="blog-cards">
        {BLOG_POSTS.map((p) => (
          <PostCard key={p.slug} post={p} />
        ))}
      </div>
      <Footer />
    </main>
  );
}

function Post({ post }: { post: BlogPost }) {
  usePageMeta({ title: post.seoTitle, description: post.description, path: `/blog/${post.slug}` });
  const updated = __CONTENT_DATES__.blog;
  const toc = post.blocks.filter((b): b is Extract<BlogBlock, { kind: 'h2' }> => b.kind === 'h2');
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug);
  return (
    <main className="ref-main view-settle" id="blog-main">
      <nav className="ref-crumbs" aria-label="Breadcrumb">
        <TransitionLink to="/blog">blog</TransitionLink>
        <span aria-hidden="true"> › </span>
        <span aria-current="page">{post.title}</span>
      </nav>
      <span className="story-eyebrow">
        blog · {readMinutes(post)} min read · {formatDate(post.published)}
        {updated && updated > post.published ? ` · updated ${formatDate(updated)}` : ''}
      </span>
      <h1 className="story-h1 blog-h1">{post.title}</h1>
      <aside className="story-bigidea">
        <h2 className="story-bigidea-title">Short answer</h2>
        <p>{post.shortAnswer}</p>
      </aside>
      <nav className="blog-toc" aria-label="On this page">
        <span className="blog-toc-title">on this page</span>
        <ol>
          {toc.map((h) => (
            <li key={h.id}>
              <a href={`#${h.id}`}>{h.text}</a>
            </li>
          ))}
        </ol>
      </nav>
      {post.blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
      {post.sources && (
        <p className="story-small ref-meta">
          Sources:{' '}
          {post.sources.map((s, i) => (
            <Fragment key={s.url}>
              {i > 0 && ' · '}
              <a href={s.url} rel="noopener">
                {s.label}
              </a>
            </Fragment>
          ))}
        </p>
      )}
      <section className="blog-more" aria-labelledby="more-h">
        <h2 id="more-h" className="ref-h2">
          More from the blog
        </h2>
        <div className="blog-cards">
          {others.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}

// /blog (every post) and /blog/<slug>.
export default function Blog() {
  const { slug } = useParams<{ slug?: string }>();
  const post = slug ? findPost(slug) : undefined;

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [slug]);

  if (slug && !post) return <NotFound />;
  return (
    <div className="story">
      <a className="story-skip" href="#blog-main">
        Skip to the page
      </a>
      <ReadingTopbar current="blog" />
      {post ? <Post key={post.slug} post={post} /> : <Hub />}
    </div>
  );
}
