import {
  Compass,
  Cpu,
  Eye,
  EyeOff,
  FileText,
  Keyboard,
  Monitor,
  Radio,
  RotateCcw,
  VolumeX,
  X,
  Youtube,
} from 'lucide-react';
import { Fragment, useEffect, useRef } from 'react';
import { PROFILE, STATIONS } from '../data/portfolio';
import type { StationId } from '../types/workshop';

interface StudioHudProps {
  activeStation: StationId;
  soundEnabled: boolean;
  showHotspots: boolean;
  shortcutsOpen: boolean;
  onSelectStation: (station: StationId) => void;
  onToggleSound: () => void;
  onToggleHotspots: () => void;
  onResetCamera: () => void;
  onToggleShortcuts: () => void;
  onCloseShortcuts: () => void;
}

const DOCK_ITEMS: { id: StationId; icon: typeof Compass; shortLabel: string }[] = [
  { id: 'overview', icon: Compass, shortLabel: 'Studio' },
  { id: 'projects', icon: Monitor, shortLabel: 'Workstation' },
  { id: 'about', icon: FileText, shortLabel: 'Notebook' },
  { id: 'tech', icon: Cpu, shortLabel: 'Systems' },
  { id: 'youtube', icon: Youtube, shortLabel: 'YouTube' },
  { id: 'contact', icon: Radio, shortLabel: 'Comms' },
];

interface ShortcutRowItem {
  label: string;
  keys: string[];
  separator?: string;
}

const SHORTCUT_ROWS: ShortcutRowItem[] = [
  { label: 'Jump to stations', keys: ['1', '5'], separator: '–' },
  { label: 'Previous / next station', keys: ['←', '→'] },
  { label: 'Return to overview', keys: ['0', 'Esc'], separator: '/' },
  { label: 'Toggle 3D pins', keys: ['H'] },
  { label: 'Toggle studio audio', keys: ['M'] },
  { label: 'Reset 3D camera', keys: ['R'] },
  { label: 'Toggle shortcuts', keys: ['?'] },
];

export function StudioHud({
  activeStation,
  soundEnabled,
  showHotspots,
  shortcutsOpen,
  onSelectStation,
  onToggleSound,
  onToggleHotspots,
  onResetCamera,
  onToggleShortcuts,
  onCloseShortcuts,
}: StudioHudProps) {
  const shortcutsBtnRef = useRef<HTMLButtonElement | null>(null);
  const shortcutsPopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!shortcutsOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        shortcutsPopoverRef.current?.contains(target) ||
        shortcutsBtnRef.current?.contains(target)
      ) {
        return;
      }
      onCloseShortcuts();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [shortcutsOpen, onCloseShortcuts]);

  return (
    <>
      <header className="hud-top">
        <div className="hud-brand">
          <button
            type="button"
            className="hud-brand-btn"
            onClick={() => onSelectStation('overview')}
            aria-label="Return to Studio Overview"
          >
            <span className="hud-monogram" aria-hidden="true">
              JM
            </span>
            <span className="hud-brand-text">
              <span className="hud-brand-name">{PROFILE.fullName}</span>
              <span
                className={`hud-brand-sub ${activeStation !== 'overview' ? 'is-station' : ''}`}
              >
                {activeStation === 'overview'
                  ? `Digital Workshop · ${PROFILE.handle}`
                  : `${STATIONS[activeStation].code} · ${STATIONS[activeStation].label}`}
              </span>
            </span>
          </button>
        </div>

        <div className="hud-controls">
          <div className="hud-utility-pill" role="toolbar" aria-label="Studio controls">
            <button
              type="button"
              className={`hud-util-btn ${showHotspots ? 'is-active' : ''}`}
              aria-pressed={showHotspots}
              onClick={onToggleHotspots}
              title="Toggle 3D station pins (H)"
            >
              {showHotspots ? (
                <Eye size={14} aria-hidden="true" />
              ) : (
                <EyeOff size={14} aria-hidden="true" />
              )}
              <span>Pins</span>
            </button>

            <span className="hud-util-divider" aria-hidden="true" />

            <button
              type="button"
              className={`hud-util-btn ${soundEnabled ? 'is-active' : ''}`}
              aria-pressed={soundEnabled}
              onClick={onToggleSound}
              title="Toggle ambient studio audio (M)"
            >
              {soundEnabled ? (
                <span className="audio-bars" aria-hidden="true">
                  <span className="audio-bar" />
                  <span className="audio-bar" />
                  <span className="audio-bar" />
                </span>
              ) : (
                <VolumeX size={14} aria-hidden="true" />
              )}
              <span>Audio</span>
            </button>

            <span className="hud-util-divider" aria-hidden="true" />

            <button
              type="button"
              className="hud-util-btn"
              onClick={onResetCamera}
              title="Reset 3D camera (R)"
              aria-label="Reset 3D camera"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>

            <span className="hud-util-divider" aria-hidden="true" />

            <button
              ref={shortcutsBtnRef}
              type="button"
              className={`hud-util-btn hud-shortcuts-btn ${shortcutsOpen ? 'is-active' : ''}`}
              aria-expanded={shortcutsOpen}
              aria-haspopup="dialog"
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
              onClick={onToggleShortcuts}
            >
              <Keyboard size={14} aria-hidden="true" />
            </button>
          </div>

          {shortcutsOpen && (
            <div
              ref={shortcutsPopoverRef}
              className="hud-shortcuts-popover"
              role="dialog"
              aria-label="Keyboard shortcuts"
            >
              <div className="hud-shortcuts-header">
                <span className="hud-shortcuts-title">Studio Shortcuts</span>
                <button
                  type="button"
                  className="hud-shortcuts-close"
                  onClick={onCloseShortcuts}
                  aria-label="Close shortcuts"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>

              <div className="hud-shortcuts-list">
                {SHORTCUT_ROWS.map((row) => (
                  <div key={row.label} className="shortcut-row">
                    <span className="shortcut-label">{row.label}</span>
                    <span className="shortcut-keys">
                      {row.keys.map((key, idx) => (
                        <Fragment key={`${row.label}-${key}`}>
                          {idx > 0 && row.separator && (
                            <span className="shortcut-sep" aria-hidden="true">
                              {row.separator}
                            </span>
                          )}
                          <kbd className="shortcut-kbd">{key}</kbd>
                        </Fragment>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <nav className="hud-dock" aria-label="Workshop station navigation">
        {DOCK_ITEMS.map(({ id, icon: Icon, shortLabel }) => {
          const station = STATIONS[id];
          const isActive = activeStation === id;
          return (
            <button
              key={id}
              type="button"
              className={`dock-item ${id === 'youtube' ? 'dock-item--youtube' : ''} ${isActive ? 'is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              aria-label={station.label}
              title={`${station.label} (${station.shortcut})`}
              onClick={() => onSelectStation(id)}
            >
              <Icon size={14} aria-hidden="true" />
              <span className="dock-label">{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
