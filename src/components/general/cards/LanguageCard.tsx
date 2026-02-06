'use client';

import React from 'react';
import { getLanguageStyle } from '@/lib/styleUtils';

// D&D 5e Standard Languages
export const STANDARD_LANGUAGES = [
  'Common',
  'Dwarvish',
  'Elvish',
  'Giant',
  'Gnomish',
  'Goblin',
  'Halfling',
  'Orc',
] as const;

// D&D 5e Exotic Languages
export const EXOTIC_LANGUAGES = [
  'Abyssal',
  'Celestial',
  'Deep Speech',
  'Draconic',
  'Infernal',
  'Primordial',
  'Sylvan',
  'Undercommon',
] as const;

export type StandardLanguage = typeof STANDARD_LANGUAGES[number];
export type ExoticLanguage = typeof EXOTIC_LANGUAGES[number];
export type Language = StandardLanguage | ExoticLanguage;

interface LanguageCardProps {
  language: string;
  isSelected?: boolean;
  isKnown?: boolean; // Already known from race/background
  isDisabled?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

export default function LanguageCard({
  language,
  isSelected = false,
  isKnown = false,
  isDisabled = false,
  onClick,
  compact = false,
}: LanguageCardProps) {
  const langStyle = getLanguageStyle(language);
  const isExotic = (EXOTIC_LANGUAGES as readonly string[]).includes(language);
  
  // Determine the display state
  const stateColor = isKnown 
    ? '#22c55e' 
    : isSelected 
      ? '#a855f7'
      : langStyle.color;
  
  return (
    <button
      onClick={isKnown || isDisabled ? undefined : onClick}
      disabled={isKnown || isDisabled}
      style={{
        backgroundColor: isKnown
          ? 'rgba(34, 197, 94, 0.15)'
          : isSelected
            ? 'rgba(168, 85, 247, 0.2)'
            : 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        borderRadius: compact ? '6px' : '8px',
        border: `1px solid ${isKnown ? 'rgba(34, 197, 94, 0.5)' : isSelected ? 'rgba(168, 85, 247, 0.5)' : 'rgba(255, 255, 255, 0.1)'}`,
        padding: compact ? '8px 12px' : '10px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        cursor: isKnown || isDisabled ? 'default' : 'pointer',
        opacity: isDisabled && !isKnown ? 0.5 : 1,
        transition: 'all 0.2s ease',
        width: '100%',
        textAlign: 'left',
      }}
      onMouseEnter={(e) => {
        if (!isKnown && !isDisabled && !isSelected) {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.borderColor = `${langStyle.color}50`;
        }
      }}
      onMouseLeave={(e) => {
        if (!isKnown && !isDisabled && !isSelected) {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Checkbox/Status */}
        <div
          style={{
            width: '18px',
            height: '18px',
            borderRadius: '4px',
            border: isKnown || isSelected ? 'none' : '2px solid rgba(255, 255, 255, 0.3)',
            backgroundColor: isKnown ? '#22c55e' : isSelected ? '#a855f7' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
            flexShrink: 0,
          }}
        >
          {(isKnown || isSelected) && (
            <span style={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}>✓</span>
          )}
        </div>

        {/* Language Name */}
        <span
          style={{
            color: stateColor,
            fontSize: compact ? '12px' : '14px',
            fontWeight: isKnown || isSelected ? '600' : '500',
            textShadow: langStyle.textShadow,
          }}
        >
          {language}
        </span>
      </div>

      {/* Type Tag */}
      <span
        style={{
          fontSize: compact ? '9px' : '10px',
          color: isExotic ? '#f59e0b' : 'rgba(255, 255, 255, 0.5)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          fontWeight: '600',
        }}
      >
        {isKnown ? 'Known' : isExotic ? 'Exotic' : 'Standard'}
      </span>
    </button>
  );
}

// Helper component for language selection grid
interface LanguageSelectionGridProps {
  selectedLanguages: string[];
  knownLanguages: string[];
  maxSelections: number;
  onLanguageToggle: (language: string) => void;
  showExotic?: boolean;
  compact?: boolean;
}

export function LanguageSelectionGrid({
  selectedLanguages,
  knownLanguages,
  maxSelections,
  onLanguageToggle,
  showExotic = true,
  compact = false,
}: LanguageSelectionGridProps) {
  const canSelectMore = selectedLanguages.length < maxSelections;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Standard Languages */}
      <div>
        <h5 style={{
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: compact ? '11px' : '12px',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          margin: '0 0 8px 0',
        }}>
          Standard Languages
        </h5>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '6px',
        }}>
          {STANDARD_LANGUAGES.map(lang => (
            <LanguageCard
              key={lang}
              language={lang}
              isSelected={selectedLanguages.includes(lang)}
              isKnown={knownLanguages.includes(lang)}
              isDisabled={!canSelectMore && !selectedLanguages.includes(lang)}
              onClick={() => onLanguageToggle(lang)}
              compact={compact}
            />
          ))}
        </div>
      </div>

      {/* Exotic Languages */}
      {showExotic && (
        <div>
          <h5 style={{
            color: '#f59e0b',
            fontSize: compact ? '11px' : '12px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            margin: '0 0 8px 0',
          }}>
            Exotic Languages
          </h5>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '6px',
          }}>
            {EXOTIC_LANGUAGES.map(lang => (
              <LanguageCard
                key={lang}
                language={lang}
                isSelected={selectedLanguages.includes(lang)}
                isKnown={knownLanguages.includes(lang)}
                isDisabled={!canSelectMore && !selectedLanguages.includes(lang)}
                onClick={() => onLanguageToggle(lang)}
                compact={compact}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
