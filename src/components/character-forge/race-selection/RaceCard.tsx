'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Race } from '@/types/characterForge';
import { getRaceLayerImage, getRaceBaseImage } from '@/lib/imageUtils';
import CardStyle from '@/components/ui/CardStyle';

interface RaceCardProps {
  race: Race;
  index: number;
  isActive: boolean;
  isSelected: boolean;
  cardStyle: React.CSSProperties;
  onCardClick: (index: number) => void;
  onSelectRace: (race: Race) => void;
  isSpinning: boolean;
  isDragging: boolean;
  selectionAnimating: boolean;
  linkedRace?: Race | null;
  showingLinkedRace?: boolean;
  onToggleLinkedRace?: () => void;
  level?: number;
  onRightClickZoomChange?: (isZoomed: boolean) => void;
  isMobile?: boolean;
}

// Animation states for linked race swap - no longer needed with two-card flip

export default function RaceCard({
  race,
  index,
  isActive,
  isSelected,
  cardStyle,
  onCardClick,
  onSelectRace,
  isSpinning,
  isDragging,
  selectionAnimating,
  linkedRace,
  showingLinkedRace = false,
  onToggleLinkedRace,
  level = 1,
  onRightClickZoomChange,
  isMobile = false
}: RaceCardProps) {
  const hasLinkedRace = !!race.linkedRace && !!linkedRace;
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
    if (!isActive) return;
    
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
  }, [isActive]);

  // Combine auto-tilt with mouse tilt (mouse tilt takes priority when hovering)
  const combinedTilt = isHovering ? tilt : autoTilt;
  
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
      currentTiltRef.current = { ...targetTiltRef.current };
      setTilt({ ...targetTiltRef.current });
      isAnimatingRef.current = false;
      animationFrameRef.current = null;
    }
  };
  
  const startAnimation = () => {
    if (!isAnimatingRef.current) {
      isAnimatingRef.current = true;
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    }
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || (!isActive && !isRightClickZoomed)) return;
    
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
  
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };
  
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2) {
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
  
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);
  
  const switchTargetRace = showingLinkedRace ? race : linkedRace;
  
  // For two-sided flip: front is always `race`, back is always `linkedRace`
  const frontRace = race;
  const backRace = linkedRace;
  
  // Flip rotation: 0 = showing front (race), 180 = showing back (linkedRace)
  const flipRotation = showingLinkedRace ? 180 : 0;
  
  const getBorderColor = () => {
    if (hasLinkedRace && isHovering) return '#b8860b';
    if (isHovering) return '#ff6b35';
    return 'rgba(255,255,255,0.1)';
  };
  
  const getBoxShadow = () => {
    if (isRightClickZoomed) {
      return `0 0 60px ${hasLinkedRace ? 'rgba(255, 215, 0, 0.8)' : 'rgba(255, 107, 53, 0.8)'}, 0 25px 80px rgba(0, 0, 0, 0.9)`;
    }
    if (hasLinkedRace && isHovering) {
      return '0 0 30px #b8860b, 0 0 60px rgba(184, 134, 11, 0.8), 0 0 90px rgba(184, 134, 11, 0.5), 0 0 120px rgba(184, 134, 11, 0.3), 0 20px 60px rgba(0,0,0,0.8)';
    }
    if (isHovering) {
      return '0 0 40px rgba(255, 107, 53, 0.4), 0 20px 60px rgba(0,0,0,0.8)';
    }
    return '0 10px 40px rgba(0,0,0,0.6)';
  };

  const cardWidth = isMobile ? '323px' : 'min(15.6vw, 600px)';
  const cardHeight = isMobile ? '561px' : 'min(27vw, 1040px)';

  const getLightReflection = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return 'transparent';
    const lightX = 50 - (tilt.y * 2);
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)`;
  };

  const reflectionOpacity = (isActive || isRightClickZoomed) && !isMobile ? 1 : 0;

  const getCombinedTransform = () => {
    const baseTransform = cardStyle?.transform || '';
    
    if (selectionAnimating) {
      return baseTransform;
    }
    
    if (!isActive && !isRightClickZoomed) {
      return baseTransform;
    }
    
    const tiltTransform = `perspective(1000px) rotateX(${combinedTilt.x}deg) rotateY(${combinedTilt.y}deg)`;
    return baseTransform ? `${baseTransform} ${tiltTransform}` : tiltTransform;
  };
  
  // Separate transform for the flip container (only applies flip rotation)
  const getFlipTransform = () => {
    return `rotateY(${flipRotation}deg)`;
  };
  
  const getFlipTransition = () => {
    return 'transform 0.6s ease-in-out';
  };
  
  const getCardTransition = () => {
    if (selectionAnimating && cardStyle?.transition) {
      return cardStyle.transition;
    }
    
    const baseTransition = cardStyle?.transition?.replace(/transform[^,]*(,|$)/g, '') || '';
    return baseTransition || 'none';
  };

  const handleCardClick = () => {
    if (!isSpinning && !isDragging && !selectionAnimating) {
      if (isActive) {
        // Return the currently visible race based on flip state
        const visibleRace = showingLinkedRace && linkedRace ? linkedRace : race;
        onSelectRace(visibleRace);
      } else {
        onCardClick(index);
      }
    }
  };

  // Language style helper
  const getLanguageStyle = (language: string): { color: string; textShadow?: string; animation?: string; border?: string; boxShadow?: string } => {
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
    if (langLower === 'draconic') {
      return { 
        color: '#dc2626', 
        animation: 'draconicCycle 3s infinite',
        border: '1px solid #dc2626',
        boxShadow: '0 0 8px #dc2626'
      };
    }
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

  // Trait style helper
  const getTraitStyle = (traitName: string): { icon: string | null; abbr: string; color: string; bgColor: string } => {
    const traitLower = traitName.toLowerCase();
    if (traitLower.includes('darkvision')) return { icon: '/images/icons/passives/darkvision.png', abbr: '👁', color: '#a855f7', bgColor: '#581c87' };
    if (traitLower.includes('hellish') || traitLower.includes('fire')) return { icon: '/images/icons/passives/hellish-resistance.png', abbr: '🔥', color: '#dc2626', bgColor: '#7f1d1d' };
    if (traitLower.includes('dwarven resilience')) return { icon: '/images/icons/passives/dwarven-resilience.png', abbr: '🛡', color: '#d97706', bgColor: '#78350f' };
    if (traitLower.includes('stonecunning')) return { icon: '/images/icons/passives/stonecunning.png', abbr: '🪨', color: '#b8b8b8', bgColor: '#3b3b3b' };
    if (traitLower.includes('infernal') || traitLower.includes('legacy')) return { icon: null, abbr: '😈', color: '#f97316', bgColor: '#7c2d12' };
    if (traitLower.includes('resistance')) return { icon: null, abbr: '🛡', color: '#22c55e', bgColor: '#14532d' };
    if (traitLower.includes('magic') || traitLower.includes('cantrip')) return { icon: null, abbr: '✨', color: '#3b82f6', bgColor: '#1e3a8a' };
    if (traitLower.includes('fey') || traitLower.includes('charm')) return { icon: null, abbr: '🧚', color: '#ec4899', bgColor: '#831843' };
    if (traitLower.includes('trance') || traitLower.includes('sleep')) return { icon: null, abbr: '💤', color: '#6366f1', bgColor: '#312e81' };
    if (traitLower.includes('breath')) return { icon: null, abbr: '🐉', color: '#ef4444', bgColor: '#7f1d1d' };
    if (traitLower.includes('lucky')) return { icon: null, abbr: '🍀', color: '#22c55e', bgColor: '#14532d' };
    if (traitLower.includes('brave')) return { icon: null, abbr: '⚔️', color: '#eab308', bgColor: '#713f12' };
    if (traitLower.includes('stone') || traitLower.includes('cunning')) return { icon: null, abbr: '🪨', color: '#78716c', bgColor: '#292524' };
    if (traitLower.includes('relentless') || traitLower.includes('endurance')) return { icon: null, abbr: '💪', color: '#ef4444', bgColor: '#7f1d1d' };
    if (traitLower.includes('skill') || traitLower.includes('versatil')) return { icon: null, abbr: '📚', color: '#0ea5e9', bgColor: '#0c4a6e' };
    return { icon: null, abbr: '⚡', color: '#ff6b35', bgColor: '#7c2d12' };
  };

  // Title content - now a function to generate for any race
  const generateTitleContent = (raceData: Race) => (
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
      <span>{raceData.name}</span>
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

  // Language tags content - now a function
  const generateTopLeftContent = (raceData: Race) => raceData.languages && raceData.languages.length > 0 ? (
    <>
      {raceData.languages.map((lang, i) => {
        const langStyle = getLanguageStyle(lang);
        const isDraconic = lang.toLowerCase() === 'draconic';
        
        return (
          <span
            key={i}
            className={isDraconic ? 'draconic-lang' : ''}
            style={{
              position: 'relative',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              border: langStyle.border || '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '3px',
              padding: '2px 6px',
              color: langStyle.color,
              textShadow: langStyle.textShadow || 'none',
              animation: langStyle.animation || 'none',
              boxShadow: langStyle.boxShadow || 'none',
              overflow: 'hidden',
            }}
          >
            <span style={{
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
            <span style={{ position: 'relative' }}>{lang}</span>
          </span>
        );
      })}
    </>
  ) : null;

  // Ability orbs content - now a function
  const generateLeftSideContent = (raceData: Race) => raceData.traits && raceData.traits.length > 0 ? (
    <>
      {raceData.traits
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

  // Type tags content - now a function
  const generateTypeTagsContent = (raceData: Race) => (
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
      {raceData.traits.some(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) && (
        <span style={{
          backgroundColor: 'rgba(249, 115, 22, 0.3)',
          border: '1px solid rgba(249, 115, 22, 0.6)',
          borderRadius: '3px',
          padding: '1px 5px',
          color: '#f97316',
          whiteSpace: 'nowrap',
        }}>
          {raceData.traits.find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
        </span>
      )}
    </>
  );

  // Description content - now a function
  const generateDescriptionContent = (raceData: Race) => (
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
          {raceData.description}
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
          {raceData.abilityBonus?.split(',').map((bonus, i) => {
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
                  color: hasLinkedRace ? '#ffd700' : '#ff6b35',
                  textShadow: `0 0 6px ${hasLinkedRace ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 107, 53, 0.5)'}`,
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
        <div style={{
          display: 'flex',
          gap: '3px',
          alignItems: 'center',
        }}>
          {(() => {
            const races2024ChooseSize = ['aasimar', 'dragonborn', 'goliath', 'orc', 'tiefling'];
            const raceName = raceData.name?.toLowerCase() || '';
            const sizeStr = raceData.size?.toLowerCase() || '';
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
            {raceData.speed?.replace(/[^0-9]/g, '') || '30'}ft
          </span>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Linked Race Flip Icon */}
      {hasLinkedRace && isActive && switchTargetRace && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleLinkedRace?.();
          }}
          title={`Switch to ${switchTargetRace.name}`}
          style={{
            position: 'absolute',
            bottom: isMobile ? 'calc(-561px / 2 + 8px)' : 'calc(min(27vw, 1040px) / -2 + 8px)',
            right: isMobile ? 'calc(-323px / 2 + 8px)' : 'calc(min(15.6vw, 600px) / -2 + 8px)',
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.7)',
            border: '2px solid #ffd700',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            color: '#ffd700',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 10px rgba(255, 215, 0, 0.4)',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1) rotate(180deg)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 215, 0, 0.6)';
            e.currentTarget.style.background = 'rgba(255, 215, 0, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
            e.currentTarget.style.boxShadow = '0 2px 10px rgba(255, 215, 0, 0.4)';
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
          }}
        >
          ⇄
        </button>
      )}
      
      {/* For races WITHOUT linked race - single card (unchanged behavior) */}
      {!hasLinkedRace && (
        <CardStyle
          ref={cardRef}
          imageName={race.name}
          getLayerImage={getRaceLayerImage}
          getBaseImage={getRaceBaseImage}
          hasLayers={true}
          maxLayers={3}
          isActive={isActive || isRightClickZoomed}
          isHovering={isHovering}
          isMobile={isMobile}
          tilt={tilt}
          titleContent={generateTitleContent(race)}
          descriptionContent={generateDescriptionContent(race)}
          typeTagsContent={generateTypeTagsContent(race)}
          topLeftContent={generateTopLeftContent(race)}
          leftSideContent={generateLeftSideContent(race)}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
          glowColor="rgba(255, 107, 53, 0.4)"
          boxShadow={getBoxShadow()}
          hoverShimmerColor="rgba(255, 107, 53, 0.1)"
          onClick={handleCardClick}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onContextMenu={handleContextMenu}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          style={{
            position: 'absolute',
            left: isMobile ? '-161.5px' : 'calc(min(15.6vw, 600px) / -2)',
            top: isMobile ? '-280.5px' : 'calc(min(27vw, 1040px) / -2)',
            cursor: 'pointer',
            pointerEvents: selectionAnimating ? 'none' : 'auto',
            ...cardStyle,
            ...(isRightClickZoomed && {
              opacity: 1,
              filter: 'none',
            }),
            transform: getCombinedTransform(),
            zoom: isRightClickZoomed ? 1.5 : 1,
            transition: isRightClickZoomed 
              ? 'zoom 0.3s ease-out, box-shadow 0.3s ease-out, opacity 0.3s ease-out, filter 0.3s ease-out'
              : getCardTransition(),
            ...(isRightClickZoomed && { 
              zIndex: 9999,
            }),
          }}
        />
      )}
      
      {/* For races WITH linked race - two-sided flip card */}
      {hasLinkedRace && backRace && (
        <div
          ref={cardRef}
          onClick={handleCardClick}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onContextMenu={handleContextMenu}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          style={{
            position: 'absolute',
            left: isMobile ? '-161.5px' : 'calc(min(15.6vw, 600px) / -2)',
            top: isMobile ? '-280.5px' : 'calc(min(27vw, 1040px) / -2)',
            width: cardWidth,
            height: cardHeight,
            cursor: 'pointer',
            pointerEvents: selectionAnimating ? 'none' : 'auto',
            perspective: '1000px',
            ...cardStyle,
            ...(isRightClickZoomed && {
              opacity: 1,
              filter: 'none',
            }),
            transform: getCombinedTransform(),
            zoom: isRightClickZoomed ? 1.5 : 1,
            transition: isRightClickZoomed 
              ? 'zoom 0.3s ease-out, box-shadow 0.3s ease-out, opacity 0.3s ease-out, filter 0.3s ease-out'
              : getCardTransition(),
            ...(isRightClickZoomed && { 
              zIndex: 9999,
            }),
          }}
        >
          {/* Inner flip container */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: getFlipTransform(),
              transition: getFlipTransition(),
            }}
          >
            {/* FRONT CARD - main race */}
            <CardStyle
              imageName={frontRace.name}
              getLayerImage={getRaceLayerImage}
              getBaseImage={getRaceBaseImage}
              hasLayers={true}
              maxLayers={3}
              isActive={isActive || isRightClickZoomed}
              isHovering={isHovering}
              isMobile={isMobile}
              tilt={{ x: 0, y: 0 }}
              titleContent={generateTitleContent(frontRace)}
              descriptionContent={generateDescriptionContent(frontRace)}
              typeTagsContent={generateTypeTagsContent(frontRace)}
              topLeftContent={generateTopLeftContent(frontRace)}
              leftSideContent={generateLeftSideContent(frontRace)}
              cardWidth={cardWidth}
              cardHeight={cardHeight}
              glowColor="rgba(184, 134, 11, 0.4)"
              boxShadow={getBoxShadow()}
              hoverShimmerColor="rgba(255, 215, 0, 0.1)"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />
            
            {/* BACK CARD - linked race (pre-rotated 180deg) */}
            <CardStyle
              imageName={backRace.name}
              getLayerImage={getRaceLayerImage}
              getBaseImage={getRaceBaseImage}
              hasLayers={true}
              maxLayers={3}
              isActive={isActive || isRightClickZoomed}
              isHovering={isHovering}
              isMobile={isMobile}
              tilt={{ x: 0, y: 0 }}
              titleContent={generateTitleContent(backRace)}
              descriptionContent={generateDescriptionContent(backRace)}
              typeTagsContent={generateTypeTagsContent(backRace)}
              topLeftContent={generateTopLeftContent(backRace)}
              leftSideContent={generateLeftSideContent(backRace)}
              cardWidth={cardWidth}
              cardHeight={cardHeight}
              glowColor="rgba(184, 134, 11, 0.4)"
              boxShadow={getBoxShadow()}
              hoverShimmerColor="rgba(255, 215, 0, 0.1)"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            />
          </div>
        </div>
      )}
      
      {/* CSS Animation for draconic cycle */}
      <style jsx>{`
        @keyframes draconicCycle {
          0% { color: #dc2626; text-shadow: 0 0 8px #dc2626; border-color: #dc2626; box-shadow: 0 0 8px #dc2626; }
          20% { color: #ffffff; text-shadow: 0 0 8px #ffffff; border-color: #ffffff; box-shadow: 0 0 8px #ffffff; }
          40% { color: #22c55e; text-shadow: 0 0 8px #22c55e; border-color: #22c55e; box-shadow: 0 0 8px #22c55e; }
          60% { color: #9ca3af; text-shadow: 0 0 8px #9ca3af; border-color: #9ca3af; box-shadow: 0 0 8px #9ca3af; }
          80% { color: #3b82f6; text-shadow: 0 0 8px #3b82f6; border-color: #3b82f6; box-shadow: 0 0 8px #3b82f6; }
          100% { color: #dc2626; text-shadow: 0 0 8px #dc2626; border-color: #dc2626; box-shadow: 0 0 8px #dc2626; }
        }
      `}</style>
    </>
  );
}
