import type { ReactNode } from 'react';
import { TransitionLink } from './TransitionLink';
import { Logo } from './Logo';
import { CodeFlow } from './CodeFlow';
import { Arrow } from './Arrow';
import { SiteFooter } from './SiteFooter';
import '../pages/Home.css';
import '../pages/HomeMain.css';

// The frame around the small pages (/html, coming soon, not found): the
// home page's column, bar and drifting digits, with a way back on top.
export function LandingFrame({ back, children }: { back: { to: string; label: string }; children: ReactNode }) {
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
          <TransitionLink to={back.to} className="hub-back">
            <Arrow /> {back.label}
          </TransitionLink>
          {children}
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
