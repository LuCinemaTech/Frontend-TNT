'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName } from '@/utils/lineageUtils';
import { getLineageImageName } from '@/lib/bloodlineImageUtils';
import { getLanguageStyle, getTraitStyle } from '@/lib/styleUtils';
import { useWindowWidth } from '@/hooks/useWindowWidth';
import { useTiltEffect } from '@/hooks/useTiltEffect';
import CardStyle from '@/components/ui/CardStyle';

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
  
  // Auto-tilt animation state
  const [autoTilt, setAutoTilt] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    let animationId: number;
    let startTime = Date.now();
    
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      // Smooth circular pattern with even tilt in both directions
      const x = Math.sin(elapsed * 0.7) * 6;
      const y = Math.cos(elapsed * 0.7) * 6;
      setAutoTilt({ x, y });
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Combine auto-tilt with mouse tilt (mouse tilt takes priority when hovering)
  const combinedTilt = isHovering ? tilt : autoTilt;
  
  // Custom tilt state for zoomed card
  const [zoomedTilt, setZoomedTilt] = useState({ x: 0, y: 0 });
  const zoomedTargetTiltRef = useRef({ x: 0, y: 0 });
  const zoomedCurrentTiltRef = useRef({ x: 0, y: 0 });
  const zoomedAnimationRef = useRef<number | null>(null);
  const zoomedIsAnimatingRef = useRef(false);

  const animateZoomedTilt = () => {
    const lerpFactor = 0.08;
    const newX = zoomedCurrentTiltRef.current.x + (zoomedTargetTiltRef.current.x - zoomedCurrentTiltRef.current.x) * lerpFactor;
    const newY = zoomedCurrentTiltRef.current.y + (zoomedTargetTiltRef.current.y - zoomedCurrentTiltRef.current.y) * lerpFactor;
    zoomedCurrentTiltRef.current = { x: newX, y: newY };
    setZoomedTilt({ x: newX, y: newY });
    const deltaX = Math.abs(zoomedTargetTiltRef.current.x - newX);
    const deltaY = Math.abs(zoomedTargetTiltRef.current.y - newY);
    if (deltaX > 0.01 || deltaY > 0.01) {
      zoomedAnimationRef.current = requestAnimationFrame(animateZoomedTilt);
    } else {
      zoomedCurrentTiltRef.current = { ...zoomedTargetTiltRef.current };
      setZoomedTilt({ ...zoomedTargetTiltRef.current });
      zoomedIsAnimatingRef.current = false;
      zoomedAnimationRef.current = null;
    }
  };

  const startZoomedAnimation = () => {
    if (!zoomedIsAnimatingRef.current) {
      zoomedIsAnimatingRef.current = true;
      zoomedAnimationRef.current = requestAnimationFrame(animateZoomedTilt);
    }
  };

  const handleZoomedMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomedCardRef.current) return;
    const rect = zoomedCardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    zoomedTargetTiltRef.current = { x: y * -10, y: x * 10 };
    startZoomedAnimation();
  };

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
    const tiltTransform = `perspective(1000px) rotateX(${combinedTilt.x}deg) rotateY(${combinedTilt.y}deg)`;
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

  const legacyTraits = ['infernal legacy', 'abyssal legacy', 'chthonic legacy'];
  const lineageLegacy = lineage.traits.find(t => legacyTraits.includes(t.toLowerCase()));
  const filteredParentTraits = lineageLegacy 
    ? parentRace.traits.filter(t => !legacyTraits.includes(t.toLowerCase()))
    : parentRace.traits;
  const allTraits = [...new Set([...filteredParentTraits, ...lineage.traits])];

  // Helper to get lineage layer image
  // Path: /images/cards/characters/{race}/race/subrace/{subrace}-subrace-card-layer{1,2,3}.png
  const getLineageLayerImage = (_imageName: string, layerNum: number): string => {
    const raceName = parentRace.name.toLowerCase().replace(/\s+/g, '-');
    const subraceName = getLineageImageName(lineage);
    return `/images/cards/characters/${raceName}/race/subrace/${subraceName}-subrace-card-layer${layerNum}.png`;
  };

  // Helper to get lineage base image (non-layer fallback)
  // Path: /images/cards/characters/{race}/race/subrace/{subrace}-subrace-card.png
  const getLineageBaseImage = (_imageName: string): string => {
    const raceName = parentRace.name.toLowerCase().replace(/\s+/g, '-');
    const subraceName = getLineageImageName(lineage);
    return `/images/cards/characters/${raceName}/race/subrace/${subraceName}-subrace-card.png`;
  };

  // Title content
  const titleContent = (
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
  );

  // Language tags content
  const topLeftContent = parentRace.languages && parentRace.languages.length > 0 ? (
    <>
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
    </>
  ) : null;

  // Ability orbs content
  const leftSideContent = allTraits.length > 0 ? (
    <>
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
                position: 'relative',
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
                <Image 
                  src={traitStyle.icon} 
                  alt={trait}
                  fill
                  sizes="32px"
                  quality={75}
                  style={{
                    objectFit: 'contain',
                  }}
                />
              ) : (
                traitStyle.abbr
              )}
            </div>
          );
        })}
    </>
  ) : null;

  // Type tags content (Humanoid, Infernal Legacy, etc.)
  const typeTagsContent = (
    <>
      <span style={{
        backgroundColor: 'rgba(107, 114, 128, 0.4)',
        border: '1px solid rgba(107, 114, 128, 0.6)',
        borderRadius: '3px',
        padding: '1px 5px',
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
          color: '#f97316',
          whiteSpace: 'nowrap',
        }}>
          {allTraits.find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
        </span>
      )}
    </>
  );

  // Description content
  const descriptionContent = (
    <>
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
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))',
              fontWeight: '600',
              color: '#ff6b35',
              textShadow: '0 0 6px rgba(255, 107, 53, 0.5)',
            }}
          >
            Choose your own Ability Bonus
          </span>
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
    </>
  );

  // Zoomed card portal
  const zoomedCard = isRightClickZoomed && typeof document !== 'undefined' ? createPortal(
    <CardStyle
      ref={zoomedCardRef}
      imageName={lineage.name}
      getLayerImage={getLineageLayerImage}
      getBaseImage={getLineageBaseImage}
      hasLayers={true}
      maxLayers={3}
      isActive={true}
      isHovering={true}
      tilt={zoomedTilt}
      titleContent={titleContent}
      descriptionContent={descriptionContent}
      typeTagsContent={typeTagsContent}
      topLeftContent={topLeftContent}
      leftSideContent={leftSideContent}
      cardWidth={CARD_WIDTH}
      cardHeight={CARD_HEIGHT}
      boxShadow="0 0 60px rgba(255, 107, 53, 0.5), 0 25px 80px rgba(0, 0, 0, 0.9)"
      onMouseMove={handleZoomedMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: `translate(-50%, -50%) perspective(1000px) rotateX(${zoomedTilt.x}deg) rotateY(${zoomedTilt.y}deg)`,
        zIndex: 99999,
        zoom: 1.5,
        cursor: 'pointer',
      }}
    />,
    document.body
  ) : null;

  return (
    <>
      <CardStyle
        ref={cardRef}
        imageName={lineage.name}
        getLayerImage={getLineageLayerImage}
        getBaseImage={getLineageBaseImage}
        hasLayers={true}
        maxLayers={3}
        isActive={true}
        isHovering={isHovering}
        tilt={tilt}
        titleContent={titleContent}
        descriptionContent={descriptionContent}
        typeTagsContent={typeTagsContent}
        topLeftContent={topLeftContent}
        leftSideContent={leftSideContent}
        cardWidth={CARD_WIDTH}
        cardHeight={CARD_HEIGHT}
        boxShadow={isHovering 
          ? '0 0 40px rgba(255, 107, 53, 0.4), 0 20px 60px rgba(0,0,0,0.8)'
          : '0 10px 30px rgba(0,0,0,0.5)'}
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
          cursor: 'pointer',
          transformStyle: 'preserve-3d',
          transform: getTransform(),
          zIndex: cyclingOutCard === selectedLineageIndex ? 9980 : 10000,
          opacity: isRightClickZoomed ? 0.3 : getOpacity(),
          transition: exitDirection === 'right'
            ? 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease'
            : isTransitioningOut 
              ? 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease' 
              : 'opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease',
        }}
      />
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

  // Helper to get lineage layer image
  // Path: /images/cards/characters/{race}/race/subrace/{subrace}-subrace-card-layer{1,2,3}.png
  const getLineageLayerImage = (_imageName: string, layerNum: number): string => {
    const raceName = parentRace.name.toLowerCase().replace(/\s+/g, '-');
    const subraceName = getLineageImageName(lineage);
    return `/images/cards/characters/${raceName}/race/subrace/${subraceName}-subrace-card-layer${layerNum}.png`;
  };

  // Helper to get lineage base image (non-layer fallback)
  // Path: /images/cards/characters/{race}/race/subrace/{subrace}-subrace-card.png
  const getLineageBaseImage = (_imageName: string): string => {
    const raceName = parentRace.name.toLowerCase().replace(/\s+/g, '-');
    const subraceName = getLineageImageName(lineage);
    return `/images/cards/characters/${raceName}/race/subrace/${subraceName}-subrace-card.png`;
  };

  // Title content
  const titleContent = (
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
  );

  // Language tags content
  const topLeftContent = parentRace.languages && parentRace.languages.length > 0 ? (
    <>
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
    </>
  ) : null;

  // Ability orbs content
  const legacyTraits2 = ['infernal legacy', 'abyssal legacy', 'chthonic legacy'];
  const lineageLegacy2 = lineage.traits.find(t => legacyTraits2.includes(t.toLowerCase()));
  const filteredParentTraits2 = lineageLegacy2 
    ? parentRace.traits.filter(t => !legacyTraits2.includes(t.toLowerCase()))
    : parentRace.traits;
  const allTraits = [...new Set([...filteredParentTraits2, ...lineage.traits])];
  const leftSideContent = allTraits.length > 0 ? (
    <>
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
                position: 'relative',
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
                <Image 
                  src={traitStyle.icon} 
                  alt={trait}
                  fill
                  sizes="32px"
                  quality={75}
                  style={{
                    objectFit: 'contain',
                  }}
                />
              ) : (
                traitStyle.abbr
              )}
            </div>
          );
        })}
    </>
  ) : null;

  // Type tags content (Humanoid, Infernal Legacy, etc.)
  const typeTagsContent = (
    <>
      <span style={{
        backgroundColor: 'rgba(107, 114, 128, 0.4)',
        border: '1px solid rgba(107, 114, 128, 0.6)',
        borderRadius: '3px',
        padding: '1px 5px',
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
          color: '#f97316',
          whiteSpace: 'nowrap',
        }}>
          {allTraits.find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
        </span>
      )}
    </>
  );

  // Description content
  const descriptionContent = (
    <>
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
        
        {/* Ability Points */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginTop: '6px',
          paddingTop: '6px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))',
              fontWeight: '600',
              color: '#ff6b35',
              textShadow: '0 0 6px rgba(255, 107, 53, 0.5)',
            }}
          >
            Choose your own Ability Bonus
          </span>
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
        {/* Size Indicator */}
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
        
        {/* Speed Indicator */}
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
    </>
  );

  // Shimmer overlay for fanned cards
  const overlayContent = isHovered && !isHolding ? (
    <>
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
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(0%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </>
  ) : null;

  return (
    <CardStyle
      ref={(el) => { cardRef.current = el; tiltCardRef.current = el; }}
      imageName={lineage.name}
      getLayerImage={getLineageLayerImage}
      getBaseImage={getLineageBaseImage}
      hasLayers={true}
      maxLayers={3}
      isActive={true}
      isHovering={isHovered}
      tilt={tilt}
      titleContent={titleContent}
      descriptionContent={descriptionContent}
      typeTagsContent={typeTagsContent}
      topLeftContent={topLeftContent}
      leftSideContent={leftSideContent}
      overlayContent={overlayContent}
      cardWidth={CARD_WIDTH}
      cardHeight={CARD_HEIGHT}
      boxShadow={isHovered 
        ? '0 0 30px rgba(255, 107, 53, 0.4), 0 15px 40px rgba(0,0,0,0.7)'
        : '0 10px 30px rgba(0,0,0,0.5)'}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseEnter={() => { if (!isCardCycling) { handleTiltMouseEnter(); onMouseEnter(index); } }}
      onMouseLeave={() => { handleTiltMouseLeave(); handleMouseLeaveCard(); }}
      onMouseMove={(e) => { handleTiltMouseMove(e); }}
      style={{
        position: 'absolute',
        left: 'calc(-1 * min(15.6vw, 600px) / 2)',
        top: '0',
        cursor: isDragging ? 'grabbing' : (isHolding ? 'grab' : 'pointer'),
        transform: getTransform(),
        transformOrigin: 'bottom center',
        zIndex: (isDragging || isAnimatingToTop) ? 10001 : (isHolding ? 9998 : (isNextUp ? 9995 : (9990 - behindIndex))),
        opacity: exitDirection === 'right' ? 1 : (lineageCardsVisible ? (isNextUp ? 1 : (isHovered ? 1 : 1.0)) : 0),
        transition: exitDirection === 'right' 
          ? 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' 
          : (isDragging ? 'none' : 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'),
        userSelect: 'none',
      }}
    />
  );
}

// Default export for backwards compatibility - exports the fanned card
export default FannedLineageCard;
