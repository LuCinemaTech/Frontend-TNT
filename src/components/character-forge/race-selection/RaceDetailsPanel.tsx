'use client';

import React from 'react';
import { Race } from '@/types/characterForge';

interface RaceDetailsPanelProps {
  race: Race;
}

export default function RaceDetailsPanel({ race }: RaceDetailsPanelProps) {
  // Language color styling function (same as cards)
  const getLanguageStyle = (language: string): { color: string; textShadow?: string; border?: string; boxShadow?: string } => {
    const langLower = language.toLowerCase();
    if (langLower === 'common') return { color: '#ffffff' };
    if (langLower === 'elvish') return { color: '#ffd700' };
    if (langLower === 'dwarvish') return { color: '#ff6b35' };
    if (langLower === 'infernal') return { 
      color: '#dc2626', 
      textShadow: '0 0 8px #dc2626', 
      border: '1px solid #dc2626',
      boxShadow: '0 0 8px #dc2626, inset 0 0 4px rgba(220, 38, 38, 0.3)'
    };
    if (langLower === 'abyssal') return { 
      color: '#a855f7', 
      textShadow: '0 0 8px #a855f7',
      border: '1px solid #a855f7',
      boxShadow: '0 0 8px #a855f7, inset 0 0 4px rgba(168, 85, 247, 0.3)'
    };
    if (langLower === 'draconic') return { 
      color: '#dc2626', 
      textShadow: '0 0 8px #dc2626',
      border: '1px solid #dc2626',
      boxShadow: '0 0 8px #dc2626'
    };
    if (langLower === 'celestial') return { 
      color: '#c0c0c0', 
      textShadow: '0 0 8px #c0c0c0',
      border: '1px solid #c0c0c0',
      boxShadow: '0 0 8px #c0c0c0, inset 0 0 4px rgba(192, 192, 192, 0.3)'
    };
    if (langLower === 'giant') return { 
      color: '#ffffff', 
      textShadow: '0 0 8px #ffffff',
      border: '1px solid #ffffff',
      boxShadow: '0 0 8px #ffffff, inset 0 0 4px rgba(255, 255, 255, 0.3)'
    };
    if (langLower === 'gnomish') return { color: '#7dd3fc' };
    if (langLower === 'halfling') return { color: '#c4b5fd' };
    if (langLower === 'orc' || langLower === 'orcish') return { color: '#22c55e' };
    return { color: 'rgba(255, 255, 255, 0.9)' };
  };

  return (
    <div style={{
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderRadius: '0',
      padding: '24px',
      border: '1px solid rgba(255,255,255,0.1)',
      flexShrink: 0,
      width: '100%',
      display: 'flex',
      gap: '24px',
    }}>
      {/* Left Side - Traits & Languages */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Racial Traits & Languages - Same Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
          {race.traits.map((trait, i) => (
            <span 
              key={`trait-${i}`}
              style={{
                backgroundColor: 'rgba(255, 107, 53, 0.2)',
                border: '1px solid rgba(255, 107, 53, 0.4)',
                borderRadius: '4px',
                padding: '6px 12px',
                fontSize: '13px',
                color: '#ff6b35'
              }}
            >
              {trait}
            </span>
          ))}
          {/* Spacer between traits and languages */}
          <div style={{ width: '12px' }} />
          {race.languages.map((lang, i) => {
            const langStyle = getLanguageStyle(lang);
            return (
              <span
                key={`lang-${i}`}
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  border: langStyle.border || '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '4px',
                  padding: '6px 12px',
                  fontSize: '13px',
                  color: langStyle.color,
                  textShadow: langStyle.textShadow || 'none',
                  boxShadow: langStyle.boxShadow || 'none',
                }}
              >
                {lang}
              </span>
            );
          })}
        </div>

        {/* Size & Speed Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '8px' }}>
          {/* Size Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Size:</span>
            {(() => {
              // 2024 PHB races that can choose Small or Medium
              const races2024ChooseSize = [
                'aasimar', 'dragonborn', 'goliath', 'orc', 'tiefling'
              ];
              const raceName = race.name?.toLowerCase() || '';
              const sizeStr = race.size?.toLowerCase() || '';
              
              // Check if this race can choose size (2024 rules)
              const canChooseSize = races2024ChooseSize.some(r => raceName.includes(r));
              
              const sizes: { name: string; color: string; match: string }[] = [
                { name: 'Small', color: '#ffd700', match: 'small' },
                { name: 'Medium', color: '#ff6b35', match: 'medium' },
                { name: 'Large', color: '#dc2626', match: 'large' },
              ];
              
              let activeSizes = sizes.filter(s => sizeStr.includes(s.match));
              
              // For 2024 races that can choose, show Small/Medium if they're Medium (most are)
              if (canChooseSize && activeSizes.length === 1 && activeSizes[0].match === 'medium') {
                activeSizes = [sizes[0], sizes[1]]; // Small and Medium
              }
              
              return activeSizes.map((size) => (
                <span
                  key={size.name}
                  style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: size.color,
                    textShadow: `0 0 8px ${size.color}`,
                  }}
                >
                  {size.name}
                </span>
              ));
            })()}
          </div>

          {/* Speed */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Movement:</span>
            <span style={{
              fontSize: '14px',
              fontWeight: '700',
              color: '#22c55e',
              textShadow: '0 0 8px #22c55e',
            }}>
              {race.speed?.replace(/[^0-9]/g, '') || '30'}ft
            </span>
          </div>
        </div>

        {/* Ability Bonus - Own Row */}
        {race.abilityBonus && (
          <div>
            <span style={{
              color: '#ff6b35',
              fontSize: '14px',
              fontWeight: '600',
            }}>
              {race.abilityBonus.replace(/,/g, '  ')}
            </span>
          </div>
        )}
      </div>

      {/* Right Side - Description */}
      <div style={{ flex: 1 }}>
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          borderRadius: '8px',
          padding: '16px',
          boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          height: '100%',
        }}>
          <p className="text-gray-300 text-sm leading-relaxed" style={{ margin: 0 }}>{race.description}</p>
        </div>
      </div>
    </div>
  );
}
