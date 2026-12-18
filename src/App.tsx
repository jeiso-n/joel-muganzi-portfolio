import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FallbackStudioView } from './components/FallbackStudioView';
import { IntroOverlay } from './components/IntroOverlay';
import { StationDrawer } from './components/StationDrawer';
import { StudioHud } from './components/StudioHud';
import { HeroSection } from './components/portfolio/HeroSection';
import { MobileBottomNav } from './components/portfolio/MobileBottomNav';
import { Navbar } from './components/portfolio/Navbar';
import { PortfolioAbout } from './components/portfolio/PortfolioAbout';
import { PortfolioAchievements } from './components/portfolio/PortfolioAchievements';
import { PortfolioContact } from './components/portfolio/PortfolioContact';
import { PortfolioFooter } from './components/portfolio/PortfolioFooter';
import { PortfolioProjects } from './components/portfolio/PortfolioProjects';
import { PortfolioSkills } from './components/portfolio/PortfolioSkills';
import { PortfolioYouTube } from './components/portfolio/PortfolioYouTube';
import { ScrollScene3D } from './components/portfolio/ScrollScene3D';
import { AboutSection } from './components/sections/AboutSection';
import { ContactSection } from './components/sections/ContactSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { TechSection } from './components/sections/TechSection';
import { YouTubeSection } from './components/sections/YouTubeSection';
import { useScroll3DEffects } from './hooks/useScroll3DEffects';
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
import {
  buildWorkshopHash,
  parseWorkshopHash,
  type EditorialSectionId,
} from './utils/workshopHash';

const WorkshopCanvas = lazy(() => import('./components/WorkshopCanvas'));

const OBSERVED_SECTIONS: EditorialSectionId[] = [
  'home',
  'projects',
  'about',
  'skills',
  'achievements',
  'youtube',
  'contact',
];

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

  // Light mode is strictly the default experience
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [show3DWorkshop, setShow3DWorkshop] = useState(
    Boolean(initialDeepLink?.open3D && webglAvailable),
  );
  const [activeEditorialSection, setActiveEditorialSection] = useState<EditorialSectionId>(
    initialDeepLink?.editorialSection ?? 'home',
  );
  const [highlightedProjectId, setHighlightedProjectId] = useState<ProjectKey | null>(null);

  // Preserved 3D Workshop state (mounted lazily only when the user launches 3D Studio)
  const [use3D, setUse3D] = useState(webglAvailable);
  const [sceneReady, setSceneReady] = useState(!webglAvailable);
  const [loadProgress, setLoadProgress] = useState(webglAvailable ? 24 : 100);
  const [entered3D, setEntered3D] = useState(Boolean(initialDeepLink?.open3D));
  const [skipIntroMotion, setSkipIntroMotion] = useState(Boolean(initialDeepLink?.open3D));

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

  // Apply light/dark theme attribute cleanly across document root
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Smooth scroll-linked 3D perspective reveals & interactive card tilt
  useScroll3DEffects(!show3DWorkshop);

  // Honor deep-link section hash on initial page load in Editorial Mode
  useEffect(() => {
    if (show3DWorkshop || !initialDeepLink || initialDeepLink.editorialSection === 'home') return;
    const targetEl = document.getElementById(initialDeepLink.editorialSection);
    if (targetEl) {
      window.requestAnimationFrame(() => {
        targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  }, [initialDeepLink, show3DWorkshop]);

  // Subtle scroll-spy to keep sticky navbar active state accurate
  useEffect(() => {
    if (show3DWorkshop || typeof IntersectionObserver === 'undefined') return;

    const elements = OBSERVED_SECTIONS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveEditorialSection(visible[0].target.id as EditorialSectionId);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [show3DWorkshop]);

  // Respond to manual URL hash edits or browser navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHashChange = () => {
      const target = parseWorkshopHash(window.location.hash);
      if (!target) {
        if (window.location.hash === '') {
          setShow3DWorkshop(false);
          setActiveEditorialSection('home');
        }
        return;
      }

      if (target.workstationCategory) {
        setWorkstationCategory(target.workstationCategory);
      }

      if (target.open3D && webglAvailable) {
        setShow3DWorkshop(true);
        setSkipIntroMotion(true);
        setEntered3D(true);
        setActiveStation('overview');
        return;
      }

      if (show3DWorkshop) {
        if (target.focusAchievements) {
          setAboutHashTarget('achievements');
          setFocusAchievements(true);
        } else {
          setAboutHashTarget('about');
        }
        setActiveStation(target.station);
        setHoveredStation(null);
      } else {
        setActiveEditorialSection(target.editorialSection);
        const el = document.getElementById(target.editorialSection);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [show3DWorkshop, webglAvailable]);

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

  // Staged loader progress only while 3D workshop is open
  useEffect(() => {
    if (!show3DWorkshop) return;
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
  }, [sceneReady, use3D, show3DWorkshop]);

  useEffect(() => {
    const sound = soundRef.current;
    return () => {
      sound?.dispose();
    };
  }, []);

  const handleEditorialNavigate = useCallback((section: EditorialSectionId) => {
    setActiveEditorialSection(section);
    const nextHash = section === 'home' ? '' : `#${section}`;
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}${nextHash}`,
    );
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectEditorialCategory = useCallback((category: WorkstationCategory) => {
    setWorkstationCategory(category);
    const hash = buildWorkshopHash('projects', category, false);
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}${hash}`,
    );
  }, []);

  const handleOpenProjectFromSkills = useCallback((projectId: ProjectKey) => {
    setWorkstationCategory('software');
    setSelectedProjectId(projectId);
    setHighlightedProjectId(projectId);
    window.setTimeout(() => {
      document.getElementById(`project-${projectId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
    window.setTimeout(() => {
      setHighlightedProjectId((current) => (current === projectId ? null : current));
    }, 2400);
  }, []);

  const handleLaunch3D = useCallback(() => {
    setShow3DWorkshop(true);
    setUse3D(webglAvailable);
    setSceneReady(!webglAvailable);
    setLoadProgress(webglAvailable ? 24 : 100);
    setEntered3D(true);
    setSkipIntroMotion(false);
    setActiveStation('overview');
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#3d-workshop`,
    );
  }, [webglAvailable]);

  const handleExit3D = useCallback(() => {
    setSoundEnabled(false);
    soundRef.current?.setEnabled(false, false);
    setActiveStation('overview');
    setShow3DWorkshop(false);
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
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

  const handleStartExperience = useCallback(() => {
    setSkipIntroMotion(false);
    setEntered3D(true);
    setSoundEnabled(true);
    soundRef.current?.setEnabled(true, false);
  }, []);

  const handleSkipIntro = useCallback(() => {
    setSkipIntroMotion(true);
    setEntered3D(true);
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

  // Keyboard navigation shortcuts inside optional 3D Workshop
  useEffect(() => {
    if (!show3DWorkshop || !entered3D) return;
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
  }, [show3DWorkshop, entered3D, handleSelectStation]);

  // Optional Interactive 3D Digital Workshop Mode (launched on demand)
  if (show3DWorkshop) {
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
              entered={entered3D}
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
          visible={!entered3D}
          progress={loadProgress}
          statusText={statusText}
          sceneReady={sceneReady}
          webglAvailable={webglAvailable}
          onStart={handleStartExperience}
          onSkip={handleSkipIntro}
        />

        {entered3D && (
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
            onExit3D={handleExit3D}
          />
        )}

        {entered3D && activeStation !== 'overview' && (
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

  // Primary Default Experience: Modern Light Editorial Studio Portfolio with Scroll-3D Choreography
  return (
    <div className="portfolio-app">
      {webglAvailable && <ScrollScene3D theme={theme} mode="ambient-desktop" />}

      <Navbar
        activeSection={activeEditorialSection}
        theme={theme}
        webglAvailable={webglAvailable}
        onNavigate={handleEditorialNavigate}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onLaunch3D={handleLaunch3D}
      />

      <main>
        <HeroSection
          theme={theme}
          webglAvailable={webglAvailable}
          onNavigate={handleEditorialNavigate}
          onLaunch3D={handleLaunch3D}
        />

        <PortfolioProjects
          activeCategory={workstationCategory}
          highlightedProjectId={highlightedProjectId}
          onSelectCategory={handleSelectEditorialCategory}
        />

        <PortfolioAbout
          webglAvailable={webglAvailable}
          onLaunch3D={handleLaunch3D}
          onNavigate={handleEditorialNavigate}
        />

        <PortfolioSkills onOpenProject={handleOpenProjectFromSkills} />

        <PortfolioAchievements />

        <PortfolioYouTube />

        <PortfolioContact />
      </main>

      <PortfolioFooter
        webglAvailable={webglAvailable}
        onNavigate={handleEditorialNavigate}
        onLaunch3D={handleLaunch3D}
      />

      <MobileBottomNav
        activeSection={activeEditorialSection}
        onNavigate={handleEditorialNavigate}
      />
    </div>
  );
}

export default App;
