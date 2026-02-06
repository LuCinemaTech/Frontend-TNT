/**
 * Language style configuration for D&D languages
 * Used for styling language badges on cards
 */
export interface LanguageStyle {
  color: string;
  textShadow?: string;
  border?: string;
  boxShadow?: string;
}

/**
 * Get style configuration for a D&D language
 * @param language - The language name
 * @returns Style object with color, shadow, border properties
 */
export function getLanguageStyle(language: string): LanguageStyle {
  const langLower = language.toLowerCase();
  
  if (langLower === 'common') return { color: '#ffffff' };
  if (langLower === 'elvish') return { color: '#ffd700' };
  if (langLower === 'dwarvish') return { color: '#ff6b35' };
  
  if (langLower === 'infernal') return { 
    color: '#dc2626', 
    textShadow: '0 0 8px #dc2626', 
    border: '1px solid #dc2626',
    boxShadow: '0 0 8px #dc2626, inset 0 0 4px rgba(220, 38, 38, 0.3)'
  };
  
  if (langLower === 'abyssal') return { 
    color: '#a855f7', 
    textShadow: '0 0 8px #a855f7',
    border: '1px solid #a855f7',
    boxShadow: '0 0 8px #a855f7, inset 0 0 4px rgba(168, 85, 247, 0.3)'
  };
  
  if (langLower === 'draconic') return { 
    color: '#dc2626', 
    border: '1px solid #dc2626',
    boxShadow: '0 0 8px #dc2626'
  };
  
  if (langLower === 'celestial') return { 
    color: '#c0c0c0', 
    textShadow: '0 0 8px #c0c0c0',
    border: '1px solid #c0c0c0',
    boxShadow: '0 0 8px #c0c0c0, inset 0 0 4px rgba(192, 192, 192, 0.3)'
  };
  
  if (langLower === 'giant') return { 
    color: '#ffffff', 
    textShadow: '0 0 8px #ffffff',
    border: '1px solid #ffffff',
    boxShadow: '0 0 8px #ffffff, inset 0 0 4px rgba(255, 255, 255, 0.3)'
  };
  
  if (langLower === 'gnomish') return { color: '#7dd3fc' };
  if (langLower === 'halfling') return { color: '#c4b5fd' };
  if (langLower === 'orc' || langLower === 'orcish') return { color: '#22c55e' };
  
  return { color: 'rgba(255, 255, 255, 0.9)' };
}

/**
 * Trait style configuration for ability orbs
 */
export interface TraitStyle {
  icon: string | null;
  abbr: string;
  color: string;
  bgColor: string;
}

/**
 * Get style configuration for a trait/ability orb
 * @param traitName - The trait name
 * @returns Style object with icon, abbreviation, colors
 */
export function getTraitStyle(traitName: string): TraitStyle {
  const traitLower = traitName.toLowerCase();
  
  if (traitLower.includes('darkvision')) {
    return { icon: '/images/icons/passives/darkvision.png', abbr: '👁', color: '#a855f7', bgColor: '#581c87' };
  }
  if (traitLower.includes('hellish') || traitLower.includes('fire')) {
    return { icon: '/images/icons/passives/hellish-resistance.png', abbr: '🔥', color: '#dc2626', bgColor: '#7f1d1d' };
  }
  if (traitLower.includes('dwarven resilience')) {
    return { icon: '/images/icons/passives/dwarven-resilience.png', abbr: '🛡', color: '#d97706', bgColor: '#78350f' };
  }
  if (traitLower.includes('infernal') || traitLower.includes('legacy')) {
    return { icon: null, abbr: '😈', color: '#f97316', bgColor: '#7c2d12' };
  }
  if (traitLower.includes('resistance')) {
    return { icon: null, abbr: '🛡', color: '#22c55e', bgColor: '#14532d' };
  }
  if (traitLower.includes('magic') || traitLower.includes('cantrip')) {
    return { icon: null, abbr: '✨', color: '#3b82f6', bgColor: '#1e3a8a' };
  }
  if (traitLower.includes('fey') || traitLower.includes('charm')) {
    return { icon: null, abbr: '🧚', color: '#ec4899', bgColor: '#831843' };
  }
  if (traitLower.includes('trance') || traitLower.includes('sleep')) {
    return { icon: null, abbr: '💤', color: '#6366f1', bgColor: '#312e81' };
  }
  if (traitLower.includes('breath')) {
    return { icon: null, abbr: '🐉', color: '#ef4444', bgColor: '#7f1d1d' };
  }
  if (traitLower.includes('lucky')) {
    return { icon: null, abbr: '🍀', color: '#22c55e', bgColor: '#14532d' };
  }
  if (traitLower.includes('brave')) {
    return { icon: null, abbr: '⚔️', color: '#eab308', bgColor: '#713f12' };
  }
  // Stonecunning: use the provided icon
  if (traitLower.includes('stonecunning')) {
    return { icon: '/images/icons/passives/stonecunning.png', abbr: '🪨', color: '#b8b8b8', bgColor: '#3b3b3b' };
  }
  if (traitLower.includes('stone') || traitLower.includes('cunning')) {
    return { icon: null, abbr: '🪨', color: '#78716c', bgColor: '#292524' };
  }
  if (traitLower.includes('relentless') || traitLower.includes('endurance')) {
    return { icon: null, abbr: '💪', color: '#ef4444', bgColor: '#7f1d1d' };
  }
  if (traitLower.includes('skill') || traitLower.includes('versatil')) {
    return { icon: null, abbr: '📚', color: '#0ea5e9', bgColor: '#0c4a6e' };
  }
  
  return { icon: null, abbr: '⚡', color: '#ff6b35', bgColor: '#7c2d12' };
}
