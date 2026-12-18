import { useEffect, useState } from 'react';
import { ArrowUp, Award, Cpu, FolderKanban, Home, Mail } from 'lucide-react';
import type { EditorialSectionId } from '../../utils/workshopHash';

interface MobileBottomNavProps {
  activeSection: EditorialSectionId;
  onNavigate: (section: EditorialSectionId) => void;
}

const MOBILE_DOCK_ITEMS: {
  id: EditorialSectionId;
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'home', label: 'Top', icon: Home },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'achievements', label: 'Badges', icon: Award },
  { id: 'contact', label: 'Contact', icon: Mail },
];

/**
 * Sticky thumb-zone mobile navigation bar + always-reachable Back-to-Top button
 * so visitors never have to manually scroll back up to jump between sections.
 */
export function MobileBottomNav({ activeSection, onNavigate }: MobileBottomNavProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {showBackToTop && (
        <button
          type="button"
          className="pf-back-to-top"
          onClick={() => onNavigate('home')}
          aria-label="Scroll back to top"
          title="Back to top"
        >
          <ArrowUp size={17} aria-hidden="true" />
          <span className="pf-back-to-top-label">Top</span>
        </button>
      )}

      <nav className="pf-mobile-dock" aria-label="Quick mobile navigation">
        {MOBILE_DOCK_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              className={`pf-mobile-dock-btn ${isActive ? 'is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
