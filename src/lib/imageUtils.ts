import { Race } from '@/types/characterForge';

// Races that share backgrounds with their linked races
const sharedBackgrounds: Record<string, string> = {
  // Add races here that should share another race's background
};

// Map bloodline names to their lineage image folder names
// e.g., "asmodeus-tiefling" -> "infernal-tiefling"
const bloodlineToLineageImage: Record<string, string> = {
  'asmodeus-tiefling': 'infernal-tiefling',
  'baalzebul-tiefling': 'abyssal-tiefling',
  'zariel-tiefling': 'chthonic-tiefling',
  'custom-tiefling': 'tiefling',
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
  
  return appendImageVersion(`/images/backgrounds/${raceName}-race-bg.png`);
}

// Races that share profile pictures with their linked races  
const sharedProfilePictures: Record<string, string> = {
  'half-orc': 'orc',
  'half-elf': 'elf',
};

// Races whose images are stored in a different race's folder (maps race name to parent folder)
// Half races sit in the full race's race folder
const raceFolderMapping: Record<string, string> = {
  'half-orc': 'orc',
  'half-elf': 'elf',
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
  
  return appendImageVersion(`/images/races/${formattedName}-race-pfp.png`);
}

/**
 * Generate race layer image path (overlay that floats above the card)
 * @param layerNum - Layer number (1-3 for floating layers)
 * Path: /images/cards/characters/{parentOrSelf}/race/{race}-race-card-layer{1,2,3}.png
 */
export function getRaceLayerImage(raceName: string, layerNum: number = 1): string {
  const formattedName = raceName.toLowerCase().replace(/\s+/g, '-');
  
  // Check if this race's images are in a different race's folder (half races in parent race folder)
  const parentFolder = raceFolderMapping[formattedName] || formattedName;
  
  return appendImageVersion(`/images/cards/characters/${parentFolder}/race/${formattedName}-race-card-layer${layerNum}.png`);
}

/**
 * Generate race base image path (non-layer fallback)
 * Path: /images/cards/characters/{parentOrSelf}/race/{race}-race-card.png
 */
export function getRaceBaseImage(raceName: string): string {
  const formattedName = raceName.toLowerCase().replace(/\s+/g, '-');
  
  // Check if this race's images are in a different race's folder (half races in parent race folder)
  const parentFolder = raceFolderMapping[formattedName] || formattedName;
  
  return appendImageVersion(`/images/cards/characters/${parentFolder}/race/${formattedName}-race-card.png`);
}

/**
 * Generate cantrip layer image path (overlay that floats above the card)
 * @param cantripName - The name of the cantrip
 * @param layerNum - Layer number (1-3 = layer images)
 * Path: /images/cards/abilities/cantrips/{cantrip}-card-layer{1,2,3}.png
 */
export function getCantripLayerImage(cantripName: string, layerNum: number = 1): string {
  const formattedName = cantripName.toLowerCase().replace(/\s+/g, '-');
  return appendImageVersion(`/images/cards/abilities/cantrips/${formattedName}-card-layer${layerNum}.png`);
}

/**
 * Generate cantrip base image path (non-layer fallback)
 * @param cantripName - The name of the cantrip
 * Path: /images/cards/abilities/cantrips/{cantrip}-card.png
 */
export function getCantripBaseImage(cantripName: string): string {
  const formattedName = cantripName.toLowerCase().replace(/\s+/g, '-');
  return appendImageVersion(`/images/cards/abilities/cantrips/${formattedName}-card.png`);
}

/**
 * Generate spell layer image path (overlay that floats above the card)
 * @param spellName - The name of the spell
 * @param layerNum - Layer number (1-3 = layer images)
 * Path: /images/cards/abilities/spells/{spell}-card-layer{1,2,3}.png
 */
export function getSpellLayerImage(spellName: string, layerNum: number = 1): string {
  const formattedName = spellName.toLowerCase().replace(/\s+/g, '-');
  return appendImageVersion(`/images/cards/abilities/spells/${formattedName}-card-layer${layerNum}.png`);
}

/**
 * Generate spell base image path (non-layer fallback)
 * @param spellName - The name of the spell
 * Path: /images/cards/abilities/spells/{spell}-card.png
 */
export function getSpellBaseImage(spellName: string): string {
  const formattedName = spellName.toLowerCase().replace(/\s+/g, '-');
  return appendImageVersion(`/images/cards/abilities/spells/${formattedName}-card.png`);
}

/**
 * Generate passive ability layer image path (overlay that floats above the card)
 * @param passiveName - The name of the passive ability
 * @param layerNum - Layer number (1-3 = layer images)
 * Path: /images/cards/abilities/passives/{passive}-card-layer{1,2,3}.png
 */
export function getPassiveLayerImage(passiveName: string, layerNum: number = 1): string {
  const formattedName = passiveName.toLowerCase().replace(/\s+/g, '-');
  return appendImageVersion(`/images/cards/abilities/passives/${formattedName}-card-layer${layerNum}.png`);
}

/**
 * Generate passive ability base image path (non-layer fallback)
 * @param passiveName - The name of the passive ability
 * Path: /images/cards/abilities/passives/{passive}-card.png
 */
export function getPassiveBaseImage(passiveName: string): string {
  const formattedName = passiveName.toLowerCase().replace(/\s+/g, '-');
  return appendImageVersion(`/images/cards/abilities/passives/${formattedName}-card.png`);
}

/**
 * Format race name for use in file paths
 */
export function formatRaceNameForPath(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}

/**
 * Generate subrace card layer image path
 * Layer versions take precedence if they exist
 * Path: /images/cards/characters/{race}/race/subrace/{subrace}-subrace-card-layer{1,2,3}.png
 * @param raceName - The parent race name (e.g., "tiefling")
 * @param subraceName - The subrace name (e.g., "infernal-tiefling")
 * @param layerNum - Layer number (1-3)
 */
export function getSubraceLayerImage(raceName: string, subraceName: string, layerNum: number): string {
  const formattedRace = raceName.toLowerCase().replace(/\s+/g, '-');
  const formattedSubrace = subraceName.toLowerCase().replace(/\s+/g, '-');
  return `/images/cards/characters/${formattedRace}/race/subrace/${formattedSubrace}-subrace-card-layer${layerNum}.png`;
}

/**
 * Generate subrace card base image path (non-layer fallback)
 * Path: /images/cards/characters/{race}/race/subrace/{subrace}-subrace-card.png
 * @param raceName - The parent race name (e.g., "tiefling")
 * @param subraceName - The subrace name (e.g., "infernal-tiefling")
 */
export function getSubraceBaseImage(raceName: string, subraceName: string): string {
  const formattedRace = raceName.toLowerCase().replace(/\s+/g, '-');
  const formattedSubrace = subraceName.toLowerCase().replace(/\s+/g, '-');
  return `/images/cards/characters/${formattedRace}/race/subrace/${formattedSubrace}-subrace-card.png`;
}

/**
 * Generate gender/sex card layer image path
 * Path for layer 0 (base): /images/cards/characters/{race}/race/subrace/sex/{lineage}/{gender}-{lineage}-card.png
 * Path for layers 1-3: /images/cards/characters/{race}/race/subrace/sex/{lineage}/{gender}/{gender}-{lineage}-card-layer{1,2,3}.png
 * @param raceName - The parent race name (e.g., "tiefling")
 * @param subraceName - The subrace name (e.g., "asmodeus-tiefling" or "infernal-tiefling")
 * @param gender - The gender ("male" or "female")
 * @param layerNum - Layer number (0 = base, 1-3 = floating layers)
 */
export function getGenderLayerImage(raceName: string, subraceName: string, gender: 'male' | 'female', layerNum: number): string {
  const formattedRace = raceName.toLowerCase().replace(/\s+/g, '-');
  const formattedSubrace = subraceName.toLowerCase().replace(/\s+/g, '-');
  // Map bloodline name to lineage image folder if needed
  const lineageFolder = bloodlineToLineageImage[formattedSubrace] || formattedSubrace;
  
  // Layer 0 is the base image (no layer suffix)
  if (layerNum === 0) {
    return `/images/cards/characters/${formattedRace}/race/subrace/sex/${lineageFolder}/${gender}-${lineageFolder}-card.png`;
  }
  
  // Layers 1-3 are floating layers in gender subfolder
  return `/images/cards/characters/${formattedRace}/race/subrace/sex/${lineageFolder}/${gender}/${gender}-${lineageFolder}-card-layer${layerNum}.png`;
}

/**
 * Generate gender/sex card base image path (non-layer fallback)
 * Path: /images/cards/characters/{race}/race/subrace/sex/{lineage}/{gender}-{lineage}-card.png
 * @param raceName - The parent race name (e.g., "tiefling")
 * @param subraceName - The subrace name (e.g., "asmodeus-tiefling" or "infernal-tiefling")
 * @param gender - The gender ("male" or "female")
 */
export function getGenderBaseImage(raceName: string, subraceName: string, gender: 'male' | 'female'): string {
  const formattedRace = raceName.toLowerCase().replace(/\s+/g, '-');
  const formattedSubrace = subraceName.toLowerCase().replace(/\s+/g, '-');
  // Map bloodline name to lineage image folder if needed
  const lineageFolder = bloodlineToLineageImage[formattedSubrace] || formattedSubrace;
  return appendImageVersion(`/images/cards/characters/${formattedRace}/race/subrace/sex/${lineageFolder}/${gender}-${lineageFolder}-card.png`);
}

const IMAGE_VERSION_KEY = 'dev-image-version';

/**
 * Initialize __imageVersion from sessionStorage on page load (for dev reload persistence)
 */
function initImageVersion(): void {
  if (typeof window === 'undefined') return;
  if ((window as any).__imageVersion) return; // Already set
  try {
    const stored = sessionStorage.getItem(IMAGE_VERSION_KEY);
    if (stored) {
      (window as any).__imageVersion = stored;
    }
  } catch (e) {
    // ignore
  }
}

/**
 * Append a cache-busting image version query param if provided.
 * Order of precedence:
 * - `process.env.NEXT_PUBLIC_IMAGE_VERSION` (build-time)
 * - `window.__imageVersion` (runtime, persisted in sessionStorage)
 */
function appendImageVersion(url: string): string {
  try {
    // Prefer build-time env var exposed via NEXT_PUBLIC_*
    const buildVersion = typeof process !== 'undefined' && (process.env as any).NEXT_PUBLIC_IMAGE_VERSION;
    if (buildVersion) return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(buildVersion)}`;
    // Runtime override for development/testing - restore from sessionStorage if needed
    initImageVersion();
    if (typeof window !== 'undefined' && (window as any).__imageVersion) {
      return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent((window as any).__imageVersion)}`;
    }
    // Do not auto-append timestamps; only use explicit build/runtime versions.
    // Auto-appending a timestamp on every call causes cache-busting every render
    // and will severely degrade performance (and break zoom image loading).
  } catch (e) {
    // ignore
  }
  return url;
}
