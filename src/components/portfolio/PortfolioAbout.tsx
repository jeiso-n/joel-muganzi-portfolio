import { Box, Database, GraduationCap } from 'lucide-react';
import { PROFILE } from '../../data/portfolio';
import type { EditorialSectionId } from '../../utils/workshopHash';

interface PortfolioAboutProps {
  webglAvailable: boolean;
  onLaunch3D: () => void;
  onNavigate: (section: EditorialSectionId) => void;
}

export function PortfolioAbout({
  webglAvailable,
  onLaunch3D,
  onNavigate,
}: PortfolioAboutProps) {
  const { creativeBackground } = PROFILE;

  return (
    <section
      id="about"
      className="pf-section pf-section--tinted"
      aria-labelledby="about-heading"
    >
      <div className="pf-container" data-scroll-3d>
        <div className="pf-section-header">
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              About &amp; Profile
            </div>
            <h2 id="about-heading" className="pf-heading">
              Engineering with curiosity, clarity, and practical focus.
            </h2>
          </div>
        </div>

        <div className="pf-about-grid">
          <div>
            <blockquote className="pf-quote-block">{PROFILE.philosophy}</blockquote>

            <div className="pf-prose">
              {PROFILE.storyParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="pf-principles-grid" aria-label="Engineering principles">
              {PROFILE.principles.map((item) => (
                <div key={item.title} className="pf-principle-card">
                  <h3 className="pf-principle-title">{item.title}</h3>
                  <p className="pf-principle-desc">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pf-about-sidebar">
            <article className="pf-card">
              <div className="pf-kicker" style={{ marginBottom: '0.4rem' }}>
                <GraduationCap size={14} aria-hidden="true" />
                Education &amp; Cybersecurity Self-Learning
              </div>
              <div className="pf-timeline-list">
                {PROFILE.educationAndSecurity.map((item) => (
                  <div key={item.title} className="pf-timeline-item">
                    <h3 className="pf-sub-title">{item.title}</h3>
                    <p className="pf-sub-copy">{item.detail}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="pf-card">
              <div className="pf-kicker" style={{ marginBottom: '0.4rem' }}>
                <Box size={14} aria-hidden="true" />
                {creativeBackground.title}
              </div>
              <p className="pf-sub-copy" style={{ marginBottom: '0.85rem' }}>
                {creativeBackground.summary}
              </p>
              <ul className="pf-bullet-list">
                {creativeBackground.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {webglAvailable && (
                <div style={{ marginTop: '1rem' }}>
                  <button
                    type="button"
                    className="pf-btn-secondary pf-btn-sm"
                    onClick={onLaunch3D}
                  >
                    <Box size={14} aria-hidden="true" />
                    <span>Explore Interactive 3D Workshop</span>
                  </button>
                </div>
              )}
            </article>

            <article className="pf-card">
              <div className="pf-kicker" style={{ marginBottom: '0.4rem' }}>
                <Database size={14} aria-hidden="true" />
                Practical SQL &amp; Database Learning
              </div>
              <p className="pf-sub-copy">
                Hands-on relational database work across PostgreSQL, SQLite, IndexedDB, and MySQL
                Workbench—paired with a beginner-friendly MySQL Workbench tutorial series on
                YouTube covering primary keys, transactions, and safe CRUD queries.
              </p>
              <div style={{ marginTop: '0.9rem' }}>
                <a
                  href="#youtube"
                  className="pf-btn-secondary pf-btn-sm"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('youtube');
                  }}
                >
                  <span>Browse Tutorials &amp; Videos</span>
                </a>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
