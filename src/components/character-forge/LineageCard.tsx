'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName } from '@/utils/lineageUtils';
import { getLineageImageName } from '@/lib/bloodlineImageUtils';
import { getLanguageStyle, getTraitStyle } from '@/lib/styleUtils';
import { useWindowWidth } from '@/hooks/useWindowWidth';
import { useTiltEffect } from '@/hooks/useTiltEffect';

// Responsive card dimensions
const CARD_WIDTH = 'min(15.6vw, 600px)';
const CARD_HEIGHT = 'min(27vw, 1040px)';

// ============================================================================
// SELECTED LINEAGE CARD - The main card on top of the fan
// ============================================================================
interface SelectedLineageCardProps {
  lineage: SubRace;
  parentRace: Race;
  cyclingOutCard: number | null;
  selectedLineageIndex: number;
  lineageCardsVisible: boolean;
  isTransitioningOut?: boolean;
  exitDirection?: 'none' | 'right';
  onConfirm: () => void;
  level?: number;
  selectedSize?: 'Small' | 'Medium';
}

export function SelectedLineageCard({
  lineage,
  parentRace,
  cyclingOutCard,
  selectedLineageIndex,
  lineageCardsVisible,
  isTransitioningOut = false,
  exitDirection = 'none',
  onConfirm,
  level = 1,
  selectedSize,
}: SelectedLineageCardProps) {
  const { getTranslateY, getSelectedTranslateY, getCardScale } = useWindowWidth();
  const cardScale = getCardScale();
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

  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  const zoomedCardRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = (e: React.MouseEvent) => e.preventDefault();
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2) {
      e.preventDefault();
      setIsRightClickZoomed(true);
    }
  };
  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 2) setIsRightClickZoomed(false);
  };

  useEffect(() => {
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (e.button === 2) setIsRightClickZoomed(false);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const isCustom = lineage.name.toLowerCase().includes('custom');
  const displayName = isCustom ? 'Create Custom Lineage' : getLineageName(lineage);

  const getTransform = () => {
    const tiltTransform = `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;
    const baseTranslateX = '-30px';
    const translateY = getTranslateY();
    const selectedTranslateY = getSelectedTranslateY();
    
    if (exitDirection === 'right') {
      return `translateX(100vw) translateY(${selectedTranslateY}) scale(${cardScale}) perspective(1000px) rotateX(0deg) rotateY(0deg)`;
    }
    if (isTransitioningOut) {
      return `translateX(-100vw) translateY(${translateY}) scale(${cardScale}) ${tiltTransform}`;
    }
    if (cyclingOutCard === selectedLineageIndex) {
      return `translateX(${baseTranslateX}) translateY(calc(${translateY} + 60px)) scale(${cardScale}) ${tiltTransform}`;
    }
    return `translateX(${baseTranslateX}) translateY(${selectedTranslateY}) scale(${cardScale}) ${tiltTransform}`;
  };

  const getOpacity = () => {
    if (exitDirection === 'right') return 1;
    if (isTransitioningOut) return 0;
    if (!lineageCardsVisible) return 0;
    if (cyclingOutCard === selectedLineageIndex) return 0;
    return 1;
  };

  const allTraits = [...new Set([...parentRace.traits, ...lineage.traits])];

  // Render the card content (shared between normal and zoomed views)
  const renderCardContent = () => (
    <>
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
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer0-pfp.png`}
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
            backfaceVisibility: 'hidden',
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />

        {/* Layer 1 overlay */}
        <img 
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer1-pfp.png`}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 2,
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />

        {/* Holographic shimmer overlay (follows tilt) */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `linear-gradient(${135 + tilt.y * 3}deg, transparent ${50 + tilt.y * 5 - 30}%, rgba(255,100,100,0.08) ${50 + tilt.y * 5 - 20}%, rgba(255,200,100,0.1) ${50 + tilt.y * 5 - 10}%, rgba(200,255,150,0.1) ${50 + tilt.y * 5}%, rgba(100,200,255,0.1) ${50 + tilt.y * 5 + 10}%, rgba(150,100,255,0.08) ${50 + tilt.y * 5 + 20}%, transparent ${50 + tilt.y * 5 + 30}%)`,
          pointerEvents: 'none',
          zIndex: 2,
          opacity: reflectionOpacity,
          mixBlendMode: 'screen',
          transition: 'background 0.12s ease-out',
        }} />
      </div>

      {/* Layer 2 - wrapped in container for transform */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 3,
        overflow: 'hidden',
        transition: 'transform 0.12s ease-out',
        ...((isHovering || isRightClickZoomed) ? { transform: `translateZ(15px) translateX(${-tilt.y * 0.3}px) translateY(${tilt.x * 0.3}px) rotateX(${-tilt.x * 0.5}deg) rotateY(${-tilt.y * 0.5}deg)` } : {}),
      }}>
        <img
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer2-pfp.png`}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            filter: (isHovering || isRightClickZoomed) ? `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x < 0 ? tilt.x * tilt.x : 0) + (tilt.y < 0 ? tilt.y * tilt.y : 0)))}) drop-shadow(0 15px 18px rgba(0,0,0,0.6))` : undefined,
            transition: 'filter 0.35s ease',
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />
      </div>

      {/* Layer 3 - wrapped in container for transform */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 4,
        overflow: 'hidden',
        transition: 'transform 0.12s ease-out',
        ...((isHovering || isRightClickZoomed) ? { transform: `translateZ(25px) translateX(${-tilt.y * 0.5}px) translateY(${tilt.x * 0.5}px) rotateX(${-tilt.x * 0.4}deg) rotateY(${-tilt.y * 0.4}deg)` } : {}),
      }}>
        <img
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer3-pfp.png`}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            filter: (isHovering || isRightClickZoomed) ? `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x > 0 ? tilt.x * tilt.x : 0) + (tilt.y > 0 ? tilt.y * tilt.y : 0)))}) drop-shadow(0 25px 20px rgba(0,0,0,0.7))` : undefined,
            transition: 'filter 0.35s ease',
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />
      </div>

      {/* Plasma contrast overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 5,
        filter: (isHovering || isRightClickZoomed) ? `contrast(${Math.max(0.3, 1 - 0.0015 * (tilt.x * tilt.x + tilt.y * tilt.y))})` : undefined,
        transition: 'filter 0.12s cubic-bezier(.4,1.6,.6,1)',
        mixBlendMode: 'normal',
      }} />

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
        zIndex: 9999,
        textAlign: 'center',
        overflow: 'hidden',
        ...((isHovering || isRightClickZoomed) ? { transform: `translateZ(10px) rotateX(${ -tilt.x * 0.7 }deg) rotateY(${ -tilt.y * 0.7 }deg)`, filter: `drop-shadow(0 10px 14px rgba(0,0,0,0.6))` } : {}),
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
          ...((isHovering || isRightClickZoomed) ? { transform: `translateZ(8px) rotateX(${ -tilt.x * 0.6 }deg) rotateY(${ -tilt.y * 0.6 }deg)`, filter: `drop-shadow(0 8px 12px rgba(0,0,0,0.55))` } : {}),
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
          ...((isHovering || isRightClickZoomed) ? { transform: `translateZ(12px) rotateX(${ -tilt.x * 0.7 }deg) rotateY(${ -tilt.y * 0.7 }deg)`, filter: `drop-shadow(0 12px 16px rgba(0,0,0,0.6))` } : {}),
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
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        ...((isHovering || isRightClickZoomed) ? { transform: `translateZ(14px) rotateX(${ -tilt.x * 0.6 }deg) rotateY(${ -tilt.y * 0.6 }deg)`, filter: `drop-shadow(0 14px 18px rgba(0,0,0,0.65))` } : {}),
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
              
              // If a size is selected by user, show only that size
              if (selectedSize && canChooseSize) {
                const selected = sizes.find(s => s.match === selectedSize.toLowerCase());
                if (selected) {
                  return (
                    <span
                      style={{
                        fontSize: '9px',
                        fontWeight: '700',
                        color: selected.color,
                        textShadow: `0 0 6px ${selected.color}`,
                      }}
                    >
                      {selected.letter}
                    </span>
                  );
                }
              }
              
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
    </>
  );

  // Zoomed card portal
  const zoomedCard = isRightClickZoomed && typeof document !== 'undefined' ? createPortal(
    <div
      ref={(el) => {
        zoomedCardRef.current = el;
        if (el) cardRef.current = el;
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: '12px',
        backgroundColor: 'rgb(20, 20, 25)',
        border: '3px solid #ff6b35',
        boxShadow: '0 0 60px rgba(255, 107, 53, 0.5), 0 25px 80px rgba(0, 0, 0, 0.9)',
        overflow: 'hidden',
        cursor: 'pointer',
        transform: `translate(-50%, -50%) perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transformStyle: 'preserve-3d',
        zIndex: 99999,
        zoom: 1.5,
      }}
    >
      {renderCardContent()}
    </div>,
    document.body
  ) : null;

  return (
    <>
    <div
      ref={cardRef}
      onClick={onConfirm}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onContextMenu={handleContextMenu}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      style={{
        position: 'absolute',
        left: 'calc(-1 * min(15.6vw, 600px) / 2)',
        top: '0',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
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
        opacity: isRightClickZoomed ? 0.3 : getOpacity(),
        transition: exitDirection === 'right'
          ? 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), border 0.3s ease, box-shadow 0.3s ease'
          : isTransitioningOut 
            ? 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), border 0.3s ease, box-shadow 0.3s ease' 
            : 'opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), border 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      {renderCardContent()}
    </div>
    {zoomedCard}
    </>
  );
}


// ============================================================================
// FANNED LINEAGE CARD - The cards behind the main selected card
// ============================================================================
interface FannedLineageCardProps {
  lineage: SubRace;
  index: number;
  selectedLineageIndex: number;
  totalLineages: number;
  isHovered: boolean;
  isCardCycling: boolean;
  cyclingOutCard: number | null;
  lineageCardsVisible: boolean;
  exitDirection?: 'none' | 'right';
  parentRace: Race;
  onLineageClick: (index: number) => void;
  onLineageDirectSelect: (index: number) => void;
  onMouseEnter: (index: number) => void;
  onMouseLeave: () => void;
  selectedSize?: 'Small' | 'Medium';
}

export function FannedLineageCard({
  lineage,
  index,
  selectedLineageIndex,
  totalLineages,
  isHovered,
  isCardCycling,
  cyclingOutCard,
  lineageCardsVisible,
  exitDirection = 'none',
  parentRace,
  onLineageClick,
  onLineageDirectSelect,
  onMouseEnter,
  onMouseLeave,
  selectedSize,
}: FannedLineageCardProps) {
  const { getTranslateY, getSelectedTranslateY, getCardScale } = useWindowWidth();
  const cardScale = getCardScale();
  const {
    tilt,
    isHovering: internalHover,
    cardRef: tiltCardRef,
    handleMouseMove: handleTiltMouseMove,
    handleMouseEnter: handleTiltMouseEnter,
    handleMouseLeave: handleTiltMouseLeave,
    getLightReflection,
    getSubtleReflection,
    reflectionOpacity,
  } = useTiltEffect();
  
  const [isHolding, setIsHolding] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimatingToTop, setIsAnimatingToTop] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartPos = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const dragThreshold = 15;
  
  useEffect(() => {
    if (!isHolding) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStartPos.current.x;
      const deltaY = e.clientY - dragStartPos.current.y;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      
      if (!isDragging && distance > dragThreshold) {
        setIsDragging(true);
      }
      
      if (isDragging || distance > dragThreshold) {
        setDragOffset({ x: deltaX, y: deltaY });
      }
    };
    
    const handleMouseUp = () => {
      const totalDrag = Math.sqrt(dragOffset.x * dragOffset.x + dragOffset.y * dragOffset.y);
      
      setIsHolding(false);
      setIsDragging(false);
      
      if (totalDrag > 100) {
        setIsAnimatingToTop(true);
        setDragOffset({ x: 0, y: 0 });
        
        setTimeout(() => {
          setIsAnimatingToTop(false);
          onLineageDirectSelect(index);
        }, 400);
      } else {
        setDragOffset({ x: 0, y: 0 });
      }
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isHolding, isDragging, dragOffset, index, onLineageDirectSelect]);
  
  const behindIndex = index > selectedLineageIndex 
    ? index - selectedLineageIndex 
    : totalLineages - selectedLineageIndex + index;
  
  const isNextUp = isCardCycling && behindIndex === 1;
  
  const baseRotation = 3 * behindIndex;
  const rotation = isNextUp ? 0 : (isHolding ? 25 + (behindIndex * 2) : baseRotation);
  
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isCardCycling) {
      setIsHolding(true);
      setIsDragging(false);
      dragStartPos.current = { x: e.clientX, y: e.clientY };
      setDragOffset({ x: 0, y: 0 });
    }
  };
  
  const handleMouseUp = () => {};
  
  const handleMouseLeaveCard = () => {
    if (!isHolding) {
      onMouseLeave();
    }
  };
  
  const baseTranslateX = '-30px';
  const translateY = getTranslateY();
  const selectedCardTopTranslateY = getSelectedTranslateY();
  
  const getTransform = () => {
    if (exitDirection === 'right') {
      return `translateX(100vw) translateY(${translateY}) scale(${cardScale}) rotate(0deg)`;
    }
    if (isAnimatingToTop) {
      return `translateX(${baseTranslateX}) translateY(${selectedCardTopTranslateY}) scale(${cardScale}) rotate(0deg)`;
    }
    if (isDragging) {
      const dragRotation = Math.max(0, rotation - Math.abs(dragOffset.x) * 0.05);
      return `translateX(calc(${baseTranslateX} + ${dragOffset.x}px)) translateY(calc(${translateY} + ${dragOffset.y}px)) scale(${cardScale * 1.04}) rotate(${dragRotation}deg)`;
    }
    if (isHolding) {
      const holdRotation = 25 + (behindIndex * 8);
      return `translateX(${baseTranslateX}) translateY(${translateY}) scale(${cardScale * 1.02}) rotate(${holdRotation}deg)`;
    }
    return `translateX(${baseTranslateX}) translateY(${translateY}) scale(${cardScale}) rotate(${rotation}deg)`;
  };
  
  // Get the lineage name for display
  const displayName = getLineageName(lineage);
  
  return (
    <div
      ref={(el) => { cardRef.current = el; tiltCardRef.current = el; }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={() => { if (!isCardCycling) { handleTiltMouseEnter(); onMouseEnter(index); } }}
      onMouseLeave={() => { handleTiltMouseLeave(); handleMouseLeaveCard(); }}
      onMouseMove={(e) => { handleTiltMouseMove(e); }}
      style={{
        position: 'absolute',
        left: 'calc(-1 * min(15.6vw, 600px) / 2)',
        top: '0',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: 'rgb(20, 20, 25)',
        borderRadius: '12px',
        border: isHovered ? '3px solid #ff6b35' : '2px solid rgba(255, 255, 255, 0.1)',
        boxShadow: isHovered 
          ? '0 0 30px rgba(255, 107, 53, 0.4), 0 15px 40px rgba(0,0,0,0.7)'
          : '0 10px 30px rgba(0,0,0,0.5)',
        cursor: isDragging ? 'grabbing' : (isHolding ? 'grab' : 'pointer'),
        overflow: 'hidden',
        transform: getTransform(),
        transformOrigin: 'bottom center',
        zIndex: (isDragging || isAnimatingToTop) ? 10001 : (isHolding ? 9998 : (isNextUp ? 9995 : (9990 - behindIndex))),
        opacity: exitDirection === 'right' ? 1 : (lineageCardsVisible ? (isNextUp ? 1 : (isHovered ? 1 : 1.0)) : 0),
        transition: exitDirection === 'right' 
          ? 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' 
          : (isDragging ? 'none' : 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'),
        userSelect: 'none',
      }}
    >
      {/* Shimmer overlay - shows on hover */}
      {isHovered && !isHolding && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '200%',
            height: '100%',
            background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 25%, rgba(255, 255, 255, 0.3) 50%, rgba(255, 255, 255, 0.1) 75%, transparent 100%)',
            animation: 'shimmer 1.5s infinite',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        />
      )}
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(0%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
      
      {/* Full Card Image */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}>
        <img 
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer0-pfp.png`}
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
            backfaceVisibility: 'hidden',
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />

        {/* Layer 1 overlay */}
        <img 
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer1-pfp.png`}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 2,
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />

        {/* Holographic shimmer overlay (follows tilt) */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: internalHover ? `linear-gradient(${135 + tilt.y * 3}deg, transparent ${50 + tilt.y * 5 - 30}%, rgba(255,100,100,0.08) ${50 + tilt.y * 5 - 20}%, rgba(255,200,100,0.1) ${50 + tilt.y * 5 - 10}%, rgba(200,255,150,0.1) ${50 + tilt.y * 5}%, rgba(100,200,255,0.1) ${50 + tilt.y * 5 + 10}%, rgba(150,100,255,0.08) ${50 + tilt.y * 5 + 20}%, transparent ${50 + tilt.y * 5 + 30}%)` : 'transparent',
          pointerEvents: 'none',
          zIndex: 2,
          opacity: reflectionOpacity,
          mixBlendMode: 'screen',
          transition: 'background 0.12s ease-out',
        }} />

        {/* Subtle reflection overlay */}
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
          transition: 'opacity 0.3s ease-out',
        }} />
      </div>

      {/* Layer 2 - wrapped in container for transform */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 3,
        overflow: 'hidden',
        transition: 'transform 0.12s ease-out',
        ...(internalHover ? { transform: `translateZ(15px) translateX(${-tilt.y * 0.3}px) translateY(${tilt.x * 0.3}px) rotateX(${-tilt.x * 0.5}deg) rotateY(${-tilt.y * 0.5}deg)` } : {}),
      }}>
        <img
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer2-pfp.png`}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            filter: internalHover ? `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x < 0 ? tilt.x * tilt.x : 0) + (tilt.y < 0 ? tilt.y * tilt.y : 0)))}) drop-shadow(0 15px 18px rgba(0,0,0,0.6))` : undefined,
            transition: 'filter 0.35s ease',
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
        />
      </div>

      {/* Layer 3 - wrapped in container for transform */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 4,
        overflow: 'hidden',
        transition: 'transform 0.12s ease-out',
        ...(internalHover ? { transform: `translateZ(25px) translateX(${-tilt.y * 0.5}px) translateY(${tilt.x * 0.5}px) rotateX(${-tilt.x * 0.4}deg) rotateY(${-tilt.y * 0.4}deg)` } : {}),
      }}>
        <img
          src={`/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}/bloodline/${getLineageImageName(lineage)}-race-layer3-pfp.png`}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            filter: internalHover ? `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x > 0 ? tilt.x * tilt.x : 0) + (tilt.y > 0 ? tilt.y * tilt.y : 0)))}) drop-shadow(0 25px 20px rgba(0,0,0,0.7))` : undefined,
            transition: 'filter 0.35s ease',
          }}
          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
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
        zIndex: 9999,
        textAlign: 'center',
        overflow: 'hidden',
        ...((internalHover) ? { transform: `translateZ(10px) rotateX(${ -tilt.x * 0.7 }deg) rotateY(${ -tilt.y * 0.7 }deg)`, filter: `drop-shadow(0 10px 14px rgba(0,0,0,0.6))` } : {}),
      }}>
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
            LvL 1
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
          ...((internalHover) ? { transform: `translateZ(8px) rotateX(${ -tilt.x * 0.6 }deg) rotateY(${ -tilt.y * 0.6 }deg)`, filter: `drop-shadow(0 8px 12px rgba(0,0,0,0.55))` } : {}),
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
      {[...new Set([...parentRace.traits, ...lineage.traits])].length > 0 && (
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
          ...((internalHover) ? { transform: `translateZ(12px) rotateX(${ -tilt.x * 0.7 }deg) rotateY(${ -tilt.y * 0.7 }deg)`, filter: `drop-shadow(0 12px 16px rgba(0,0,0,0.6))` } : {}),
        }}>
          {[...new Set([...parentRace.traits, ...lineage.traits])]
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
                    overflow: 'hidden',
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
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        ...((internalHover) ? { transform: `translateZ(14px) rotateX(${ -tilt.x * 0.6 }deg) rotateY(${ -tilt.y * 0.6 }deg)`, filter: `drop-shadow(0 14px 18px rgba(0,0,0,0.65))` } : {}),
      }}>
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
          {[...parentRace.traits, ...lineage.traits].some(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) && (
            <span style={{
              backgroundColor: 'rgba(249, 115, 22, 0.3)',
              border: '1px solid rgba(249, 115, 22, 0.6)',
              borderRadius: '3px',
              padding: '1px 5px',
              fontSize: '8px',
              color: '#f97316',
              whiteSpace: 'nowrap',
            }}>
              {[...parentRace.traits, ...lineage.traits].find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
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
              
              // If a size is selected by user, show only that size
              if (selectedSize && canChooseSize) {
                const selected = sizes.find(s => s.match === selectedSize.toLowerCase());
                if (selected) {
                  return (
                    <span
                      style={{
                        fontSize: '9px',
                        fontWeight: '700',
                        color: selected.color,
                        textShadow: `0 0 6px ${selected.color}`,
                      }}
                    >
                      {selected.letter}
                    </span>
                  );
                }
              }
              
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

// Default export for backwards compatibility - exports the fanned card
export default FannedLineageCard;
