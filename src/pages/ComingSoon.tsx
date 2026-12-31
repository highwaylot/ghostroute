import { TransitionLink } from '../components/TransitionLink';
import { LandingFrame } from '../components/LandingFrame';
import { Arrow } from '../components/Arrow';
import { usePageMeta } from '../lib/pageMeta';
import { usePreloadWorkspace } from '../lib/usePreloadWorkspace';

const READY = [
  ['html', '/html'],
  ['css', '/css/website'],
  ['security', '/security/web'],
];

type Props = {
  title: string;
  backTo: string;
  backLabel: string;
  previewTo?: string;
};

export default function ComingSoon({ title, backTo, backLabel, previewTo }: Props) {
  usePreloadWorkspace();
  usePageMeta({
    title: `${title} (coming soon) · tagsmiths`,
    description: `The ${title} course is not available yet. HTML, CSS, HTML email and web security courses are available now.`,
    path: `/${title.toLowerCase()}`,
    noindex: true,
  });
  return (
    <LandingFrame back={{ to: backTo, label: backLabel }}>
      <span className="landing-eyebrow">{title}</span>
      <h1 className="landing-hero hub-title">coming soon.</h1>
      <p className="hub-sub">
        {previewTo ? 'Not finished. An early draft of the course is open to try.' : 'This course is not available yet. These are available now:'}
      </p>
      <ul className="hub-links">
        {(previewTo ? [['try the early draft', previewTo]] : READY).map(([label, to]) => (
          <li key={to}>
            <TransitionLink to={to} className="home-link">
              {label} <Arrow />
            </TransitionLink>
          </li>
        ))}
      </ul>
    </LandingFrame>
  );
}
