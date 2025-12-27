'use client';

import React, { useState, useEffect, useRef } from 'react';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName } from '@/utils/lineageUtils';
import { getBloodlineImageName } from '@/lib/bloodlineImageUtils';
import { getLanguageStyle, getTraitStyle } from '@/lib/styleUtils';
import { useWindowWidth } from '@/hooks/useWindowWidth';

// Responsive card dimensions - scales from 1080p to 4K
// Base: 300px width at 1080p (1920px) = 15.625vw
// Clamped between 280px (min) and 420px (max for 4K)
const CARD_WIDTH = 'clamp(280px, 15.625vw, 420px)';
const CARD_HEIGHT = 'clamp(486px, 27.08vw, 728px)'; // Maintains ~1.73 aspect ratio

interface BloodlineCardProps {
  bloodline: SubRace;
  index: number;
  selectedBloodlineIndex: number;
  totalBloodlines: number;
  isHovered: boolean;
  isCardCycling: boolean;
  cyclingOutCard: number | null;
  bloodlineCardsVisible: boolean;
  exitDirection?: 'none' | 'right';
  viewMode: 'bloodline' | 'lineage';
  parentRace: Race;
  onBloodlineClick: (index: number) => void;
  onBloodlineDirectSelect: (index: number) => void;
  onMouseEnter: (index: number) => void;
  onMouseLeave: () => void;
}

export default function BloodlineCard({
  bloodline,
  index,
  selectedBloodlineIndex,
  totalBloodlines,
  isHovered,
  isCardCycling,
  cyclingOutCard,
  bloodlineCardsVisible,
  exitDirection = 'none',
  viewMode,
  parentRace,
  onBloodlineClick,
  onBloodlineDirectSelect,
  onMouseEnter,
  onMouseLeave
}: BloodlineCardProps) {
  // Track window width for responsive positioning
  const { getTranslateY, getSelectedTranslateY } = useWindowWidth();
  
  // Track if card is being held (click and hold)
  const [isHolding, setIsHolding] = useState(false);
  
  // Track dragging state and position
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimatingToTop, setIsAnimatingToTop] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartPos = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const dragThreshold = 15; // Pixels of movement before drag starts
  
  // Handle mouse move during hold/drag
  useEffect(() => {
    if (!isHolding) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStartPos.current.x;
      const deltaY = e.clientY - dragStartPos.current.y;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      
      // Start dragging only after threshold is exceeded
      if (!isDragging && distance > dragThreshold) {
        setIsDragging(true);
      }
      
      // Update drag offset only when actually dragging
      if (isDragging || distance > dragThreshold) {
        setDragOffset({ x: deltaX, y: deltaY });
      }
    };
    
    const handleMouseUp = () => {
      // Calculate total drag distance
      const totalDrag = Math.sqrt(dragOffset.x * dragOffset.x + dragOffset.y * dragOffset.y);
      
      setIsHolding(false);
      setIsDragging(false);
      
      // If dragged far enough (100px), animate to top then select
      if (totalDrag > 100) {
        setIsAnimatingToTop(true);
        setDragOffset({ x: 0, y: 0 });
        
        // Wait for animation to complete, then select
        setTimeout(() => {
          setIsAnimatingToTop(false);
          onBloodlineDirectSelect(index);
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
  }, [isHolding, isDragging, dragOffset, index, onBloodlineDirectSelect]);
  
  // This is a fanned card (not the main selected one)
  // Calculate fan position - cards fan out from behind the main card
  const behindIndex = index > selectedBloodlineIndex 
    ? index - selectedBloodlineIndex 
    : totalBloodlines - selectedBloodlineIndex + index;
  
  // Check if this card is about to become the top card
  const isNextUp = isCardCycling && behindIndex === 1;
  
  // Cards stay mostly hidden behind main card, fan out only when holding (not hover)
  const baseRotation = 3 * behindIndex;
  const rotation = isNextUp ? 0 : (isHolding ? 25 + (behindIndex * 2) : baseRotation);
  
  // Handle mouse down/up for hold detection and dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isCardCycling) {
      setIsHolding(true);
      // Don't start dragging immediately - wait for threshold
      setIsDragging(false);
      dragStartPos.current = { x: e.clientX, y: e.clientY };
      setDragOffset({ x: 0, y: 0 });
    }
  };
  
  const handleMouseUp = () => {
    // Handled by document-level listener for proper drag end
  };
  
  const handleMouseLeaveCard = () => {
    // Don't stop holding/dragging on mouse leave - we want to drag outside the card
    if (!isHolding) {
      onMouseLeave();
    }
  };
  
  // Position cards 20px from the sidebar edge
  // Responsive: scales the offset proportionally with card size
  const baseTranslateX = 'calc(-50vw + clamp(350px, 20.3vw, 550px))';
  const translateY = getTranslateY();
  
  // The LineageCard is at translateY(-270px) - that's where we animate to when becoming the top card
  // Responsive: scales with viewport
  const selectedCardTopTranslateY = getSelectedTranslateY();
  
  // Calculate final transform including drag offset
  const getTransform = () => {
    if (exitDirection === 'right') {
      // Slide off to the right - reset rotation for consistent movement
      return `translateX(100vw) translateY(${translateY}) scale(1.35) rotate(0deg)`;
    }
    if (isAnimatingToTop) {
      // Animate directly over the selected card position (on top of deck, not into it)
      return `translateX(${baseTranslateX}) translateY(${selectedCardTopTranslateY}) scale(1.35) rotate(0deg)`;
    }
    if (isDragging) {
      // When dragging, use drag offset and reduce rotation for more natural feel
      const dragRotation = Math.max(0, rotation - Math.abs(dragOffset.x) * 0.05);
      return `translateX(calc(${baseTranslateX} + ${dragOffset.x}px)) translateY(calc(${translateY} + ${dragOffset.y}px)) scale(1.4) rotate(${dragRotation}deg)`;
    }
    if (isHolding) {
      // When holding (but not dragging), fan out the card
      const holdRotation = 25 + (behindIndex * 8); // More spread when holding
      return `translateX(${baseTranslateX}) translateY(${translateY}) scale(1.38) rotate(${holdRotation}deg)`;
    }
    return `translateX(${baseTranslateX}) translateY(${translateY}) scale(1.35) rotate(${rotation}deg)`;
  };
  
  return (
    <div
      ref={cardRef}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={() => !isCardCycling && onMouseEnter(index)}
      onMouseLeave={handleMouseLeaveCard}
      style={{
        position: 'absolute',
        left: 'calc(-1 * clamp(140px, 7.8125vw, 210px))', // Half of card width
        top: '0',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: 'rgb(20, 20, 25)',
        borderRadius: 'clamp(10px, 0.625vw, 16px)',
        border: isHovered ? '3px solid #ff6b35' : '2px solid rgba(255, 255, 255, 0.1)',
        boxShadow: isHovered 
          ? '0 0 30px rgba(255, 107, 53, 0.4), 0 15px 40px rgba(0,0,0,0.7)'
          : '0 10px 30px rgba(0,0,0,0.5)',
        cursor: isDragging ? 'grabbing' : (isHolding ? 'grab' : 'pointer'),
        overflow: 'hidden',
        transform: getTransform(),
        transformOrigin: 'bottom center',
        zIndex: (isDragging || isAnimatingToTop) ? 10001 : (isHolding ? 9998 : (isNextUp ? 9995 : (9990 - behindIndex))),
        opacity: exitDirection === 'right' ? 1 : (bloodlineCardsVisible ? (isNextUp ? 1 : (isHovered ? 1 : 1.0)) : 0),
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
          src={`/images/races/${getBloodlineImageName(bloodline)}-race-pfp.png`}
          alt={bloodline.name}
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
            // Fall back to parent race image if bloodline image doesn't exist
            if (imgElement && !imgElement.dataset.fallback) {
              imgElement.dataset.fallback = 'true';
              imgElement.src = `/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}-race-pfp.png`;
            }
          }}
        />
      </div>

      {/* Top Title Box */}
      <div style={{
        position: 'absolute',
        top: 'clamp(10px, 0.625vw, 16px)',
        left: 'clamp(10px, 0.625vw, 16px)',
        right: 'clamp(10px, 0.625vw, 16px)',
        padding: 'clamp(8px, 0.52vw, 14px) clamp(12px, 0.83vw, 22px)',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: 'clamp(6px, 0.42vw, 10px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        zIndex: 3,
        textAlign: 'center',
        overflow: 'hidden',
      }}>
        <h3 style={{ 
          color: '#fff', 
          fontSize: 'clamp(14px, 0.9375vw, 24px)', 
          fontWeight: 'bold',
          textShadow: '0 2px 8px rgba(0,0,0,0.9)',
          margin: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
        }}>
          <span>{viewMode === 'lineage' ? getLineageName(bloodline) : bloodline.name}</span>
          <span style={{
            fontSize: 'clamp(10px, 0.625vw, 16px)',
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
          top: 'clamp(50px, 3.02vw, 80px)',
          left: 'clamp(10px, 0.625vw, 16px)',
          zIndex: 3,
          display: 'flex',
          gap: 'clamp(3px, 0.2vw, 5px)',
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
                  padding: 'clamp(1px, 0.1vw, 3px) clamp(4px, 0.3vw, 8px)',
                  fontSize: 'clamp(7px, 0.42vw, 11px)',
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
      {[...new Set([...parentRace.traits, ...bloodline.traits])].length > 0 && (
        <div style={{
          position: 'absolute',
          left: 'clamp(10px, 0.625vw, 16px)',
          top: 'clamp(85px, 5.2vw, 140px)',
          bottom: '42%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: 'clamp(6px, 0.4vw, 10px)',
          zIndex: 4,
        }}>
          {[...new Set([...parentRace.traits, ...bloodline.traits])]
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
                    width: 'clamp(24px, 1.5vw, 36px)',
                    height: 'clamp(24px, 1.5vw, 36px)',
                    borderRadius: '50%',
                    backgroundColor: traitStyle.icon ? 'transparent' : traitStyle.bgColor,
                    border: traitStyle.icon ? 'none' : `2px solid ${traitStyle.color}`,
                    boxShadow: traitStyle.icon ? 'none' : `0 0 10px ${traitStyle.color}40, inset 0 0 8px ${traitStyle.color}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 'clamp(10px, 0.625vw, 14px)',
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
        bottom: 'clamp(10px, 0.625vw, 16px)',
        left: 'clamp(10px, 0.625vw, 16px)',
        right: 'clamp(10px, 0.625vw, 16px)',
        height: '30%',
        padding: 'clamp(8px, 0.52vw, 14px)',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: 'clamp(6px, 0.42vw, 10px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        zIndex: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}>
        {/* Traits row - Humanoid, Infernal Legacy, etc. */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'clamp(3px, 0.2vw, 5px)',
          justifyContent: 'center',
          marginBottom: 'clamp(4px, 0.3vw, 8px)',
          flexShrink: 0,
          position: 'relative',
        }}>
          {/* Humanoid type tag */}
          <span style={{
            backgroundColor: 'rgba(107, 114, 128, 0.4)',
            border: '1px solid rgba(107, 114, 128, 0.6)',
            borderRadius: '3px',
            padding: 'clamp(1px, 0.05vw, 2px) clamp(4px, 0.26vw, 7px)',
            fontSize: 'clamp(7px, 0.42vw, 11px)',
            color: '#9ca3af',
            whiteSpace: 'nowrap',
          }}>
            Humanoid
          </span>
          {/* Infernal Legacy or similar trait */}
          {[...parentRace.traits, ...bloodline.traits].some(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) && (
            <span style={{
              backgroundColor: 'rgba(249, 115, 22, 0.3)',
              border: '1px solid rgba(249, 115, 22, 0.6)',
              borderRadius: '3px',
              padding: 'clamp(1px, 0.05vw, 2px) clamp(4px, 0.26vw, 7px)',
              fontSize: 'clamp(7px, 0.42vw, 11px)',
              color: '#f97316',
              whiteSpace: 'nowrap',
            }}>
              {[...parentRace.traits, ...bloodline.traits].find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
            </span>
          )}
        </div>
        
        {/* Description - inner box */}
        <div style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          borderRadius: 'clamp(4px, 0.3vw, 8px)',
          padding: 'clamp(6px, 0.42vw, 12px) clamp(8px, 0.52vw, 14px)',
          boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <p style={{ 
            color: 'rgba(255, 255, 255, 0.9)', 
            fontSize: 'clamp(8px, 0.47vw, 12px)',
            lineHeight: '1.4',
            textAlign: 'left',
            margin: 0,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {bloodline.description || `A ${bloodline.name} of the ${parentRace.name} lineage.`}
          </p>
          
          {/* Ability Points - Bottom of description box */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 'clamp(6px, 0.4vw, 10px)',
            marginTop: 'clamp(4px, 0.3vw, 8px)',
            paddingTop: 'clamp(4px, 0.3vw, 8px)',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}>
            {bloodline.abilityBonus?.split(',').map((bonus, i) => {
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
                    gap: 'clamp(2px, 0.15vw, 4px)',
                    fontSize: 'clamp(8px, 0.47vw, 12px)',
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
                    fontSize: 'clamp(7px, 0.42vw, 10px)',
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
          marginTop: 'clamp(4px, 0.3vw, 8px)',
          flexShrink: 0,
        }}>
          {/* Size Indicator - Left */}
          <div style={{
            display: 'flex',
            gap: 'clamp(2px, 0.15vw, 4px)',
            alignItems: 'center',
          }}>
            {(() => {
              const sizeStr = parentRace.size?.toLowerCase() || '';
              const sizes: { letter: string; color: string; match: string }[] = [
                { letter: 'S', color: '#ffd700', match: 'small' },
                { letter: 'M', color: '#ff6b35', match: 'medium' },
                { letter: 'L', color: '#dc2626', match: 'large' },
              ];
              
              const activeSizes = sizes.filter(s => sizeStr.includes(s.match));
              
              return activeSizes.map((size) => (
                <span
                  key={size.letter}
                  style={{
                    fontSize: 'clamp(8px, 0.47vw, 12px)',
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
            gap: 'clamp(1px, 0.1vw, 3px)',
          }}>
            <span style={{
              fontSize: 'clamp(8px, 0.47vw, 12px)',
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
