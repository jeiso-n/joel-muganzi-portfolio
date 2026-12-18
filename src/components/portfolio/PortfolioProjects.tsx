import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderKanban,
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
  type WebsiteShowcaseItem,
} from '../../data/expandedWork';
import { PROJECTS } from '../../data/portfolio';
import type { ProjectKey, ProjectRecord, ProjectStatus, WorkstationCategory } from '../../types/workshop';

interface PortfolioProjectsProps {
  activeCategory: WorkstationCategory;
  highlightedProjectId: ProjectKey | null;
  onSelectCategory: (category: WorkstationCategory) => void;
}

type UnifiedProjectsTab = 'all' | 'workflows' | 'in-development';

const TOTAL_MAIN_PROJECTS = WEBSITE_SHOWCASE.length + PROJECTS.length;

const CATEGORY_TABS: {
  id: UnifiedProjectsTab;
  label: string;
  count: number;
  icon: typeof FolderKanban;
  mappedCategory: WorkstationCategory;
}[] = [
  {
    id: 'all',
    label: 'Projects',
    count: TOTAL_MAIN_PROJECTS,
    icon: FolderKanban,
    mappedCategory: 'software',
  },
  {
    id: 'workflows',
    label: 'Workflows',
    count: CREATIVE_WORKFLOWS.length,
    icon: Workflow,
    mappedCategory: 'workflows',
  },
  {
    id: 'in-development',
    label: 'In Dev',
    count: IN_DEVELOPMENT_PROJECTS.length,
    icon: Hammer,
    mappedCategory: 'in-development',
  },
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

  // Websites and Software live together in the unified "Projects" tab
  const currentTab: UnifiedProjectsTab =
    activeCategory === 'workflows'
      ? 'workflows'
      : activeCategory === 'in-development'
        ? 'in-development'
        : 'all';

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Ordered strictly: Websites first -> Software with screenshots -> Software without screenshots last
  const softwareWithPreviews = PROJECTS.filter((p) => Boolean(p.previewImageUrl));
  const softwareWithoutPreviews = PROJECTS.filter((p) => !p.previewImageUrl);

  const renderWebsiteCard = (site: WebsiteShowcaseItem, orderNum: number) => (
    <article
      key={site.id}
      id={`project-${site.id}`}
      data-scroll-3d
      className="pf-project-card"
      aria-label={`${site.name} website project`}
    >
      <div className="pf-project-media">
        <img
          src={site.previewImageUrl}
          alt={site.previewImageAlt}
          loading={orderNum <= 2 ? 'eager' : 'lazy'}
        />
        <span className="pf-project-index-chip">{String(orderNum).padStart(2, '0')}</span>
      </div>

      <div className="pf-project-body">
        <div className="pf-project-meta-row">
          <span className="pf-blueprint-kicker">Website · {site.category}</span>
          <span className="pf-status-badge pf-status-badge--live">Live Website</span>
        </div>

        <h3 className="pf-project-title">{site.name}</h3>
        <p className="pf-project-desc">{site.monitorPayload.tagline}</p>

        <div className="pf-project-actions">
          <a
            href={site.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pf-btn-primary pf-btn-sm"
          >
            <Globe size={14} aria-hidden="true" />
            <span>Visit Site</span>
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
              <span>Source</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );

  const renderSoftwareCard = (project: ProjectRecord, orderNum: number) => {
    const isExpanded = Boolean(expandedIds[project.id]);
    const isHighlighted = highlightedProjectId === project.id;
    const previewTags = isExpanded ? project.technologies : project.technologies.slice(0, 5);
    const hiddenTagCount = project.technologies.length - previewTags.length;
    const hasScreenshot = Boolean(project.previewImageUrl);
    const displayNum = String(orderNum).padStart(2, '0');

    return (
      <article
        key={project.id}
        id={`project-${project.id}`}
        data-scroll-3d
        className={`pf-project-card ${isHighlighted ? 'is-highlighted' : ''}`}
        aria-label={`${project.name} project showcase`}
      >
        {hasScreenshot ? (
          <div className="pf-project-media">
            <img
              src={project.previewImageUrl}
              alt={project.previewImageAlt ?? `${project.name} preview`}
              loading="lazy"
            />
            <span className="pf-project-index-chip">{displayNum}</span>
          </div>
        ) : (
          <div className="pf-project-media pf-project-media--compact">
            <div className="pf-blueprint-preview" aria-label={`${project.name} architecture summary`}>
              <div className="pf-blueprint-top">
                <span className="pf-blueprint-kicker">PROJECT {displayNum}</span>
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
            </div>
          </div>
        )}

        <div className="pf-project-body">
          <div className="pf-project-meta-row">
            {project.featuredBadge ? (
              <span className="pf-featured-pill">
                <Star size={12} aria-hidden="true" />
                <span>{project.featuredBadge}</span>
              </span>
            ) : (
              <span className="pf-blueprint-kicker">{displayNum} · {project.category}</span>
            )}
            <span className={getStatusBadgeClass(project.status)}>{project.status}</span>
          </div>

          <h3 className="pf-project-title">{project.name}</h3>
          <p className="pf-project-desc">{project.tagline}</p>

          <div className="pf-tag-list" aria-label={`${project.name} technologies`}>
            {previewTags.map((tech) => (
              <span key={tech} className="pf-tag">
                {tech}
              </span>
            ))}
            {hiddenTagCount > 0 && <span className="pf-tag">+{hiddenTagCount}</span>}
          </div>

          <div className="pf-project-details">
            <button
              type="button"
              className="pf-details-toggle"
              aria-expanded={isExpanded}
              onClick={() => toggleExpand(project.id)}
            >
              <span>{isExpanded ? 'Hide details' : 'Read architecture & scope'}</span>
              {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {isExpanded && (
              <div className="pf-details-panel">
                <p className="pf-sub-copy">{project.problemSolved}</p>
                <ul className="pf-bullet-list">
                  {project.architectureHighlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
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
                <span>Live Demo</span>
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
                <span>Source Code</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            ) : (
              <span className="pf-private-note">
                <Lock size={13} aria-hidden="true" />
                <span>Private Repo</span>
              </span>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="projects" className="pf-section" aria-labelledby="projects-heading">
      <div className="pf-container">
        <div className="pf-section-header" data-scroll-3d>
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Selected Work
            </div>
            <h2 id="projects-heading" className="pf-heading">
              Projects
            </h2>
          </div>

          <div
            className="pf-tab-bar"
            role="tablist"
            aria-label="Filter projects by work category"
          >
            {CATEGORY_TABS.map(({ id, label, count, icon: Icon, mappedCategory }) => {
              const isSelected = currentTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`pf-tab-btn ${isSelected ? 'is-active' : ''}`}
                  onClick={() => onSelectCategory(mappedCategory)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{label}</span>
                  <span className="pf-tab-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Projects Grid: Websites First -> Live App With Screenshot -> Non-Screenshot Projects Last */}
        {currentTab === 'all' && (
          <div className="pf-projects-grid" role="tabpanel" aria-label="Unified Projects Showcase">
            {WEBSITE_SHOWCASE.map((site, i) => renderWebsiteCard(site, i + 1))}
            {softwareWithPreviews.map((project, i) =>
              renderSoftwareCard(project, WEBSITE_SHOWCASE.length + i + 1),
            )}
            {softwareWithoutPreviews.map((project, i) =>
              renderSoftwareCard(
                project,
                WEBSITE_SHOWCASE.length + softwareWithPreviews.length + i + 1,
              ),
            )}
          </div>
        )}

        {/* Creative Production Workflows */}
        {currentTab === 'workflows' && (
          <div role="tabpanel" aria-label="Creative Production Workflows">
            {CREATIVE_WORKFLOWS.map((workflow) => (
              <article key={workflow.id} data-scroll-3d className="pf-card" aria-label={workflow.name}>
                <div className="pf-hero-grid" style={{ gap: '1.5rem', alignItems: 'center' }}>
                  <div>
                    <div className="pf-project-meta-row" style={{ marginBottom: '0.75rem' }}>
                      <span className="pf-featured-pill">
                        <Workflow size={12} aria-hidden="true" />
                        <span>{workflow.badge}</span>
                      </span>
                    </div>

                    <h3 className="pf-project-title">{workflow.name}</h3>
                    <p className="pf-project-desc" style={{ marginTop: '0.5rem' }}>
                      {workflow.monitorPayload.tagline} {workflow.clarification}
                    </p>

                    <div className="pf-tag-list" style={{ marginTop: '0.9rem' }}>
                      {workflow.tools.map((tool) => (
                        <span key={tool} className="pf-tag">
                          {tool}
                        </span>
                      ))}
                    </div>

                    <div className="pf-project-actions" style={{ marginTop: '1.1rem' }}>
                      <a
                        href={workflow.repositoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pf-btn-primary pf-btn-sm"
                      >
                        <GitBranch size={14} aria-hidden="true" />
                        <span>Workflow Repo</span>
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
                    </figure>
                  )}
                </div>

                <div className="pf-pipeline-grid">
                  {workflow.stages.map((stage) => (
                    <div key={stage.step} className="pf-pipeline-step">
                      <span className="pf-step-num">{stage.step}</span>
                      <span className="pf-step-title">{stage.title}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Currently In Development */}
        {currentTab === 'in-development' && (
          <div role="tabpanel" aria-label="Currently In Development">
            {IN_DEVELOPMENT_PROJECTS.map((item) => (
              <article
                key={item.id}
                data-scroll-3d
                className="pf-project-card pf-project-card--featured"
                aria-label={item.name}
              >
                <div className="pf-project-media">
                  <div className="pf-blueprint-preview">
                    <div className="pf-blueprint-top">
                      <span className="pf-blueprint-kicker">IN DEVELOPMENT</span>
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
                  <p className="pf-project-desc">{item.monitorPayload.tagline}</p>

                  <div className="pf-tag-list">
                    {item.technologies.slice(0, 6).map((tech) => (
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
                      <span>GitHub Repo</span>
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
