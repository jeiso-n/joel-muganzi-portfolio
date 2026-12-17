import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AI_ENGINEERING_PILLARS, PROJECTS, TECHNOLOGIES } from '../../data/portfolio';
import type { ProjectKey, TechCategory } from '../../types/workshop';

interface PortfolioSkillsProps {
  onOpenProject: (projectId: ProjectKey) => void;
}

const TECH_GROUPS: Exclude<TechCategory, 'All'>[] = [
  'Languages',
  'Frontend & 3D',
  'Backend & Data',
  'Media, Testing & Tooling',
];

const FILTER_TABS: TechCategory[] = ['All', ...TECH_GROUPS];

const PROJECT_NAME_MAP: Record<ProjectKey, string> = PROJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item.name;
    return acc;
  },
  {} as Record<ProjectKey, string>,
);

export function PortfolioSkills({ onOpenProject }: PortfolioSkillsProps) {
  const [selectedPillarId, setSelectedPillarId] = useState(AI_ENGINEERING_PILLARS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<TechCategory>('All');

  const activePillar =
    AI_ENGINEERING_PILLARS.find((p) => p.id === selectedPillarId) ?? AI_ENGINEERING_PILLARS[0];

  const visibleGroups =
    selectedCategory === 'All' ? TECH_GROUPS : [selectedCategory];

  return (
    <section id="skills" className="pf-section" aria-labelledby="skills-heading">
      <div className="pf-container" data-scroll-3d>
        <div className="pf-section-header">
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Skills &amp; Engineering Practice
            </div>
            <h2 id="skills-heading" className="pf-heading">
              AI-Powered Workflows &amp; Verified Stack
            </h2>
            <p className="pf-lead">
              A disciplined approach to building with AI tools alongside the languages, frameworks,
              databases, and testing tools verified across my real repositories.
            </p>
          </div>
        </div>

        {/* AI-Powered Engineering Framework */}
        <div className="pf-ai-panel">
          <div className="pf-project-meta-row">
            <div>
              <div className="pf-kicker" style={{ marginBottom: '0.35rem' }}>
                <ShieldCheck size={14} aria-hidden="true" />
                AI-Powered Engineering
              </div>
              <h3 className="pf-project-title" style={{ fontSize: '1.5rem' }}>
                Building With AI. Engineering With Discipline.
              </h3>
            </div>
            <span className="pf-status-badge pf-status-badge--live">Core Focus</span>
          </div>

          <p className="pf-lead" style={{ fontSize: '0.96rem', marginTop: '0.65rem' }}>
            Moving beyond casually prompting AI for code snippets—exploring how AI agents assist
            real-world software delivery with explicit boundaries, human oversight, automated
            verification, and ongoing cybersecurity fundamentals learning.
          </p>

          <div className="pf-ai-layout">
            <div
              className="pf-pillar-list"
              role="tablist"
              aria-label="AI engineering workflow pillars"
            >
              {AI_ENGINEERING_PILLARS.map((pillar) => {
                const isSelected = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`pf-pillar-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSelectedPillarId(pillar.id)}
                  >
                    <span className="pf-pillar-num">{pillar.code}</span>
                    <span>{pillar.title}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="pf-pillar-detail"
              role="tabpanel"
              aria-label={activePillar.title}
            >
              <span className="pf-details-label" style={{ marginBottom: 0 }}>
                Pillar {activePillar.code}
              </span>
              <h4 className="pf-project-title" style={{ fontSize: '1.25rem' }}>
                {activePillar.title}
              </h4>
              <p className="pf-project-desc">{activePillar.summary}</p>
              <ul className="pf-bullet-list">
                {activePillar.focusPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Categorized Technologies (Zero Progress Bars) */}
        <div className="pf-section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h3 className="pf-project-title" style={{ fontSize: '1.45rem' }}>
              Verified Technologies
            </h3>
            <p className="pf-sub-copy" style={{ marginTop: '0.25rem' }}>
              Select any project tag to jump straight to that build in the Projects showcase.
            </p>
          </div>

          <div
            className="pf-tab-bar"
            role="tablist"
            aria-label="Filter technologies by category"
          >
            {FILTER_TABS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`pf-tab-btn ${selectedCategory === cat ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="pf-skills-categories">
          {visibleGroups.map((group) => {
            const items = TECHNOLOGIES.filter((tech) => tech.category === group);
            return (
              <div key={group} className="pf-skill-cat-card">
                <div className="pf-skill-cat-head">
                  <h4 className="pf-skill-cat-title">{group}</h4>
                  <span className="pf-tab-count">{items.length}</span>
                </div>

                <div className="pf-skill-items">
                  {items.map((tech) => (
                    <div key={tech.id} className="pf-skill-item">
                      <div className="pf-skill-item-top">
                        <span className="pf-skill-name">{tech.name}</span>
                        <div className="pf-tag-list">
                          {tech.projects.map((projectId) => (
                            <button
                              key={projectId}
                              type="button"
                              className="pf-skill-proj-link"
                              onClick={() => onOpenProject(projectId)}
                            >
                              {PROJECT_NAME_MAP[projectId]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="pf-skill-role">{tech.role}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
