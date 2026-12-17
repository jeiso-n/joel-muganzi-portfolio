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
  const [topic, setTopic] = useState('AI-Assisted Software / Product Collaboration');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedBrief = [
    `Topic: ${topic}`,
    `From: ${senderName.trim() || 'Visitor'}`,
    '',
    message.trim() ||
      'Hi Joel, I explored your portfolio and would love to discuss a project or collaboration.',
  ].join('\n');

  const handleComposeSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (PROFILE.links.email) {
      const subject = encodeURIComponent(`[Portfolio Inquiry] ${topic}`);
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
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const socialChannels = [
    { key: 'github', label: 'GitHub', url: PROFILE.links.github, icon: Github },
    { key: 'linkedin', label: 'LinkedIn', url: PROFILE.links.linkedin, icon: Linkedin },
    { key: 'x', label: 'X (Twitter)', url: PROFILE.links.x, icon: MessageSquare },
    {
      key: 'youtube',
      label: 'YouTube · Tutorials & 3D',
      url: PROFILE.links.youtube,
      icon: Youtube,
    },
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
      <div className="pf-container" data-scroll-3d>
        <div className="pf-section-header">
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Contact &amp; Collaboration
            </div>
            <h2 id="contact-heading" className="pf-heading">
              Let&apos;s Build Something Useful
            </h2>
            <p className="pf-lead">
              Whether you are collaborating on a practical software product, exploring disciplined
              AI-assisted engineering workflows, organizing developer community sessions, or
              connecting over technical content, reach out through any verified channel below.
            </p>
          </div>
          <span className="pf-status-badge pf-status-badge--live">Open to Collaborate</span>
        </div>

        <div className="pf-contact-grid">
          <div className="pf-channel-grid" aria-label="Verified contact and social links">
            {PROFILE.links.email && (
              <a
                href={`mailto:${PROFILE.links.email}`}
                className="pf-channel-card pf-channel-card--primary"
              >
                <div>
                  <span className="pf-channel-label">Direct Email</span>
                  <span className="pf-channel-val">{PROFILE.links.email}</span>
                </div>
                <span className="pf-channel-icons" aria-hidden="true">
                  <Mail size={17} />
                  <ExternalLink size={14} />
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
                <div>
                  <span className="pf-channel-label">{label}</span>
                  <span className="pf-channel-val">{formatDisplayHost(url)}</span>
                </div>
                <span className="pf-channel-icons" aria-hidden="true">
                  <Icon size={17} />
                  <ExternalLink size={14} />
                </span>
              </a>
            ))}
          </div>

          <div className="pf-card">
            <h3 className="pf-project-title" style={{ fontSize: '1.22rem', marginBottom: '0.35rem' }}>
              Start a Conversation
            </h3>
            <p className="pf-sub-copy" style={{ marginBottom: '1.25rem' }}>
              Draft a quick collaboration brief to open directly in your email client or copy to
              your clipboard.
            </p>

            <form className="pf-form" onSubmit={handleComposeSubmit}>
              <div className="pf-field">
                <label htmlFor="pf-brief-name">Your Name</label>
                <input
                  id="pf-brief-name"
                  type="text"
                  className="pf-input"
                  placeholder="e.g. Sarah Nakato"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                />
              </div>

              <div className="pf-field">
                <label htmlFor="pf-brief-topic">Conversation Focus</label>
                <select
                  id="pf-brief-topic"
                  className="pf-select"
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

              <div className="pf-field">
                <label htmlFor="pf-brief-message">Project or Idea Outline</label>
                <textarea
                  id="pf-brief-message"
                  className="pf-textarea"
                  placeholder="Share what you are building or how we can work together..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="pf-btn-row">
                {PROFILE.links.email && (
                  <button type="submit" className="pf-btn-primary">
                    <Mail size={15} aria-hidden="true" />
                    <span>Open Email Draft</span>
                  </button>
                )}

                <button type="button" className="pf-btn-secondary" onClick={handleCopyBrief}>
                  {copied ? (
                    <>
                      <Check size={15} aria-hidden="true" />
                      <span>Brief Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={15} aria-hidden="true" />
                      <span>Copy Brief</span>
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
