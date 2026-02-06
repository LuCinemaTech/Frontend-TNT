'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import type { DiceRollerProps, DiceType, DiceInstance, AnchorPlaneRef } from '@/types/dice';
import { DICE_TYPES } from '@/types/dice';
import { getDiceScale } from '@/utils/diceUtils';
import Container from './Container';
import DiceSelector from './DiceSelector';
import PhysicsDice from './PhysicsDice';
import AnchorPlane from './AnchorPlane';

// Get grid layout configuration based on total dice count
const getGridLayout = (totalDice: number): { rows: number[][]; } => {
  switch (totalDice) {
    case 1:
      return { rows: [[0]] }; // 1 centered
    case 2:
      return { rows: [[0, 1]] }; // 2 side by side
    case 3:
      return { rows: [[0, 1], [2]] }; // 2 on top, 1 centered below
    case 4:
      return { rows: [[0, 1], [2, 3]] }; // 2x2 grid
    case 5:
      return { rows: [[0, 1], [2], [3, 4]] }; // 2 top, 1 center, 2 bottom
    case 6:
      return { rows: [[0, 1, 2], [3, 4, 5]] }; // 3x2 grid
    default:
      // For 7+, do rows of 3
      const result: number[][] = [];
      let idx = 0;
      while (idx < totalDice) {
        const remaining = totalDice - idx;
        if (remaining >= 3) {
          result.push([idx, idx + 1, idx + 2]);
          idx += 3;
        } else if (remaining === 2) {
          result.push([idx, idx + 1]);
          idx += 2;
        } else {
          result.push([idx]);
          idx += 1;
        }
      }
      return { rows: result };
  }
};

// Get the 3D position for a die based on its slot in the grid
const getSlotPosition = (
  dieIndex: number, 
  totalDice: number, 
  containerSize: number
): [number, number, number] => {
  const layout = getGridLayout(totalDice);
  
  // Use tighter spacing - dice should be close together in center
  const spacing = 0.8; // Distance between dice centers
  
  // Find which row and position within row this die is in
  let rowIndex = 0;
  let posInRow = 0;
  let rowLength = 0;
  
  for (let r = 0; r < layout.rows.length; r++) {
    const row = layout.rows[r];
    const foundIdx = row.indexOf(dieIndex);
    if (foundIdx !== -1) {
      rowIndex = r;
      posInRow = foundIdx;
      rowLength = row.length;
      break;
    }
  }
  
  const totalRows = layout.rows.length;
  
  // Calculate Z position - dice stay inside tray but come to the front
  // Container halfSize is 2.5, so front wall is at z=2.5. Stay inside at z=1.8 max
  const z = 1.8 - (rowIndex * spacing);
  
  // Calculate X position (left to right based on position in row) - centered around 0
  let x = 0;
  if (rowLength === 1) {
    x = 0; // Centered
  } else {
    const totalXSpan = (rowLength - 1) * spacing;
    x = -totalXSpan / 2 + posInRow * spacing;
  }
  
  // Y is the floor level
  const y = -0.5;
  
  return [x, y, z];
};

const DiceRoller: React.FC<DiceRollerProps> = ({ 
  isRolling = false, 
  result = null,
  onRollComplete,
  onAllDiceComplete,
  rerollEnabled = false,
  onPendingResults,
  onRerollTriggered,
  rerollDieIndex = null,
  onRerollHandled
}) => {
  const containerSize = 5;
  const [rollKey, setRollKey] = useState(0);
  const hasTriggeredRoll = useRef(false);
  const anchorPlaneRef = useRef<AnchorPlaneRef>(null);
  
  // Track individual dice results
  const diceResults = useRef<Map<number, number>>(new Map());
  const expectedDiceCount = useRef(0);
  
  // Track which dice can be rerolled (showing 1 or 2)
  const [rerollableDice, setRerollableDice] = useState<Set<number>>(new Set());
  const [pendingResults, setPendingResults] = useState<number[]>([]);
  const [isWaitingForReroll, setIsWaitingForReroll] = useState(false);
  
  // Track individual dice roll keys for rerolling specific dice
  const [diceRollKeys, setDiceRollKeys] = useState<Map<number, number>>(new Map());
  const [rerollingDice, setRerollingDice] = useState<Set<number>>(new Set());
  
  // Dice selection state
  const [selectedDice, setSelectedDice] = useState<Record<DiceType, number>>({
    'd4': 0,
    'd6': 0,
    'd8': 0,
    'd10': 0,
    'd12': 0,
    'd20': 0,
    '%': 0,
  });
  
  const handleDiceChange = useCallback((diceType: DiceType, count: number) => {
    setSelectedDice(prev => ({
      ...prev,
      [diceType]: count,
    }));
  }, []);

  // Handle individual die completion
  const handleDieComplete = useCallback((dieIndex: number, result: number) => {
    diceResults.current.set(dieIndex, result);
    
    // Remove from rerolling set if it was being rerolled
    setRerollingDice(prev => {
      const newSet = new Set(prev);
      newSet.delete(dieIndex);
      return newSet;
    });
    
    // Check if all dice have completed (not counting dice still rerolling)
    const allDone = diceResults.current.size === expectedDiceCount.current;
    
    if (allDone) {
      const results = Array.from(diceResults.current.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([_, value]) => value);
      
      // If reroll is enabled, check for 1s and 2s
      if (rerollEnabled) {
        const rerollable = new Set<number>();
        results.forEach((val, idx) => {
          if (val <= 2) {
            rerollable.add(idx);
          }
        });
        
        setPendingResults(results);
        setRerollableDice(rerollable);
        
        if (rerollable.size > 0) {
          setIsWaitingForReroll(true);
          if (onPendingResults) {
            onPendingResults(results);
          }
        } else {
          // No rerollable dice, complete immediately
          setIsWaitingForReroll(false);
          if (onAllDiceComplete) {
            onAllDiceComplete(results);
          }
        }
      } else {
        // Reroll not enabled, complete immediately
        if (onAllDiceComplete) {
          onAllDiceComplete(results);
        }
      }
    }
  }, [onAllDiceComplete, rerollEnabled, onPendingResults]);

  // Handle reroll click on a specific die
  const handleRerollClick = useCallback((dieIndex: number) => {
    if (!rerollableDice.has(dieIndex)) return;
    
    // Remove from rerollable set
    setRerollableDice(prev => {
      const newSet = new Set(prev);
      newSet.delete(dieIndex);
      return newSet;
    });
    
    // Mark as currently rerolling
    setRerollingDice(prev => {
      const newSet = new Set(prev);
      newSet.add(dieIndex);
      return newSet;
    });
    
    // Clear the result for this die
    diceResults.current.delete(dieIndex);
    
    // Increment roll key for this specific die
    setDiceRollKeys(prev => {
      const newMap = new Map(prev);
      newMap.set(dieIndex, (prev.get(dieIndex) || 0) + 1);
      return newMap;
    });
    
    if (onRerollTriggered) {
      onRerollTriggered();
    }
  }, [rerollableDice, onRerollTriggered]);

  // Handle external reroll trigger from parent component
  useEffect(() => {
    if (rerollDieIndex !== null && rerollableDice.has(rerollDieIndex)) {
      handleRerollClick(rerollDieIndex);
      if (onRerollHandled) {
        onRerollHandled();
      }
    }
  }, [rerollDieIndex, rerollableDice, handleRerollClick, onRerollHandled]);

  useEffect(() => {
    if (isRolling && !hasTriggeredRoll.current) {
      hasTriggeredRoll.current = true;
      diceResults.current.clear(); // Clear previous results
      setRerollableDice(new Set());
      setPendingResults([]);
      setIsWaitingForReroll(false);
      setDiceRollKeys(new Map());
      setRerollingDice(new Set());
      setRollKey(prev => prev + 1);
    } else if (!isRolling) {
      hasTriggeredRoll.current = false;
    }
  }, [isRolling]);

  const handleCreated = useCallback(({ camera }: { camera: THREE.Camera }) => {
    camera.lookAt(0, 0, 0);
  }, []);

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
  
  // Update expected dice count when instances change
  useEffect(() => {
    expectedDiceCount.current = totalDice;
  }, [totalDice]);

  return (
    <div style={{ 
      width: '100%', 
      height: '100%',
      minHeight: '200px',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <Canvas
        camera={{ position: [0, 8, 8], fov: 50 }}
        style={{ background: 'transparent', flex: 1 }}
        onCreated={handleCreated}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <directionalLight position={[-3, -3, 3]} intensity={0.8} />
        <directionalLight position={[0, 3, 5]} intensity={1} />
        <pointLight position={[0, 0, 5]} intensity={1} color="#c084fc" />
        
        {/* Invisible anchor plane in front of camera - dice animate to these points */}
        <AnchorPlane ref={anchorPlaneRef} totalDice={totalDice} />
        
        <Physics gravity={[0, -15, 0]}>
          <Container size={containerSize} />
          {diceInstances.map((dice) => {
            const dieRollKey = rollKey + (diceRollKeys.get(dice.index) || 0);
            const isRerolling = rerollingDice.has(dice.index);
            const canReroll = rerollableDice.has(dice.index);
            return (
              <PhysicsDice 
                key={`${dice.id}-${dieRollKey}`}
                scale={diceScale} 
                isRolling={isRolling || isRerolling}
                rollKey={dieRollKey}
                onRollComplete={(result) => {
                  handleDieComplete(dice.index, result);
                  if (dice.index === 0 && onRollComplete) {
                    onRollComplete(result);
                  }
                }}
                index={dice.index}
                totalDice={totalDice}
                diceType={dice.type}
                anchorPlaneRef={anchorPlaneRef}
                canReroll={canReroll}
                onRerollClick={handleRerollClick}
              />
            );
          })}
        </Physics>
      </Canvas>
      
      {/* Dice selector bar - moved to bottom */}
      <DiceSelector 
        selectedDice={selectedDice} 
        onDiceChange={handleDiceChange} 
      />
    </div>
  );
};

export default DiceRoller;
