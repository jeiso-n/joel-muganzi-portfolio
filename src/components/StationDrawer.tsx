import { Check, ChevronLeft, ChevronRight, Link2, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { INTERACTIVE_STATION_ORDER, STATIONS } from '../data/portfolio';
import type { StationId } from '../types/workshop';

interface StationDrawerProps {
  stationId: Exclude<StationId, 'overview'>;
  shareHash?: string;
  onSelectStation: (station: Exclude<StationId, 'overview'>) => void;
  onClose: () => void;
  children: ReactNode;
}

export function StationDrawer({
  stationId,
  shareHash,
  onSelectStation,
  onClose,
  children,
}: StationDrawerProps) {
  const station = STATIONS[stationId];
  const [copied, setCopied] = useState(false);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const totalStations = INTERACTIVE_STATION_ORDER.length;
  const stationIndex = Math.max(0, INTERACTIVE_STATION_ORDER.indexOf(stationId));
  const prevStation =
    INTERACTIVE_STATION_ORDER[(stationIndex - 1 + totalStations) % totalStations];
  const nextStation = INTERACTIVE_STATION_ORDER[(stationIndex + 1) % totalStations];

  useLayoutEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [stationId]);

  useEffect(() => {
    setCopied(false);
  }, [stationId, shareHash]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyLink = async () => {
    const hash = shareHash ?? window.location.hash;
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const temp = document.createElement('textarea');
        temp.value = url;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
    } catch {
      // Ignore clipboard permission denials gracefully
    }
  };

  return (
    <aside
      className="station-drawer"
      data-station={stationId}
      aria-labelledby="station-drawer-title"
      role="region"
    >
      <div className="drawer-header">
        <div className="drawer-meta-row">
          <div className="drawer-progress">
            <span className="drawer-kicker" style={{ whiteSpace: 'nowrap' }}>
              Station {station.code} / 0{totalStations}
            </span>
            <span className="drawer-pips" aria-hidden="true">
              {INTERACTIVE_STATION_ORDER.map((id) => (
                <span
                  key={id}
                  className={`drawer-pip ${id === stationId ? 'is-active' : ''}`}
                />
              ))}
            </span>
          </div>

          <div className="drawer-header-actions">
            <div className="drawer-nav-group">
              <button
                type="button"
                className="drawer-nav-btn"
                onClick={() => onSelectStation(prevStation)}
                aria-label="Previous station"
                title="Previous station (←)"
              >
                <ChevronLeft size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="drawer-nav-btn"
                onClick={() => onSelectStation(nextStation)}
                aria-label="Next station"
                title="Next station (→)"
              >
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className={`drawer-copy-btn ${copied ? 'is-copied' : ''}`}
              onClick={() => void handleCopyLink()}
              aria-label="Copy direct link to this section"
              title="Copy direct link to this section"
            >
              {copied ? (
                <Check size={13} aria-hidden="true" />
              ) : (
                <Link2 size={13} aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>

            <button
              type="button"
              className="drawer-close-btn"
              onClick={onClose}
              aria-label="Return to Workshop Overview"
              title="Return to Studio (Esc)"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <h2 id="station-drawer-title" className="drawer-title">
          {station.label}
        </h2>
        <p className="drawer-subtitle">{station.subtitle}</p>
      </div>

      <div ref={bodyRef} className="drawer-body">
        <div key={stationId} className="drawer-content-stage">
          {children}
        </div>
      </div>
    </aside>
  );
}
