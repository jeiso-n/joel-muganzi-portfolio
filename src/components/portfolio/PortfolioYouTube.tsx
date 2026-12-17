import { useState } from 'react';
import { ExternalLink, Play, Sparkles, X, Youtube } from 'lucide-react';
import {
  YOUTUBE_CATEGORIES,
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_SHOWCASE_VIDEOS,
  type YouTubeCategory,
  type YouTubeShowcaseVideo,
} from '../../data/youtube';

export function PortfolioYouTube() {
  const [selectedCategory, setSelectedCategory] = useState<YouTubeCategory>('All');
  const [playingId, setPlayingId] = useState<string | null>(null);

  const visibleVideos =
    selectedCategory === 'All'
      ? YOUTUBE_SHOWCASE_VIDEOS
      : YOUTUBE_SHOWCASE_VIDEOS.filter((video) => video.category === selectedCategory);

  const renderVideoCard = (video: YouTubeShowcaseVideo) => {
    const isPlaying = playingId === video.id;
    const isFeatured = Boolean(video.featured);

    return (
      <article
        key={video.id}
        className={`pf-yt-card ${isFeatured && selectedCategory === 'All' ? 'pf-yt-card--featured' : ''}`}
      >
        <div className="pf-yt-media">
          {isPlaying ? (
            <div className="pf-yt-embed-wrap">
              <iframe
                src={video.embedUrl}
                title={video.title}
                className="pf-yt-iframe"
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <div className="pf-yt-embed-bar">
                <span>Embedded via YouTube</span>
                <div className="pf-btn-row" style={{ gap: '0.6rem' }}>
                  <a
                    href={video.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'underline', fontWeight: 600 }}
                  >
                    Open on YouTube
                  </a>
                  <button
                    type="button"
                    className="pf-icon-btn"
                    style={{ height: 28, padding: '0 0.6rem', fontSize: '0.72rem' }}
                    onClick={() => setPlayingId(null)}
                    aria-label={`Close embedded player for ${video.title}`}
                  >
                    <X size={12} />
                    <span>Close</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="pf-yt-thumb-btn"
              onClick={() => setPlayingId(video.id)}
              aria-label={`Load embedded YouTube preview for ${video.title}`}
            >
              <img
                src={video.thumbnailUrl}
                alt={`YouTube thumbnail for ${video.title}`}
                className="pf-yt-thumb"
                loading="lazy"
              />
              <span className="pf-yt-play-chip" aria-hidden="true">
                <span className="pf-yt-play-disc">
                  <Play size={20} fill="currentColor" />
                </span>
                <span className="pf-yt-play-text">Click to Play</span>
              </span>
            </button>
          )}
        </div>

        <div className="pf-yt-body">
          <div className="pf-project-meta-row">
            {isFeatured && video.featuredNote ? (
              <span className="pf-featured-pill">
                <Sparkles size={12} aria-hidden="true" />
                <span>{video.featuredNote}</span>
              </span>
            ) : (
              <span className="pf-blueprint-kicker">{video.category}</span>
            )}
            {isFeatured && <span className="pf-blueprint-kicker">{video.category}</span>}
          </div>

          <h3 className="pf-yt-title">{video.title}</h3>
          <p className="pf-project-desc">{video.description}</p>

          <div className="pf-project-actions">
            <a
              href={video.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={isFeatured ? 'pf-btn-primary pf-btn-sm' : 'pf-btn-secondary pf-btn-sm'}
            >
              <Youtube size={14} aria-hidden="true" />
              <span>Watch on YouTube</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>

            {!isPlaying && (
              <button
                type="button"
                className="pf-btn-secondary pf-btn-sm"
                onClick={() => setPlayingId(video.id)}
              >
                <Play size={13} aria-hidden="true" />
                <span>Play Here</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="youtube" className="pf-section" aria-labelledby="youtube-heading">
      <div className="pf-container" data-scroll-3d>
        <div className="pf-section-header">
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Technical Content &amp; Tutorials
            </div>
            <h2 id="youtube-heading" className="pf-heading">
              YouTube &amp; Learning Lab
            </h2>
            <p className="pf-lead">
              Sharing practical videos across Blender 3D animation, cybersecurity awareness, Kali
              Linux fundamentals, and a beginner MySQL Workbench database tutorial series.
            </p>
          </div>

          {YOUTUBE_CHANNEL_URL && (
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-btn-primary pf-btn-sm"
            >
              <Youtube size={15} aria-hidden="true" />
              <span>Visit YouTube Channel</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
        </div>

        <div
          className="pf-tab-bar"
          role="tablist"
          aria-label="Filter YouTube videos by category"
        >
          {YOUTUBE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`pf-tab-btn ${selectedCategory === category ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedCategory(category);
                setPlayingId(null);
              }}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="pf-yt-grid">{visibleVideos.map(renderVideoCard)}</div>
      </div>
    </section>
  );
}
