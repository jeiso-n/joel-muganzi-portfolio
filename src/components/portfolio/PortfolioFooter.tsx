import { ArrowUp, Box } from 'lucide-react';
import { PROFILE } from '../../data/portfolio';
import type { EditorialSectionId } from '../../utils/workshopHash';

interface PortfolioFooterProps {
  webglAvailable: boolean;
  onNavigate: (section: EditorialSectionId) => void;
  onLaunch3D: () => void;
}

export function PortfolioFooter({
  webglAvailable,
  onNavigate,
  onLaunch3D,
}: PortfolioFooterProps) {
  return (
    <footer className="pf-footer">
      <div className="pf-container">
        <div className="pf-footer-inner">
          <div className="pf-footer-meta">
            <strong>{PROFILE.fullName}</strong> · {PROFILE.location} · Software Developer &amp;
            AI-Assisted Product Builder
          </div>

          <div className="pf-footer-links">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('projects');
              }}
            >
              Projects
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
            >
              About
            </a>
            <a
              href="#achievements"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('achievements');
              }}
            >
              Achievements
            </a>
            <a
              href="#youtube"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('youtube');
              }}
            >
              YouTube
            </a>
            {webglAvailable && (
              <button
                type="button"
                className="pf-icon-btn"
                style={{ height: 32, fontSize: '0.76rem' }}
                onClick={onLaunch3D}
              >
                <Box size={13} aria-hidden="true" />
                <span>3D Workshop</span>
              </button>
            )}
            <a
              href="#home"
              className="pf-icon-btn pf-icon-btn--square"
              style={{ width: 32, height: 32 }}
              aria-label="Back to top"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
            >
              <ArrowUp size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
