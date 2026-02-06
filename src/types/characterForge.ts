// ============================================================================
// RACE & SUBRACE TYPES
// ============================================================================

export interface SubRace {
  name: string;
  description: string;
  traits: string[];
  abilityBonus: string;
}

export interface Race {
  name: string;
  description: string;
  traits: string[];
  abilityBonus: string;
  speed: string;
  languages: string[];
  size: string;
  subraces?: SubRace[];
  linkedRace?: string; // Name of a linked race (e.g., Orc links to Half-Orc)
  isLinkedRaceHidden?: boolean; // If true, this race is hidden from carousel (accessed via linked race toggle)
}

export interface RacesByGame {
  [game: string]: Race[];
}

export interface LineageLore {
  origin: string;
  history: string;
  characteristics: string;
}

// ============================================================================
// CLASS & SUBCLASS TYPES
// ============================================================================

export interface ClassInfo {
  name: string;
  description: string;
}

export interface SubclassInfo {
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface ClassData {
  description: string;
  hitDie: string;
  primaryAbility: string;
  savingThrows: string;
  cantripsKnown: number;
  spellsKnown: number;
  subclasses: SubclassInfo[];
}

// Class color themes
export interface ClassColorTheme {
  primary: string;
  secondary: string;
  glow: string;
}

export const CLASS_COLORS: Record<string, ClassColorTheme> = {
  barbarian: { primary: '#dc2626', secondary: 'rgba(220, 38, 38, 0.3)', glow: 'rgba(220, 38, 38, 0.4)' },
  bard: { primary: '#22c55e', secondary: 'rgba(34, 197, 94, 0.3)', glow: 'rgba(34, 197, 94, 0.4)' },
  cleric: { primary: '#fbbf24', secondary: 'rgba(251, 191, 36, 0.3)', glow: 'rgba(251, 191, 36, 0.4)' },
  druid: { primary: '#16a34a', secondary: 'rgba(22, 163, 74, 0.3)', glow: 'rgba(22, 163, 74, 0.4)' },
  fighter: { primary: '#78716c', secondary: 'rgba(120, 113, 108, 0.3)', glow: 'rgba(120, 113, 108, 0.4)' },
  monk: { primary: '#0ea5e9', secondary: 'rgba(14, 165, 233, 0.3)', glow: 'rgba(14, 165, 233, 0.4)' },
  paladin: { primary: '#ffd700', secondary: 'rgba(255, 215, 0, 0.3)', glow: 'rgba(255, 215, 0, 0.4)' },
  ranger: { primary: '#22c55e', secondary: 'rgba(34, 197, 94, 0.3)', glow: 'rgba(34, 197, 94, 0.4)' },
  rogue: { primary: '#6b7280', secondary: 'rgba(107, 114, 128, 0.3)', glow: 'rgba(107, 114, 128, 0.4)' },
  sorcerer: { primary: '#8b5cf6', secondary: 'rgba(139, 92, 246, 0.3)', glow: 'rgba(139, 92, 246, 0.4)' },
  warlock: { primary: '#7c3aed', secondary: 'rgba(124, 58, 237, 0.3)', glow: 'rgba(124, 58, 237, 0.4)' },
  wizard: { primary: '#3b82f6', secondary: 'rgba(59, 130, 246, 0.3)', glow: 'rgba(59, 130, 246, 0.4)' },
};

// ============================================================================
// BACKGROUND TYPES
// ============================================================================

export interface BackgroundInfo {
  name: string;
  description: string;
  skillProficiencies: string[];
  toolProficiencies?: string[];
  languages?: number;
  equipment: string;
  feature: string;
  featureDescription: string;
}

// ============================================================================
// SPELL & CANTRIP TYPES
// ============================================================================

export interface CantripInfo {
  id: string;
  name: string;
  school: string;
  castingTime: string;
  range: string;
  duration: string;
  description: string;
}

export interface SpellInfo extends CantripInfo {
  level: string;
}

// ============================================================================
// ABILITY SCORES TYPES
// ============================================================================

export type AbilityName = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';

export interface AbilityScores {
  STR: number;
  DEX: number;
  CON: number;
  INT: number;
  WIS: number;
  CHA: number;
}

export type AbilityMethod = 'standard-array' | 'point-buy' | 'roll-digital' | 'roll-manual';

// Standard Array values per D&D 5e SRD
export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const;

// Point Buy costs per SRD (27 points total)
export const POINT_BUY_COSTS: Record<number, number> = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
};

export const POINT_BUY_TOTAL = 27;
export const POINT_BUY_MIN = 8;
export const POINT_BUY_MAX = 15;

// Default ability scores (all 8s for point buy, or unassigned for standard)
export const DEFAULT_ABILITY_SCORES: AbilityScores = {
  STR: 8,
  DEX: 8,
  CON: 8,
  INT: 8,
  WIS: 8,
  CHA: 8,
};

// Ability score info for display
export const ABILITY_INFO: Record<AbilityName, { name: string; description: string }> = {
  STR: { name: 'Strength', description: 'Physical power, athletic training, brute force' },
  DEX: { name: 'Dexterity', description: 'Agility, reflexes, balance, coordination' },
  CON: { name: 'Constitution', description: 'Health, stamina, vital force' },
  INT: { name: 'Intelligence', description: 'Mental acuity, reasoning, memory' },
  WIS: { name: 'Wisdom', description: 'Awareness, intuition, insight' },
  CHA: { name: 'Charisma', description: 'Force of personality, persuasiveness' },
};

// ============================================================================
// GENDER TYPES
// ============================================================================

export type Gender = 'male' | 'female';

export type GenderTransitionPhase = 'idle' | 'fadeOther' | 'centerPulse' | 'fadeOut';

// ============================================================================
// VIEW MODE TYPES
// ============================================================================

export type ViewMode = 'bloodline' | 'lineage';

export type SelectionMode = 'race' | 'bloodline' | 'gender' | 'class';

export type SpellSelectionPhase = 'cantrips' | 'spells' | 'background' | 'abilities' | 'skills' | 'confirm';

// ============================================================================
// CONSTANTS
// ============================================================================

// 2024 D&D races that can choose Small or Medium size
export const RACES_2024_CHOOSE_SIZE = ['aasimar', 'dragonborn', 'goliath', 'orc', 'tiefling'];

// Card dimensions
export const CARD_WIDTH = 'min(15.6vw, 600px)';
export const CARD_HEIGHT = 'min(27vw, 1040px)';
export const CLASS_CARD_WIDTH = 'min(18vw, 600px)';
export const CLASS_CARD_HEIGHT = 'min(31vw, 1040px)';
