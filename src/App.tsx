import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FallbackStudioView } from './components/FallbackStudioView';
import { IntroOverlay } from './components/IntroOverlay';
import { StationDrawer } from './components/StationDrawer';
import { StudioHud } from './components/StudioHud';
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
import { PROJECTS } from './data/portfolio';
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

const WorkshopCanvas = lazy(() => import('./components/WorkshopCanvas'));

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
  const startsAtDeepLink = Boolean(initialDeepLink && initialDeepLink.station !== 'overview');

  const [use3D, setUse3D] = useState(webglAvailable);
  const [sceneReady, setSceneReady] = useState(!webglAvailable);
  const [loadProgress, setLoadProgress] = useState(webglAvailable ? 24 : 100);
  const [entered, setEntered] = useState(startsAtDeepLink);
  const [skipIntroMotion, setSkipIntroMotion] = useState(startsAtDeepLink);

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

  // Smooth staged loader progress while the 3D workshop initializes
  useEffect(() => {
    if (!use3D) {
      setSceneReady(true);
      setLoadProgress(100);
      return;
    }
    if (sceneReady) {
      setLoadProgress(100);
      return;
    }
    const timer = window.setInterval(() => {
      setLoadProgress((prev) => (prev < 88 ? prev + 14 : prev));
    }, 110);
    return () => window.clearInterval(timer);
  }, [sceneReady, use3D]);

  useEffect(() => {
    const sound = soundRef.current;
    return () => {
      sound?.dispose();
    };
  }, []);

  const handleSelectStation = useCallback((station: StationId) => {
    setAboutHashTarget('about');
    setActiveStation(station);
    setHoveredStation(null);
  }, []);

  const handleOpenProjectFromTech = useCallback((projectId: ProjectKey) => {
    setAboutHashTarget('about');
    setWorkstationCategory('software');
    setSelectedProjectId(projectId);
    setActiveStation('projects');
  }, []);

  const handleOpenWorkstationCategory = useCallback((category: WorkstationCategory) => {
    setAboutHashTarget('about');
    setWorkstationCategory(category);
    setActiveStation('projects');
  }, []);

  const handleOpenAchievements = useCallback(() => {
    setAboutHashTarget('achievements');
    setFocusAchievements(true);
    setActiveStation('about');
  }, []);

  const currentShareHash = useMemo(
    () =>
      buildWorkshopHash(
        activeStation,
        workstationCategory,
        activeStation === 'about' && aboutHashTarget === 'achievements',
      ),
    [activeStation, workstationCategory, aboutHashTarget],
  );

  // Sync URL hash with active workshop station so visitors can copy/share direct section links
  useEffect(() => {
    if (!entered || typeof window === 'undefined') return;
    const nextUrl = currentShareHash
      ? `${window.location.pathname}${window.location.search}${currentShareHash}`
      : `${window.location.pathname}${window.location.search}`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [entered, currentShareHash]);

  // Respond to manual hash edits or browser navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHashChange = () => {
      const target = parseWorkshopHash(window.location.hash);
      if (!target) {
        if (window.location.hash === '') {
          setAboutHashTarget('about');
          setActiveStation('overview');
        }
        return;
      }
      setSkipIntroMotion(true);
      setEntered(true);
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

  const handleStartExperience = useCallback(() => {
    setSkipIntroMotion(false);
    setEntered(true);
    setSoundEnabled(true);
    soundRef.current?.setEnabled(true, false);
  }, []);

  const handleSkipIntro = useCallback(() => {
    setSkipIntroMotion(true);
    setEntered(true);
  }, []);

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

  // Keyboard navigation shortcuts once inside the workshop
  useEffect(() => {
    if (!entered) return;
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
  }, [entered, handleSelectStation]);

  const statusText = sceneReady
    ? 'WORKSHOP READY · CLICK START TO ENTER'
    : loadProgress < 55
      ? 'CALIBRATING STUDIO LIGHTING'
      : 'ASSEMBLING WORKSTATION & DISPLAYS';

  return (
    <div className="workshop-shell">
      {use3D ? (
        <Suspense fallback={null}>
          <WorkshopCanvas
            sound={soundRef.current}
            entered={entered}
            skipIntroMotion={skipIntroMotion}
            activeStation={activeStation}
            monitorContent={monitorContent}
            showHotspots={showHotspots}
            hoveredStation={hoveredStation}
            onReady={() => setSceneReady(true)}
            onSelectStation={handleSelectStation}
            onHoverStation={setHoveredStation}
            onYouTubeSignClick={handleYouTubeSignClick}
          />
        </Suspense>
      ) : (
        <FallbackStudioView
          webglAvailable={webglAvailable}
          onSelectStation={handleSelectStation}
          onOpenWorkstationCategory={handleOpenWorkstationCategory}
          onOpenAchievements={handleOpenAchievements}
          onEnable3D={() => {
            setSceneReady(false);
            setUse3D(true);
          }}
        />
      )}

      <IntroOverlay
        visible={!entered}
        progress={loadProgress}
        statusText={statusText}
        sceneReady={sceneReady}
        webglAvailable={webglAvailable}
        onStart={handleStartExperience}
        onSkip={handleSkipIntro}
      />

      {entered && (
        <StudioHud
          activeStation={activeStation}
          soundEnabled={soundEnabled}
          showHotspots={showHotspots}
          use3D={use3D}
          webglAvailable={webglAvailable}
          onSelectStation={handleSelectStation}
          onToggleSound={handleToggleSound}
          onToggleHotspots={() => setShowHotspots((v) => !v)}
          onToggleRenderMode={() => {
            setActiveStation('overview');
            setUse3D((prev) => !prev);
          }}
        />
      )}

      {entered && activeStation !== 'overview' && (
        <StationDrawer
          stationId={activeStation}
          shareHash={currentShareHash}
          onClose={() => handleSelectStation('overview')}
        >
          {activeStation === 'projects' && (
            <ProjectsSection
              activeCategory={workstationCategory}
              onSelectCategory={(cat) => {
                soundRef.current?.playSelect();
                setWorkstationCategory(cat);
              }}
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
          {activeStation === 'tech' && (
            <TechSection onOpenProject={handleOpenProjectFromTech} />
          )}
          {activeStation === 'youtube' && <YouTubeSection />}
          {activeStation === 'contact' && <ContactSection />}
        </StationDrawer>
      )}
    </div>
  );
}

export default App;
