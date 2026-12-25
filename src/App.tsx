import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { OverviewCard } from './components/OverviewCard';
import { StationDrawer } from './components/StationDrawer';
import { StudioHud } from './components/StudioHud';
import WorkshopCanvas from './components/WorkshopCanvas';
import { AboutSection } from './components/sections/AboutSection';
import { ContactSection } from './components/sections/ContactSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { TechSection } from './components/sections/TechSection';
import { YouTubeSection } from './components/sections/YouTubeSection';
import {
  CREATIVE_WORKFLOWS,
  IN_DEVELOPMENT_PROJECTS,
  WEBSITE_SHOWCASE,
} from './data/expandedWork';
import { INTERACTIVE_STATION_ORDER, PROFILE, PROJECTS } from './data/portfolio';
import { YOUTUBE_CHANNEL_URL } from './data/youtube';
import { SoundEngine } from './experience/soundEngine';
import { projectToMonitorPayload } from './experience/textures';
import { detectWebGLSupport } from './experience/WorkshopExperience';
import type {
  MonitorDisplayPayload,
  ProjectKey,
  StationId,
  WorkstationCategory,
} from './types/workshop';
import { buildWorkshopHash, parseWorkshopHash } from './utils/workshopHash';

export function App() {
  const webglAvailable = useMemo(() => detectWebGLSupport(), []);
  const soundRef = useRef<SoundEngine | null>(null);
  if (!soundRef.current) {
    soundRef.current = new SoundEngine();
  }

  const initialDeepLink = useMemo(
    () => (typeof window !== 'undefined' ? parseWorkshopHash(window.location.hash) : null),
    [],
  );

  const [activeStation, setActiveStation] = useState<StationId>(
    initialDeepLink?.station ?? 'overview',
  );
  const [workstationCategory, setWorkstationCategory] = useState<WorkstationCategory>(
    initialDeepLink?.workstationCategory ?? 'software',
  );
  const [focusAchievements, setFocusAchievements] = useState(
    Boolean(initialDeepLink?.focusAchievements),
  );
  const [aboutHashTarget, setAboutHashTarget] = useState<'about' | 'achievements'>(
    initialDeepLink?.focusAchievements ? 'achievements' : 'about',
  );
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectKey>(
    'victoria-university-navigator',
  );
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string>(WEBSITE_SHOWCASE[0].id);
  const [hoveredStation, setHoveredStation] = useState<Exclude<StationId, 'overview'> | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [cameraResetCount, setCameraResetCount] = useState(0);

  const syncUrlHash = useCallback(
    (
      station: StationId,
      category: WorkstationCategory,
      achievementsFocus: boolean,
    ) => {
      if (typeof window === 'undefined') return;
      const nextHash = buildWorkshopHash(station, category, achievementsFocus);
      const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
      if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    },
    [],
  );

  // Respond to manual URL hash edits or browser history navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHashChange = () => {
      const target = parseWorkshopHash(window.location.hash);
      if (!target) {
        if (window.location.hash === '') {
          setActiveStation('overview');
          setHoveredStation(null);
        }
        return;
      }

      if (target.workstationCategory) {
        setWorkstationCategory(target.workstationCategory);
      }
      if (target.focusAchievements) {
        setAboutHashTarget('achievements');
        setFocusAchievements(true);
      } else {
        setAboutHashTarget('about');
      }
      setActiveStation(target.station);
      setHoveredStation(null);
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const sound = soundRef.current;
    return () => {
      sound?.dispose();
    };
  }, []);

  const activeProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0],
    [selectedProjectId],
  );

  const monitorContent: MonitorDisplayPayload = useMemo(() => {
    if (workstationCategory === 'websites') {
      const site = WEBSITE_SHOWCASE.find((w) => w.id === selectedWebsiteId) ?? WEBSITE_SHOWCASE[0];
      return site.monitorPayload;
    }
    if (workstationCategory === 'workflows') {
      return CREATIVE_WORKFLOWS[0].monitorPayload;
    }
    if (workstationCategory === 'in-development') {
      return IN_DEVELOPMENT_PROJECTS[0].monitorPayload;
    }
    return projectToMonitorPayload(activeProject);
  }, [activeProject, selectedWebsiteId, workstationCategory]);

  const handleSelectStation = useCallback(
    (station: StationId) => {
      setAboutHashTarget('about');
      setActiveStation(station);
      setHoveredStation(null);
      syncUrlHash(station, workstationCategory, false);
    },
    [syncUrlHash, workstationCategory],
  );

  const handleOpenAchievements = useCallback(() => {
    soundRef.current?.playSelect();
    setAboutHashTarget('achievements');
    setFocusAchievements(true);
    setActiveStation('about');
    setHoveredStation(null);
    syncUrlHash('about', workstationCategory, true);
  }, [syncUrlHash, workstationCategory]);

  const handleSelectCategory = useCallback(
    (category: WorkstationCategory) => {
      soundRef.current?.playSelect();
      setWorkstationCategory(category);
      syncUrlHash('projects', category, false);
    },
    [syncUrlHash],
  );

  const handleOpenProjectFromTech = useCallback(
    (projectId: ProjectKey) => {
      setAboutHashTarget('about');
      setWorkstationCategory('software');
      setSelectedProjectId(projectId);
      setActiveStation('projects');
      syncUrlHash('projects', 'software', false);
    },
    [syncUrlHash],
  );

  const handleResetCamera = useCallback(() => {
    setAboutHashTarget('about');
    setActiveStation('overview');
    setHoveredStation(null);
    setCameraResetCount((count) => count + 1);
    syncUrlHash('overview', workstationCategory, false);
  }, [syncUrlHash, workstationCategory]);

  const currentShareHash = useMemo(
    () =>
      buildWorkshopHash(
        activeStation,
        workstationCategory,
        activeStation === 'about' && aboutHashTarget === 'achievements',
      ),
    [activeStation, workstationCategory, aboutHashTarget],
  );

  const handleYouTubeSignClick = useCallback(() => {
    if (YOUTUBE_CHANNEL_URL) {
      window.open(YOUTUBE_CHANNEL_URL, '_blank', 'noopener,noreferrer');
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundRef.current?.setEnabled(next);
      return next;
    });
  }, []);

  const handleToggleShortcuts = useCallback(() => {
    setShortcutsOpen((v) => !v);
  }, []);

  const handleCloseShortcuts = useCallback(() => {
    setShortcutsOpen(false);
  }, []);

  // Layered keyboard navigation shortcuts across the 3D Workshop
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Let open modal dialogs (such as the developer badge modal) handle Escape and arrow keys
      if (document.querySelector('.badge-modal')) {
        return;
      }

      if (event.key === 'Escape') {
        if (shortcutsOpen) {
          setShortcutsOpen(false);
          return;
        }
        handleSelectStation('overview');
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }

      if (event.key === '0') {
        setShortcutsOpen(false);
        handleSelectStation('overview');
        return;
      }

      if (event.key === '1') {
        setShortcutsOpen(false);
        handleSelectStation('projects');
        return;
      }

      if (event.key === '2') {
        setShortcutsOpen(false);
        handleSelectStation('about');
        return;
      }

      if (event.key === '3') {
        setShortcutsOpen(false);
        handleSelectStation('tech');
        return;
      }

      if (event.key === '4') {
        setShortcutsOpen(false);
        handleSelectStation('youtube');
        return;
      }

      if (event.key === '5') {
        setShortcutsOpen(false);
        handleSelectStation('contact');
        return;
      }

      if (
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
        activeStation !== 'overview' &&
        !shortcutsOpen
      ) {
        const currentIndex = INTERACTIVE_STATION_ORDER.indexOf(activeStation);
        if (currentIndex >= 0) {
          event.preventDefault();
          const delta = event.key === 'ArrowRight' ? 1 : -1;
          const nextStation =
            INTERACTIVE_STATION_ORDER[
              (currentIndex + delta + INTERACTIVE_STATION_ORDER.length) %
                INTERACTIVE_STATION_ORDER.length
            ];
          soundRef.current?.playSelect();
          handleSelectStation(nextStation);
        }
        return;
      }

      if (event.key === 'h' || event.key === 'H') {
        setShowHotspots((v) => !v);
        return;
      }

      if (event.key === 'm' || event.key === 'M') {
        handleToggleSound();
        return;
      }

      if (event.key === 'r' || event.key === 'R') {
        handleResetCamera();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStation, shortcutsOpen, handleSelectStation, handleToggleSound, handleResetCamera]);

  return (
    <div className="workshop-shell">
      {webglAvailable ? (
        <WorkshopCanvas
          sound={soundRef.current}
          entered
          skipIntroMotion={Boolean(initialDeepLink && initialDeepLink.station !== 'overview')}
          activeStation={activeStation}
          cameraResetCount={cameraResetCount}
          monitorContent={monitorContent}
          showHotspots={showHotspots}
          hoveredStation={hoveredStation}
          onReady={() => undefined}
          onSelectStation={handleSelectStation}
          onHoverStation={setHoveredStation}
          onYouTubeSignClick={handleYouTubeSignClick}
        />
      ) : (
        <div className="webgl-unavailable" role="status">
          <div className="webgl-unavailable-card">
            <span className="drawer-kicker">3D WebGL Required</span>
            <h1>{PROFILE.fullName} — Digital Workshop</h1>
            <p className="dossier-text">
              Your browser currently has WebGL disabled. Enable hardware acceleration to explore
              the interactive 3D studio, or use the bottom dock to browse stations directly.
            </p>
          </div>
        </div>
      )}

      <StudioHud
        activeStation={activeStation}
        soundEnabled={soundEnabled}
        showHotspots={showHotspots}
        shortcutsOpen={shortcutsOpen}
        onSelectStation={handleSelectStation}
        onToggleSound={handleToggleSound}
        onToggleHotspots={() => setShowHotspots((v) => !v)}
        onResetCamera={handleResetCamera}
        onToggleShortcuts={handleToggleShortcuts}
        onCloseShortcuts={handleCloseShortcuts}
      />

      {activeStation === 'overview' && (
        <OverviewCard
          onExploreProjects={() => {
            soundRef.current?.playSelect();
            handleSelectStation('projects');
          }}
          onOpenAchievements={handleOpenAchievements}
        />
      )}

      {activeStation !== 'overview' && (
        <StationDrawer
          stationId={activeStation}
          shareHash={currentShareHash}
          onSelectStation={(st) => {
            soundRef.current?.playSelect();
            handleSelectStation(st);
          }}
          onClose={() => handleSelectStation('overview')}
        >
          {activeStation === 'projects' && (
            <ProjectsSection
              activeCategory={workstationCategory}
              onSelectCategory={handleSelectCategory}
              selectedProjectId={selectedProjectId}
              onSelectProject={(id) => {
                soundRef.current?.playSelect();
                setSelectedProjectId(id);
              }}
              selectedWebsiteId={selectedWebsiteId}
              onSelectWebsite={(id) => {
                soundRef.current?.playSelect();
                setSelectedWebsiteId(id);
              }}
            />
          )}
          {activeStation === 'about' && (
            <AboutSection
              focusAchievements={focusAchievements}
              onConsumedAchievementsFocus={() => setFocusAchievements(false)}
            />
          )}
          {activeStation === 'tech' && <TechSection onOpenProject={handleOpenProjectFromTech} />}
          {activeStation === 'youtube' && <YouTubeSection />}
          {activeStation === 'contact' && <ContactSection />}
        </StationDrawer>
      )}
    </div>
  );
}

export default App;
