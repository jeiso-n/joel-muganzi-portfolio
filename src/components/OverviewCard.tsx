import { ArrowUpRight, Award, ChevronUp, Minus, Monitor } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../data/portfolio';

interface OverviewCardProps {
  onExploreProjects: () => void;
  onOpenAchievements: () => void;
}

export function OverviewCard({
  onExploreProjects,
  onOpenAchievements,
}: OverviewCardProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(max-width: 768px)').matches;
  });

  if (collapsed) {
    return (
      <button
        type="button"
        className="overview-pill-toggle"
        onClick={() => setCollapsed(false)}
        aria-label="Expand studio welcome card"
      >
        <span className="overview-status-dot" aria-hidden="true" />
        <span>{PROFILE.fullName} · Studio Intro</span>
        <ChevronUp size={14} aria-hidden="true" />
      </button>
    );
  }

  return (
    <section className="overview-card" aria-label="Studio introduction">
      <div className="overview-top-row">
        <div className="overview-status-pill">
          <span className="overview-status-dot" aria-hidden="true" />
          <span>{PROFILE.location} · Open to Collaborate</span>
        </div>

        <button
          type="button"
          className="overview-minimize-btn"
          onClick={() => setCollapsed(true)}
          aria-label="Minimize welcome card"
          title="Minimize to inspect full studio"
        >
          <Minus size={14} aria-hidden="true" />
        </button>
      </div>

      <h1 className="overview-title">{PROFILE.fullName}</h1>

      <p className="overview-summary">
        Software developer &amp; product builder crafting web apps, desktop tools, and interactive
        3D experiences.
      </p>

      <div className="overview-actions">
        <button
          type="button"
          className="btn-primary btn-compact"
          onClick={onExploreProjects}
        >
          <Monitor size={14} aria-hidden="true" />
          <span>Explore Workstation</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="btn-secondary btn-compact"
          onClick={onOpenAchievements}
        >
          <Award size={14} aria-hidden="true" />
          <span>About &amp; 11 Badges</span>
        </button>
      </div>

      <div className="overview-whisper" aria-hidden="true">
        Drag to orbit · Scroll to zoom · Press 1–5
      </div>
    </section>
  );
}
