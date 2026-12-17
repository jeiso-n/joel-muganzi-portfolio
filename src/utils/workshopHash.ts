import type { StationId, WorkstationCategory } from '../types/workshop';

export type EditorialSectionId =
  | 'home'
  | 'projects'
  | 'about'
  | 'skills'
  | 'achievements'
  | 'youtube'
  | 'contact';

export interface WorkshopHashTarget {
  station: StationId;
  editorialSection: EditorialSectionId;
  workstationCategory?: WorkstationCategory;
  focusAchievements?: boolean;
  open3D?: boolean;
}

const HASH_ROUTE_MAP: Record<string, WorkshopHashTarget> = {
  home: { station: 'overview', editorialSection: 'home' },
  overview: { station: 'overview', editorialSection: 'home' },
  workstation: {
    station: 'projects',
    editorialSection: 'projects',
    workstationCategory: 'software',
  },
  projects: {
    station: 'projects',
    editorialSection: 'projects',
    workstationCategory: 'software',
  },
  software: {
    station: 'projects',
    editorialSection: 'projects',
    workstationCategory: 'software',
  },
  websites: {
    station: 'projects',
    editorialSection: 'projects',
    workstationCategory: 'websites',
  },
  workflows: {
    station: 'projects',
    editorialSection: 'projects',
    workstationCategory: 'workflows',
  },
  'in-dev': {
    station: 'projects',
    editorialSection: 'projects',
    workstationCategory: 'in-development',
  },
  'in-development': {
    station: 'projects',
    editorialSection: 'projects',
    workstationCategory: 'in-development',
  },
  about: { station: 'about', editorialSection: 'about' },
  notebook: { station: 'about', editorialSection: 'about' },
  achievements: {
    station: 'about',
    editorialSection: 'achievements',
    focusAchievements: true,
  },
  experience: {
    station: 'about',
    editorialSection: 'achievements',
    focusAchievements: true,
  },
  badges: {
    station: 'about',
    editorialSection: 'achievements',
    focusAchievements: true,
  },
  skills: { station: 'tech', editorialSection: 'skills' },
  systems: { station: 'tech', editorialSection: 'skills' },
  tech: { station: 'tech', editorialSection: 'skills' },
  youtube: { station: 'youtube', editorialSection: 'youtube' },
  contact: { station: 'contact', editorialSection: 'contact' },
  comms: { station: 'contact', editorialSection: 'contact' },
  '3d-workshop': { station: 'overview', editorialSection: 'home', open3D: true },
  '3d': { station: 'overview', editorialSection: 'home', open3D: true },
};

/**
 * Parses a URL hash fragment (e.g. `#projects`, `#websites`, `#achievements`, `#3d-workshop`)
 * into a concrete editorial section and/or 3D Workshop station target.
 */
export function parseWorkshopHash(rawHash: string): WorkshopHashTarget | null {
  const normalized = rawHash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!normalized) return null;
  return HASH_ROUTE_MAP[normalized] ?? null;
}

/**
 * Serializes the active workshop station and sub-view into a clean, shareable URL hash.
 */
export function buildWorkshopHash(
  station: StationId,
  workstationCategory: WorkstationCategory = 'software',
  focusAchievements = false,
): string {
  if (station === 'overview') return '';
  if (station === 'projects') {
    if (workstationCategory === 'websites') return '#websites';
    if (workstationCategory === 'workflows') return '#workflows';
    if (workstationCategory === 'in-development') return '#in-dev';
    return '#workstation';
  }
  if (station === 'about') {
    return focusAchievements ? '#achievements' : '#about';
  }
  if (station === 'tech') return '#systems';
  if (station === 'youtube') return '#youtube';
  return '#contact';
}
