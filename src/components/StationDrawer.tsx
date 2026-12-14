import { ArrowLeft, Check, Link2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { STATIONS } from '../data/portfolio';
import type { StationId } from '../types/workshop';

interface StationDrawerProps {
  stationId: Exclude<StationId, 'overview'>;
  shareHash?: string;
  onClose: () => void;
  children: ReactNode;
}

export function StationDrawer({ stationId, shareHash, onClose, children }: StationDrawerProps) {
  const station = STATIONS[stationId];
  const [copied, setCopied] = useState(false);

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
      aria-labelledby="station-drawer-title"
      role="region"
    >
      <div className="drawer-header">
        <div>
          <span className="drawer-kicker">
            Station {station.code} · {station.objectLabel}
          </span>
          <h2 id="station-drawer-title" className="drawer-title">
            {station.label}
          </h2>
        </div>

        <div className="drawer-header-actions">
          <button
            type="button"
            className={`drawer-copy-btn ${copied ? 'is-copied' : ''}`}
            onClick={() => void handleCopyLink()}
            aria-label="Copy direct link to this section"
            title="Copy direct link to this section"
          >
            {copied ? <Check size={13} /> : <Link2 size={13} />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </button>

          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Return to Workshop Overview"
          >
            <ArrowLeft size={13} />
            <span>Workshop</span>
          </button>
        </div>
      </div>

      <div className="drawer-body">{children}</div>
    </aside>
  );
}
