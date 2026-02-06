'use client';

import { SubRace } from '@/types/characterForge';

// Get lineage name from subrace (extracts the lineage/legacy type)
// If includeRace is true, returns "Infernal Tiefling" instead of just "Infernal"
export const getLineageName = (subrace: SubRace, includeRace: boolean = true): string => {
  // Handle undefined/null subrace
  if (!subrace) return '';
  
  // Check traits for legacy/lineage indicators
  const legacyTrait = subrace.traits?.find(t => 
    t.toLowerCase().includes('legacy') || 
    t.toLowerCase().includes('lineage')
  );
  
  // Common lineage mappings based on subrace names
  const lineageMappings: Record<string, { lineage: string; race: string }> = {
    'asmodeus tiefling': { lineage: 'Infernal', race: 'Tiefling' },
    'baalzebul tiefling': { lineage: 'Abyssal', race: 'Tiefling' },
    'zariel tiefling': { lineage: 'Chthonic', race: 'Tiefling' },
    'custom tiefling': { lineage: 'Custom', race: 'Tiefling' },
    'levistus tiefling': { lineage: 'Frostfell', race: 'Tiefling' },
    'dispater tiefling': { lineage: 'Dispater', race: 'Tiefling' },
    'fierna tiefling': { lineage: 'Fierna', race: 'Tiefling' },
    'glasya tiefling': { lineage: 'Glasya', race: 'Tiefling' },
    'mammon tiefling': { lineage: 'Mammon', race: 'Tiefling' },
    'mephistopheles tiefling': { lineage: 'Mephistopheles', race: 'Tiefling' },
    'hill dwarf': { lineage: 'Stoneheart', race: 'Dwarf' },
    'mountain dwarf': { lineage: 'Ironblood', race: 'Dwarf' },
    'high elf': { lineage: 'Arcane', race: 'Elf' },
    'wood elf': { lineage: 'Sylvan', race: 'Elf' },
    'dark elf': { lineage: 'Drow', race: 'Elf' },
    'drow': { lineage: 'Drow', race: 'Elf' },
    'lightfoot': { lineage: 'Nimblefoot', race: 'Halfling' },
    'stout': { lineage: 'Hardystock', race: 'Halfling' },
    'lightfoot halfling': { lineage: 'Nimblefoot', race: 'Halfling' },
    'stout halfling': { lineage: 'Hardystock', race: 'Halfling' },
    'standard human': { lineage: 'Adaptable', race: 'Human' },
    'variant human': { lineage: 'Gifted', race: 'Human' },
    'chromatic': { lineage: 'Chromatic', race: 'Dragonborn' },
    'metallic': { lineage: 'Metallic', race: 'Dragonborn' },
    'chromatic dragonborn': { lineage: 'Chromatic', race: 'Dragonborn' },
    'metallic dragonborn': { lineage: 'Metallic', race: 'Dragonborn' },
    'forest gnome': { lineage: 'Feywild', race: 'Gnome' },
    'rock gnome': { lineage: 'Tinkerblood', race: 'Gnome' },
    'half-elf (high)': { lineage: 'High', race: 'Half-Elf' },
    'half-elf (wood)': { lineage: 'Wood', race: 'Half-Elf' },
    'standard half-orc': { lineage: 'Standard', race: 'Half-Orc' },
    'mark of finding': { lineage: 'Mark of Finding', race: 'Half-Orc' },
    'gruumsh orc': { lineage: 'Gruumsh', race: 'Orc' },
    'exiled orc': { lineage: 'Exiled', race: 'Orc' },
    'stone goliath': { lineage: 'Stone', race: 'Goliath' },
    'cloud goliath': { lineage: 'Cloud', race: 'Goliath' },
    'storm goliath': { lineage: 'Storm', race: 'Goliath' },
  };
  
  const key = subrace.name.toLowerCase();
  const mapping = lineageMappings[key];
  
  if (mapping) {
    return includeRace ? `${mapping.lineage} ${mapping.race}` : mapping.lineage;
  }
  
  // Fallback: try to extract from legacy trait
  if (legacyTrait) {
    const lineagePart = legacyTrait.replace(/\s*(Legacy|Lineage)\s*/i, '').trim();
    // Try to extract race from subrace name
    const nameParts = subrace.name.split(' ');
    const racePart = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    return includeRace && racePart ? `${lineagePart} ${racePart}` : lineagePart;
  }
  
  // Last fallback: return the subrace name as-is
  return subrace.name;
};

// Get lore and history for lineage/bloodline
export const getLineageLore = (subrace: SubRace) => {
  if (!subrace) {
    return {
      history: 'The origins of this bloodline are shrouded in mystery, lost to the ages or deliberately hidden by those who bore it. Scholars continue to search ancient texts for clues about these enigmatic beings.',
      characteristics: 'Members of this lineage display unique traits that set them apart from others of their kind. Their abilities and appearance reflect a heritage that defies easy categorization.'
    };
  }
  
  const lineageName = getLineageName(subrace).toLowerCase();
  
  const loreData: Record<string, { history: string; characteristics: string }> = {
    'infernal': {
      history: 'The Infernal lineage traces its roots to archdevils and the hierarchy of the Nine Hells. These tieflings carry the blood of devils who made pacts with mortals millennia ago, binding their descendants to an eternal legacy of hellfire and ambition. The first Infernal tieflings emerged during ancient conflicts, when devils sought mortal allies in their eternal schemes.',
      characteristics: 'Infernal tieflings are known for their cunning intellect and natural charisma. They possess an innate connection to hellfire, able to call upon flames that burn with supernatural intensity. Their horns often curve upward like a crown, symbolizing their connection to infernal nobility.'
    },
    'abyssal': {
      history: 'Abyssal tieflings descend from demons rather than devils, their bloodlines corrupted by chaotic evil forces. Unlike their Infernal cousins, Abyssal tieflings often resulted from demonic invasions and forced corruption rather than willing pacts. Their heritage is one of chaos, destruction, and primal fury that has been passed down through countless generations.',
      characteristics: 'Those of Abyssal descent exhibit more varied and often disturbing physical traits. Their demonic heritage grants them resistance to the maddening influence of chaos and an innate understanding of destructive forces. Many struggle to control the chaotic urges that whisper in their blood.'
    },
    'chthonic': {
      history: 'The Chthonic lineage connects to ancient powers that dwell beneath the earth—entities older than devils or demons. These tieflings trace their ancestry to beings of primordial darkness, the first shadows that existed before light came to the world. Their bloodline was forged in eternal darkness of the deep places.',
      characteristics: 'Chthonic tieflings often have skin of deep gray or obsidian black, with eyes that gleam like precious gems in darkness. They possess an affinity for shadows and the earth itself, able to navigate in complete darkness and sense vibrations through stone. Many serve as guardians of ancient tombs and forgotten places.'
    },
    'custom': {
      history: 'Some tieflings do not fit neatly into established bloodlines. Whether through unique magical circumstances, mixed fiendish heritage, or deliberate arcane manipulation, these tieflings forge their own path. Their ancestry may include multiple fiendish sources or connections to obscure planar entities lost to history.',
      characteristics: 'Custom lineage tieflings display the most varied appearances and abilities. Free from the constraints of a single bloodline, they often develop unique traits that reflect their individual heritage. Many become seekers of knowledge, hoping to understand their own mysterious origins.'
    }
  };
  
  return loreData[lineageName] || {
    history: 'The origins of this bloodline are shrouded in mystery, lost to the ages or deliberately hidden by those who bore it. Scholars continue to search ancient texts for clues about these enigmatic beings.',
    characteristics: 'Members of this lineage display unique traits that set them apart from others of their kind. Their abilities and appearance reflect a heritage that defies easy categorization.'
  };
};
