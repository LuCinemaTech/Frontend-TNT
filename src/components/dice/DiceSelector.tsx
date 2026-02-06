'use client';

import React, { useState } from 'react';
import type { DiceSelectorProps, DiceType } from '@/types/dice';
import { DICE_TYPES } from '@/types/dice';

const DiceSelector: React.FC<DiceSelectorProps> = ({ selectedDice, onDiceChange }) => {
  const [openDropdown, setOpenDropdown] = useState<DiceType | null>(null);
  const [hoveredDice, setHoveredDice] = useState<DiceType | null>(null);
  
  const handleDiceClick = (diceType: DiceType) => {
    if (openDropdown === diceType) {
      setOpenDropdown(null);
    } else {
      setOpenDropdown(diceType);
    }
  };
  
  const handleCountSelect = (diceType: DiceType, count: number) => {
    if (count === 1 && selectedDice[diceType] === 1) {
      onDiceChange(diceType, 0);
    } else {
      onDiceChange(diceType, count);
    }
    setOpenDropdown(null);
  };
  
  const getTotalDice = () => {
    return Object.values(selectedDice).reduce((sum, count) => sum + count, 0);
  };
  
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '3px',
      padding: '6px',
      background: 'rgba(0, 0, 0, 0.4)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      borderRadius: '10px',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'absolute',
      left: '8px',
      top: '50%',
      transform: 'translateY(-50%)',
      zIndex: 10,
    }}>
      {DICE_TYPES.map((diceType) => {
        const isSelected = selectedDice[diceType] > 0;
        const isHovered = hoveredDice === diceType;
        const isOpen = openDropdown === diceType;
        
        return (
          <div key={diceType} style={{ position: 'relative' }}>
            <button
              onClick={() => handleDiceClick(diceType)}
              onMouseEnter={() => setHoveredDice(diceType)}
              onMouseLeave={() => setHoveredDice(null)}
              style={{
                width: '42px',
                height: isSelected ? '42px' : '34px',
                padding: 0,
                background: isSelected 
                  ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.9) 0%, rgba(139, 92, 246, 0.95) 100%)'
                  : isHovered || isOpen
                    ? 'rgba(255, 255, 255, 0.1)'
                    : 'rgba(255, 255, 255, 0.04)',
                border: 'none',
                borderRadius: '8px',
                color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                fontWeight: '600',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isSelected 
                  ? '0 4px 12px rgba(139, 92, 246, 0.4)' 
                  : 'none',
              }}
            >
              <span>{diceType}</span>
              {isSelected && (
                <span style={{
                  fontSize: '9px',
                  opacity: 0.85,
                  marginTop: '1px',
                }}>
                  ×{selectedDice[diceType]}
                </span>
              )}
            </button>
            
            {/* Dropdown */}
            {openDropdown === diceType && (
              <div style={{
                position: 'absolute',
                left: 'calc(100% + 6px)',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'rgba(20, 15, 35, 0.95)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                borderRadius: '8px',
                padding: '6px',
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '3px',
                zIndex: 20,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
              }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => {
                  const isCountSelected = selectedDice[diceType] === count;
                  return (
                    <button
                      key={count}
                      onClick={() => handleCountSelect(diceType, count)}
                      style={{
                        width: '28px',
                        height: '28px',
                        padding: 0,
                        background: isCountSelected 
                          ? 'linear-gradient(135deg, #a855f7 0%, #8b5cf6 100%)'
                          : 'rgba(255, 255, 255, 0.05)',
                        border: 'none',
                        borderRadius: '5px',
                        color: isCountSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                        fontWeight: isCountSelected ? '600' : '400',
                        fontSize: '11px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isCountSelected) {
                          e.currentTarget.style.background = 'rgba(139, 92, 246, 0.3)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isCountSelected) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        }
                      }}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      
      {/* Total indicator */}
      {getTotalDice() > 0 && (
        <div style={{
          marginTop: '2px',
          padding: '4px 8px',
          background: 'rgba(139, 92, 246, 0.2)',
          borderRadius: '6px',
          color: 'rgba(167, 139, 250, 0.9)',
          fontWeight: '600',
          fontSize: '10px',
        }}>
          {getTotalDice()}
        </div>
      )}
    </div>
  );
};

export default DiceSelector;
