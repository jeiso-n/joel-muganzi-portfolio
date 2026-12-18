import { Box, Database, GraduationCap, ShieldCheck } from 'lucide-react';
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
  return (
    <section
      id="about"
      className="pf-section pf-section--tinted"
      aria-labelledby="about-heading"
    >
      <div className="pf-container">
        <div className="pf-section-header" data-scroll-3d>
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              About
            </div>
            <h2 id="about-heading" className="pf-heading">
              Practical craft. Continuous learning.
            </h2>
          </div>
        </div>

        <blockquote className="pf-quote-block" data-scroll-3d>
          {PROFILE.philosophy}
        </blockquote>

        <div className="pf-bento-4">
          <article className="pf-card pf-bento-card" data-scroll-3d>
            <div className="pf-kicker">
              <GraduationCap size={14} aria-hidden="true" />
              Education
            </div>
            <h3 className="pf-sub-title">Victoria University</h3>
            <p className="pf-sub-copy">
              Pursuing a Software Engineering certificate in Kampala, applying coursework directly
              to shipped tools like the 12-level Victoria University Navigator.
            </p>
          </article>

          <article className="pf-card pf-bento-card" data-scroll-3d>
            <div className="pf-kicker">
              <ShieldCheck size={14} aria-hidden="true" />
              Cybersecurity (Learning)
            </div>
            <h3 className="pf-sub-title">Security-Conscious Habits</h3>
            <p className="pf-sub-copy">
              Independently studying application security fundamentals—secret hygiene, URL/input
              validation, and least-privilege AI agent workflows.
            </p>
          </article>

          <article className="pf-card pf-bento-card" data-scroll-3d>
            <div className="pf-kicker">
              <Box size={14} aria-hidden="true" />
              Blender &amp; 3D
            </div>
            <h3 className="pf-sub-title">Spatial Storytelling</h3>
            <p className="pf-sub-copy">
              Personal background exploring 3D animation in Blender—inspiring my Three.js campus
              model and optional 3D Digital Workshop.
            </p>
            {webglAvailable && (
              <button
                type="button"
                className="pf-btn-secondary pf-btn-sm"
                style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                onClick={onLaunch3D}
              >
                <Box size={13} aria-hidden="true" />
                <span>Open 3D Room</span>
              </button>
            )}
          </article>

          <article className="pf-card pf-bento-card" data-scroll-3d>
            <div className="pf-kicker">
              <Database size={14} aria-hidden="true" />
              SQL &amp; Teaching
            </div>
            <h3 className="pf-sub-title">MySQL &amp; PostgreSQL</h3>
            <p className="pf-sub-copy">
              Hands-on relational schemas across PostgreSQL, SQLite, and MySQL—plus beginner MySQL
              Workbench tutorials on YouTube.
            </p>
            <a
              href="#youtube"
              className="pf-btn-secondary pf-btn-sm"
              style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('youtube');
              }}
            >
              <span>Watch Tutorials</span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
