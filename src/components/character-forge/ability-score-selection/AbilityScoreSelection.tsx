'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useWindowWidth } from '@/hooks/useWindowWidth';
import { DiceRoller } from '@/components/dice';
import {
  AbilityScores,
  AbilityMethod,
  AbilityName,
  STANDARD_ARRAY,
  POINT_BUY_COSTS,
  POINT_BUY_TOTAL,
  POINT_BUY_MIN,
  POINT_BUY_MAX,
  DEFAULT_ABILITY_SCORES,
  ABILITY_INFO,
} from '@/types/characterForge';

// Ability score colors
const ABILITY_COLORS: Record<AbilityName, string> = {
  STR: '#dc2626', // Red
  DEX: '#22c55e', // Green
  CON: '#f97316', // Orange
  INT: '#3b82f6', // Blue
  WIS: '#a855f7', // Purple
  CHA: '#ec4899', // Pink
};

const ABILITIES: AbilityName[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

interface AbilityPointsSelectionProps {
  // Current state
  abilityMethod: AbilityMethod | null;
  abilityScores: AbilityScores;
  rolledScores: number[];
  
  // Race bonuses (e.g., +2 CHA, +1 INT) - fixed in bloodline mode
  raceBonuses?: Partial<AbilityScores>;
  
  // View mode: 'bloodline' = fixed bonuses, 'lineage' = choose your own
  viewMode?: 'bloodline' | 'lineage';
  
  // For lineage mode: user's chosen bonus placement
  lineageBonuses?: Partial<AbilityScores>;
  onLineageBonusesChange?: (bonuses: Partial<AbilityScores>) => void;
  
  // Callbacks
  onMethodChange: (method: AbilityMethod) => void;
  onScoresChange: (scores: AbilityScores) => void;
  onRolledScoresChange: (scores: number[]) => void;
  onConfirm?: () => void;
}

// Helper to roll 4d6 drop lowest
function roll4d6DropLowest(): number {
  const rolls = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
  rolls.sort((a, b) => b - a); // Sort descending
  return rolls[0] + rolls[1] + rolls[2]; // Sum top 3
}

export function AbilityScoreSelection({
  abilityMethod,
  abilityScores = DEFAULT_ABILITY_SCORES,
  rolledScores = [],
  raceBonuses = {},
  viewMode = 'bloodline',
  lineageBonuses = {},
  onLineageBonusesChange,
  onMethodChange,
  onScoresChange,
  onRolledScoresChange,
  onConfirm,
}: AbilityPointsSelectionProps) {
  const { windowWidth } = useWindowWidth();
  const is1080p = windowWidth < 2000;

  // State for dice rolling animation
  const [isDiceRolling, setIsDiceRolling] = useState(false);
  const [currentDiceResult, setCurrentDiceResult] = useState<number | null>(null);
  
  // State for reroll 1s and 2s option
  const [rerollOnesAndTwos, setRerollOnesAndTwos] = useState(false);

  // Ensure abilityScores is never undefined
  const safeAbilityScores = abilityScores ?? DEFAULT_ABILITY_SCORES;
  
  // Effective bonuses: fixed raceBonuses in bloodline mode, user-chosen in lineage mode
  const effectiveBonuses = viewMode === 'lineage' ? lineageBonuses : raceBonuses;

  // For standard array: track which values are assigned where (by index)
  const [standardArrayAssignments, setStandardArrayAssignments] = useState<Record<AbilityName, number | null>>({
    STR: null, DEX: null, CON: null, INT: null, WIS: null, CHA: null,
  });

  // For roll manual: track entered values
  const [manualRolls, setManualRolls] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  // Track by INDEX not value - allows duplicate values to work
  const [rollAssignments, setRollAssignments] = useState<Record<AbilityName, number | null>>({
    STR: null, DEX: null, CON: null, INT: null, WIS: null, CHA: null,
  });

  // Point buy: calculate remaining points
  const pointsSpent = useMemo(() => {
    if (abilityMethod !== 'point-buy') return 0;
    return ABILITIES.reduce((sum, ability) => {
      return sum + (POINT_BUY_COSTS[safeAbilityScores[ability]] || 0);
    }, 0);
  }, [abilityMethod, safeAbilityScores]);

  const pointsRemaining = POINT_BUY_TOTAL - pointsSpent;

  // Check if selection is complete based on method
  const isComplete = useMemo(() => {
    if (!abilityMethod) return false;

    switch (abilityMethod) {
      case 'standard-array':
        return Object.values(standardArrayAssignments).every(v => v !== null);
      case 'point-buy':
        return pointsRemaining === 0;
      case 'roll-digital':
        return rolledScores.length === 6 && Object.values(rollAssignments).every(v => v !== null);
      case 'roll-manual':
        return manualRolls.every(v => v >= 3 && v <= 18) && Object.values(rollAssignments).every(v => v !== null);
      default:
        return false;
    }
  }, [abilityMethod, standardArrayAssignments, pointsRemaining, rolledScores, rollAssignments, manualRolls]);

  // Handle method change
  const handleMethodSelect = useCallback((method: AbilityMethod) => {
    onMethodChange(method);
    // Reset scores when changing method
    onScoresChange({ ...DEFAULT_ABILITY_SCORES });
    setStandardArrayAssignments({ STR: null, DEX: null, CON: null, INT: null, WIS: null, CHA: null });
    setRollAssignments({ STR: null, DEX: null, CON: null, INT: null, WIS: null, CHA: null });
    if (method !== 'roll-digital') {
      onRolledScoresChange([]);
    }
  }, [onMethodChange, onScoresChange, onRolledScoresChange]);

  // Point buy: increase/decrease ability
  const handlePointBuyChange = useCallback((ability: AbilityName, delta: number) => {
    const currentValue = safeAbilityScores[ability];
    const newValue = currentValue + delta;
    
    if (newValue < POINT_BUY_MIN || newValue > POINT_BUY_MAX) return;
    
    const currentCost = POINT_BUY_COSTS[currentValue];
    const newCost = POINT_BUY_COSTS[newValue];
    const costDelta = newCost - currentCost;
    
    if (pointsRemaining - costDelta < 0) return; // Not enough points
    
    onScoresChange({ ...safeAbilityScores, [ability]: newValue });
  }, [safeAbilityScores, pointsRemaining, onScoresChange]);

  // Standard array: assign value to ability
  const handleStandardArrayAssign = useCallback((ability: AbilityName, value: number | null) => {
    // First remove this value from any other ability
    const newAssignments = { ...standardArrayAssignments };
    
    // If we're assigning a new value, remove it from wherever it was
    if (value !== null) {
      ABILITIES.forEach(ab => {
        if (newAssignments[ab] === value) {
          newAssignments[ab] = null;
        }
      });
    }
    
    newAssignments[ability] = value;
    setStandardArrayAssignments(newAssignments);
    
    // Update ability scores
    const newScores: AbilityScores = { ...DEFAULT_ABILITY_SCORES };
    ABILITIES.forEach(ab => {
      if (newAssignments[ab] !== null) {
        newScores[ab] = newAssignments[ab]!;
      }
    });
    onScoresChange(newScores);
  }, [standardArrayAssignments, onScoresChange]);

  // Track pending dice results (before confirming)
  const [pendingDiceResults, setPendingDiceResults] = useState<number[]>([]);
  const [isWaitingForConfirm, setIsWaitingForConfirm] = useState(false);
  
  // Track which die to reroll (triggered from UI)
  const [rerollDieIndex, setRerollDieIndex] = useState<number | null>(null);

  // Handle when dice are pending (waiting for potential reroll or confirm)
  const handlePendingResults = useCallback((diceResults: number[]) => {
    setPendingDiceResults(diceResults);
    setIsWaitingForConfirm(true);
  }, []);

  // Handle when a reroll is triggered (dice still rolling)
  const handleRerollTriggered = useCallback(() => {
    setIsWaitingForConfirm(false);
  }, []);
  
  // Handle reroll button click in UI
  const handleRerollButtonClick = useCallback((index: number) => {
    setRerollDieIndex(index);
  }, []);
  
  // Clear the reroll index after it's been handled
  const handleRerollHandled = useCallback(() => {
    setRerollDieIndex(null);
  }, []);

  // Handle when all 4 dice have completed rolling - calculate 4d6 drop lowest
  const handleAllDiceComplete = useCallback((diceResults: number[]) => {
    // If reroll mode is enabled, this is called when no more 1s/2s exist
    // The results are final
    if (rerollOnesAndTwos) {
      // Store final results and wait for confirm
      setPendingDiceResults(diceResults);
      setIsWaitingForConfirm(true);
      return;
    }
    
    // Sort descending and take top 3 for the sum
    const sorted = [...diceResults].sort((a, b) => b - a);
    const sum = sorted.slice(0, 3).reduce((a, b) => a + b, 0);
    
    // Keep rolls in order they were rolled (no sorting)
    const newRolls = [...rolledScores, sum];
    onRolledScoresChange(newRolls);
    setIsDiceRolling(false);
  }, [rolledScores, onRolledScoresChange, rerollOnesAndTwos]);

  // Confirm the current roll and calculate final sum
  const handleConfirmRoll = useCallback(() => {
    if (pendingDiceResults.length === 0) return;
    
    // Sort descending and take top 3 for the sum
    const sorted = [...pendingDiceResults].sort((a, b) => b - a);
    const sum = sorted.slice(0, 3).reduce((a, b) => a + b, 0);
    
    // Keep rolls in order they were rolled (no sorting)
    const newRolls = [...rolledScores, sum];
    onRolledScoresChange(newRolls);
    
    // Reset pending state
    setPendingDiceResults([]);
    setIsWaitingForConfirm(false);
    setIsDiceRolling(false);
  }, [pendingDiceResults, rolledScores, onRolledScoresChange]);

  // Roll digital with dice animation - one roll at a time
  const handleRollDigital = useCallback(() => {
    if (isDiceRolling || isWaitingForConfirm) return; // Prevent multiple clicks during animation or waiting for confirm
    
    // If already have 6 rolls, reset
    if (rolledScores.length >= 6) {
      onRolledScoresChange([]);
      setRollAssignments({ STR: null, DEX: null, CON: null, INT: null, WIS: null, CHA: null });
      onScoresChange({ ...DEFAULT_ABILITY_SCORES });
      setPendingDiceResults([]);
      setIsWaitingForConfirm(false);
      return;
    }
    
    setIsDiceRolling(true);
    setCurrentDiceResult(null);
    setPendingDiceResults([]);
    setIsWaitingForConfirm(false);
    // The actual result will come from handleAllDiceComplete when dice finish rolling
  }, [onRolledScoresChange, onScoresChange, isDiceRolling, rolledScores, isWaitingForConfirm]);

  // Roll assignment (for both digital and manual) - now tracks by INDEX
  const handleRollAssign = useCallback((ability: AbilityName, index: number | null) => {
    const scores = abilityMethod === 'roll-digital' ? rolledScores : manualRolls;
    const newAssignments = { ...rollAssignments };
    
    // If we're assigning a new index, remove it from wherever it was assigned
    if (index !== null) {
      ABILITIES.forEach(ab => {
        if (newAssignments[ab] === index) {
          newAssignments[ab] = null;
        }
      });
    }
    
    newAssignments[ability] = index;
    setRollAssignments(newAssignments);
    
    // Update ability scores - look up value from index
    const newScores: AbilityScores = { ...DEFAULT_ABILITY_SCORES };
    ABILITIES.forEach(ab => {
      if (newAssignments[ab] !== null) {
        newScores[ab] = scores[newAssignments[ab]!];
      }
    });
    onScoresChange(newScores);
  }, [abilityMethod, rolledScores, manualRolls, rollAssignments, onScoresChange]);

  // Get available indices for dropdown based on method - returns array of {index, value}
  const getAvailableRollIndices = useCallback((ability: AbilityName): {index: number, value: number}[] => {
    const scores = abilityMethod === 'roll-digital' ? rolledScores : manualRolls;
    const assignedIndices = Object.entries(rollAssignments)
      .filter(([ab, idx]) => idx !== null && ab !== ability)
      .map(([, idx]) => idx!);
    
    return scores
      .map((value, index) => ({ index, value }))
      .filter(item => !assignedIndices.includes(item.index));
  }, [abilityMethod, rollAssignments, rolledScores, manualRolls]);

  // Get available values for dropdown based on method (for standard array)
  const getAvailableValues = useCallback((ability: AbilityName): number[] => {
    if (abilityMethod === 'standard-array') {
      const assigned = Object.entries(standardArrayAssignments)
        .filter(([ab, v]) => v !== null && ab !== ability)
        .map(([, v]) => v!);
      return [...STANDARD_ARRAY].filter(v => !assigned.includes(v));
    }
    
    if (abilityMethod === 'roll-digital' || abilityMethod === 'roll-manual') {
      const scores = abilityMethod === 'roll-digital' ? rolledScores : manualRolls;
      const assigned = Object.entries(rollAssignments)
        .filter(([ab, v]) => v !== null && ab !== ability)
        .map(([, v]) => v!);
      return scores.filter(v => !assigned.includes(v) || v === rollAssignments[ability]);
    }
    
    return [];
  }, [abilityMethod, standardArrayAssignments, rollAssignments, rolledScores, manualRolls]);

  // Calculate final score with racial bonus (uses effectiveBonuses based on viewMode)
  const getFinalScore = useCallback((ability: AbilityName) => {
    const base = safeAbilityScores[ability];
    const bonus = effectiveBonuses[ability] || 0;
    return base + bonus;
  }, [safeAbilityScores, effectiveBonuses]);

  // Calculate modifier
  const getModifier = useCallback((score: number) => {
    return Math.floor((score - 10) / 2);
  }, []);

  const formatModifier = useCallback((mod: number) => {
    return mod >= 0 ? `+${mod}` : `${mod}`;
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        gap: 'clamp(8px, 0.5vw, 12px)',
        overflow: 'hidden',
      }}
    >
      {/* Left Side: Ability Scores Section (57% of space = 40% of total) */}
      <div
        style={{
          flex: '1 1 57%',
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(8px, 0.5vw, 12px)',
          minHeight: 0,
          minWidth: 0,
        }}
      >
        {/* Method Selection - Compact Row */}
        <div
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: 'clamp(8px, 0.5vw, 12px)',
            border: '1px solid rgba(147, 112, 219, 0.3)',
            padding: 'clamp(8px, 0.5vw, 12px)',
            flexShrink: 0,
          }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center',
            gap: 'clamp(8px, 0.5vw, 12px)',
          }}>
            <span style={{ 
              color: 'rgba(255, 255, 255, 0.7)', 
              fontSize: 'clamp(10px, 0.6vw, 12px)',
              fontWeight: '500',
              whiteSpace: 'nowrap',
            }}>
              Method:
            </span>
            <div style={{ 
              display: 'flex', 
              gap: 'clamp(4px, 0.3vw, 8px)',
              flex: 1,
            }}>
              {/* Standard Array */}
              <button
                onClick={() => handleMethodSelect('standard-array')}
                style={{
                  flex: 1,
                  padding: 'clamp(4px, 0.3vw, 8px) clamp(6px, 0.4vw, 10px)',
                  borderRadius: 'clamp(4px, 0.3vw, 6px)',
                  border: abilityMethod === 'standard-array' 
                    ? '1px solid rgba(147, 112, 219, 0.8)' 
                    : '1px solid rgba(255, 255, 255, 0.15)',
                  backgroundColor: abilityMethod === 'standard-array' 
                    ? 'rgba(147, 112, 219, 0.2)' 
                    : 'rgba(255, 255, 255, 0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                }}
              >
                <div style={{ 
                  color: '#fff', 
                  fontWeight: '600', 
                  fontSize: 'clamp(9px, 0.55vw, 11px)',
                }}>
                  Standard
                </div>
              </button>

              {/* Point Buy */}
              <button
                onClick={() => handleMethodSelect('point-buy')}
                style={{
                  flex: 1,
                  padding: 'clamp(4px, 0.3vw, 8px) clamp(6px, 0.4vw, 10px)',
                  borderRadius: 'clamp(4px, 0.3vw, 6px)',
                  border: abilityMethod === 'point-buy' 
                    ? '1px solid rgba(147, 112, 219, 0.8)' 
                    : '1px solid rgba(255, 255, 255, 0.15)',
                  backgroundColor: abilityMethod === 'point-buy' 
                    ? 'rgba(147, 112, 219, 0.2)' 
                    : 'rgba(255, 255, 255, 0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                }}
              >
                <div style={{ 
                  color: '#fff', 
                  fontWeight: '600', 
                  fontSize: 'clamp(9px, 0.55vw, 11px)',
                }}>
                  Point Buy
                </div>
              </button>

              {/* Roll Digital */}
              <button
                onClick={() => handleMethodSelect('roll-digital')}
                style={{
                  flex: 1,
                  padding: 'clamp(4px, 0.3vw, 8px) clamp(6px, 0.4vw, 10px)',
                  borderRadius: 'clamp(4px, 0.3vw, 6px)',
                  border: abilityMethod === 'roll-digital' 
                    ? '1px solid rgba(147, 112, 219, 0.8)' 
                    : '1px solid rgba(255, 255, 255, 0.15)',
                  backgroundColor: abilityMethod === 'roll-digital' 
                    ? 'rgba(147, 112, 219, 0.2)' 
                    : 'rgba(255, 255, 255, 0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                }}
              >
                <div style={{ 
                  color: '#fff', 
                  fontWeight: '600', 
                  fontSize: 'clamp(9px, 0.55vw, 11px)',
                }}>
                  Roll
                </div>
              </button>

              {/* Roll Manual */}
              <button
                onClick={() => handleMethodSelect('roll-manual')}
                style={{
                  flex: 1,
                  padding: 'clamp(4px, 0.3vw, 8px) clamp(6px, 0.4vw, 10px)',
                  borderRadius: 'clamp(4px, 0.3vw, 6px)',
                  border: abilityMethod === 'roll-manual' 
                    ? '1px solid rgba(147, 112, 219, 0.8)' 
                    : '1px solid rgba(255, 255, 255, 0.15)',
                  backgroundColor: abilityMethod === 'roll-manual' 
                    ? 'rgba(147, 112, 219, 0.2)' 
                    : 'rgba(255, 255, 255, 0.03)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                }}
              >
                <div style={{ 
                  color: '#fff', 
                  fontWeight: '600', 
                  fontSize: 'clamp(9px, 0.55vw, 11px)',
                }}>
                  Manual
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Main Ability Scores Container */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: 'clamp(8px, 0.5vw, 12px)',
            border: '1px solid rgba(147, 112, 219, 0.3)',
            padding: 'clamp(8px, 0.5vw, 12px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
        {/* Lineage Bonus Placement - Only shown in lineage mode */}
        {viewMode === 'lineage' && (
          <div
            style={{
              marginBottom: 'clamp(8px, 0.5vw, 12px)',
              paddingBottom: 'clamp(8px, 0.5vw, 12px)',
              borderBottom: '1px solid rgba(34, 197, 94, 0.2)',
            }}
          >
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: 'clamp(6px, 0.4vw, 10px)',
            }}>
              <span style={{ 
                color: 'rgba(255, 255, 255, 0.9)', 
                fontSize: 'clamp(11px, 0.7vw, 14px)',
                fontWeight: '600',
              }}>
                Lineage Ability Bonus
              </span>
            </div>

            <div style={{ 
              display: 'flex', 
              flexDirection: 'column',
              gap: 'clamp(6px, 0.4vw, 10px)',
            }}>
              {/* +2 Bonus Selector */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 'clamp(8px, 0.5vw, 12px)',
              }}>
                <span style={{
                  color: '#22c55e',
                  fontWeight: '700',
                  fontSize: 'clamp(11px, 0.7vw, 14px)',
                  minWidth: '30px',
                }}>
                  +2
                </span>
                <select
                  value={Object.entries(lineageBonuses).find(([_, v]) => v === 2)?.[0] || ''}
                  onChange={(e) => {
                    if (!onLineageBonusesChange) return;
                    const newBonuses = { ...lineageBonuses };
                    // Remove existing +2
                    Object.keys(newBonuses).forEach(ab => {
                      if (newBonuses[ab as AbilityName] === 2) delete newBonuses[ab as AbilityName];
                    });
                    // Add new +2 if selected
                    if (e.target.value) {
                      newBonuses[e.target.value as AbilityName] = 2;
                    }
                    onLineageBonusesChange(newBonuses);
                  }}
                  style={{
                    flex: 1,
                    padding: 'clamp(4px, 0.3vw, 8px) clamp(8px, 0.5vw, 12px)',
                    borderRadius: 'clamp(4px, 0.25vw, 6px)',
                    border: '1px solid rgba(34, 197, 94, 0.4)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    color: '#fff',
                    fontSize: 'clamp(11px, 0.7vw, 14px)',
                    cursor: 'pointer',
                  }}
                >
                  <option value="" style={{ backgroundColor: '#1a1a2e' }}>Choose Ability Bonus</option>
                  {ABILITIES.filter(ab => lineageBonuses[ab] !== 1).map(ability => (
                    <option key={ability} value={ability} style={{ backgroundColor: '#1a1a2e', color: ABILITY_COLORS[ability] }}>
                      {ability} - {ABILITY_INFO[ability].name}
                    </option>
                  ))}
                </select>
              </div>

              {/* +1 Bonus Selector */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 'clamp(8px, 0.5vw, 12px)',
              }}>
                <span style={{
                  color: '#22c55e',
                  fontWeight: '700',
                  fontSize: 'clamp(11px, 0.7vw, 14px)',
                  minWidth: '30px',
                }}>
                  +1
                </span>
                <select
                  value={Object.entries(lineageBonuses).find(([_, v]) => v === 1)?.[0] || ''}
                  onChange={(e) => {
                    if (!onLineageBonusesChange) return;
                    const newBonuses = { ...lineageBonuses };
                    // Remove existing +1
                    Object.keys(newBonuses).forEach(ab => {
                      if (newBonuses[ab as AbilityName] === 1) delete newBonuses[ab as AbilityName];
                    });
                    // Add new +1 if selected
                    if (e.target.value) {
                      newBonuses[e.target.value as AbilityName] = 1;
                    }
                    onLineageBonusesChange(newBonuses);
                  }}
                  style={{
                    flex: 1,
                    padding: 'clamp(4px, 0.3vw, 8px) clamp(8px, 0.5vw, 12px)',
                    borderRadius: 'clamp(4px, 0.25vw, 6px)',
                    border: '1px solid rgba(34, 197, 94, 0.4)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    color: '#fff',
                    fontSize: 'clamp(11px, 0.7vw, 14px)',
                    cursor: 'pointer',
                  }}
                >
                  <option value="" style={{ backgroundColor: '#1a1a2e' }}>Choose Ability Bonus</option>
                  {ABILITIES.filter(ab => lineageBonuses[ab] !== 2).map(ability => (
                    <option key={ability} value={ability} style={{ backgroundColor: '#1a1a2e', color: ABILITY_COLORS[ability] }}>
                      {ability} - {ABILITY_INFO[ability].name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Racial Bonus Display - Only shown in bloodline mode when bonuses exist */}
        {viewMode === 'bloodline' && Object.keys(raceBonuses).length > 0 && (
          <div
            style={{
              marginBottom: 'clamp(8px, 0.5vw, 12px)',
              paddingBottom: 'clamp(8px, 0.5vw, 12px)',
              borderBottom: '1px solid rgba(255, 107, 53, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(12px, 0.8vw, 18px)',
            }}
          >
            <span style={{
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: 'clamp(10px, 0.65vw, 13px)',
            }}>
              Racial Bonus:
            </span>
            {Object.entries(raceBonuses).map(([ab, val]) => (
              <span key={ab} style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{
                  color: '#22c55e',
                  fontWeight: '700',
                  fontSize: 'clamp(11px, 0.7vw, 14px)',
                }}>
                  +{val}
                </span>
                <span style={{
                  color: ABILITY_COLORS[ab as AbilityName],
                  fontWeight: '600',
                  fontSize: 'clamp(10px, 0.65vw, 13px)',
                }}>
                  {ab}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* Header with points remaining (for point buy) */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: 'clamp(8px, 0.5vw, 12px)',
          flexShrink: 0,
        }}>
          <h3 style={{ 
            color: '#fff', 
            margin: 0, 
            fontSize: 'clamp(12px, 0.8vw, 16px)',
            fontWeight: '600',
          }}>
            Roll your Ability Score Points
          </h3>
        </div>

        {/* Values Display - unified for all methods */}
        {abilityMethod && (
          <div style={{
            display: 'flex',
            gap: 'clamp(6px, 0.4vw, 10px)',
            marginBottom: 'clamp(8px, 0.5vw, 12px)',
            padding: 'clamp(6px, 0.4vw, 10px)',
            backgroundColor: 'rgba(147, 112, 219, 0.1)',
            borderRadius: 'clamp(5px, 0.3vw, 8px)',
            border: '1px solid rgba(147, 112, 219, 0.2)',
            flexShrink: 0,
            alignItems: 'center',
          }}>
            {/* Point Buy: Show points remaining */}
            {abilityMethod === 'point-buy' && (
              <>
                <span style={{ 
                  color: 'rgba(255, 255, 255, 0.6)', 
                  fontSize: 'clamp(10px, 0.65vw, 13px)',
                }}>
                  Points Remaining:
                </span>
                <span style={{ 
                  color: pointsRemaining > 0 ? '#fbbf24' : '#22c55e',
                  fontWeight: '700',
                fontSize: 'clamp(14px, 0.9vw, 18px)',
                padding: '4px 12px',
                backgroundColor: pointsRemaining > 0 ? 'rgba(251, 191, 36, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                borderRadius: '6px',
                minWidth: 'clamp(40px, 2.5vw, 50px)',
                textAlign: 'center',
              }}>
                {pointsRemaining}
              </span>
            </>
          )}
          
          {/* Standard Array: Show fixed values */}
          {abilityMethod === 'standard-array' && (
            <>
              <span style={{ 
                color: 'rgba(255, 255, 255, 0.6)', 
                fontSize: 'clamp(10px, 0.65vw, 13px)',
              }}>
                Standard Array:
              </span>
              {STANDARD_ARRAY.map((value, index) => {
                const isAssigned = Object.values(standardArrayAssignments).includes(value);
                return (
                  <div
                    key={index}
                    style={{
                      width: 'clamp(36px, 2.5vw, 50px)',
                      padding: 'clamp(3px, 0.2vw, 6px)',
                      backgroundColor: isAssigned ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: 'clamp(3px, 0.2vw, 5px)',
                      color: isAssigned ? 'rgba(255, 255, 255, 0.5)' : '#fff',
                      fontSize: 'clamp(11px, 0.7vw, 14px)',
                      textAlign: 'center',
                      fontWeight: '600',
                    }}
                  >
                    {value}
                  </div>
                );
              })}
            </>
          )}
          
          {/* Roll Digital: Show rolled values */}
          {abilityMethod === 'roll-digital' && (
            <>
              <span style={{ 
                color: 'rgba(255, 255, 255, 0.6)', 
                fontSize: 'clamp(10px, 0.65vw, 13px)',
              }}>
                Your Rolls:
              </span>
              {[0, 1, 2, 3, 4, 5].map((index) => {
                const value = rolledScores[index];
                // Now check if this INDEX is assigned, not the value
                const isAssigned = Object.values(rollAssignments).includes(index);
                return (
                  <div
                    key={index}
                    style={{
                      width: 'clamp(36px, 2.5vw, 50px)',
                      padding: 'clamp(3px, 0.2vw, 6px)',
                      backgroundColor: value !== undefined 
                        ? (isAssigned ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.1)')
                        : 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: 'clamp(3px, 0.2vw, 5px)',
                      color: value !== undefined 
                        ? (isAssigned ? 'rgba(255, 255, 255, 0.5)' : '#fff')
                        : 'rgba(255, 255, 255, 0.2)',
                      fontSize: 'clamp(11px, 0.7vw, 14px)',
                      textAlign: 'center',
                      fontWeight: '600',
                    }}
                  >
                    {value !== undefined ? value : '-'}
                  </div>
                );
              })}
            </>
          )}
          
          {/* Manual: Editable input boxes */}
          {abilityMethod === 'roll-manual' && (
            <>
              <span style={{ 
                color: 'rgba(255, 255, 255, 0.6)', 
                fontSize: 'clamp(10px, 0.65vw, 13px)',
              }}>
                Enter Rolls:
              </span>
              {manualRolls.map((roll, index) => (
                <input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={roll || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    const newRolls = [...manualRolls];
                    newRolls[index] = Math.min(18, Math.max(0, val));
                    setManualRolls(newRolls);
                  }}
                  style={{
                    width: 'clamp(36px, 2.5vw, 50px)',
                    padding: 'clamp(3px, 0.2vw, 6px)',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: 'clamp(3px, 0.2vw, 5px)',
                    color: '#fff',
                    fontSize: 'clamp(11px, 0.7vw, 14px)',
                    textAlign: 'center',
                    fontWeight: '600',
                    MozAppearance: 'textfield',
                    WebkitAppearance: 'none',
                  }}
                />
              ))}
            </>
          )}
          </div>
        )}

        {/* Ability Score Grid */}
        <div 
          className="orange-scrollbar"
          style={{ 
            flex: 1, 
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(6px, 0.4vw, 10px)',
          }}
        >
          {ABILITIES.map((ability) => {
            const baseScore = safeAbilityScores[ability];
            const raceBonus = effectiveBonuses[ability] || 0;
            const finalScore = getFinalScore(ability);
            const modifier = getModifier(finalScore);
            const color = ABILITY_COLORS[ability];

            return (
              <div
                key={ability}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: 'clamp(6px, 0.4vw, 10px)',
                  border: `1px solid ${color}25`,
                  padding: 'clamp(8px, 0.5vw, 12px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'clamp(4px, 0.3vw, 8px)',
                }}
              >
                {/* Ability Name */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ 
                      color, 
                      fontWeight: '700', 
                      fontSize: 'clamp(11px, 0.7vw, 14px)',
                    }}>
                      {ability}
                    </div>
                    <div style={{ 
                      color: 'rgba(255, 255, 255, 0.4)', 
                      fontSize: 'clamp(8px, 0.5vw, 10px)',
                    }}>
                      {ABILITY_INFO[ability].name}
                    </div>
                  </div>
                  
                  {/* Modifier Display */}
                  <div style={{
                    backgroundColor: `${color}15`,
                    padding: 'clamp(4px, 0.25vw, 6px) clamp(8px, 0.5vw, 10px)',
                    borderRadius: 'clamp(4px, 0.25vw, 6px)',
                    textAlign: 'center',
                  }}>
                    <div style={{ 
                      color, 
                      fontWeight: '700', 
                      fontSize: 'clamp(14px, 0.9vw, 18px)',
                    }}>
                      {formatModifier(modifier)}
                    </div>
                  </div>
                </div>

                {/* Score Control */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  gap: 'clamp(6px, 0.4vw, 10px)',
                }}>
                  {/* Point Buy Controls */}
                  {abilityMethod === 'point-buy' && (
                    <>
                      <button
                        onClick={() => handlePointBuyChange(ability, -1)}
                        disabled={baseScore <= POINT_BUY_MIN}
                        style={{
                          width: 'clamp(22px, 1.4vw, 28px)',
                          height: 'clamp(22px, 1.4vw, 28px)',
                          borderRadius: '50%',
                          border: 'none',
                          backgroundColor: baseScore <= POINT_BUY_MIN 
                            ? 'rgba(255, 255, 255, 0.1)' 
                            : `${color}40`,
                          color: baseScore <= POINT_BUY_MIN 
                            ? 'rgba(255, 255, 255, 0.3)' 
                            : '#fff',
                          cursor: baseScore <= POINT_BUY_MIN ? 'not-allowed' : 'pointer',
                          fontSize: 'clamp(12px, 0.8vw, 16px)',
                          fontWeight: '700',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        −
                      </button>
                      <div style={{
                        minWidth: 'clamp(40px, 2.5vw, 55px)',
                        textAlign: 'center',
                      }}>
                        <span style={{ 
                          color: '#fff', 
                          fontWeight: '700', 
                          fontSize: 'clamp(16px, 1vw, 20px)',
                        }}>
                          {baseScore}
                        </span>
                        {raceBonus !== 0 && (
                          <span style={{ 
                            color: '#22c55e', 
                            fontWeight: '600', 
                            fontSize: 'clamp(10px, 0.65vw, 13px)',
                            marginLeft: '3px',
                          }}>
                            +{raceBonus}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handlePointBuyChange(ability, 1)}
                        disabled={baseScore >= POINT_BUY_MAX || pointsRemaining <= 0}
                        style={{
                          width: 'clamp(22px, 1.4vw, 28px)',
                          height: 'clamp(22px, 1.4vw, 28px)',
                          borderRadius: '50%',
                          border: 'none',
                          backgroundColor: (baseScore >= POINT_BUY_MAX || pointsRemaining <= 0)
                            ? 'rgba(255, 255, 255, 0.1)' 
                            : `${color}40`,
                          color: (baseScore >= POINT_BUY_MAX || pointsRemaining <= 0)
                            ? 'rgba(255, 255, 255, 0.3)' 
                            : '#fff',
                          cursor: (baseScore >= POINT_BUY_MAX || pointsRemaining <= 0) ? 'not-allowed' : 'pointer',
                          fontSize: 'clamp(12px, 0.8vw, 16px)',
                          fontWeight: '700',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        +
                      </button>
                    </>
                  )}

                  {/* Standard Array / Roll Dropdown */}
                  {(abilityMethod === 'standard-array' || abilityMethod === 'roll-digital' || abilityMethod === 'roll-manual') && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                      <select
                        value={
                          abilityMethod === 'standard-array' 
                            ? (standardArrayAssignments[ability] ?? '') 
                            : (rollAssignments[ability] !== null ? rollAssignments[ability] : '')
                        }
                        onChange={(e) => {
                          const value = e.target.value ? parseInt(e.target.value) : null;
                          if (abilityMethod === 'standard-array') {
                            handleStandardArrayAssign(ability, value);
                          } else {
                            // For roll methods, value is now an INDEX
                            handleRollAssign(ability, value);
                          }
                        }}
                        style={{
                          padding: 'clamp(4px, 0.25vw, 6px) clamp(8px, 0.5vw, 12px)',
                          fontSize: 'clamp(12px, 0.8vw, 16px)',
                          fontWeight: '700',
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          border: `1px solid ${color}40`,
                          borderRadius: 'clamp(4px, 0.25vw, 6px)',
                          color: '#fff',
                          cursor: 'pointer',
                          minWidth: 'clamp(60px, 4vw, 80px)',
                        }}
                      >
                        <option value="">--</option>
                        {abilityMethod === 'standard-array' && getAvailableValues(ability).map((value, idx) => (
                          <option key={`${ability}-${value}-${idx}`} value={value} style={{ backgroundColor: '#1a1a2e' }}>
                            {value}
                          </option>
                        ))}
                        {(abilityMethod === 'roll-digital' || abilityMethod === 'roll-manual') && 
                          getAvailableRollIndices(ability).map(({ index, value }) => (
                            <option key={`${ability}-idx-${index}`} value={index} style={{ backgroundColor: '#1a1a2e' }}>
                              {value}
                            </option>
                          ))
                        }
                        {/* Show current value if it's assigned and not in available values */}
                        {abilityMethod === 'standard-array' && standardArrayAssignments[ability] !== null && 
                         !getAvailableValues(ability).includes(standardArrayAssignments[ability]!) && (
                          <option key={`${ability}-current`} value={standardArrayAssignments[ability]!} style={{ backgroundColor: '#1a1a2e' }}>
                            {standardArrayAssignments[ability]}
                          </option>
                        )}
                        {(abilityMethod === 'roll-digital' || abilityMethod === 'roll-manual') && rollAssignments[ability] !== null && (
                          (() => {
                            const scores = abilityMethod === 'roll-digital' ? rolledScores : manualRolls;
                            const currentIndex = rollAssignments[ability]!;
                            const isInAvailable = getAvailableRollIndices(ability).some(item => item.index === currentIndex);
                            if (!isInAvailable) {
                              return (
                                <option key={`${ability}-roll-current`} value={currentIndex} style={{ backgroundColor: '#1a1a2e' }}>
                                  {scores[currentIndex]}
                                </option>
                              );
                            }
                            return null;
                          })()
                        )}
                      </select>
                      {raceBonus !== 0 && (
                        <span style={{ 
                          color: '#22c55e', 
                          fontWeight: '600', 
                          fontSize: 'clamp(8px, 0.5vw, 10px)',
                        }}>
                          (+{raceBonus} racial)
                        </span>
                      )}
                    </div>
                  )}

                  {/* No method selected */}
                  {!abilityMethod && (
                    <div style={{ 
                      color: 'rgba(255, 255, 255, 0.3)', 
                      fontSize: 'clamp(10px, 0.65vw, 13px)',
                      fontStyle: 'italic',
                    }}>
                      Select method
                    </div>
                  )}
                </div>

                {/* Point cost (for point buy) */}
                {abilityMethod === 'point-buy' && (
                  <div style={{ 
                    textAlign: 'center',
                    color: 'rgba(255, 255, 255, 0.4)',
                    fontSize: 'clamp(8px, 0.5vw, 10px)',
                  }}>
                    Cost: {POINT_BUY_COSTS[baseScore]} pts
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Confirm Button */}
        <div style={{ 
          marginTop: 'clamp(6px, 0.4vw, 10px)',
          display: 'flex',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <button
            onClick={onConfirm}
            disabled={!isComplete}
            style={{
              padding: 'clamp(6px, 0.4vw, 10px) clamp(20px, 1.2vw, 30px)',
              borderRadius: 'clamp(5px, 0.35vw, 8px)',
              border: 'none',
              backgroundColor: isComplete
                ? 'rgba(147, 112, 219, 0.8)'
                : 'rgba(255, 255, 255, 0.1)',
              color: isComplete ? '#fff' : 'rgba(255, 255, 255, 0.4)',
              fontWeight: '600',
              fontSize: 'clamp(10px, 0.65vw, 14px)',
              cursor: isComplete ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease',
            }}
          >
            Confirm Ability Scores
          </button>
        </div>
        </div>
      </div>

      {/* Right Side: Dice Roller (43% of space = 30% of total) */}
      <div
        style={{
          flex: '1 1 43%',
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: 'clamp(8px, 0.5vw, 12px)',
          border: '1px solid rgba(147, 112, 219, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(12px, 0.8vw, 18px)',
          overflow: 'hidden',
          minWidth: 0,
          position: 'relative',
        }}
      >
        {/* Pending Dice Results - overlay at top */}
        {(abilityMethod === 'roll-digital' && pendingDiceResults.length > 0) && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(8px, 0.5vw, 12px)',
            padding: 'clamp(8px, 0.5vw, 12px) clamp(14px, 0.8vw, 18px)',
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            borderRadius: 'clamp(10px, 0.6vw, 14px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            position: 'absolute',
            top: 'clamp(10px, 0.6vw, 14px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 15,
          }}>
            {pendingDiceResults.map((value, index) => {
              const canReroll = value <= 2;
              return (
                <button
                  key={index}
                  onClick={() => canReroll && handleRerollButtonClick(index)}
                  disabled={!canReroll}
                  style={{
                    width: 'clamp(36px, 2.2vw, 44px)',
                    height: 'clamp(36px, 2.2vw, 44px)',
                    padding: 0,
                    background: canReroll 
                      ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                      : 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                    borderRadius: 'clamp(6px, 0.4vw, 8px)',
                    color: '#fff',
                    fontWeight: '700',
                    fontSize: 'clamp(14px, 0.85vw, 18px)',
                    border: 'none',
                    cursor: canReroll ? 'pointer' : 'default',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: canReroll 
                      ? '0 4px 12px rgba(220, 38, 38, 0.4)' 
                      : '0 4px 12px rgba(34, 197, 94, 0.3)',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    if (canReroll) {
                      e.currentTarget.style.transform = 'scale(1.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                  title={canReroll ? 'Click to reroll' : ''}
                >
                  {value}
                  {canReroll && (
                    <span style={{ 
                      position: 'absolute',
                      bottom: '-2px',
                      right: '-2px',
                      fontSize: 'clamp(8px, 0.5vw, 10px)',
                      background: 'rgba(0,0,0,0.6)',
                      borderRadius: '50%',
                      width: '14px',
                      height: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      ↻
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        
        {/* 3D Dice Roller */}
        <div style={{ 
          flex: 1, 
          width: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          minHeight: 0,
        }}>
          <DiceRoller 
            isRolling={isDiceRolling} 
            result={currentDiceResult}
            onAllDiceComplete={handleAllDiceComplete}
            rerollEnabled={rerollOnesAndTwos}
            onPendingResults={handlePendingResults}
            onRerollTriggered={handleRerollTriggered}
            rerollDieIndex={rerollDieIndex}
            onRerollHandled={handleRerollHandled}
          />
        </div>
        
        {/* Confirm Roll Button - Shows when waiting for confirmation (reroll mode) */}
        {isWaitingForConfirm && (
          <button
            onClick={handleConfirmRoll}
            style={{
              padding: 'clamp(8px, 0.5vw, 12px) clamp(20px, 1.2vw, 30px)',
              borderRadius: 'clamp(6px, 0.4vw, 10px)',
              border: '1px solid rgba(34, 197, 94, 0.8)',
              backgroundColor: 'rgba(34, 197, 94, 0.3)',
              color: '#fff',
              fontSize: 'clamp(12px, 0.75vw, 16px)',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              marginTop: 'clamp(8px, 0.5vw, 12px)',
              flexShrink: 0,
            }}
          >
            Confirm Roll
          </button>
        )}
        
        {/* Roll Button - Only enabled for roll-digital method */}
        {!isWaitingForConfirm && (
          <button
            onClick={handleRollDigital}
            disabled={isDiceRolling || abilityMethod !== 'roll-digital'}
            style={{
              padding: 'clamp(8px, 0.5vw, 12px) clamp(20px, 1.2vw, 30px)',
              borderRadius: 'clamp(6px, 0.4vw, 10px)',
              border: '1px solid rgba(147, 112, 219, 0.8)',
              backgroundColor: (isDiceRolling || abilityMethod !== 'roll-digital') 
                ? 'rgba(100, 100, 100, 0.3)' 
                : 'rgba(147, 112, 219, 0.3)',
              color: '#fff',
              fontSize: 'clamp(12px, 0.75vw, 16px)',
              fontWeight: '600',
              cursor: (isDiceRolling || abilityMethod !== 'roll-digital') ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              opacity: (isDiceRolling || abilityMethod !== 'roll-digital') ? 0.5 : 1,
              marginTop: 'clamp(8px, 0.5vw, 12px)',
              flexShrink: 0,
            }}
          >
            {isDiceRolling 
              ? 'Rolling...' 
              : abilityMethod !== 'roll-digital' 
                ? 'Select Roll Method'
                : rolledScores.length >= 6 
                  ? 'Reset & Roll Again'
                  : `Roll 4d6 (${6 - rolledScores.length} left)`
            }
          </button>
        )}
        
        {/* Reroll 1s and 2s Toggle */}
        {abilityMethod === 'roll-digital' && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(6px, 0.4vw, 10px)',
            marginTop: 'clamp(8px, 0.5vw, 12px)',
          }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                cursor: rolledScores.length > 0 ? 'not-allowed' : 'pointer',
                opacity: rolledScores.length > 0 ? 0.5 : 1,
              }}
            >
              <div
                onClick={() => {
                  if (rolledScores.length === 0) {
                    setRerollOnesAndTwos(!rerollOnesAndTwos);
                  }
                }}
                style={{
                  width: 'clamp(36px, 2.2vw, 44px)',
                  height: 'clamp(18px, 1.1vw, 22px)',
                  backgroundColor: rerollOnesAndTwos 
                    ? 'rgba(147, 112, 219, 0.8)' 
                    : 'rgba(100, 100, 100, 0.4)',
                  borderRadius: 'clamp(9px, 0.55vw, 11px)',
                  position: 'relative',
                  transition: 'all 0.2s ease',
                  cursor: rolledScores.length > 0 ? 'not-allowed' : 'pointer',
                }}
              >
                <div
                  style={{
                    width: 'clamp(14px, 0.85vw, 18px)',
                    height: 'clamp(14px, 0.85vw, 18px)',
                    backgroundColor: '#fff',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    left: rerollOnesAndTwos ? 'calc(100% - clamp(16px, 0.95vw, 20px))' : 'clamp(2px, 0.1vw, 3px)',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
                  }}
                />
              </div>
              <span
                style={{
                  marginLeft: 'clamp(6px, 0.4vw, 10px)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: 'clamp(10px, 0.6vw, 12px)',
                  fontWeight: '500',
                  userSelect: 'none',
                }}
              >
                Reroll 1s & 2s
              </span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

export default AbilityScoreSelection;
