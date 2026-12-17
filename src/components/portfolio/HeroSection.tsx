import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Box, Layers, Mail, Orbit, Sparkles } from 'lucide-react';
import { DEVELOPER_BADGES } from '../../data/badges';
import { WEBSITE_SHOWCASE } from '../../data/expandedWork';
import { PROFILE, PROJECTS } from '../../data/portfolio';
import type { EditorialSectionId } from '../../utils/workshopHash';
import { ScrollScene3D, type SculptureFormation } from './ScrollScene3D';

interface HeroSectionProps {
  theme: 'light' | 'dark';
  webglAvailable: boolean;
  onNavigate: (section: EditorialSectionId) => void;
  onLaunch3D: () => void;
}

const FORMATION_CONTROLS: {
  id: SculptureFormation;
  label: string;
  icon: typeof Sparkles;
}[] = [
  { id: 'auto', label: 'Scroll Sync', icon: Sparkles },
  { id: 'exploded', label: 'CAD Explode', icon: Layers },
  { id: 'orbital', label: 'Orbital AI', icon: Orbit },
];

export function HeroSection({
  theme,
  webglAvailable,
  onNavigate,
  onLaunch3D,
}: HeroSectionProps) {
  const primaryProject = PROJECTS[0];
  const [formation, setFormation] = useState<SculptureFormation>('auto');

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
                  title="Launch the full interactive 3D Digital Workshop room"
                >
                  <Box size={15} aria-hidden="true" />
                  <span>Full 3D Room</span>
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

          <aside
            className="pf-hero-visual"
            aria-label="Interactive 3D kinetic sculpture and featured project showcase"
          >
            <div className="pf-hero-visual-top">
              <span className="pf-hero-visual-label">
                <span className="pf-kicker-dot" aria-hidden="true" />
                Interactive 3D · Drag or Scroll
              </span>
              <span className="pf-status-badge pf-status-badge--live">Live WebGL</span>
            </div>

            {webglAvailable ? (
              <div className="pf-hero-3d-stage">
                <ScrollScene3D theme={theme} mode="interactive-card" formation={formation} />
              </div>
            ) : (
              primaryProject.previewImageUrl && (
                <div className="pf-hero-media">
                  <img
                    src={primaryProject.previewImageUrl}
                    alt={primaryProject.previewImageAlt ?? primaryProject.name}
                  />
                </div>
              )
            )}

            {webglAvailable && (
              <div
                className="pf-formation-bar"
                role="tablist"
                aria-label="3D kinetic model formations"
              >
                {FORMATION_CONTROLS.map(({ id, label, icon: Icon }) => {
                  const isActive = formation === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`pf-formation-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => setFormation(id)}
                    >
                      <Icon size={13} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pf-hero-featured-strip">
              {primaryProject.previewImageUrl && (
                <img
                  src={primaryProject.previewImageUrl}
                  alt={primaryProject.previewImageAlt ?? primaryProject.name}
                  className="pf-hero-strip-thumb"
                />
              )}
              <div className="pf-hero-strip-copy">
                <span className="pf-hero-strip-kicker">PRIMARY FEATURE PROJECT</span>
                <h2 className="pf-hero-visual-title">{primaryProject.name}</h2>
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
