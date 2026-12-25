import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { PROFILE, PROJECTS } from './data/portfolio';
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

  // Keyboard navigation shortcuts across the 3D Workshop
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (event.key === 'Escape' || event.key === '0') {
        handleSelectStation('overview');
      } else if (event.key === '1') {
        handleSelectStation('projects');
      } else if (event.key === '2') {
        handleSelectStation('about');
      } else if (event.key === '3') {
        handleSelectStation('tech');
      } else if (event.key === '4') {
        handleSelectStation('youtube');
      } else if (event.key === '5') {
        handleSelectStation('contact');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectStation]);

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
        onSelectStation={handleSelectStation}
        onToggleSound={handleToggleSound}
        onToggleHotspots={() => setShowHotspots((v) => !v)}
        onResetCamera={handleResetCamera}
      />

      {activeStation !== 'overview' && (
        <StationDrawer
          stationId={activeStation}
          shareHash={currentShareHash}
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
