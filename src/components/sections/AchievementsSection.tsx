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

export function AchievementsSection() {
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
        event.preventDefault();
        event.stopPropagation();
        setActiveBadgeId(
          DEVELOPER_BADGES[(activeIndex + 1) % DEVELOPER_BADGES.length].id,
        );
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        event.stopPropagation();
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
      id="achievements-wall"
      className="dossier-card achievements-section"
      aria-labelledby="achievements-heading"
    >
      <div className="dossier-heading">
        <div>
          <h4 className="dossier-section-label" style={{ marginBottom: '0.2rem' }}>
            <Award size={13} aria-hidden="true" />
            Learning. Building. Connecting.
          </h4>
          <h3 id="achievements-heading">Achievements &amp; Developer Communities</h3>
        </div>
        <span className="status-badge status-badge--mvp">
          {DEVELOPER_BADGES.length} Badges
        </span>
      </div>

      <p className="dossier-text">
        Community memberships, developer program milestones, event attendance, and tool
        proficiency badges across the Google Developer and Microsoft/GitHub ecosystems—captured
        from earned badges as an honest record of ongoing learning rather than formal
        certifications.
      </p>

      <div className="link-row">
        <a
          href={GOOGLE_DEVELOPER_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          <Award size={14} aria-hidden="true" />
          <span>View Google Developer Profile</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>

      <div
        className="filter-bar"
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
              className={`filter-pill ${selectedCategory === category ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      <div className="badge-groups">
        {visibleCategories.map((category) => {
          const items = DEVELOPER_BADGES.filter((b) => b.category === category);
          return (
            <div key={category} className="badge-group">
              <div className="badge-group-header">
                <span className="badge-group-title">{category}</span>
                <span className="badge-group-count">{items.length}</span>
              </div>

              <div className="badge-grid">
                {items.map((badge) => {
                  const isMicrosoft = badge.ecosystem === 'Microsoft / GitHub';
                  return (
                    <button
                      key={badge.id}
                      type="button"
                      className={`badge-card ${isMicrosoft ? 'badge-card--microsoft' : ''}`}
                      onClick={() => setActiveBadgeId(badge.id)}
                      aria-label={`Inspect badge: ${badge.name}`}
                    >
                      <div className="badge-art-stage">
                        <img
                          src={badge.imageUrl}
                          alt={badge.imageAlt}
                          className="badge-art-img"
                          loading="lazy"
                        />
                      </div>

                      <div className="badge-card-body">
                        <span
                          className={`badge-ecosystem-pill ${isMicrosoft ? 'badge-ecosystem-pill--ms' : ''}`}
                        >
                          {isMicrosoft ? 'Microsoft / GitHub' : 'Google Developer'}
                        </span>
                        <span className="badge-card-name">{badge.name}</span>
                        <span className="badge-card-date">
                          {badge.eventDetail
                            ? `${badge.eventDetail} · ${badge.earnedDate}`
                            : badge.earnedDate ?? badge.dateNote}
                        </span>
                      </div>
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
                <span className="drawer-kicker">
                  {activeBadge.category} · #{String(activeBadge.order).padStart(2, '0')} of{' '}
                  {DEVELOPER_BADGES.length}
                </span>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setActiveBadgeId(null)}
                  aria-label="Close badge detail view"
                >
                  <X size={13} aria-hidden="true" />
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

              <div className="badge-modal-content">
                <span
                  className={`badge-ecosystem-pill ${activeBadge.ecosystem === 'Microsoft / GitHub' ? 'badge-ecosystem-pill--ms' : ''}`}
                >
                  {activeBadge.ecosystem}
                </span>
                <h3 id="badge-modal-title" className="badge-modal-title">
                  {activeBadge.name}
                </h3>

                <div className="badge-modal-date-row">
                  <Calendar size={13} aria-hidden="true" />
                  <span>
                    {activeBadge.eventDetail
                      ? `${activeBadge.eventDetail} — ${activeBadge.earnedDate}`
                      : activeBadge.earnedDate ?? activeBadge.dateNote}
                  </span>
                </div>

                <p className="dossier-text">{activeBadge.summary}</p>
              </div>

              <div className="badge-modal-footer">
                <div className="badge-modal-nav">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => stepBadge(-1)}
                    aria-label="Previous badge"
                  >
                    <ChevronLeft size={14} aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => stepBadge(1)}
                    aria-label="Next badge"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>

                {activeBadge.profileUrl && (
                  <a
                    href={activeBadge.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <span>View Google Developer Profile</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                )}

                <span className="badge-modal-kbd-hint" aria-hidden="true">
                  ← / → Navigate · Esc Close
                </span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
