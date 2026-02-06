'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Race, SubRace } from '@/types/characterForge';

interface UseRaceSelectionOptions {
  races: Race[];
  initialState?: {
    selectedRace?: string | null;
    confirmedSubrace?: string | null;
    viewMode?: 'bloodline' | 'lineage';
    selectedGender?: 'male' | 'female' | null;
    showGenderSelection?: boolean;
    showClassSelection?: boolean;
  };
}

interface UseRaceSelectionReturn {
  selectedRace: string | null;
  selectionAnimating: boolean;
  viewMode: 'bloodline' | 'lineage';
  showInfoPanel: boolean;
  subraceCardsVisible: boolean;
  selectedRaceObject: Race | undefined;
  confirmedSubrace: SubRace | null;
  isTransitioningToClass: boolean;
  subraceExitDirection: 'none' | 'right';
  showClassSelection: boolean;
  showGenderSelection: boolean;
  selectedGender: 'male' | 'female' | null;
  genderTransitionPhase: 'idle' | 'fadeOther' | 'centerPulse' | 'fadeOut';
  pendingGender: 'male' | 'female' | null;
  setViewMode: React.Dispatch<React.SetStateAction<'bloodline' | 'lineage'>>;
  handleSelectRace: (race: Race) => void;
  handleConfirmSubrace: (subrace: SubRace) => void;
  handleSelectGender: (gender: 'male' | 'female') => void;
  handleBack: () => void;
  handleBackToRaceSelection: () => void;
  handleBackToGenderSelection: () => void;
}

export function useRaceSelection({ races, initialState }: UseRaceSelectionOptions): UseRaceSelectionReturn {
  const [selectedRace, setSelectedRace] = useState<string | null>(initialState?.selectedRace ?? null);
  const [selectionAnimating, setSelectionAnimating] = useState(initialState?.selectedRace ? true : false);
  const [viewMode, setViewMode] = useState<'bloodline' | 'lineage'>(initialState?.viewMode ?? 'lineage');
  const [showInfoPanel, setShowInfoPanel] = useState(initialState?.selectedRace && !initialState?.showGenderSelection && !initialState?.showClassSelection ? true : false);
  const [subraceCardsVisible, setSubraceCardsVisible] = useState(initialState?.selectedRace && !initialState?.showGenderSelection && !initialState?.showClassSelection ? true : false);
  const [confirmedSubrace, setConfirmedSubrace] = useState<SubRace | null>(() => {
    if (initialState?.confirmedSubrace && races.length > 0) {
      const race = races.find(r => r.name === initialState.selectedRace);
      return race?.subraces?.find(s => s.name === initialState.confirmedSubrace) || null;
    }
    return null;
  });
  const [isTransitioningToClass, setIsTransitioningToClass] = useState(false);
  const [subraceExitDirection, setSubraceExitDirection] = useState<'none' | 'right'>('none');
  const [showGenderSelection, setShowGenderSelection] = useState(initialState?.showGenderSelection ?? false);
  const [selectedGender, setSelectedGender] = useState<'male' | 'female' | null>(initialState?.selectedGender ?? null);
  const [showClassSelection, setShowClassSelection] = useState(initialState?.showClassSelection ?? false);
  const [genderTransitionPhase, setGenderTransitionPhase] = useState<'idle' | 'fadeOther' | 'centerPulse' | 'fadeOut'>('idle');
  const [pendingGender, setPendingGender] = useState<'male' | 'female' | null>(null);
  
  // Track if we've applied initial state to avoid re-applying
  const hasAppliedInitialState = useRef(false);
  
  // Apply initial state when it becomes available (for localStorage restoration)
  useEffect(() => {
    // Only apply once, and only when we have both initialState and races
    if (hasAppliedInitialState.current) return;
    if (!initialState) return;
    if (races.length === 0) return;
    
    // Check if there's actually state to restore
    if (!initialState.selectedRace && !initialState.showGenderSelection && !initialState.showClassSelection) {
      hasAppliedInitialState.current = true;
      return;
    }
    
    hasAppliedInitialState.current = true;
    
    if (initialState.selectedRace) {
      setSelectedRace(initialState.selectedRace);
      setSelectionAnimating(true);
      setViewMode(initialState.viewMode ?? 'lineage');
      
      if (initialState.confirmedSubrace) {
        const race = races.find(r => r.name === initialState.selectedRace);
        const subrace = race?.subraces?.find(s => s.name === initialState.confirmedSubrace);
        if (subrace) {
          setConfirmedSubrace(subrace);
        }
      }
      
      if (initialState.selectedGender) {
        setSelectedGender(initialState.selectedGender);
      }
      
      if (initialState.showGenderSelection) {
        setShowGenderSelection(true);
        setShowClassSelection(false);
      } else if (initialState.showClassSelection) {
        setShowGenderSelection(false);
        setShowClassSelection(true);
      } else {
        // On subrace selection screen
        setSubraceCardsVisible(true);
        setShowInfoPanel(true);
      }
    }
  }, [initialState, races]);

  const selectedRaceObject = races.find(r => r.name === selectedRace);

  const handleSelectRace = useCallback((race: Race) => {
    if (selectionAnimating) return;
    setSelectionAnimating(true);
    setSelectedRace(race.name);
    setShowInfoPanel(false);
    setSubraceCardsVisible(false);
    
    requestAnimationFrame(() => {
      setSubraceCardsVisible(true);
    });
    
    setTimeout(() => {
      setShowInfoPanel(true);
    }, 600);
    
    setTimeout(() => {
      console.log('Race selected:', race.name);
    }, 800);
  }, [selectionAnimating]);

  const handleConfirmSubrace = useCallback((subrace: SubRace) => {
    setConfirmedSubrace(subrace);
    setIsTransitioningToClass(true);
    
    // Immediately start sliding cards off to the right and fade info panel
    setSubraceExitDirection('right');
    setShowInfoPanel(false);
    
    // After cards have slid off (600ms), hide them
    setTimeout(() => {
      setSubraceCardsVisible(false);
    }, 600);
    
    // Show gender selection and reset exit direction only after cards are unmounted
    setTimeout(() => {
      setShowGenderSelection(true);
      setSubraceExitDirection('none');
      setIsTransitioningToClass(false);
    }, 700);
  }, []);

  const handleSelectGender = useCallback((gender: 'male' | 'female') => {
    setPendingGender(gender);
    
    // Phase 1: Fade out the non-selected card (500ms)
    setGenderTransitionPhase('fadeOther');
    
    // Phase 2: Center and pulse the selected card (after 500ms, pulse for 1.5s)
    setTimeout(() => {
      setGenderTransitionPhase('centerPulse');
    }, 500);
    
    // Phase 3: Fade out the selected card (after 2000ms total)
    setTimeout(() => {
      setGenderTransitionPhase('fadeOut');
    }, 2000);
    
    // Phase 4: Hide gender selection, show class selection (after 2600ms total)
    setTimeout(() => {
      setSelectedGender(gender);
      setShowGenderSelection(false);
      setGenderTransitionPhase('idle');
      setPendingGender(null);
      setShowClassSelection(true);
    }, 2600);
  }, []);

  const handleBack = useCallback(() => {
    setShowInfoPanel(false);
    setSubraceCardsVisible(false);
    setSelectionAnimating(false);
    setSelectedRace(null);
    setConfirmedSubrace(null);
    setShowGenderSelection(false);
    setSelectedGender(null);
    setShowClassSelection(false);
    setIsTransitioningToClass(false);
    setSubraceExitDirection('none');
    setGenderTransitionPhase('idle');
    setPendingGender(null);
  }, []);

  const handleBackToRaceSelection = useCallback(() => {
    // Go back from class selection to gender selection
    setShowClassSelection(false);
    
    setTimeout(() => {
      setShowGenderSelection(true);
      setSelectedGender(null);
    }, 100);
  }, []);

  const handleBackToGenderSelection = useCallback(() => {
    // Go back from gender selection to subrace selection
    setShowGenderSelection(false);
    setSelectedGender(null);
    setIsTransitioningToClass(false);
    setConfirmedSubrace(null);
    setGenderTransitionPhase('idle');
    setPendingGender(null);
    setSubraceExitDirection('none');
    
    // Re-show subrace cards and info panel
    setTimeout(() => {
      setSubraceCardsVisible(true);
      setTimeout(() => {
        setShowInfoPanel(true);
      }, 300);
    }, 100);
  }, []);

  return {
    selectedRace,
    selectionAnimating,
    viewMode,
    showInfoPanel,
    subraceCardsVisible,
    selectedRaceObject,
    confirmedSubrace,
    isTransitioningToClass,
    subraceExitDirection,
    showClassSelection,
    showGenderSelection,
    selectedGender,
    genderTransitionPhase,
    pendingGender,
    setViewMode,
    handleSelectRace,
    handleConfirmSubrace,
    handleSelectGender,
    handleBack,
    handleBackToRaceSelection,
    handleBackToGenderSelection
  };
}
