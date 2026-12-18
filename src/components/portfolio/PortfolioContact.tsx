import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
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

export function PortfolioContact() {
  const [senderName, setSenderName] = useState('');
  const [topic, setTopic] = useState('Software / Product Collaboration');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedBrief = [
    `Topic: ${topic}`,
    `From: ${senderName.trim() || 'Visitor'}`,
    '',
    message.trim() || 'Hi Joel, I would love to discuss a project or collaboration.',
  ].join('\n');

  const handleComposeSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (PROFILE.links.email) {
      const subject = encodeURIComponent(`[Portfolio] ${topic}`);
      const body = encodeURIComponent(formattedBrief);
      window.location.href = `mailto:${PROFILE.links.email}?subject=${subject}&body=${body}`;
      return;
    }
    await handleCopyBrief();
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formattedBrief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const socialChannels = [
    { key: 'github', label: 'GitHub', url: PROFILE.links.github, icon: Github },
    { key: 'linkedin', label: 'LinkedIn', url: PROFILE.links.linkedin, icon: Linkedin },
    { key: 'x', label: 'X', url: PROFILE.links.x, icon: MessageSquare },
    { key: 'youtube', label: 'YouTube', url: PROFILE.links.youtube, icon: Youtube },
    { key: 'tiktok', label: 'TikTok', url: PROFILE.links.tiktok, icon: Globe },
  ].filter((item): item is { key: string; label: string; url: string; icon: typeof Github } =>
    Boolean(item.url),
  );

  return (
    <section
      id="contact"
      className="pf-section pf-section--tinted"
      aria-labelledby="contact-heading"
    >
      <div className="pf-container">
        <div className="pf-section-header" data-scroll-3d>
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Contact
            </div>
            <h2 id="contact-heading" className="pf-heading">
              Let&apos;s Build Together
            </h2>
          </div>
          <span className="pf-status-badge pf-status-badge--live">Open to Collaborate</span>
        </div>

        <div className="pf-contact-grid">
          <div className="pf-channel-grid" aria-label="Verified contact and social links">
            {PROFILE.links.email && (
              <a
                href={`mailto:${PROFILE.links.email}`}
                className="pf-channel-card pf-channel-card--primary pf-channel-card--full"
              >
                <div>
                  <span className="pf-channel-label">Email</span>
                  <span className="pf-channel-val">{PROFILE.links.email}</span>
                </div>
                <span className="pf-channel-icons" aria-hidden="true">
                  <Mail size={16} />
                  <ExternalLink size={13} />
                </span>
              </a>
            )}

            {socialChannels.map(({ key, label, url, icon: Icon }) => (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="pf-channel-card"
              >
                <div style={{ minWidth: 0 }}>
                  <span className="pf-channel-label">{label}</span>
                  <span className="pf-channel-val">{formatDisplayHost(url)}</span>
                </div>
                <span className="pf-channel-icons" aria-hidden="true">
                  <Icon size={15} />
                </span>
              </a>
            ))}
          </div>

          <div className="pf-card" data-scroll-3d>
            <form className="pf-form" onSubmit={handleComposeSubmit}>
              <div className="pf-form-row">
                <div className="pf-field">
                  <label htmlFor="pf-brief-name">Name</label>
                  <input
                    id="pf-brief-name"
                    type="text"
                    className="pf-input"
                    placeholder="Your name"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                </div>

                <div className="pf-field">
                  <label htmlFor="pf-brief-topic">Topic</label>
                  <select
                    id="pf-brief-topic"
                    className="pf-select"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    <option value="Software / Product Collaboration">
                      Product Collaboration
                    </option>
                    <option value="Software Engineering Opportunity">
                      Engineering Role
                    </option>
                    <option value="Developer Community / Speaking">
                      Community / Speaking
                    </option>
                    <option value="YouTube / Technical Education">
                      YouTube / Content
                    </option>
                  </select>
                </div>
              </div>

              <div className="pf-field">
                <label htmlFor="pf-brief-message">Message</label>
                <textarea
                  id="pf-brief-message"
                  className="pf-textarea"
                  placeholder="Briefly share your idea or inquiry..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="pf-btn-row">
                {PROFILE.links.email && (
                  <button type="submit" className="pf-btn-primary pf-btn-sm">
                    <Mail size={14} aria-hidden="true" />
                    <span>Email Draft</span>
                  </button>
                )}

                <button type="button" className="pf-btn-secondary pf-btn-sm" onClick={handleCopyBrief}>
                  {copied ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
