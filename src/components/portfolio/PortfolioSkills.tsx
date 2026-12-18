import { useState } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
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

const PROJECT_NAME_MAP: Record<ProjectKey, string> = PROJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item.name;
    return acc;
  },
  {} as Record<ProjectKey, string>,
);

export function PortfolioSkills({ onOpenProject }: PortfolioSkillsProps) {
  const [selectedPillarId, setSelectedPillarId] = useState(AI_ENGINEERING_PILLARS[0].id);
  const [selectedTechId, setSelectedTechId] = useState<string | null>(null);

  const activePillar =
    AI_ENGINEERING_PILLARS.find((p) => p.id === selectedPillarId) ?? AI_ENGINEERING_PILLARS[0];
  const activeTech = selectedTechId
    ? TECHNOLOGIES.find((t) => t.id === selectedTechId) ?? null
    : null;

  return (
    <section id="skills" className="pf-section" aria-labelledby="skills-heading">
      <div className="pf-container">
        <div className="pf-section-header" data-scroll-3d>
          <div>
            <div className="pf-kicker">
              <span className="pf-kicker-dot" aria-hidden="true" />
              Skills &amp; AI Practice
            </div>
            <h2 id="skills-heading" className="pf-heading">
              Stack &amp; AI Workflow
            </h2>
          </div>
        </div>

        {/* Compact Interactive AI-Powered Engineering Bar */}
        <div className="pf-ai-panel" data-scroll-3d>
          <div className="pf-project-meta-row" style={{ marginBottom: '0.85rem' }}>
            <h3 className="pf-project-title" style={{ fontSize: '1.25rem' }}>
              <ShieldCheck size={16} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              Building With AI. Engineering With Discipline.
            </h3>
            <span className="pf-status-badge pf-status-badge--live">Core Focus</span>
          </div>

          <div
            className="pf-pillar-pills"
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
                  className={`pf-pillar-pill ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setSelectedPillarId(pillar.id)}
                >
                  <span>{pillar.code}</span>
                  <span>{pillar.title}</span>
                </button>
              );
            })}
          </div>

          <div className="pf-pillar-detail" role="tabpanel" aria-label={activePillar.title}>
            <p className="pf-project-desc" style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>
              {activePillar.summary}
            </p>
            <div className="pf-tag-list">
              {activePillar.focusPoints.map((point) => (
                <span key={point} className="pf-tag">
                  {point}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Compact Categorized Tech Chips — Tap Any Skill to See Where It Was Used */}
        <div className="pf-skills-categories">
          {TECH_GROUPS.map((group) => {
            const items = TECHNOLOGIES.filter((tech) => tech.category === group);
            return (
              <div key={group} className="pf-skill-cat-card" data-scroll-3d>
                <div className="pf-skill-cat-head">
                  <h3 className="pf-skill-cat-title">{group}</h3>
                  <span className="pf-tab-count">{items.length}</span>
                </div>

                <div className="pf-skill-chip-cloud">
                  {items.map((tech) => {
                    const isPicked = activeTech?.id === tech.id;
                    return (
                      <button
                        key={tech.id}
                        type="button"
                        className={`pf-skill-chip ${isPicked ? 'is-active' : ''}`}
                        aria-pressed={isPicked}
                        onClick={() =>
                          setSelectedTechId((prev) => (prev === tech.id ? null : tech.id))
                        }
                      >
                        {tech.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {activeTech && (
          <div className="pf-skill-inspector" role="status" aria-live="polite">
            <div>
              <strong>{activeTech.name}</strong> — {activeTech.role}
            </div>
            <div className="pf-tag-list">
              {activeTech.projects.map((projectId) => (
                <button
                  key={projectId}
                  type="button"
                  className="pf-btn-secondary pf-btn-sm"
                  onClick={() => onOpenProject(projectId)}
                >
                  <span>{PROJECT_NAME_MAP[projectId]}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
