'use client';

import React, { useState, useRef, useEffect } from 'react';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName } from '@/utils/lineageUtils';
import { getLineageImageName } from '@/lib/bloodlineImageUtils';
import { getLanguageStyle, getTraitStyle } from '@/lib/styleUtils';
import { useWindowWidth } from '@/hooks/useWindowWidth';
import { useTiltEffect } from '@/hooks/useTiltEffect';

// Responsive card dimensions - match RaceCard
const cardWidth = 'min(15.6vw, 600px)';
const cardHeight = 'min(27vw, 1040px)';

interface LineageCardProps {
  lineage: SubRace;
  parentRace: Race;
  viewMode: 'bloodline' | 'lineage';
  cyclingOutCard: number | null;
  selectedLineageIndex: number;
  lineageCardsVisible: boolean;
  isTransitioningOut?: boolean;
  exitDirection?: 'none' | 'right';
  onConfirm: () => void;
  level?: number;
}

export default function LineageCard({
  lineage,
  parentRace,
  viewMode,
  cyclingOutCard,
  selectedLineageIndex,
  lineageCardsVisible,
  isTransitioningOut = false,
  exitDirection = 'none',
  onConfirm,
  level = 1,
}: LineageCardProps) {
  // Use shared hooks for window width and tilt effect
  const { getTranslateY, getSelectedTranslateY } = useWindowWidth();
  const {
    tilt,
    isHovering,
    cardRef,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    getLightReflection,
    getSubtleReflection,
    reflectionOpacity,
  } = useTiltEffect();

  const isCustom = lineage.name.toLowerCase().includes('custom');
  const displayName = isCustom
    ? `Create Custom ${viewMode === 'lineage' ? 'Lineage' : 'Bloodline'}`
    : (viewMode === 'lineage' ? getLineageName(lineage) : lineage.name);

  const getTransform = () => {
    const tiltTransform = `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;
    const baseTranslateX = 'calc(-50vw + clamp(350px, 20.3vw, 550px))';
    const translateY = getTranslateY();
    const selectedTranslateY = getSelectedTranslateY();
    
    if (exitDirection === 'right') {
      return `translateX(100vw) translateY(${selectedTranslateY}) scale(1.35) perspective(1000px) rotateX(0deg) rotateY(0deg)`;
    }
    if (isTransitioningOut) {
      return `translateX(-100vw) translateY(${translateY}) scale(1.35) ${tiltTransform}`;
    }
    if (cyclingOutCard === selectedLineageIndex) {
      return `translateX(${baseTranslateX}) translateY(calc(${translateY} + 60px)) scale(1.35) ${tiltTransform}`;
    }
    return `translateX(${baseTranslateX}) translateY(${selectedTranslateY}) scale(1.35) ${tiltTransform}`;
  };

  const getOpacity = () => {
    if (exitDirection === 'right') return 1;
    if (isTransitioningOut) return 0;
    if (!lineageCardsVisible) return 0;
    if (cyclingOutCard === selectedLineageIndex) return 0;
    return 1;
  };

  // Get all traits for orbs
  const allTraits = [...new Set([...parentRace.traits, ...lineage.traits])];

  return (
    <div
      ref={cardRef}
      onClick={onConfirm}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'absolute',
        left: 'calc(-1 * min(15.6vw, 600px) / 2)',
        top: '0',
        width: cardWidth,
        height: cardHeight,
        backgroundColor: 'rgb(20, 20, 25)',
        borderRadius: '12px',
        border: isHovering ? '3px solid #ff6b35' : '2px solid rgba(255, 255, 255, 0.1)',
        boxShadow: isHovering 
          ? '0 0 40px rgba(255, 107, 53, 0.4), 0 20px 60px rgba(0,0,0,0.8)'
          : '0 10px 30px rgba(0,0,0,0.5)',
        cursor: 'pointer',
        overflow: 'hidden',
        transformStyle: 'preserve-3d',
        transform: getTransform(),
        zIndex: cyclingOutCard === selectedLineageIndex ? 9980 : 10000,
        opacity: getOpacity(),
        transition: exitDirection === 'right'
          ? 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), border 0.3s ease, box-shadow 0.3s ease'
          : isTransitioningOut 
            ? 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), border 0.3s ease, box-shadow 0.3s ease' 
            : 'opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), border 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      {/* Full Card Image */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: getSubtleReflection(),
          pointerEvents: 'none',
          zIndex: 3,
          opacity: reflectionOpacity,
          transition: 'opacity 0.4s ease-out, background 0.1s ease-out',
        }} />
        <img 
          src={`/images/races/${getLineageImageName(lineage)}-race-pfp.png`}
          alt={lineage.name}
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            imageRendering: 'auto',
          }}
          onError={(e) => {
            const imgElement = e.currentTarget;
            if (imgElement && !imgElement.dataset.fallback) {
              imgElement.dataset.fallback = 'true';
              imgElement.src = `/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}-race-pfp.png`;
            } else if (imgElement) {
              imgElement.style.display = 'none';
            }
          }}
        />
      </div>

      {/* Top Title Box */}
      <div style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        right: '12px',
        padding: '10px 16px',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        zIndex: 3,
        textAlign: 'center',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: getLightReflection(),
          opacity: reflectionOpacity,
          transition: 'opacity 0.4s ease-out',
          pointerEvents: 'none',
        }} />
        <h3 style={{ 
          color: '#fff', 
          fontSize: '20px', 
          fontWeight: 'bold',
          textShadow: '0 2px 8px rgba(0,0,0,0.9)',
          margin: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
        }}>
          <span>{displayName}</span>
          <span style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#fbbf24',
            textShadow: '0 0 8px rgba(251, 191, 36, 0.6), 0 2px 4px rgba(0,0,0,0.8)',
            background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%)',
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1px solid rgba(251, 191, 36, 0.3)',
          }}>
            LvL {level}
          </span>
        </h3>
      </div>

      {/* Languages - Below Title */}
      {parentRace.languages && parentRace.languages.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '58px',
          left: '12px',
          zIndex: 3,
          display: 'flex',
          gap: '4px',
          flexWrap: 'wrap',
        }}>
          {parentRace.languages.map((lang, i) => {
            const langStyle = getLanguageStyle(lang);
            
            return (
              <span
                key={i}
                style={{
                  position: 'relative',
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  border: langStyle.border || '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '3px',
                  padding: '2px 6px',
                  fontSize: '8px',
                  color: langStyle.color,
                  textShadow: langStyle.textShadow || 'none',
                  boxShadow: langStyle.boxShadow || 'none',
                  overflow: 'hidden',
                }}
              >
                {lang}
              </span>
            );
          })}
        </div>
      )}

      {/* Ability Orbs - Vertical left side */}
      {allTraits.length > 0 && (
        <div style={{
          position: 'absolute',
          left: '12px',
          top: '100px',
          bottom: '42%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: '8px',
          zIndex: 4,
        }}>
          {allTraits
            .filter(trait => {
              const traitLower = trait.toLowerCase();
              return !traitLower.includes('legacy') && !traitLower.includes('infernal');
            })
            .slice(0, 5)
            .map((trait, i) => {
            const traitStyle = getTraitStyle(trait);
            
            return (
              <div
                key={i}
                title={trait}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: traitStyle.icon ? 'transparent' : traitStyle.bgColor,
                  border: traitStyle.icon ? 'none' : `2px solid ${traitStyle.color}`,
                  boxShadow: traitStyle.icon ? 'none' : `0 0 10px ${traitStyle.color}40, inset 0 0 8px ${traitStyle.color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  cursor: 'default',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.15)';
                  if (!traitStyle.icon) {
                    e.currentTarget.style.boxShadow = `0 0 16px ${traitStyle.color}80, inset 0 0 12px ${traitStyle.color}50`;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  if (!traitStyle.icon) {
                    e.currentTarget.style.boxShadow = `0 0 10px ${traitStyle.color}40, inset 0 0 8px ${traitStyle.color}30`;
                  }
                }}
              >
                {traitStyle.icon ? (
                  <img 
                    src={traitStyle.icon} 
                    alt={trait}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                ) : (
                  traitStyle.abbr
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Description Box */}
      <div style={{
        position: 'absolute',
        bottom: '12px',
        left: '12px',
        right: '12px',
        height: '30%',
        padding: '10px',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        zIndex: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: getLightReflection(),
          opacity: reflectionOpacity,
          transition: 'opacity 0.4s ease-out',
          pointerEvents: 'none',
        }} />
        
        {/* Traits row - Humanoid, Infernal Legacy, etc. */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '4px',
          justifyContent: 'center',
          marginBottom: '6px',
          flexShrink: 0,
          position: 'relative',
        }}>
          <span style={{
            backgroundColor: 'rgba(107, 114, 128, 0.4)',
            border: '1px solid rgba(107, 114, 128, 0.6)',
            borderRadius: '3px',
            padding: '1px 5px',
            fontSize: '8px',
            color: '#9ca3af',
            whiteSpace: 'nowrap',
          }}>
            Humanoid
          </span>
          {allTraits.some(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) && (
            <span style={{
              backgroundColor: 'rgba(249, 115, 22, 0.3)',
              border: '1px solid rgba(249, 115, 22, 0.6)',
              borderRadius: '3px',
              padding: '1px 5px',
              fontSize: '8px',
              color: '#f97316',
              whiteSpace: 'nowrap',
            }}>
              {allTraits.find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
            </span>
          )}
        </div>
        
        {/* Description - inner box */}
        <div style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          borderRadius: '6px',
          padding: '8px 10px',
          boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <p style={{ 
            color: 'rgba(255, 255, 255, 0.9)', 
            fontSize: '9px',
            lineHeight: '1.4',
            textAlign: 'left',
            margin: 0,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {lineage.description || `A ${lineage.name} of the ${parentRace.name} lineage.`}
          </p>
          
          {/* Ability Points - Bottom of description box */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}>
            {lineage.abilityBonus?.split(',').map((bonus, i) => {
              const trimmed = bonus.trim();
              const match = trimmed.match(/([+-]?\d+)\s*(.+)/);
              if (!match) return null;
              const [, value, stat] = match;
              return (
                <span
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px',
                    fontSize: '9px',
                    fontWeight: '600',
                  }}
                >
                  <span style={{
                    color: '#ff6b35',
                    textShadow: '0 0 6px rgba(255, 107, 53, 0.5)',
                  }}>
                    {value}
                  </span>
                  <span style={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '8px',
                    textTransform: 'uppercase',
                  }}>
                    {stat}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Size and Speed Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '6px',
          flexShrink: 0,
        }}>
          {/* Size Indicator - Left */}
          <div style={{
            display: 'flex',
            gap: '3px',
            alignItems: 'center',
          }}>
            {(() => {
              const races2024ChooseSize = ['aasimar', 'dragonborn', 'goliath', 'orc', 'tiefling'];
              const raceName = parentRace.name?.toLowerCase() || '';
              const sizeStr = parentRace.size?.toLowerCase() || '';
              const canChooseSize = races2024ChooseSize.some(r => raceName.includes(r));
              
              const sizes: { letter: string; color: string; match: string }[] = [
                { letter: 'S', color: '#ffd700', match: 'small' },
                { letter: 'M', color: '#ff6b35', match: 'medium' },
                { letter: 'L', color: '#dc2626', match: 'large' },
              ];
              
              let activeSizes = sizes.filter(s => sizeStr.includes(s.match));
              
              if (canChooseSize && activeSizes.length === 1 && activeSizes[0].match === 'medium') {
                activeSizes = [sizes[0], sizes[1]];
              }
              
              return activeSizes.map((size) => (
                <span
                  key={size.letter}
                  style={{
                    fontSize: '9px',
                    fontWeight: '700',
                    color: size.color,
                    textShadow: `0 0 6px ${size.color}`,
                  }}
                >
                  {size.letter}
                </span>
              ));
            })()}
          </div>
          
          {/* Speed Indicator - Right */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
          }}>
            <span style={{
              fontSize: '9px',
              fontWeight: '700',
              color: '#22c55e',
              textShadow: '0 0 6px #22c55e',
            }}>
              {parentRace.speed?.replace(/[^0-9]/g, '') || '30'}ft
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
