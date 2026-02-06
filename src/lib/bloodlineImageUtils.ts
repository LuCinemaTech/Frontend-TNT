import { SubRace } from '@/types/characterForge';

// Map bloodline names to their lineage image names
export const bloodlineToLineageImageMap: Record<string, string> = {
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
  'custom tiefling': 'custom-tiefling',
  
  // Dwarf bloodlines -> lineage images
  'hill dwarf': 'hill-dwarf',
  'mountain dwarf': 'mountain-dwarf',
  
  // Elf bloodlines -> lineage images
  'high elf': 'high-elf',
  'wood elf': 'wood-elf',
  'dark elf': 'drow',
  'drow': 'drow',
  
  // Halfling bloodlines -> lineage images
  'lightfoot': 'lightfoot-halfling',
  'stout': 'stout-halfling',
  'lightfoot halfling': 'lightfoot-halfling',
  'stout halfling': 'stout-halfling',
  
  // Human bloodlines -> lineage images
  'standard human': 'human',
  'variant human': 'human',
  
  // Dragonborn bloodlines -> lineage images
  'chromatic': 'chromatic-dragonborn',
  'metallic': 'metallic-dragonborn',
  'chromatic dragonborn': 'chromatic-dragonborn',
  'metallic dragonborn': 'metallic-dragonborn',
  
  // Gnome bloodlines -> lineage images
  'forest gnome': 'forest-gnome',
  'rock gnome': 'rock-gnome',
  
  // Half-Elf bloodlines -> lineage images
  'half-elf (high)': 'half-elf',
  'half-elf (wood)': 'half-elf',
  
  // Half-Orc bloodlines -> lineage images
  'standard half-orc': 'half-orc',
  'mark of finding': 'half-orc',
  
  // Orc bloodlines -> lineage images
  'gruumsh orc': 'orc',
  'exiled orc': 'orc',
  
  // Goliath bloodlines -> lineage images
  'stone goliath': 'goliath',
  'cloud goliath': 'goliath',
  'storm goliath': 'goliath',
};

/**
 * Get the image name for a bloodline card
 */
export function getBloodlineImageName(bloodline: SubRace): string {
  const bloodlineLower = bloodline.name.toLowerCase();
  if (bloodlineToLineageImageMap[bloodlineLower]) {
    return bloodlineToLineageImageMap[bloodlineLower];
  }
  return bloodlineLower.replace(/\s+/g, '-');
}

/**
 * Get the image name for a lineage card
 */
export function getLineageImageName(lineage: SubRace): string {
  const lineageLower = lineage.name.toLowerCase();
  if (bloodlineToLineageImageMap[lineageLower]) {
    return bloodlineToLineageImageMap[lineageLower];
  }
  return lineageLower.replace(/\s+/g, '-');
}
