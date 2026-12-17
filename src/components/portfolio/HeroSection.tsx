import { ArrowRight, ArrowUpRight, Box, Mail } from 'lucide-react';
import { DEVELOPER_BADGES } from '../../data/badges';
import { WEBSITE_SHOWCASE } from '../../data/expandedWork';
import { PROFILE, PROJECTS } from '../../data/portfolio';
import type { EditorialSectionId } from '../../utils/workshopHash';

interface HeroSectionProps {
  webglAvailable: boolean;
  onNavigate: (section: EditorialSectionId) => void;
  onLaunch3D: () => void;
}

export function HeroSection({ webglAvailable, onNavigate, onLaunch3D }: HeroSectionProps) {
  const primaryProject = PROJECTS[0];

  return (
    <section id="home" className="pf-section pf-section--hero" aria-labelledby="hero-heading">
      <div className="pf-container">
        <div className="pf-hero-grid">
          <div>
            <div className="pf-availability-pill">
              <span className="pf-status-dot" aria-hidden="true" />
              <span>{PROFILE.location} · Open to Software &amp; Product Collaborations</span>
            </div>

            <h1 id="hero-heading" className="pf-hero-title">
              Building practical digital products with{' '}
              <span className="pf-hero-highlight">disciplined engineering</span> and AI-assisted
              workflows.
            </h1>

            <p className="pf-hero-copy">
              I&apos;m <strong>{PROFILE.fullName}</strong> ({PROFILE.handle})—a software developer
              pursuing a Software Engineering certificate at Victoria University, independently
              studying cybersecurity fundamentals, and turning real-world ideas into usable,
              well-tested software.
            </p>

            <div className="pf-btn-row">
              <a
                href="#projects"
                className="pf-btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('projects');
                }}
              >
                <span>Explore Projects</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>

              <a
                href="#contact"
                className="pf-btn-secondary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
              >
                <Mail size={15} aria-hidden="true" />
                <span>Get in Touch</span>
              </a>

              {webglAvailable && (
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={onLaunch3D}
                  title="Launch the interactive Three.js 3D Digital Workshop"
                >
                  <Box size={15} aria-hidden="true" />
                  <span>3D Workshop</span>
                </button>
              )}
            </div>

            <div className="pf-hero-roles" aria-label="Core focus areas">
              {PROFILE.roles.slice(0, 5).map((role) => (
                <span key={role} className="pf-role-tag">
                  {role}
                </span>
              ))}
            </div>
          </div>

          <aside className="pf-hero-visual" aria-label="Featured live project preview">
            <div className="pf-hero-visual-top">
              <span className="pf-hero-visual-label">
                <span className="pf-kicker-dot" aria-hidden="true" />
                Primary Feature Project
              </span>
              <span className="pf-status-badge pf-status-badge--live">{primaryProject.status}</span>
            </div>

            {primaryProject.previewImageUrl && (
              <div className="pf-hero-media">
                <img
                  src={primaryProject.previewImageUrl}
                  alt={primaryProject.previewImageAlt ?? primaryProject.name}
                />
              </div>
            )}

            <div className="pf-hero-visual-foot">
              <div>
                <h2 className="pf-hero-visual-title">{primaryProject.name}</h2>
                <p className="pf-hero-visual-sub">
                  12-level 2D + 3D indoor campus navigator with multi-floor A* routing.
                </p>
              </div>

              {primaryProject.liveDemoUrl && (
                <a
                  href={primaryProject.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pf-btn-accent pf-btn-sm"
                  aria-label="Open Victoria University Navigator live demo"
                >
                  <span>Live</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="pf-hero-facts" aria-label="Verified portfolio inventory">
              <div className="pf-fact-box">
                <span className="pf-fact-value">{PROJECTS.length} Software</span>
                <span className="pf-fact-label">Verified builds</span>
              </div>
              <div className="pf-fact-box">
                <span className="pf-fact-value">{WEBSITE_SHOWCASE.length} Websites</span>
                <span className="pf-fact-label">Live web work</span>
              </div>
              <div className="pf-fact-box">
                <span className="pf-fact-value">{DEVELOPER_BADGES.length} Badges</span>
                <span className="pf-fact-label">Verified earned</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
