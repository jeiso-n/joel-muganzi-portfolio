import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Globe,
  Linkedin,
  Mail,
  MessageSquare,
  Youtube,
} from 'lucide-react';
import { PROFILE } from '../../data/portfolio';

function formatDisplayHost(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname.replace(/^www\./, '')}${parsed.pathname.replace(/\/$/, '')}`;
  } catch {
    return url;
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy selection fallback
  }

  try {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    temp.style.pointerEvents = 'none';
    document.body.appendChild(temp);
    temp.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(temp);
    return succeeded;
  } catch {
    return false;
  }
}

export function ContactSection() {
  const [senderName, setSenderName] = useState('');
  const [topic, setTopic] = useState('AI-Assisted Software / Product Collaboration');
  const [message, setMessage] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const emailTimerRef = useRef<number | null>(null);
  const briefTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (emailTimerRef.current !== null) {
        window.clearTimeout(emailTimerRef.current);
      }
      if (briefTimerRef.current !== null) {
        window.clearTimeout(briefTimerRef.current);
      }
    };
  }, []);

  const formattedBrief = [
    `Topic: ${topic}`,
    `From: ${senderName.trim() || 'Visitor'}`,
    '',
    message.trim() ||
      'Hi Joel, I explored your Digital Workshop and would love to discuss a project or collaboration.',
  ].join('\n');

  const handleComposeSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (PROFILE.links.email) {
      const subject = encodeURIComponent(`[Digital Workshop] ${topic}`);
      const body = encodeURIComponent(formattedBrief);
      window.location.href = `mailto:${PROFILE.links.email}?subject=${subject}&body=${body}`;
      return;
    }

    await handleCopyBrief();
  };

  const handleCopyEmail = async () => {
    if (!PROFILE.links.email) return;
    const copied = await copyTextToClipboard(PROFILE.links.email);
    if (!copied) return;

    setEmailCopied(true);
    if (emailTimerRef.current !== null) {
      window.clearTimeout(emailTimerRef.current);
    }
    emailTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
      emailTimerRef.current = null;
    }, 2200);
  };

  const handleCopyBrief = async () => {
    const copied = await copyTextToClipboard(formattedBrief);
    if (!copied) {
      setBriefCopied(false);
      return;
    }

    setBriefCopied(true);
    if (briefTimerRef.current !== null) {
      window.clearTimeout(briefTimerRef.current);
    }
    briefTimerRef.current = window.setTimeout(() => {
      setBriefCopied(false);
      briefTimerRef.current = null;
    }, 2600);
  };

  const socialChannels = [
    {
      key: 'github',
      label: 'GitHub',
      url: PROFILE.links.github,
      icon: Github,
    },
    {
      key: 'x',
      label: 'X (Twitter)',
      url: PROFILE.links.x,
      icon: MessageSquare,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      url: PROFILE.links.linkedin,
      icon: Linkedin,
    },
    {
      key: 'youtube',
      label: 'YouTube',
      url: PROFILE.links.youtube,
      icon: Youtube,
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      url: PROFILE.links.tiktok,
      icon: Globe,
    },
  ].filter((item): item is { key: string; label: string; url: string; icon: typeof Github } =>
    Boolean(item.url),
  );

  return (
    <>
      <span className="sr-only" role="status" aria-live="polite">
        {emailCopied
          ? 'Email address copied to clipboard.'
          : briefCopied
            ? 'Collaboration brief copied to clipboard.'
            : ''}
      </span>

      <div className="dossier-card">
        <div className="dossier-heading">
          <h3>Let&apos;s Build Something Useful</h3>
          <span className="status-badge status-badge--active">Open to Collaborate</span>
        </div>
        <p className="dossier-text">
          Whether you are collaborating on a practical software product, exploring disciplined
          AI-assisted engineering workflows, organizing developer community sessions, or
          connecting over technical content, reach out through any verified channel below.
        </p>
      </div>

      <div className="channel-list" aria-label="Verified contact and social links">
        {PROFILE.links.email && (
          <div className="channel-hero-email">
            <a
              href={`mailto:${PROFILE.links.email}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.78rem',
                minWidth: 0,
                flex: '1 1 auto',
              }}
            >
              <span className="channel-icon-badge" aria-hidden="true">
                <Mail size={16} />
              </span>
              <div style={{ minWidth: 0 }}>
                <span className="channel-label">Direct Email</span>
                <span className="channel-value" title={PROFILE.links.email}>
                  {PROFILE.links.email}
                </span>
              </div>
            </a>

            <button
              type="button"
              className={`channel-copy-btn ${emailCopied ? 'is-copied' : ''}`}
              onClick={() => void handleCopyEmail()}
              aria-label="Copy email address"
            >
              {emailCopied ? (
                <>
                  <Check size={13} aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}

        {socialChannels.length > 0 && (
          <div className="channel-grid">
            {socialChannels.map(({ key, label, url, icon: Icon }) => {
              const displayHost = formatDisplayHost(url);
              return (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="channel-card"
                >
                  <span className="channel-icon-badge" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <div style={{ flex: '1 1 auto', minWidth: 0 }}>
                    <span className="channel-label">{label}</span>
                    <span className="channel-value" title={displayHost}>
                      {displayHost}
                    </span>
                  </div>
                  <ArrowUpRight size={15} className="channel-icon" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        )}
      </div>

      <div className="dossier-card">
        <h3 className="dossier-section-label">Collaboration Brief Composer</h3>
        <form className="brief-form" onSubmit={handleComposeSubmit}>
          <div className="field-group">
            <label htmlFor="brief-name">Your Name</label>
            <input
              id="brief-name"
              type="text"
              className="field-input"
              placeholder="e.g. Sarah Nakato"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="brief-topic">Conversation Focus</label>
            <select
              id="brief-topic"
              className="field-select"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="AI-Assisted Software / Product Collaboration">
                AI-Assisted Software / Product Collaboration
              </option>
              <option value="Software Engineering Opportunity">
                Software Engineering Opportunity
              </option>
              <option value="Developer Community / Speaking">
                Developer Community / Speaking
              </option>
              <option value="YouTube / Technical Education">
                YouTube / Technical Education
              </option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="brief-message">Project or Idea Outline</label>
            <textarea
              id="brief-message"
              className="field-textarea"
              placeholder="Share what you are building or how we can work together..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="link-row">
            {PROFILE.links.email && (
              <button type="submit" className="btn-primary">
                <Mail size={15} aria-hidden="true" />
                <span>Open Email Draft</span>
              </button>
            )}

            <button
              type="button"
              className="btn-secondary"
              onClick={() => void handleCopyBrief()}
            >
              {briefCopied ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>Brief Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  <span>Copy Brief</span>
                </>
              )}
            </button>
          </div>
          <p className="meta-note">
            Public profile links are loaded from <code>VITE_PUBLIC_*</code> environment
            configuration with URL validation and safe fallbacks.
          </p>
        </form>
      </div>
    </>
  );
}
