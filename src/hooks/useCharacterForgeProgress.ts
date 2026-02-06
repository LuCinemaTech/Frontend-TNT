'use client';

import { useState, useEffect, useCallback } from 'react';
import { AbilityScores, AbilityMethod, DEFAULT_ABILITY_SCORES, SpellSelectionPhase } from '@/types/characterForge';

const STORAGE_KEY = 'character-forge-progress';

export interface CharacterForgeProgress {
  // Race selection
  selectedRace: string | null;
  confirmedSubrace: string | null; // Store name for lookup
  viewMode: 'bloodline' | 'lineage';
  
  // Gender selection
  selectedGender: 'male' | 'female' | null;
  
  // Size (for races that can choose)
  selectedSize: 'Small' | 'Medium';
  
  // Class selection
  classPosition: number;
  classConfirmed: boolean;
  
  // Spell selection phase
  spellSelectionPhase: SpellSelectionPhase;
  
  // Cantrips (store names for lookup)
  slottedCantrips: (string | null)[];
  
  // Spells (store names for lookup)
  slottedSpells: (string | null)[];
  
  // Background
  selectedBackground: string | null;
  backgroundPosition: number;
  
  // Ability Scores
  abilityMethod: AbilityMethod | null;
  abilityScores: AbilityScores;
  rolledScores: number[];
  lineageBonuses: Partial<AbilityScores>;
  
  // Skills
  selectedSkills: string[];
  
  // Current section for quick navigation
  currentSection: 'race' | 'subrace' | 'gender' | 'class' | 'cantrips' | 'spells' | 'background' | 'abilities' | 'skills';
}

const defaultProgress: CharacterForgeProgress = {
  selectedRace: null,
  confirmedSubrace: null,
  viewMode: 'bloodline',
  selectedGender: null,
  selectedSize: 'Medium',
  classPosition: 0,
  classConfirmed: false,
  spellSelectionPhase: 'cantrips',
  slottedCantrips: [],
  slottedSpells: [],
  selectedBackground: null,
  backgroundPosition: 0,
  abilityMethod: null,
  abilityScores: DEFAULT_ABILITY_SCORES,
  rolledScores: [],
  lineageBonuses: {},
  selectedSkills: [],
  currentSection: 'race',
};

export function useCharacterForgeProgress() {
  const [progress, setProgress] = useState<CharacterForgeProgress>(defaultProgress);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load progress from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as CharacterForgeProgress;
          setProgress(parsed);
        }
      } catch (e) {
        console.error('Failed to load character forge progress:', e);
      }
      setIsLoaded(true);
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded && typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch (e) {
        console.error('Failed to save character forge progress:', e);
      }
    }
  }, [progress, isLoaded]);

  // Update a single field
  const updateProgress = useCallback(<K extends keyof CharacterForgeProgress>(
    key: K,
    value: CharacterForgeProgress[K]
  ) => {
    setProgress(prev => ({ ...prev, [key]: value }));
  }, []);

  // Update multiple fields at once
  const updateMultiple = useCallback((updates: Partial<CharacterForgeProgress>) => {
    setProgress(prev => ({ ...prev, ...updates }));
  }, []);

  // Reset all progress
  const resetProgress = useCallback(() => {
    setProgress(defaultProgress);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  return {
    progress,
    isLoaded,
    updateProgress,
    updateMultiple,
    resetProgress,
  };
}
