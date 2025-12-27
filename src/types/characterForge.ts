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
