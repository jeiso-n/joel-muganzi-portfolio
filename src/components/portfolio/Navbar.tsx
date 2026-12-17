import { Box, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../../data/portfolio';
import type { EditorialSectionId } from '../../utils/workshopHash';

interface NavbarProps {
  activeSection: EditorialSectionId;
  theme: 'light' | 'dark';
  webglAvailable: boolean;
  onNavigate: (section: EditorialSectionId) => void;
  onToggleTheme: () => void;
  onLaunch3D: () => void;
}

const NAV_ITEMS: { id: EditorialSectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  activeSection,
  theme,
  webglAvailable,
  onNavigate,
  onToggleTheme,
  onLaunch3D,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (section: EditorialSectionId) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="pf-nav-wrap">
      <div className="pf-container">
        <nav className="pf-nav" aria-label="Primary navigation">
          <a
            href="#home"
            className="pf-brand"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home');
            }}
          >
            <span className="pf-brand-mark" aria-hidden="true">
              JM
            </span>
            <span>{PROFILE.fullName}</span>
          </a>

          <div className="pf-nav-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`pf-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                aria-current={activeSection === item.id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="pf-nav-actions">
            {webglAvailable && (
              <button
                type="button"
                className="pf-icon-btn"
                onClick={onLaunch3D}
                title="Open the optional interactive 3D Digital Workshop"
              >
                <Box size={15} aria-hidden="true" />
                <span className="pf-3d-label-desktop">3D Studio</span>
              </button>
            )}

            <button
              type="button"
              className="pf-icon-btn pf-icon-btn--square"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              aria-pressed={theme === 'dark'}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            <button
              type="button"
              className="pf-icon-btn pf-icon-btn--square pf-menu-toggle"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </nav>
      </div>

      <div className={`pf-mobile-drawer ${mobileMenuOpen ? 'is-open' : ''}`}>
        <div className="pf-container">
          <div className="pf-mobile-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`pf-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#youtube"
              className={`pf-nav-link ${activeSection === 'youtube' ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('youtube');
              }}
            >
              YouTube &amp; Tutorials
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
