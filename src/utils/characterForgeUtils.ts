import { SubRace } from '@/types/characterForge';

// ============================================================================
// BLOODLINE TO LINEAGE IMAGE MAPPING
// Map bloodline names to their lineage image names for gender selection
// ============================================================================

export const BLOODLINE_TO_LINEAGE_IMAGE_MAP: Record<string, string> = {
  // Tiefling bloodlines -> lineage images
  'asmodeus tiefling': 'infernal-tiefling',
  'baalzebul tiefling': 'abyssal-tiefling',
  'zariel tiefling': 'chthonic-tiefling',
  'dispater tiefling': 'dispater-tiefling',
  'fierna tiefling': 'fierna-tiefling',
  'glasya tiefling': 'glasya-tiefling',
  'levistus tiefling': 'levistus-tiefling',
  'mammon tiefling': 'mammon-tiefling',
  'mephistopheles tiefling': 'mephistopheles-tiefling',
  'custom tiefling': 'tiefling',
  
  // Dwarf bloodlines
  'hill dwarf': 'hill-dwarf',
  'mountain dwarf': 'mountain-dwarf',
  
  // Elf bloodlines
  'high elf': 'high-elf',
  'wood elf': 'wood-elf',
  'dark elf': 'drow',
  'drow': 'drow',
  
  // Halfling bloodlines
  'lightfoot': 'lightfoot-halfling',
  'stout': 'stout-halfling',
  'lightfoot halfling': 'lightfoot-halfling',
  'stout halfling': 'stout-halfling',
  
  // Human bloodlines
  'standard human': 'human',
  'variant human': 'human',
  
  // Dragonborn bloodlines
  'chromatic': 'chromatic-dragonborn',
  'metallic': 'metallic-dragonborn',
  'chromatic dragonborn': 'chromatic-dragonborn',
  'metallic dragonborn': 'metallic-dragonborn',
  
  // Gnome bloodlines
  'forest gnome': 'forest-gnome',
  'rock gnome': 'rock-gnome',
  
  // Half-Elf bloodlines
  'half-elf (high)': 'half-elf',
  'half-elf (wood)': 'half-elf',
  
  // Half-Orc bloodlines
  'standard half-orc': 'half-orc',
  'mark of finding': 'half-orc',
  
  // Orc bloodlines
  'gruumsh orc': 'orc',
  'exiled orc': 'orc',
  
  // Goliath bloodlines
  'stone goliath': 'goliath',
  'cloud goliath': 'goliath',
  'storm goliath': 'goliath',
};

// ============================================================================
// BLOODLINE TO CLASS IMAGE INFO MAPPING
// Map bloodlines to their SRD-only class image folder and lineage name
// SRD 5.1 Creative Commons races: Human, Elf (High), Dwarf (Hill), Halfling (Lightfoot), 
// Dragonborn, Gnome (Rock), Half-Elf, Half-Orc, Tiefling
// ============================================================================

export interface ClassImageInfo {
  folder: string;
  lineage: string;
}

export const BLOODLINE_TO_CLASS_IMAGE_INFO: Record<string, ClassImageInfo> = {
  // Tiefling bloodlines -> all map to infernal (SRD only has infernal tiefling)
  'asmodeus tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'baalzebul tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'zariel tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'dispater tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'fierna tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'glasya tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'levistus tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'mammon tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'mephistopheles tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'custom tiefling': { folder: 'tieflings', lineage: 'infernal' },
  
  // Dwarf bloodlines -> all map to hill dwarf (SRD only has hill dwarf)
  'hill dwarf': { folder: 'dwarves', lineage: 'hill' },
  'mountain dwarf': { folder: 'dwarves', lineage: 'hill' },
  
  // Elf bloodlines -> all map to high elf (SRD only has high elf)
  'high elf': { folder: 'elves', lineage: 'high' },
  'wood elf': { folder: 'elves', lineage: 'high' },
  'dark elf': { folder: 'elves', lineage: 'high' },
  'drow': { folder: 'elves', lineage: 'high' },
  
  // Halfling bloodlines -> all map to lightfoot (SRD only has lightfoot)
  'lightfoot': { folder: 'halflings', lineage: 'lightfoot' },
  'stout': { folder: 'halflings', lineage: 'lightfoot' },
  'lightfoot halfling': { folder: 'halflings', lineage: 'lightfoot' },
  'stout halfling': { folder: 'halflings', lineage: 'lightfoot' },
  
  // Human bloodlines
  'standard human': { folder: 'humans', lineage: 'standard' },
  'variant human': { folder: 'humans', lineage: 'standard' },
  
  // Dragonborn bloodlines -> SRD has base dragonborn
  'chromatic': { folder: 'dragonborn', lineage: 'chromatic' },
  'metallic': { folder: 'dragonborn', lineage: 'chromatic' },
  'chromatic dragonborn': { folder: 'dragonborn', lineage: 'chromatic' },
  'metallic dragonborn': { folder: 'dragonborn', lineage: 'chromatic' },
  
  // Gnome bloodlines -> all map to rock gnome (SRD only has rock gnome)
  'forest gnome': { folder: 'gnomes', lineage: 'rock' },
  'rock gnome': { folder: 'gnomes', lineage: 'rock' },
  
  // Half-Elf bloodlines
  'half-elf (high)': { folder: 'half-elves', lineage: 'standard' },
  'half-elf (wood)': { folder: 'half-elves', lineage: 'standard' },
  
  // Half-Orc bloodlines
  'standard half-orc': { folder: 'half-orcs', lineage: 'standard' },
  'mark of finding': { folder: 'half-orcs', lineage: 'standard' },
  
  // Orc bloodlines -> map to half-orc (Orc not in SRD)
  'gruumsh orc': { folder: 'half-orcs', lineage: 'standard' },
  'exiled orc': { folder: 'half-orcs', lineage: 'standard' },
  
  // Goliath bloodlines -> not in SRD, default to human
  'stone goliath': { folder: 'humans', lineage: 'standard' },
  'cloud goliath': { folder: 'humans', lineage: 'standard' },
  'storm goliath': { folder: 'humans', lineage: 'standard' },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get the lineage image name for gender selection
 */
export function getGenderImageName(subrace: SubRace): string {
  const subraceLower = subrace.name.toLowerCase();
  if (BLOODLINE_TO_LINEAGE_IMAGE_MAP[subraceLower]) {
    return BLOODLINE_TO_LINEAGE_IMAGE_MAP[subraceLower];
  }
  return subraceLower.replace(/\s+/g, '-');
}

/**
 * Get the class image path based on class, gender, and subrace
 * Format: /images/classes/{folder}/{class}-{gender}-{lineage}.png
 */
export function getClassImagePath(
  className: string, 
  gender: 'male' | 'female' | null, 
  subrace: SubRace | null
): string {
  if (!gender || !subrace) {
    return `/images/classes/${className.toLowerCase()}-pfp.png`;
  }
  
  const subraceLower = subrace.name.toLowerCase();
  const imageInfo = BLOODLINE_TO_CLASS_IMAGE_INFO[subraceLower];
  
  if (imageInfo) {
    return `/images/classes/${imageInfo.folder}/${className.toLowerCase()}-${gender}-${imageInfo.lineage}.png`;
  }
  
  // Fallback to generic class image
  return `/images/classes/${className.toLowerCase()}-pfp.png`;
}

/**
 * Get class image info for a given subrace
 */
export function getClassImageInfo(subrace: SubRace | null): ClassImageInfo | undefined {
  if (!subrace) return undefined;
  const subraceLower = subrace.name.toLowerCase();
  return BLOODLINE_TO_CLASS_IMAGE_INFO[subraceLower];
}

/**
 * Filter subraces - remove non-CC bloodlines (Baalzebul, Zariel) in bloodline mode
 * They are allowed in lineage mode
 */
export function filterSubraces(
  subraces: SubRace[] | undefined,
  viewMode: 'bloodline' | 'lineage'
): SubRace[] {
  if (!subraces) return [];
  
  // Non-CC bloodlines to exclude in bloodline view
  const nonCCBloodlines = ['baalzebul tiefling', 'zariel tiefling'];
  
  if (viewMode === 'bloodline') {
    return subraces.filter(
      subrace => !nonCCBloodlines.includes(subrace.name.toLowerCase())
    );
  }
  
  return subraces;
}

/**
 * Calculate responsive card spacing
 */
export function calculateCardSpacing(): number {
  if (typeof window === 'undefined') return 160;
  // 8.3% of viewport width gives ~160px at 1080p, ~213px at 1440p, ~320px at 4K
  return Math.min(window.innerWidth * 0.083, 320);
}

/**
 * Normalize class carousel position for infinite cycling
 */
export function normalizeClassPosition(pos: number, totalClasses: number): number {
  if (pos < 0) {
    return pos + totalClasses;
  } else if (pos >= totalClasses * 4) {
    return pos - totalClasses;
  }
  return pos;
}

/**
 * Map full ability names to abbreviated form
 */
const ABILITY_NAME_MAP: Record<string, string> = {
  'strength': 'STR',
  'dexterity': 'DEX',
  'constitution': 'CON',
  'intelligence': 'INT',
  'wisdom': 'WIS',
  'charisma': 'CHA',
  // Handle already abbreviated forms
  'str': 'STR',
  'dex': 'DEX',
  'con': 'CON',
  'int': 'INT',
  'wis': 'WIS',
  'cha': 'CHA',
};

/**
 * Parse ability bonus string (e.g., "+2 Charisma, +1 Intelligence") into an object
 * Returns: { CHA: 2, INT: 1 }
 */
export function parseAbilityBonusString(abilityBonus: string | undefined): Partial<Record<string, number>> {
  if (!abilityBonus) return {};
  
  const result: Partial<Record<string, number>> = {};
  
  // Split by comma
  const bonuses = abilityBonus.split(',');
  
  for (const bonus of bonuses) {
    const trimmed = bonus.trim();
    // Match pattern like "+2 Charisma" or "-1 Strength"
    const match = trimmed.match(/([+-]?\d+)\s*(.+)/);
    if (match) {
      const [, valueStr, statName] = match;
      const value = parseInt(valueStr, 10);
      const abilityKey = ABILITY_NAME_MAP[statName.trim().toLowerCase()];
      if (abilityKey && !isNaN(value)) {
        result[abilityKey] = value;
      }
    }
  }
  
  return result;
}
