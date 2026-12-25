import type { StationId, WorkstationCategory } from '../types/workshop';

export interface WorkshopHashTarget {
  station: StationId;
  workstationCategory?: WorkstationCategory;
  focusAchievements?: boolean;
}

const HASH_ROUTE_MAP: Record<string, WorkshopHashTarget> = {
  home: { station: 'overview' },
  overview: { station: 'overview' },
  '3d-workshop': { station: 'overview' },
  '3d': { station: 'overview' },
  workstation: { station: 'projects', workstationCategory: 'software' },
  projects: { station: 'projects', workstationCategory: 'software' },
  software: { station: 'projects', workstationCategory: 'software' },
  websites: { station: 'projects', workstationCategory: 'websites' },
  workflows: { station: 'projects', workstationCategory: 'workflows' },
  'in-dev': { station: 'projects', workstationCategory: 'in-development' },
  'in-development': { station: 'projects', workstationCategory: 'in-development' },
  about: { station: 'about' },
  notebook: { station: 'about' },
  achievements: { station: 'about', focusAchievements: true },
  experience: { station: 'about', focusAchievements: true },
  badges: { station: 'about', focusAchievements: true },
  skills: { station: 'tech' },
  systems: { station: 'tech' },
  tech: { station: 'tech' },
  youtube: { station: 'youtube' },
  contact: { station: 'contact' },
  comms: { station: 'contact' },
};

/**
 * Parses a URL hash fragment (e.g. `#workstation`, `#websites`, `#achievements`)
 * into a concrete 3D Digital Workshop station target.
 */
export function parseWorkshopHash(rawHash: string): WorkshopHashTarget | null {
  const normalized = rawHash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!normalized) return null;
  return HASH_ROUTE_MAP[normalized] ?? null;
}

/**
 * Serializes the active 3D workshop station and sub-view into a clean, shareable URL hash.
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
