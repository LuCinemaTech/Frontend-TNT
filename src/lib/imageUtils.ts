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
 * Generate race layer image path (overlay that floats above the card)
 * @param layerNum - Layer number (0, 1, 2, or 3)
 */
export function getRaceLayerImage(raceName: string, layerNum: number = 1): string {
  let formattedName = raceName.toLowerCase().replace(/\s+/g, '-');
  
  // Check if this race shares a profile picture with another race
  if (sharedProfilePictures[formattedName]) {
    formattedName = sharedProfilePictures[formattedName];
  }
  
  return `/images/races/${formattedName}/race/${formattedName}-race-layer${layerNum}-pfp.png`;
}

/**
 * Generate cantrip layer image path (overlay that floats above the card)
 * @param cantripName - The name of the cantrip
 * @param layerNum - Layer number (0, 1, 2, or 3)
 */
export function getCantripLayerImage(cantripName: string, layerNum: number = 1): string {
  const formattedName = cantripName.toLowerCase().replace(/\s+/g, '-');
  return `/images/abilities/cantrips/${formattedName}-layer${layerNum}.png`;
}

/**
 * Generate cantrip base image path (single image without layers)
 * @param cantripName - The name of the cantrip
 */
export function getCantripImage(cantripName: string): string {
  const formattedName = cantripName.toLowerCase().replace(/\s+/g, '-');
  return `/images/abilities/cantrips/${formattedName}.png`;
}

/**
 * Generate spell layer image path (overlay that floats above the card)
 * @param spellName - The name of the spell
 * @param layerNum - Layer number (0, 1, 2, or 3)
 */
export function getSpellLayerImage(spellName: string, layerNum: number = 1): string {
  const formattedName = spellName.toLowerCase().replace(/\s+/g, '-');
  return `/images/abilities/spells/${formattedName}-layer${layerNum}.png`;
}

/**
 * Generate spell base image path (single image without layers)
 * @param spellName - The name of the spell
 */
export function getSpellImage(spellName: string): string {
  const formattedName = spellName.toLowerCase().replace(/\s+/g, '-');
  return `/images/abilities/spells/${formattedName}.png`;
}

/**
 * Generate passive ability layer image path (overlay that floats above the card)
 * @param passiveName - The name of the passive ability
 * @param layerNum - Layer number (0, 1, 2, or 3)
 */
export function getPassiveLayerImage(passiveName: string, layerNum: number = 1): string {
  const formattedName = passiveName.toLowerCase().replace(/\s+/g, '-');
  return `/images/abilities/passives/${formattedName}-layer${layerNum}.png`;
}

/**
 * Format race name for use in file paths
 */
export function formatRaceNameForPath(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}
