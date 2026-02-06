'use client';

import React, { forwardRef, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import CardStyle from '@/components/ui/CardStyle';
import { getLanguageStyle, getTraitStyle } from '@/lib/styleUtils';

export interface ClassInfo {
  name: string;
  description: string;
}

// Race/Subrace data for displaying combined card info
export interface RaceSubraceInfo {
  raceName: string;
  subraceName?: string;
  traits: string[];
  languages: string[];
  speed: string;
  size: string;
  abilityBonus: string;
}

interface ClassCardProps {
  classInfo: ClassInfo;
  index: number;
  isActive: boolean;
  cardStyle?: React.CSSProperties;
  onClick: () => void;
  isDragging?: boolean;
  gender?: 'male' | 'female' | null;
  // Image path info from bloodlineToClassImageInfo
  imageRace?: string;
  imageSubraceFolder?: string;
  imageLineage?: string;
  level?: number;
  isMobile?: boolean;
  onRightClickZoomChange?: (isZoomed: boolean) => void;
  // New props for subrace-style display
  raceSubraceInfo?: RaceSubraceInfo;
  selectedSize?: 'Small' | 'Medium';
  viewMode?: 'lineage' | 'bloodline';
}

// Class color themes
const classColors: Record<string, { primary: string; secondary: string; glow: string }> = {
  barbarian: { primary: '#dc2626', secondary: 'rgba(220, 38, 38, 0.3)', glow: 'rgba(220, 38, 38, 0.4)' },
  bard: { primary: '#22c55e', secondary: 'rgba(34, 197, 94, 0.3)', glow: 'rgba(34, 197, 94, 0.4)' },
  cleric: { primary: '#fbbf24', secondary: 'rgba(251, 191, 36, 0.3)', glow: 'rgba(251, 191, 36, 0.4)' },
  druid: { primary: '#16a34a', secondary: 'rgba(22, 163, 74, 0.3)', glow: 'rgba(22, 163, 74, 0.4)' },
  fighter: { primary: '#78716c', secondary: 'rgba(120, 113, 108, 0.3)', glow: 'rgba(120, 113, 108, 0.4)' },
  monk: { primary: '#0ea5e9', secondary: 'rgba(14, 165, 233, 0.3)', glow: 'rgba(14, 165, 233, 0.4)' },
  paladin: { primary: '#ffd700', secondary: 'rgba(255, 215, 0, 0.3)', glow: 'rgba(255, 215, 0, 0.4)' },
  ranger: { primary: '#22c55e', secondary: 'rgba(34, 197, 94, 0.3)', glow: 'rgba(34, 197, 94, 0.4)' },
  rogue: { primary: '#6b7280', secondary: 'rgba(107, 114, 128, 0.3)', glow: 'rgba(107, 114, 128, 0.4)' },
  sorcerer: { primary: '#3b82f6', secondary: 'rgba(59, 130, 246, 0.3)', glow: 'rgba(59, 130, 246, 0.4)' },
  warlock: { primary: '#7c3aed', secondary: 'rgba(124, 58, 237, 0.3)', glow: 'rgba(124, 58, 237, 0.4)' },
  wizard: { primary: '#3b82f6', secondary: 'rgba(59, 130, 246, 0.3)', glow: 'rgba(59, 130, 246, 0.4)' },
};

// Card dimensions - sized for 30% column width
const cardWidth = 'min(18vw, 600px)';
const cardHeight = 'min(31vw, 1040px)';

const ClassCard = forwardRef<HTMLDivElement, ClassCardProps>(({
  classInfo,
  index,
  isActive,
  cardStyle,
  onClick,
  isDragging = false,
  gender,
  imageRace,
  imageSubraceFolder,
  imageLineage,
  level = 1,
  isMobile = false,
  onRightClickZoomChange,
  raceSubraceInfo,
  selectedSize,
  viewMode = 'bloodline',
}, ref) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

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

  const classNameLower = classInfo.name.toLowerCase();
  const colors = classColors[classNameLower] || { primary: '#ff6b35', secondary: 'rgba(255, 107, 53, 0.3)', glow: 'rgba(255, 107, 53, 0.4)' };

  // Smooth tilt animation using lerp
  const animateTilt = () => {
    const lerpFactor = 0.08;
    
    const newX = currentTiltRef.current.x + (targetTiltRef.current.x - currentTiltRef.current.x) * lerpFactor;
    const newY = currentTiltRef.current.y + (targetTiltRef.current.y - currentTiltRef.current.y) * lerpFactor;
    
    currentTiltRef.current = { x: newX, y: newY };
    setTilt({ x: newX, y: newY });
    
    const deltaX = Math.abs(targetTiltRef.current.x - newX);
    const deltaY = Math.abs(targetTiltRef.current.y - newY);
    
    if (deltaX > 0.01 || deltaY > 0.01) {
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    } else {
      isAnimatingRef.current = false;
    }
  };

  const startAnimation = () => {
    if (!isAnimatingRef.current) {
      isAnimatingRef.current = true;
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    }
  };

  // Handle mouse move for tilt effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !isActive || isMobile) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    
    targetTiltRef.current = {
      x: y * -10,
      y: x * 10
    };
    
    startAnimation();
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    targetTiltRef.current = { x: 0, y: 0 };
    startAnimation();
  };

  // Right-click zoom handlers
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2 && isActive) {
      e.preventDefault();
      setIsRightClickZoomed(true);
      onRightClickZoomChange?.(true);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 2) {
      setIsRightClickZoomed(false);
      onRightClickZoomChange?.(false);
    }
  };

  // Global mouseup listener
  useEffect(() => {
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        setIsRightClickZoomed(false);
        onRightClickZoomChange?.(false);
      }
    };
    
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [onRightClickZoomChange]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Get class image path - matches the signature expected by CardStyle: (name: string, layer: number) => string
  // Path structure: /images/cards/characters/{race}/race/subrace/sex/{subraceFolder}/{gender}/{class}-card.png
  const getClassLayerImage = (_name: string, _layer: number): string => {
    if (gender && imageRace && imageSubraceFolder) {
      return `/images/cards/characters/${imageRace}/race/subrace/sex/${imageSubraceFolder}/${gender}/${classNameLower}-card.png`;
    }
    return `/images/classes/${classNameLower}-pfp.png`;
  };
  
  // Get class base image path (fallback when layers don't exist)
  const getClassBaseImage = (_name: string): string => {
    if (gender && imageRace && imageSubraceFolder) {
      return `/images/cards/characters/${imageRace}/race/subrace/sex/${imageSubraceFolder}/${gender}/${classNameLower}-card.png`;
    }
    return `/images/classes/${classNameLower}-pfp.png`;
  };

  // Get box shadow
  const getBoxShadow = () => {
    if (isHovering && isActive) {
      return `0 0 40px ${colors.glow}, 0 20px 60px rgba(0,0,0,0.8)`;
    }
    if (isActive) {
      return `0 0 20px ${colors.secondary}, 0 10px 40px rgba(0,0,0,0.6)`;
    }
    return '0 10px 30px rgba(0,0,0,0.5)';
  };

  // Get border color
  const getBorderColor = () => {
    if (isHovering && isActive) {
      return colors.primary;
    }
    if (isActive) {
      return colors.secondary;
    }
    return 'rgba(255, 255, 255, 0.15)';
  };

  // Tilt transform
  const getTiltTransform = () => {
    if (isMobile) return '';
    // Always apply tilt for active card (auto-tilt when not hovering, mouse-tilt when hovering)
    return `perspective(1000px) rotateX(${combinedTilt.x}deg) rotateY(${combinedTilt.y}deg)`;
  };

  // Combined transform
  const getCombinedTransform = () => {
    const baseTransform = cardStyle?.transform || '';
    const tiltTransform = getTiltTransform();
    
    if (!isActive) {
      return baseTransform;
    }
    
    return baseTransform ? `${baseTransform} ${tiltTransform}` : tiltTransform;
  };

  // Build display title - combines race/subrace with class name (e.g., "Tiefling Sorcerer")
  const getDisplayTitle = () => {
    if (raceSubraceInfo) {
      // Use subrace name if available, otherwise race name
      const racePart = raceSubraceInfo.subraceName || raceSubraceInfo.raceName;
      return `${racePart} ${classInfo.name}`;
    }
    return classInfo.name;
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
      <span>{getDisplayTitle()}</span>
      <span style={{
        fontSize: '14px',
        fontWeight: '600',
        color: 'transparent',
        background: `linear-gradient(135deg, 
          #ffd700 0%, 
          #fff 20%, 
          #ffd700 40%, 
          #f0a500 60%, 
          #fff 80%, 
          #ffd700 100%)`,
        backgroundSize: '200% 200%',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textShadow: 'none',
        filter: 'drop-shadow(0 0 4px rgba(255, 215, 0, 0.6)) drop-shadow(0 2px 4px rgba(0,0,0,0.8))',
        padding: '2px 8px',
        borderRadius: '4px',
        border: '1px solid rgba(255, 215, 0, 0.4)',
        boxShadow: '0 0 8px rgba(255, 215, 0, 0.3), inset 0 0 4px rgba(255, 255, 255, 0.1)',
      }}>
        LvL {level}
      </span>
    </h3>
  );

  // Language tags content (top left)
  const topLeftContent = raceSubraceInfo?.languages && raceSubraceInfo.languages.length > 0 ? (
    <>
      {raceSubraceInfo.languages.map((lang, i) => {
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

  // Passive/Trait icons (left side)
  const leftSideContent = raceSubraceInfo?.traits && raceSubraceInfo.traits.length > 0 ? (
    <>
      {raceSubraceInfo.traits
        .filter(trait => {
          const traitLower = trait.toLowerCase();
          // Keep traits that aren't just legacy references (show actual passives)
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

  // Type tags (class role + Infernal Legacy if present)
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
      {raceSubraceInfo?.traits?.some(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) && (
        <span style={{
          backgroundColor: 'rgba(249, 115, 22, 0.3)',
          border: '1px solid rgba(249, 115, 22, 0.6)',
          borderRadius: '3px',
          padding: '1px 5px',
          color: '#f97316',
          whiteSpace: 'nowrap',
        }}>
          {raceSubraceInfo.traits.find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
        </span>
      )}
      <span style={{
        backgroundColor: colors.secondary,
        border: `1px solid ${colors.primary}`,
        borderRadius: '3px',
        padding: '1px 5px',
        color: colors.primary,
        whiteSpace: 'nowrap',
      }}>
        {classInfo.name}
      </span>
    </>
  );

  // Description content with ability bonuses, size, and speed
  const descriptionContent = (
    <>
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
          {classInfo.description}
        </p>
        
        {/* Ability Points - Bottom of description box */}
        {(raceSubraceInfo?.abilityBonus || viewMode === 'lineage') && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}>
            {viewMode === 'lineage' ? (
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: 'var(--stats-font-size, clamp(7px, 0.45vw, 11px))',
                  fontWeight: '600',
                  color: '#ff6b35',
                  textShadow: '0 0 6px rgba(255, 107, 53, 0.5)',
                }}
              >
                Choose your own Ability Bonus
              </span>
            ) : (
              raceSubraceInfo?.abilityBonus?.split(',').map((bonus, i) => {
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
                      fontSize: 'var(--stats-font-size, clamp(7px, 0.45vw, 11px))',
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
                      textTransform: 'uppercase',
                    }}>
                      {stat}
                    </span>
                  </span>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Size and Speed Row */}
      {raceSubraceInfo && (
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
              const raceName = raceSubraceInfo.raceName?.toLowerCase() || '';
              const sizeStr = raceSubraceInfo.size?.toLowerCase() || '';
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
              {raceSubraceInfo.speed?.replace(/[^0-9]/g, '') || '30'}ft
            </span>
          </div>
        </div>
      )}
    </>
  );

  const handleCardClick = () => {
    if (!isDragging) {
      onClick();
    }
  };

  // Get transition based on state
  const getCardTransition = () => {
    if (isDragging) return 'none';
    if (isRightClickZoomed) return 'zoom 0.3s ease-out, box-shadow 0.3s ease-out, opacity 0.3s ease-out, filter 0.3s ease-out';
    return 'all 0.4s ease-out';
  };

  return (
    <>
      <CardStyle
        ref={cardRef}
        imageName={classInfo.name}
        getLayerImage={getClassLayerImage}
        getBaseImage={getClassBaseImage}
        hasLayers={false}
        maxLayers={1}
        isActive={isActive || isRightClickZoomed}
        isHovering={isHovering}
        isMobile={isMobile}
        tilt={tilt}
        titleContent={titleContent}
        typeTagsContent={typeTagsContent}
        descriptionContent={descriptionContent}
        topLeftContent={topLeftContent}
        leftSideContent={leftSideContent}
        cardWidth={cardWidth}
        cardHeight={cardHeight}
        glowColor={colors.glow}
        borderColor={`${colors.primary}80`}
        hoverBorderColor={colors.primary}
        boxShadow={getBoxShadow()}
        onClick={handleCardClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        style={{
          position: 'absolute',
          left: isMobile ? '-161.5px' : `calc(${cardWidth} / -2)`,
          top: isMobile ? '-280.5px' : `calc(${cardHeight} / -2)`,
          cursor: isDragging ? 'grabbing' : 'pointer',
          pointerEvents: 'auto',
          ...cardStyle,
          transform: getCombinedTransform(),
          transition: getCardTransition(),
        }}
      />

      {/* Zoomed overlay card - rendered via portal */}
      {isRightClickZoomed && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 2147483647,
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}
          onContextMenu={handleContextMenu}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
        >
          <CardStyle
            imageName={classInfo.name}
            getLayerImage={getClassLayerImage}
            getBaseImage={getClassBaseImage}
            hasLayers={false}
            maxLayers={1}
            isActive={true}
            isHovering={true}
            isMobile={false}
            tilt={tilt}
            titleContent={titleContent}
            typeTagsContent={typeTagsContent}
            descriptionContent={descriptionContent}
            topLeftContent={topLeftContent}
            leftSideContent={leftSideContent}
            cardWidth="min(20vw, 500px)"
            cardHeight="min(35vw, 870px)"
            glowColor={colors.glow}
            borderColor={`${colors.primary}80`}
            hoverBorderColor={colors.primary}
            boxShadow={`0 0 60px ${colors.primary}, 0 30px 80px rgba(0,0,0,0.9)`}
            style={{
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 0.1s ease-out',
            }}
          />
        </div>,
        document.body
      )}
    </>
  );
});

ClassCard.displayName = 'ClassCard';

export default ClassCard;
