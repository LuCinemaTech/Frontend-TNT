/**
 * Character Forge Data Service
 * 
 * This module provides hooks and utilities for character forge data.
 * Static mappings are kept here while dynamic data is fetched from API.
 */

import { useState, useEffect, useMemo } from 'react';
import { classesApi, CharacterClass as ApiClass } from '@/utils/api';
import type { SubRace } from '@/types/characterForge';

// ============================================================================
// Types
// ============================================================================

export interface ClassInfo {
  name: string;
  description: string;
}

export interface ClassDataInfo {
  description: string;
  hitDie: string;
  primaryAbility: string;
  savingThrows: string;
  cantripsKnown: number;
  spellsKnown: number;
  subclasses: { name: string; description: string; icon: string; color: string }[];
}

// ============================================================================
// Static Mappings (these are image path mappings, not game data)
// ============================================================================

// Map bloodline names to their lineage image names for gender selection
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

// Map bloodlines to their class image path info
// Path structure: /images/cards/characters/{race}/race/subrace/sex/{subraceFolder}/{gender}/{class}-{gender}-{lineage}.png
export const bloodlineToClassImageInfo: Record<string, { race: string; subraceFolder: string; lineage: string }> = {
  // Tiefling bloodlines -> all map to infernal (SRD only has infernal tiefling)
  'asmodeus tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'baalzebul tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'zariel tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'dispater tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'fierna tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'glasya tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'levistus tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'mammon tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'mephistopheles tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  'custom tiefling': { race: 'tiefling', subraceFolder: 'infernal-tiefling', lineage: 'infernal' },
  
  // Dwarf bloodlines -> all map to hill dwarf (SRD only has hill dwarf)
  'hill dwarf': { race: 'dwarf', subraceFolder: 'hill-dwarf', lineage: 'hill' },
  'mountain dwarf': { race: 'dwarf', subraceFolder: 'hill-dwarf', lineage: 'hill' },
  
  // Elf bloodlines -> all map to high elf (SRD only has high elf)
  'high elf': { race: 'elf', subraceFolder: 'high-elf', lineage: 'high' },
  'wood elf': { race: 'elf', subraceFolder: 'high-elf', lineage: 'high' },
  'dark elf': { race: 'elf', subraceFolder: 'high-elf', lineage: 'high' },
  'drow': { race: 'elf', subraceFolder: 'high-elf', lineage: 'high' },
  
  // Halfling bloodlines -> all map to lightfoot (SRD only has lightfoot)
  'lightfoot': { race: 'halfling', subraceFolder: 'lightfoot-halfling', lineage: 'lightfoot' },
  'stout': { race: 'halfling', subraceFolder: 'lightfoot-halfling', lineage: 'lightfoot' },
  'lightfoot halfling': { race: 'halfling', subraceFolder: 'lightfoot-halfling', lineage: 'lightfoot' },
  'stout halfling': { race: 'halfling', subraceFolder: 'lightfoot-halfling', lineage: 'lightfoot' },
  
  // Human bloodlines
  'standard human': { race: 'human', subraceFolder: 'standard-human', lineage: 'standard' },
  'variant human': { race: 'human', subraceFolder: 'standard-human', lineage: 'standard' },
  
  // Dragonborn bloodlines
  'chromatic': { race: 'dragonborn', subraceFolder: 'chromatic-dragonborn', lineage: 'chromatic' },
  'metallic': { race: 'dragonborn', subraceFolder: 'chromatic-dragonborn', lineage: 'chromatic' },
  'chromatic dragonborn': { race: 'dragonborn', subraceFolder: 'chromatic-dragonborn', lineage: 'chromatic' },
  'metallic dragonborn': { race: 'dragonborn', subraceFolder: 'chromatic-dragonborn', lineage: 'chromatic' },
  
  // Gnome bloodlines
  'forest gnome': { race: 'gnome', subraceFolder: 'rock-gnome', lineage: 'rock' },
  'rock gnome': { race: 'gnome', subraceFolder: 'rock-gnome', lineage: 'rock' },
  
  // Half-Elf bloodlines
  'half-elf (high)': { race: 'elf', subraceFolder: 'half-elf', lineage: 'half' },
  'half-elf (wood)': { race: 'elf', subraceFolder: 'half-elf', lineage: 'half' },
  
  // Half-Orc bloodlines
  'standard half-orc': { race: 'orc', subraceFolder: 'half-orc', lineage: 'half' },
  'mark of finding': { race: 'orc', subraceFolder: 'half-orc', lineage: 'half' },
  
  // Orc bloodlines -> map to half-orc (Orc not in SRD)
  'gruumsh orc': { race: 'orc', subraceFolder: 'half-orc', lineage: 'half' },
  'exiled orc': { race: 'orc', subraceFolder: 'half-orc', lineage: 'half' },
  
  // Goliath bloodlines -> not in SRD, default to human
  'stone goliath': { race: 'human', subraceFolder: 'standard-human', lineage: 'standard' },
  'cloud goliath': { race: 'human', subraceFolder: 'standard-human', lineage: 'standard' },
  'storm goliath': { race: 'human', subraceFolder: 'standard-human', lineage: 'standard' },
};

// ============================================================================
// Utility Functions
// ============================================================================

// Get the lineage image name for gender selection
export function getGenderImageName(subrace: SubRace): string {
  const subraceLower = subrace.name.toLowerCase();
  if (bloodlineToLineageImageMap[subraceLower]) {
    return bloodlineToLineageImageMap[subraceLower];
  }
  return subraceLower.replace(/\s+/g, '-');
}

// Get the class image path based on class, gender, and subrace
export function getClassImagePath(className: string, gender: 'male' | 'female' | null, subrace: SubRace | null): string {
  if (!gender || !subrace) {
    return `/images/classes/${className.toLowerCase()}-pfp.png`;
  }
  
  const subraceLower = subrace.name.toLowerCase();
  const imageInfo = bloodlineToClassImageInfo[subraceLower];
  
  if (imageInfo) {
    return `/images/cards/characters/${imageInfo.race}/race/subrace/sex/${imageInfo.subraceFolder}/${gender}/${className.toLowerCase()}-${gender}-${imageInfo.lineage}.png`;
  }
  
  // Fallback to generic class image
  return `/images/classes/${className.toLowerCase()}-pfp.png`;
}

// ============================================================================
// Hooks
// ============================================================================

interface UseClassesDataReturn {
  classes: ClassInfo[];
  classData: Record<string, ClassDataInfo>;
  totalClasses: number;
  isLoading: boolean;
  error: string | null;
}

// Transform API class to frontend format
function transformApiClass(apiClass: ApiClass): { info: ClassInfo; data: ClassDataInfo } {
  return {
    info: {
      name: apiClass.name,
      description: apiClass.short_description || apiClass.description.split('.')[0],
    },
    data: {
      description: apiClass.description,
      hitDie: apiClass.hit_die,
      primaryAbility: apiClass.primary_ability,
      savingThrows: apiClass.saving_throws,
      cantripsKnown: apiClass.cantrips_known,
      spellsKnown: apiClass.spells_known,
      subclasses: apiClass.subclasses.map(sc => ({
        name: sc.name,
        description: sc.description,
        icon: sc.icon || '⚔️',
        color: sc.color || '#6b7280',
      })),
    },
  };
}

export function useClassesData(): UseClassesDataReturn {
  const [apiClasses, setApiClasses] = useState<ApiClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    classesApi.getAll()
      .then(data => {
        setApiClasses(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to load classes:', err);
        setError(err.message);
        setIsLoading(false);
      });
  }, []);

  const { classes, classData } = useMemo(() => {
    const classesArr: ClassInfo[] = [];
    const dataMap: Record<string, ClassDataInfo> = {};

    for (const apiClass of apiClasses) {
      const { info, data } = transformApiClass(apiClass);
      classesArr.push(info);
      dataMap[info.name] = data;
    }

    return { classes: classesArr, classData: dataMap };
  }, [apiClasses]);

  return {
    classes,
    classData,
    totalClasses: classes.length,
    isLoading,
    error,
  };
}
