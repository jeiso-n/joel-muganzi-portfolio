export type BadgeCategory =
  | 'Developer Programs'
  | 'Developer Communities & Events'
  | 'AI & Development Tools';

export type BadgeEcosystem = 'Microsoft / GitHub' | 'Google Developer Ecosystem';

export interface DeveloperBadge {
  id: string;
  order: number;
  name: string;
  category: BadgeCategory;
  ecosystem: BadgeEcosystem;
  earnedDate: string | null;
  dateNote: string;
  eventDetail?: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
  profileUrl: string | null;
}

export const GOOGLE_DEVELOPER_PROFILE_URL = 'https://me.developers.google.com/u/me';

export const BADGE_CATEGORIES: BadgeCategory[] = [
  'Developer Programs',
  'Developer Communities & Events',
  'AI & Development Tools',
];

/**
 * Verified developer achievements & community badges extracted directly from original screenshots.
 * Dates and wording strictly match visible screenshot evidence without inventing dates or benefits.
 */
export const DEVELOPER_BADGES: DeveloperBadge[] = [
  {
    id: 'microsoft-copilot-proficiency',
    order: 1,
    name: 'Microsoft Pro Badge — GitHub Copilot Proficiency',
    category: 'AI & Development Tools',
    ecosystem: 'Microsoft / GitHub',
    earnedDate: null,
    dateNote: 'GitHub Copilot proficiency verified · Date not listed',
    summary:
      'Microsoft Pro Badge recognizing verified GitHub Copilot proficiency in AI-assisted software development workflows.',
    imageUrl: './badges/microsoft-copilot-proficiency.png',
    imageAlt: 'Microsoft Pro Badge — GitHub Copilot Proficiency hexagonal emblem',
    profileUrl: null,
  },
  {
    id: 'google-developer-program',
    order: 2,
    name: 'Joined the Google Developer Program',
    category: 'Developer Programs',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'September 15, 2026',
    dateNote: 'Earned Sep 15, 2026',
    summary:
      'Google Developer Program membership badge marking entry into Google developer learning tracks, tools, and community updates.',
    imageUrl: './badges/google-developer-program.png',
    imageAlt: 'Joined the Google Developer Program circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'gdg-cloud-kampala',
    order: 3,
    name: 'GDG Cloud Kampala Member',
    category: 'Developer Communities & Events',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'September 15, 2026',
    dateNote: 'Earned Sep 15, 2026',
    summary:
      'Community membership badge for joining Google Developer Group (GDG) Cloud Kampala in Uganda.',
    imageUrl: './badges/gdg-cloud-kampala.png',
    imageAlt: 'GDG Cloud Kampala Member circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'gdg-discovery',
    order: 4,
    name: 'Google Developer Group Discovery',
    category: 'Developer Communities & Events',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'September 15, 2026',
    dateNote: 'Earned Sep 15, 2026',
    summary:
      'Badge recognizing discovery of and sign-up with a Google Developer Group community account.',
    imageUrl: './badges/gdg-discovery.png',
    imageAlt: 'Google Developer Group Discovery circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'gdg-member',
    order: 5,
    name: 'Google Developer Group Member',
    category: 'Developer Communities & Events',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'September 15, 2026',
    dateNote: 'Earned Sep 15, 2026',
    summary:
      'Community badge marking active membership in a local Google Developer Group chapter.',
    imageUrl: './badges/gdg-member.png',
    imageAlt: 'Google Developer Group Member circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'gdg-events',
    order: 6,
    name: 'GDG Events',
    category: 'Developer Communities & Events',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'October 31, 2026',
    dateNote: 'DevFest Kampala 2026 · Oct 31, 2026',
    eventDetail: 'DevFest Kampala 2026',
    summary:
      'Google Developer Group event participation badge displaying attendance at DevFest Kampala 2026 to connect with local developers.',
    imageUrl: './badges/gdg-events.png',
    imageAlt: 'GDG Events circular badge with event counter pill',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'devfest-2026',
    order: 7,
    name: 'DevFest 2026 Attendee',
    category: 'Developer Communities & Events',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'October 31, 2026',
    dateNote: 'Earned Oct 31, 2026',
    summary:
      'Separate event attendee badge recognizing participation in a DevFest 2026 community conference.',
    imageUrl: './badges/devfest-2026.png',
    imageAlt: 'DevFest 2026 Attendee circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'google-developer-premium',
    order: 8,
    name: 'Google Developer Program Premium Tier',
    category: 'Developer Programs',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'November 4, 2026',
    dateNote: 'Earned Nov 4, 2026',
    summary:
      'Google Developer Program Premium Tier badge as displayed on the Google Developer profile.',
    imageUrl: './badges/google-developer-premium.png',
    imageAlt: 'Google Developer Program Premium Tier circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'gemini-agent-ready',
    order: 9,
    name: 'Gemini Agent Ready',
    category: 'AI & Development Tools',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: null,
    dateNote: 'Earned date not visible',
    summary:
      'Badge from the Gemini Agent Ready (GEAR) program focused on learning structured agent-building workflows from prototyping toward reliable deployment.',
    imageUrl: './badges/gemini-agent-ready.png',
    imageAlt: 'Gemini Agent Ready circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'android-studio-user',
    order: 10,
    name: 'Android Studio User',
    category: 'AI & Development Tools',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'November 24, 2026',
    dateNote: 'Earned Nov 24, 2026',
    summary:
      'Google developer tool badge recognizing usage of Android Studio for mobile development workflows.',
    imageUrl: './badges/android-studio-user.png',
    imageAlt: 'Android Studio User circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
  {
    id: 'google-cloud-nvidia',
    order: 11,
    name: 'Google Cloud & NVIDIA Community Member',
    category: 'Developer Communities & Events',
    ecosystem: 'Google Developer Ecosystem',
    earnedDate: 'November 7, 2026',
    dateNote: 'Earned Nov 7, 2026',
    summary:
      'Community membership badge recognizing participation in the Google Cloud & NVIDIA developer community.',
    imageUrl: './badges/google-cloud-nvidia.png',
    imageAlt: 'Google Cloud and NVIDIA Community Member circular badge artwork',
    profileUrl: GOOGLE_DEVELOPER_PROFILE_URL,
  },
];
