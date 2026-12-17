import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, Calendar, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import {
  BADGE_CATEGORIES,
  DEVELOPER_BADGES,
  GOOGLE_DEVELOPER_PROFILE_URL,
  type BadgeCategory,
  type DeveloperBadge,
} from '../../data/badges';

type BadgeFilter = 'All' | BadgeCategory;

const FILTER_OPTIONS: BadgeFilter[] = ['All', ...BADGE_CATEGORIES];

export function PortfolioAchievements() {
  const [selectedCategory, setSelectedCategory] = useState<BadgeFilter>('All');
  const [activeBadgeId, setActiveBadgeId] = useState<string | null>(null);

  const visibleCategories: BadgeCategory[] =
    selectedCategory === 'All' ? BADGE_CATEGORIES : [selectedCategory];

  const activeIndex = activeBadgeId
    ? DEVELOPER_BADGES.findIndex((b) => b.id === activeBadgeId)
    : -1;
  const activeBadge: DeveloperBadge | null =
    activeIndex >= 0 ? DEVELOPER_BADGES[activeIndex] : null;

  useEffect(() => {
    if (!activeBadge) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setActiveBadgeId(null);
      } else if (event.key === 'ArrowRight') {
        setActiveBadgeId(
          DEVELOPER_BADGES[(activeIndex + 1) % DEVELOPER_BADGES.length].id,
        );
      } else if (event.key === 'ArrowLeft') {
        setActiveBadgeId(
          DEVELOPER_BADGES[
            (activeIndex - 1 + DEVELOPER_BADGES.length) % DEVELOPER_BADGES.length
          ].id,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeBadge, activeIndex]);

  const stepBadge = (delta: number) => {
    if (activeIndex < 0) return;
    const nextIdx =
      (activeIndex + delta + DEVELOPER_BADGES.length) % DEVELOPER_BADGES.length;
    setActiveBadgeId(DEVELOPER_BADGES[nextIdx].id);
  };

  return (
    <section
      id="achievements"
      className="pf-section pf-section--tinted"
      aria-labelledby="achievements-heading"
    >
      <div className="pf-container" id="achievements-wall" data-scroll-3d>
        <div className="pf-section-header">
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Learning. Building. Connecting.
            </div>
            <h2 id="achievements-heading" className="pf-heading">
              Achievements &amp; Developer Communities
            </h2>
            <p className="pf-lead">
              {DEVELOPER_BADGES.length} verified badges spanning developer programs, GDG Cloud
              Kampala &amp; DevFest community participation, and AI development tools—presented
              honestly as earned community and tool milestones rather than formal certifications.
            </p>
          </div>

          <a
            href={GOOGLE_DEVELOPER_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="pf-btn-primary pf-btn-sm"
          >
            <Award size={15} aria-hidden="true" />
            <span>View Google Developer Profile</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>

        <div
          className="pf-tab-bar"
          role="tablist"
          aria-label="Filter developer achievements by category"
        >
          {FILTER_OPTIONS.map((category) => {
            const count =
              category === 'All'
                ? DEVELOPER_BADGES.length
                : DEVELOPER_BADGES.filter((b) => b.category === category).length;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`pf-tab-btn ${selectedCategory === category ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                <span>{category}</span>
                <span className="pf-tab-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="pf-badges-groups">
          {visibleCategories.map((category) => {
            const items = DEVELOPER_BADGES.filter((b) => b.category === category);
            return (
              <div key={category}>
                <div className="pf-badge-group-head">
                  <h3 className="pf-badge-group-title" style={{ margin: 0 }}>
                    {category}
                  </h3>
                  <span className="pf-tab-count">{items.length}</span>
                </div>

                <div className="pf-badge-grid">
                  {items.map((badge) => {
                    const isMicrosoft = badge.ecosystem === 'Microsoft / GitHub';
                    return (
                      <button
                        key={badge.id}
                        type="button"
                        className="pf-badge-card"
                        onClick={() => setActiveBadgeId(badge.id)}
                        aria-label={`Inspect badge: ${badge.name}`}
                      >
                        <div className="pf-badge-stage">
                          <img
                            src={badge.imageUrl}
                            alt={badge.imageAlt}
                            className="pf-badge-img"
                            loading="lazy"
                          />
                        </div>

                        <span
                          className={`pf-badge-eco ${isMicrosoft ? 'pf-badge-eco--ms' : ''}`}
                        >
                          {isMicrosoft ? 'Microsoft / GitHub' : 'Google Developer'}
                        </span>

                        <span className="pf-badge-name">{badge.name}</span>

                        <span className="pf-badge-date">
                          {badge.eventDetail
                            ? `${badge.eventDetail} · ${badge.earnedDate}`
                            : badge.earnedDate ?? badge.dateNote}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {activeBadge &&
          createPortal(
            <div
              className="badge-modal-backdrop"
              role="presentation"
              onClick={() => setActiveBadgeId(null)}
            >
              <div
                className="badge-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="badge-modal-title"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="badge-modal-topbar">
                  <span className="pf-blueprint-kicker">
                    {activeBadge.category} · #{String(activeBadge.order).padStart(2, '0')} of{' '}
                    {DEVELOPER_BADGES.length}
                  </span>
                  <button
                    type="button"
                    className="pf-icon-btn"
                    onClick={() => setActiveBadgeId(null)}
                    aria-label="Close badge detail view"
                  >
                    <X size={14} />
                    <span>Close</span>
                  </button>
                </div>

                <div className="badge-modal-hero">
                  <img
                    src={activeBadge.imageUrl}
                    alt={activeBadge.imageAlt}
                    className="badge-modal-img"
                  />
                </div>

                <div>
                  <span
                    className={`pf-badge-eco ${activeBadge.ecosystem === 'Microsoft / GitHub' ? 'pf-badge-eco--ms' : ''}`}
                  >
                    {activeBadge.ecosystem}
                  </span>
                  <h3 id="badge-modal-title" className="badge-modal-title">
                    {activeBadge.name}
                  </h3>

                  <div className="badge-modal-date-row">
                    <Calendar size={14} aria-hidden="true" />
                    <span>
                      {activeBadge.eventDetail
                        ? `${activeBadge.eventDetail} — ${activeBadge.earnedDate}`
                        : activeBadge.earnedDate ?? activeBadge.dateNote}
                    </span>
                  </div>

                  <p className="pf-project-desc">{activeBadge.summary}</p>
                </div>

                <div className="badge-modal-footer">
                  <div className="badge-modal-nav">
                    <button
                      type="button"
                      className="pf-btn-secondary pf-btn-sm"
                      onClick={() => stepBadge(-1)}
                      aria-label="Previous badge"
                    >
                      <ChevronLeft size={14} />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      className="pf-btn-secondary pf-btn-sm"
                      onClick={() => stepBadge(1)}
                      aria-label="Next badge"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  {activeBadge.profileUrl && (
                    <a
                      href={activeBadge.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pf-btn-primary pf-btn-sm"
                    >
                      <span>Google Developer Profile</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )}
      </div>
    </section>
  );
}
