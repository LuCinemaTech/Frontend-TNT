'use client';

import { SubRace } from '@/types/characterForge';

// Get lineage name from subrace (extracts the lineage/legacy type)
export const getLineageName = (subrace: SubRace): string => {
  // Check traits for legacy/lineage indicators
  const legacyTrait = subrace.traits.find(t => 
    t.toLowerCase().includes('legacy') || 
    t.toLowerCase().includes('lineage')
  );
  if (legacyTrait) {
    // Extract the type (e.g., "Infernal Legacy" -> "Infernal")
    return legacyTrait.replace(/\s*(Legacy|Lineage)\s*/i, '').trim();
  }
  
  // Common lineage mappings based on subrace names
  const lineageMappings: Record<string, string> = {
    'asmodeus tiefling': 'Infernal',
    'baalzebul tiefling': 'Abyssal',
    'zariel tiefling': 'Chthonic',
    'custom tiefling': 'Custom',
    'levistus tiefling': 'Frostfell',
    'hill dwarf': 'Stoneheart',
    'mountain dwarf': 'Ironblood',
    'high elf': 'Arcane',
    'wood elf': 'Sylvan',
    'lightfoot': 'Nimblefoot',
    'stout': 'Hardystock',
    'standard human': 'Adaptable',
    'variant human': 'Gifted',
    'chromatic': 'Chromatic',
    'metallic': 'Metallic',
    'forest gnome': 'Feywild',
    'rock gnome': 'Tinkerblood',
  };
  
  const key = subrace.name.toLowerCase();
  return lineageMappings[key] || subrace.name.split(' ')[0];
};

// Get lore and history for lineage/bloodline
export const getLineageLore = (subrace: SubRace) => {
  const lineageName = getLineageName(subrace).toLowerCase();
  
  const loreData: Record<string, { origin: string; history: string; characteristics: string }> = {
    'infernal': {
      origin: 'The Nine Hells of Baator',
      history: 'The Infernal lineage traces its roots to the archdevil Asmodeus, the supreme ruler of the Nine Hells. These tieflings carry the blood of devils who made pacts with mortals millennia ago, binding their descendants to an eternal legacy of hellfire and ambition. The first Infernal tieflings emerged during the great Blood War, when devils sought mortal allies against the demonic hordes.',
      characteristics: 'Infernal tieflings are known for their cunning intellect and natural charisma. They possess an innate connection to hellfire, able to call upon flames that burn with the heat of the Nine Hells themselves. Their horns often curve upward like a crown, symbolizing their connection to infernal nobility.'
    },
    'abyssal': {
      origin: 'The Infinite Layers of the Abyss',
      history: 'Abyssal tieflings descend from demons rather than devils, their bloodlines corrupted by the chaotic evil of the Abyss. Unlike their Infernal cousins, Abyssal tieflings often resulted from demonic invasions and forced corruption rather than willing pacts. Their heritage is one of chaos, destruction, and primal fury that has been passed down through countless generations.',
      characteristics: 'Those of Abyssal descent exhibit more varied and often disturbing physical traits. Their demonic heritage grants them resistance to the maddening influence of chaos and an innate understanding of the destructive forces of the universe. Many struggle to control the chaotic urges that whisper in their blood.'
    },
    'chthonic': {
      origin: 'The Underworld Depths',
      history: 'The Chthonic lineage connects to the ancient powers that dwell beneath the earth—entities older than devils or demons. These tieflings trace their ancestry to beings of primordial darkness, the first shadows that existed before light came to the world. Their bloodline was forged in the eternal darkness of the deep places.',
      characteristics: 'Chthonic tieflings often have skin of deep gray or obsidian black, with eyes that gleam like precious gems in darkness. They possess an affinity for shadows and the earth itself, able to navigate in complete darkness and sense vibrations through stone. Many serve as guardians of ancient tombs and forgotten places.'
    },
    'custom': {
      origin: 'Varied Origins',
      history: 'Some tieflings do not fit neatly into established bloodlines. Whether through unique magical circumstances, mixed fiendish heritage, or deliberate arcane manipulation, these tieflings forge their own path. Their ancestry may include multiple fiendish sources or connections to obscure planar entities lost to history.',
      characteristics: 'Custom lineage tieflings display the most varied appearances and abilities. Free from the constraints of a single bloodline, they often develop unique traits that reflect their individual heritage. Many become seekers of knowledge, hoping to understand their own mysterious origins.'
    }
  };
  
  return loreData[lineageName] || {
    origin: 'Unknown Origins',
    history: 'The origins of this bloodline are shrouded in mystery, lost to the ages or deliberately hidden by those who bore it. Scholars continue to search ancient texts for clues about these enigmatic beings.',
    characteristics: 'Members of this lineage display unique traits that set them apart from others of their kind. Their abilities and appearance reflect a heritage that defies easy categorization.'
  };
};
