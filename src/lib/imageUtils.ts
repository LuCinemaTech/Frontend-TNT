import { Race } from '@/types/characterForge';

// Races that share backgrounds with their linked races
const sharedBackgrounds: Record<string, string> = {
  // Add races here that should share another race's background
};

/**
 * Generate background image path based on race name
 */
export function getRaceBackgroundImage(race: Race | null): string {
  if (!race) return '/images/backgrounds/character-forge-bg.png';
  let raceName = race.name.toLowerCase().replace(/\s+/g, '-');
  
  // Check if this race shares a background with another race
  if (sharedBackgrounds[raceName]) {
    raceName = sharedBackgrounds[raceName];
  }
  
  return `/images/backgrounds/${raceName}-race-bg.png`;
}

// Races that share profile pictures with their linked races  
const sharedProfilePictures: Record<string, string> = {
  // Add races here that should share another race's profile picture
};

/**
 * Generate race profile picture path
 */
export function getRaceProfileImage(raceName: string): string {
  let formattedName = raceName.toLowerCase().replace(/\s+/g, '-');
  
  // Check if this race shares a profile picture with another race
  if (sharedProfilePictures[formattedName]) {
    formattedName = sharedProfilePictures[formattedName];
  }
  
  return `/images/races/${formattedName}-race-pfp.png`;
}

/**
 * Format race name for use in file paths
 */
export function formatRaceNameForPath(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}
