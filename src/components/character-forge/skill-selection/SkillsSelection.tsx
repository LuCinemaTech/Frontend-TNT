'use client';

import React, { useState, useMemo } from 'react';
import { useWindowWidth } from '@/hooks/useWindowWidth';
import type { AbilityScores } from '@/types/characterForge';

// All D&D 5e skills with their associated ability scores
export const ALL_SKILLS = [
  { name: 'Acrobatics', ability: 'DEX' },
  { name: 'Animal Handling', ability: 'WIS' },
  { name: 'Arcana', ability: 'INT' },
  { name: 'Athletics', ability: 'STR' },
  { name: 'Deception', ability: 'CHA' },
  { name: 'History', ability: 'INT' },
  { name: 'Insight', ability: 'WIS' },
  { name: 'Intimidation', ability: 'CHA' },
  { name: 'Investigation', ability: 'INT' },
  { name: 'Medicine', ability: 'WIS' },
  { name: 'Nature', ability: 'INT' },
  { name: 'Perception', ability: 'WIS' },
  { name: 'Performance', ability: 'CHA' },
  { name: 'Persuasion', ability: 'CHA' },
  { name: 'Religion', ability: 'INT' },
  { name: 'Sleight of Hand', ability: 'DEX' },
  { name: 'Stealth', ability: 'DEX' },
  { name: 'Survival', ability: 'WIS' },
] as const;

// Ability score colors
const ABILITY_COLORS: Record<string, string> = {
  STR: '#dc2626', // Red
  DEX: '#22c55e', // Green
  CON: '#f97316', // Orange
  INT: '#3b82f6', // Blue
  WIS: '#a855f7', // Purple
  CHA: '#ec4899', // Pink
};

// Calculate ability modifier from score
const getAbilityModifier = (score: number): number => {
  return Math.floor((score - 10) / 2);
};

// Format modifier with sign
const formatModifier = (modifier: number): string => {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`;
};

interface SkillsSelectionProps {
  // Automatic proficiencies from various sources
  backgroundSkills: string[];
  raceSkills?: string[];
  subraceSkills?: string[];
  classSkills?: string[];
  
  // How many skills the player can choose (from class usually)
  skillChoicesAvailable: number;
  skillChoicesFrom?: string[]; // If limited to certain skills
  
  // Current selections
  selectedSkills: string[];
  onSkillsChange: (skills: string[]) => void;
  
  // Ability scores for calculating modifiers
  abilityScores?: AbilityScores;
  lineageBonuses?: Partial<AbilityScores>;
  
  // Confirmation
  onConfirm?: () => void;
}

export function SkillsSelection({
  backgroundSkills = [],
  raceSkills = [],
  subraceSkills = [],
  classSkills = [],
  skillChoicesAvailable = 0,
  skillChoicesFrom,
  selectedSkills = [],
  onSkillsChange,
  abilityScores,
  lineageBonuses,
  onConfirm,
}: SkillsSelectionProps) {
  const { windowWidth } = useWindowWidth();
  const is1080p = windowWidth < 2000;

  // Calculate total ability score including lineage bonuses
  const getTotalAbilityScore = (ability: string): number => {
    if (!abilityScores) return 10;
    const base = abilityScores[ability as keyof AbilityScores] || 10;
    const bonus = lineageBonuses?.[ability as keyof AbilityScores] || 0;
    return base + bonus;
  };

  // Combine all automatic proficiencies
  const automaticProficiencies = useMemo(() => {
    const all = new Set<string>();
    backgroundSkills.forEach(s => all.add(s));
    raceSkills?.forEach(s => all.add(s));
    subraceSkills?.forEach(s => all.add(s));
    classSkills?.forEach(s => all.add(s));
    return all;
  }, [backgroundSkills, raceSkills, subraceSkills, classSkills]);

  // Track sources for each skill
  const skillSources = useMemo(() => {
    const sources: Record<string, string[]> = {};
    ALL_SKILLS.forEach(skill => {
      sources[skill.name] = [];
      if (backgroundSkills.includes(skill.name)) sources[skill.name].push('Background');
      if (raceSkills?.includes(skill.name)) sources[skill.name].push('Race');
      if (subraceSkills?.includes(skill.name)) sources[skill.name].push('Subrace');
      if (classSkills?.includes(skill.name)) sources[skill.name].push('Class');
    });
    return sources;
  }, [backgroundSkills, raceSkills, subraceSkills, classSkills]);

  // Skills available for player choice
  const availableForChoice = useMemo(() => {
    if (skillChoicesFrom && skillChoicesFrom.length > 0) {
      // Limited to certain skills, exclude ones already proficient
      return skillChoicesFrom.filter(s => !automaticProficiencies.has(s));
    }
    // All skills except ones already proficient
    return ALL_SKILLS.map(s => s.name).filter(s => !automaticProficiencies.has(s));
  }, [automaticProficiencies, skillChoicesFrom]);

  const canSelectMore = selectedSkills.length < skillChoicesAvailable;
  const allChoicesMade = selectedSkills.length >= skillChoicesAvailable;

  const handleSkillToggle = (skillName: string) => {
    if (automaticProficiencies.has(skillName)) return; // Can't toggle automatic proficiencies
    
    if (selectedSkills.includes(skillName)) {
      // Remove
      onSkillsChange(selectedSkills.filter(s => s !== skillName));
    } else if (canSelectMore) {
      // Add
      onSkillsChange([...selectedSkills, skillName]);
    }
  };

  const getSkillStatus = (skillName: string): 'automatic' | 'selected' | 'available' | 'unavailable' => {
    if (automaticProficiencies.has(skillName)) return 'automatic';
    if (selectedSkills.includes(skillName)) return 'selected';
    if (availableForChoice.includes(skillName) && canSelectMore) return 'available';
    return 'unavailable';
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        gap: '16px',
      }}
    >
      {/* Skills List Section */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: '16px',
          border: '1px solid rgba(147, 112, 219, 0.3)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header with skill points info */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(147, 112, 219, 0.2)',
        }}>
          <h3 style={{ 
            color: '#fff', 
            margin: 0, 
            fontSize: is1080p ? '16px' : '18px',
            textShadow: '0 2px 4px rgba(0,0,0,0.5)',
          }}>
            Skill Proficiencies
          </h3>
          {skillChoicesAvailable > 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
                Choose:
              </span>
              <span style={{
                backgroundColor: allChoicesMade ? 'rgba(34, 197, 94, 0.3)' : 'rgba(147, 112, 219, 0.3)',
                border: `1px solid ${allChoicesMade ? '#22c55e' : '#9370db'}`,
                borderRadius: '8px',
                padding: '4px 12px',
                color: allChoicesMade ? '#22c55e' : '#fff',
                fontSize: '14px',
                fontWeight: '600',
              }}>
                {selectedSkills.length} / {skillChoicesAvailable}
              </span>
            </div>
          )}
        </div>

        {/* Skills Grid */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '8px',
            paddingRight: '8px',
          }}
          className="hide-scrollbar"
        >
          {ALL_SKILLS.map(skill => {
            const status = getSkillStatus(skill.name);
            const sources = skillSources[skill.name];
            const isAutomatic = status === 'automatic';
            const isSelected = status === 'selected';
            const isAvailable = status === 'available';
            const isUnavailable = status === 'unavailable';

            return (
              <div
                key={skill.name}
                onClick={() => handleSkillToggle(skill.name)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  backgroundColor: isAutomatic
                    ? 'rgba(34, 197, 94, 0.15)'
                    : isSelected
                      ? 'rgba(147, 112, 219, 0.25)'
                      : 'rgba(255, 255, 255, 0.05)',
                  border: isAutomatic
                    ? '1px solid rgba(34, 197, 94, 0.5)'
                    : isSelected
                      ? '1px solid rgba(147, 112, 219, 0.6)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                  cursor: isAutomatic ? 'default' : isAvailable || isSelected ? 'pointer' : 'not-allowed',
                  opacity: isUnavailable ? 0.5 : 1,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (isAvailable || isSelected) {
                    e.currentTarget.style.backgroundColor = isSelected
                      ? 'rgba(147, 112, 219, 0.35)'
                      : 'rgba(255, 255, 255, 0.1)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isAvailable || isSelected) {
                    e.currentTarget.style.backgroundColor = isSelected
                      ? 'rgba(147, 112, 219, 0.25)'
                      : 'rgba(255, 255, 255, 0.05)';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Checkbox */}
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: isAutomatic || isSelected
                        ? 'none'
                        : '2px solid rgba(255, 255, 255, 0.3)',
                      backgroundColor: isAutomatic
                        ? '#22c55e'
                        : isSelected
                          ? '#9370db'
                          : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {(isAutomatic || isSelected) && (
                      <span style={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}>✓</span>
                    )}
                  </div>

                  {/* Skill Name and Ability */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        color: isAutomatic ? '#22c55e' : isSelected ? '#c4b5fd' : '#fff',
                        fontSize: '14px',
                        fontWeight: isAutomatic || isSelected ? '600' : '400',
                      }}>
                        {skill.name}
                      </span>
                      {/* Modifier display */}
                      {abilityScores && (() => {
                        const totalScore = getTotalAbilityScore(skill.ability);
                        const modifier = getAbilityModifier(totalScore);
                        const isProficient = isAutomatic || isSelected;
                        const proficiencyBonus = isProficient ? 2 : 0; // Level 1 proficiency bonus
                        const totalBonus = modifier + proficiencyBonus;
                        return (
                          <span style={{
                            color: totalBonus >= 0 ? '#22c55e' : '#ef4444',
                            fontSize: '13px',
                            fontWeight: '700',
                            backgroundColor: 'rgba(0, 0, 0, 0.4)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            minWidth: '32px',
                            textAlign: 'center',
                          }}>
                            {formatModifier(totalBonus)}
                          </span>
                        );
                      })()}
                    </div>
                    <span style={{
                      color: ABILITY_COLORS[skill.ability],
                      fontSize: '11px',
                      fontWeight: '600',
                      opacity: 0.8,
                    }}>
                      {skill.ability}
                    </span>
                  </div>
                </div>

                {/* Source Tags */}
                {sources.length > 0 && (
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {sources.map(source => (
                      <span
                        key={source}
                        style={{
                          fontSize: '10px',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: source === 'Background'
                            ? 'rgba(147, 112, 219, 0.3)'
                            : source === 'Race'
                              ? 'rgba(34, 197, 94, 0.3)'
                              : source === 'Subrace'
                                ? 'rgba(59, 130, 246, 0.3)'
                                : 'rgba(251, 191, 36, 0.3)',
                          color: source === 'Background'
                            ? '#c4b5fd'
                            : source === 'Race'
                              ? '#86efac'
                              : source === 'Subrace'
                                ? '#93c5fd'
                                : '#fde047',
                          fontWeight: '600',
                        }}
                      >
                        {source}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Confirm Button */}
        <button
          onClick={onConfirm}
          disabled={!allChoicesMade && skillChoicesAvailable > 0}
          style={{
            marginTop: '16px',
            padding: '12px 32px',
            backgroundColor: (allChoicesMade || skillChoicesAvailable === 0) 
              ? 'rgba(147, 112, 219, 0.3)' 
              : 'rgba(100, 100, 100, 0.2)',
            border: `2px solid ${(allChoicesMade || skillChoicesAvailable === 0) ? '#9370db' : '#555'}`,
            borderRadius: '8px',
            color: (allChoicesMade || skillChoicesAvailable === 0) ? '#fff' : '#888',
            fontSize: '14px',
            fontWeight: '600',
            cursor: (allChoicesMade || skillChoicesAvailable === 0) ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s ease',
            alignSelf: 'center',
            opacity: (allChoicesMade || skillChoicesAvailable === 0) ? 1 : 0.6,
          }}
          onMouseEnter={(e) => {
            if (allChoicesMade || skillChoicesAvailable === 0) {
              e.currentTarget.style.backgroundColor = 'rgba(147, 112, 219, 0.5)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(147, 112, 219, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            if (allChoicesMade || skillChoicesAvailable === 0) {
              e.currentTarget.style.backgroundColor = 'rgba(147, 112, 219, 0.3)';
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
        >
          Confirm Skills
        </button>
      </div>

    </div>
  );
}

export default SkillsSelection;
