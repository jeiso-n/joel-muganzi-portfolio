import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  GitBranch,
  Globe,
  Hammer,
  Lock,
  Star,
  Workflow,
} from 'lucide-react';
import {
  CREATIVE_WORKFLOWS,
  IN_DEVELOPMENT_PROJECTS,
  WEBSITE_SHOWCASE,
} from '../../data/expandedWork';
import { PROJECTS } from '../../data/portfolio';
import type { ProjectKey, ProjectRecord, ProjectStatus, WorkstationCategory } from '../../types/workshop';

interface PortfolioProjectsProps {
  activeCategory: WorkstationCategory;
  highlightedProjectId: ProjectKey | null;
  onSelectCategory: (category: WorkstationCategory) => void;
}

const CATEGORY_TABS: {
  id: WorkstationCategory;
  label: string;
  count: number;
  icon: typeof Cpu;
}[] = [
  { id: 'software', label: 'Featured Software', count: PROJECTS.length, icon: Cpu },
  { id: 'websites', label: 'Websites', count: WEBSITE_SHOWCASE.length, icon: Globe },
  { id: 'workflows', label: 'Workflows', count: CREATIVE_WORKFLOWS.length, icon: Workflow },
  { id: 'in-development', label: 'In Development', count: IN_DEVELOPMENT_PROJECTS.length, icon: Hammer },
];

function getStatusBadgeClass(status: ProjectStatus): string {
  if (status === 'Live Product') return 'pf-status-badge pf-status-badge--live';
  if (status === 'Desktop MVP' || status === 'Active Development') {
    return 'pf-status-badge pf-status-badge--active';
  }
  return 'pf-status-badge pf-status-badge--muted';
}

export function PortfolioProjects({
  activeCategory,
  highlightedProjectId,
  onSelectCategory,
}: PortfolioProjectsProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderSoftwareCard = (project: ProjectRecord, index: number) => {
    const isFeatured = index === 0 && Boolean(project.featuredBadge);
    const isExpanded = Boolean(expandedIds[project.id]);
    const isHighlighted = highlightedProjectId === project.id;

    return (
      <article
        key={project.id}
        id={`project-${project.id}`}
        className={`pf-project-card ${isFeatured ? 'pf-project-card--featured' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
        aria-label={`${project.name} project showcase`}
      >
        <div className="pf-project-media">
          {project.previewImageUrl ? (
            <>
              <img
                src={project.previewImageUrl}
                alt={project.previewImageAlt ?? `${project.name} preview`}
                loading={isFeatured ? 'eager' : 'lazy'}
              />
              <span className="pf-project-index-chip">PROJECT {project.index}</span>
            </>
          ) : (
            <div className="pf-blueprint-preview" aria-label={`${project.name} verified system overview`}>
              <div className="pf-blueprint-top">
                <span className="pf-blueprint-kicker">PROJECT {project.index} · ARCHITECTURE</span>
                <span className="pf-blueprint-kicker">{project.status}</span>
              </div>

              <div className="pf-blueprint-facts">
                {project.screenTheme.facts.map((fact) => (
                  <div key={fact.label} className="pf-blueprint-fact">
                    <span className="pf-blueprint-fact-label">{fact.label}</span>
                    <span className="pf-blueprint-fact-val">{fact.value}</span>
                  </div>
                ))}
              </div>

              <div className="pf-blueprint-modules">
                {project.screenTheme.modules.map((mod) => (
                  <div key={mod} className="pf-blueprint-mod">
                    {mod}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pf-project-body">
          <div className="pf-project-meta-row">
            {project.featuredBadge ? (
              <span className="pf-featured-pill">
                <Star size={12} aria-hidden="true" />
                <span>{project.featuredBadge}</span>
              </span>
            ) : (
              <span className="pf-blueprint-kicker">{project.index} · {project.category}</span>
            )}
            <span className={getStatusBadgeClass(project.status)}>{project.status}</span>
          </div>

          <div>
            <h3 className="pf-project-title">{project.name}</h3>
            {project.featuredBadge && <p className="pf-project-category">{project.category}</p>}
          </div>

          <p className="pf-project-desc">{project.description}</p>

          <div className="pf-tag-list" aria-label={`${project.name} technologies`}>
            {project.technologies.map((tech) => (
              <span key={tech} className="pf-tag">
                {tech}
              </span>
            ))}
          </div>

          <div className="pf-project-details">
            <button
              type="button"
              className="pf-details-toggle"
              aria-expanded={isExpanded}
              onClick={() => toggleExpand(project.id)}
            >
              <span>{isExpanded ? 'Hide technical details' : 'Problem solved & verified scope'}</span>
              {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {isExpanded && (
              <div className="pf-details-panel">
                <div>
                  <h4 className="pf-details-label">Problem Being Solved</h4>
                  <p className="pf-sub-copy">{project.problemSolved}</p>
                </div>
                <div>
                  <h4 className="pf-details-label">Verified Implementation</h4>
                  <ul className="pf-bullet-list">
                    {project.architectureHighlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="pf-project-actions">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pf-btn-primary pf-btn-sm"
              >
                <Globe size={14} aria-hidden="true" />
                <span>Explore Live Project</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}

            {project.repository.url ? (
              <a
                href={project.repository.url}
                target="_blank"
                rel="noopener noreferrer"
                className={project.liveDemoUrl ? 'pf-btn-secondary pf-btn-sm' : 'pf-btn-primary pf-btn-sm'}
              >
                <GitBranch size={14} aria-hidden="true" />
                <span>View Source Code</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            ) : (
              <span className="pf-private-note">
                <Lock size={13} aria-hidden="true" />
                <span>{project.repository.label}</span>
              </span>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="projects" className="pf-section" aria-labelledby="projects-heading">
      <div className="pf-container" data-scroll-3d>
        <div className="pf-section-header">
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Selected Work
            </div>
            <h2 id="projects-heading" className="pf-heading">
              Projects &amp; Product Builds
            </h2>
            <p className="pf-lead">
              Software applications, live websites, creative production workflows, and active
              builds—presented honestly with verified implementation scope and working links.
            </p>
          </div>

          <div
            className="pf-tab-bar"
            role="tablist"
            aria-label="Filter projects by work category"
          >
            {CATEGORY_TABS.map(({ id, label, count, icon: Icon }) => {
              const isSelected = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`pf-tab-btn ${isSelected ? 'is-active' : ''}`}
                  onClick={() => onSelectCategory(id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{label}</span>
                  <span className="pf-tab-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* A. Featured Software Projects — Exact 5-Project Priority Order Preserved */}
        {activeCategory === 'software' && (
          <div className="pf-projects-grid" role="tabpanel" aria-label="Featured Software Projects">
            {PROJECTS.map((project, index) => renderSoftwareCard(project, index))}
          </div>
        )}

        {/* B. Websites & Digital Experiences */}
        {activeCategory === 'websites' && (
          <div className="pf-websites-grid" role="tabpanel" aria-label="Websites and Digital Experiences">
            {WEBSITE_SHOWCASE.map((site) => (
              <article key={site.id} className="pf-project-card" aria-label={site.name}>
                <div className="pf-project-media">
                  <img
                    src={site.previewImageUrl}
                    alt={site.previewImageAlt}
                    loading="lazy"
                  />
                  <span className="pf-project-index-chip">WEB {site.index}</span>
                </div>

                <div className="pf-project-body">
                  <div className="pf-project-meta-row">
                    <span className="pf-blueprint-kicker">{site.category}</span>
                    <span className="pf-status-badge pf-status-badge--live">Live Website</span>
                  </div>

                  <h3 className="pf-project-title">{site.name}</h3>
                  <p className="pf-project-desc">{site.description}</p>

                  <ul className="pf-bullet-list">
                    {site.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <div className="pf-project-actions">
                    <a
                      href={site.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pf-btn-primary pf-btn-sm"
                    >
                      <Globe size={14} aria-hidden="true" />
                      <span>Visit Website</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>

                    {site.repositoryUrl && (
                      <a
                        href={site.repositoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pf-btn-secondary pf-btn-sm"
                      >
                        <GitBranch size={14} aria-hidden="true" />
                        <span>View Source Code</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* C. Creative Production Workflows */}
        {activeCategory === 'workflows' && (
          <div role="tabpanel" aria-label="Creative Production Workflows">
            {CREATIVE_WORKFLOWS.map((workflow) => (
              <article key={workflow.id} className="pf-card" aria-label={workflow.name}>
                <div className="pf-hero-grid" style={{ gap: '2rem', alignItems: 'center' }}>
                  <div>
                    <div className="pf-project-meta-row" style={{ marginBottom: '0.9rem' }}>
                      <span className="pf-featured-pill">
                        <Workflow size={12} aria-hidden="true" />
                        <span>{workflow.badge}</span>
                      </span>
                      <span className="pf-status-badge pf-status-badge--active">
                        Reference Workflow
                      </span>
                    </div>

                    <h3 className="pf-project-title" style={{ fontSize: '1.75rem' }}>
                      {workflow.name}
                    </h3>
                    <p className="pf-project-desc" style={{ marginTop: '0.75rem' }}>
                      {workflow.summary}
                    </p>
                    <p
                      className="pf-sub-copy"
                      style={{ marginTop: '0.65rem', color: 'var(--ink-primary)', fontWeight: 500 }}
                    >
                      {workflow.clarification}
                    </p>

                    <div className="pf-tag-list" style={{ marginTop: '1.1rem' }}>
                      {workflow.tools.map((tool) => (
                        <span key={tool} className="pf-tag">
                          {tool}
                        </span>
                      ))}
                    </div>

                    <div className="pf-project-actions" style={{ marginTop: '1.35rem' }}>
                      <a
                        href={workflow.repositoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pf-btn-primary pf-btn-sm"
                      >
                        <GitBranch size={14} aria-hidden="true" />
                        <span>View Workflow Repository</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  {workflow.previewImageUrl && (
                    <figure style={{ margin: 0 }}>
                      <div
                        className="pf-project-media"
                        style={{
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <img
                          src={workflow.previewImageUrl}
                          alt={workflow.previewImageAlt ?? workflow.name}
                        />
                      </div>
                      {workflow.previewCaption && (
                        <figcaption
                          style={{
                            marginTop: '0.55rem',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {workflow.previewCaption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                </div>

                <div style={{ marginTop: '1.85rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <h4 className="pf-details-label">5-Stage Production Pipeline</h4>
                  <div className="pf-pipeline-grid">
                    {workflow.stages.map((stage) => (
                      <div key={stage.step} className="pf-pipeline-step">
                        <span className="pf-step-num">{stage.step}</span>
                        <span className="pf-step-title">{stage.title}</span>
                        <p className="pf-step-detail">{stage.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <h4 className="pf-details-label">Verified Progress &amp; Experimental Status</h4>
                  <ul className="pf-bullet-list">
                    {workflow.verifiedProgress.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="pf-sub-copy" style={{ marginTop: '0.65rem' }}>
                    {workflow.experimentalNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* D. Currently In Development */}
        {activeCategory === 'in-development' && (
          <div role="tabpanel" aria-label="Currently In Development">
            {IN_DEVELOPMENT_PROJECTS.map((item) => (
              <article
                key={item.id}
                className="pf-project-card pf-project-card--featured"
                aria-label={item.name}
              >
                <div className="pf-project-media">
                  <div className="pf-blueprint-preview">
                    <div className="pf-blueprint-top">
                      <span className="pf-blueprint-kicker">CURRENTLY IN DEVELOPMENT</span>
                      <span className="pf-blueprint-kicker">{item.statusLabel}</span>
                    </div>

                    <div className="pf-blueprint-facts">
                      {item.monitorPayload.facts.map((fact) => (
                        <div key={fact.label} className="pf-blueprint-fact">
                          <span className="pf-blueprint-fact-label">{fact.label}</span>
                          <span className="pf-blueprint-fact-val">{fact.value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pf-blueprint-modules">
                      {item.monitorPayload.modules.map((mod) => (
                        <div key={mod} className="pf-blueprint-mod">
                          {mod}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pf-project-body">
                  <div className="pf-project-meta-row">
                    <span className="pf-blueprint-kicker">{item.category}</span>
                    <span className="pf-status-badge pf-status-badge--active">
                      {item.statusLabel}
                    </span>
                  </div>

                  <h3 className="pf-project-title">{item.name}</h3>
                  <p className="pf-project-desc">{item.description}</p>

                  <div>
                    <h4 className="pf-details-label">Verified Engineering Progress</h4>
                    <ul className="pf-bullet-list">
                      {item.currentProgress.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="pf-sub-copy">{item.upcomingScope}</p>

                  <div className="pf-tag-list">
                    {item.technologies.map((tech) => (
                      <span key={tech} className="pf-tag">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="pf-project-actions">
                    <a
                      href={item.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pf-btn-primary pf-btn-sm"
                    >
                      <GitBranch size={14} aria-hidden="true" />
                      <span>View GitHub Repository</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
