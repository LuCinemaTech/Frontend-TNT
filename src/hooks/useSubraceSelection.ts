'use client';

import { useState, useCallback } from 'react';

interface UseSubraceSelectionOptions {
  totalSubraces: number;
}

interface UseSubraceSelectionReturn {
  selectedSubraceIndex: number;
  hoveredSubrace: number | null;
  isCardCycling: boolean;
  cyclingOutCard: number | null;
  setSelectedSubraceIndex: React.Dispatch<React.SetStateAction<number>>;
  setHoveredSubrace: React.Dispatch<React.SetStateAction<number | null>>;
  handleSubraceClick: (targetIndex: number) => void;
  handleSubraceDirectSelect: (targetIndex: number) => void;
  resetSubraceSelection: () => void;
}

export function useSubraceSelection({ totalSubraces }: UseSubraceSelectionOptions): UseSubraceSelectionReturn {
  const [selectedSubraceIndex, setSelectedSubraceIndex] = useState(0);
  const [hoveredSubrace, setHoveredSubrace] = useState<number | null>(null);
  const [isCardCycling, setIsCardCycling] = useState(false);
  const [cyclingOutCard, setCyclingOutCard] = useState<number | null>(null);

  const handleSubraceClick = useCallback((targetIndex: number) => {
    if (isCardCycling || totalSubraces === 0) return;
    
    let stepsToTarget = targetIndex > selectedSubraceIndex 
      ? targetIndex - selectedSubraceIndex 
      : totalSubraces - selectedSubraceIndex + targetIndex;
    
    if (stepsToTarget === 0) return;
    
    setIsCardCycling(true);
    setHoveredSubrace(null);
    
    let currentStep = 0;
    
    const cycleOneCard = () => {
      setCyclingOutCard(selectedSubraceIndex);
      
      setTimeout(() => {
        setSelectedSubraceIndex(prev => (prev + 1) % totalSubraces);
        setCyclingOutCard(null);
        
        currentStep++;
        
        if (currentStep < stepsToTarget) {
          setTimeout(cycleOneCard, 100);
        } else {
          setIsCardCycling(false);
        }
      }, 300);
    };
    
    cycleOneCard();
  }, [isCardCycling, totalSubraces, selectedSubraceIndex]);

  // Direct select without animation (for drag & drop)
  const handleSubraceDirectSelect = useCallback((targetIndex: number) => {
    if (isCardCycling || totalSubraces === 0) return;
    if (targetIndex === selectedSubraceIndex) return;
    setSelectedSubraceIndex(targetIndex);
    setHoveredSubrace(null);
  }, [isCardCycling, totalSubraces, selectedSubraceIndex]);

  const resetSubraceSelection = useCallback(() => {
    setSelectedSubraceIndex(0);
    setHoveredSubrace(null);
    setIsCardCycling(false);
    setCyclingOutCard(null);
  }, []);

  return {
    selectedSubraceIndex,
    hoveredSubrace,
    isCardCycling,
    cyclingOutCard,
    setSelectedSubraceIndex,
    setHoveredSubrace,
    handleSubraceClick,
    handleSubraceDirectSelect,
    resetSubraceSelection
  };
}
