import { useState, useCallback, useMemo } from 'react';
import type { DiceType, DiceInstance } from '@/types/dice';
import { DICE_TYPES } from '@/types/dice';
import { getDiceScale } from '@/utils/diceUtils';

interface UseDiceRollReturn {
  /** Current roll key - increments on each roll */
  rollKey: number;
  /** Whether dice are currently rolling */
  isRolling: boolean;
  /** Selected dice counts by type */
  selectedDice: Record<DiceType, number>;
  /** Generated dice instances for rendering */
  diceInstances: DiceInstance[];
  /** Total number of dice selected */
  totalDice: number;
  /** Calculated dice scale based on count */
  diceScale: number;
  /** Results from the last roll */
  results: number[];
  /** Total sum of all results */
  totalResult: number;
  /** Update dice count for a specific type */
  setDiceCount: (diceType: DiceType, count: number) => void;
  /** Start a new roll */
  roll: () => void;
  /** Handle when a die finishes rolling */
  onDieComplete: (result: number, index: number) => void;
  /** Reset all dice to zero */
  resetDice: () => void;
  /** Clear results */
  clearResults: () => void;
}

const initialDiceState: Record<DiceType, number> = {
  'd4': 0,
  'd6': 0,
  'd8': 0,
  'd10': 0,
  'd12': 0,
  'd20': 0,
  '%': 0,
};

/**
 * Custom hook for managing dice rolling state and logic
 */
export const useDiceRoll = (): UseDiceRollReturn => {
  const [rollKey, setRollKey] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [selectedDice, setSelectedDice] = useState<Record<DiceType, number>>(initialDiceState);
  const [results, setResults] = useState<number[]>([]);
  const [pendingResults, setPendingResults] = useState<Map<number, number>>(new Map());

  // Generate dice instances based on selection
  const diceInstances = useMemo((): DiceInstance[] => {
    const instances: DiceInstance[] = [];
    let globalIndex = 0;
    
    // If no dice selected, default to one d20
    const hasSelection = Object.values(selectedDice).some(count => count > 0);
    if (!hasSelection) {
      instances.push({ id: 'd20-0', type: 'd20', index: 0 });
      return instances;
    }
    
    DICE_TYPES.forEach((diceType) => {
      const count = selectedDice[diceType];
      for (let i = 0; i < count; i++) {
        instances.push({ 
          id: `${diceType}-${i}`, 
          type: diceType, 
          index: globalIndex++ 
        });
      }
    });
    
    return instances;
  }, [selectedDice]);

  const totalDice = diceInstances.length;
  const diceScale = getDiceScale(totalDice);
  const totalResult = useMemo(() => results.reduce((sum, r) => sum + r, 0), [results]);

  const setDiceCount = useCallback((diceType: DiceType, count: number) => {
    setSelectedDice(prev => ({
      ...prev,
      [diceType]: Math.max(0, Math.min(10, count)), // Clamp between 0-10
    }));
  }, []);

  const roll = useCallback(() => {
    setIsRolling(true);
    setResults([]);
    setPendingResults(new Map());
    setRollKey(prev => prev + 1);
  }, []);

  const onDieComplete = useCallback((result: number, index: number) => {
    setPendingResults(prev => {
      const next = new Map(prev);
      next.set(index, result);
      
      // Check if all dice have completed
      if (next.size === totalDice) {
        // Convert map to ordered array
        const orderedResults: number[] = [];
        for (let i = 0; i < totalDice; i++) {
          orderedResults.push(next.get(i) ?? 0);
        }
        setResults(orderedResults);
        setIsRolling(false);
      }
      
      return next;
    });
  }, [totalDice]);

  const resetDice = useCallback(() => {
    setSelectedDice(initialDiceState);
    setResults([]);
    setPendingResults(new Map());
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setPendingResults(new Map());
  }, []);

  return {
    rollKey,
    isRolling,
    selectedDice,
    diceInstances,
    totalDice,
    diceScale,
    results,
    totalResult,
    setDiceCount,
    roll,
    onDieComplete,
    resetDice,
    clearResults,
  };
};

export default useDiceRoll;
