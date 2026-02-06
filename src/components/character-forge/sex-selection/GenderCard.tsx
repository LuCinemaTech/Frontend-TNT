'use client';

import React, { forwardRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import CardStyle from '@/components/ui/CardStyle';
import { Race, SubRace } from '@/types/characterForge';
import { getGenderLayerImage, getGenderBaseImage } from '@/lib/imageUtils';

interface GenderCardProps {
  gender: 'male' | 'female';
  race: Race;
  subrace: SubRace;
  isHovered: boolean;
  tilt: { x: number; y: number };
  transitionPhase: 'idle' | 'fadeOther' | 'centerPulse' | 'fadeOut';
  pendingGender: 'male' | 'female' | null;
  level?: number;
  viewMode?: 'lineage' | 'bloodline';
  onClick: () => void;
  onMouseMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

const GenderCard = forwardRef<HTMLDivElement, GenderCardProps>(({
  gender,
  race,
  subrace,
  level = 1,
  isHovered,
  tilt,
  transitionPhase,
  pendingGender,
  viewMode = 'bloodline',
  onClick,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
}, ref) => {
  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  
  const isMale = gender === 'male';
  const genderSymbol = isMale ? '♂' : '♀';
  const genderColor = isMale ? '#6495ED' : '#FF69B4';
  const genderColorRgba = isMale ? 'rgba(100, 149, 237, 0.2)' : 'rgba(255, 105, 180, 0.2)';
  const genderLabel = isMale ? 'Male' : 'Female';
  
  // Right-click zoom handlers
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };
  
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2 && transitionPhase === 'idle') {
      e.preventDefault();
      setIsRightClickZoomed(true);
    }
  };
  
  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 2) {
      setIsRightClickZoomed(false);
    }
  };
  
  // Global mouseup listener to handle release outside card
  useEffect(() => {
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        setIsRightClickZoomed(false);
      }
    };
    
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);
  
  // Should this card be hidden during certain phases?
  const isHidden = (transitionPhase === 'centerPulse' || transitionPhase === 'fadeOut') && pendingGender !== gender;
  
  if (isHidden) {
    return null;
  }
  
  // Animation styles based on transition phase
  const getAnimationStyle = (): React.CSSProperties => {
    if (transitionPhase === 'fadeOther' && pendingGender !== gender) {
      return {
        animation: 'genderCardFadeOut 0.5s ease-out forwards',
        pointerEvents: 'none' as const
      };
    }
    if (transitionPhase === 'fadeOther' && pendingGender === gender) {
      return {
        animation: isMale ? 'genderCardSlideToRight 0.5s ease-out forwards' : 'genderCardSlideToLeft 0.5s ease-out forwards'
      };
    }
    if (transitionPhase === 'centerPulse' && pendingGender === gender) {
      return {
        transform: isMale ? 'translateX(200px)' : 'translateX(-200px)',
        animation: 'genderCardSpectralPulse 1.2s ease-in-out infinite'
      };
    }
    if (transitionPhase === 'fadeOut' && pendingGender === gender) {
      return {
        transform: isMale ? 'translateX(200px)' : 'translateX(-200px)',
        animation: 'genderCardFinalFadeOut 0.6s ease-out forwards'
      };
    }
    return {};
  };
  
  // Get language style based on language name
  const getLanguageStyle = (lang: string): { color: string; textShadow?: string; border?: string; boxShadow?: string } => {
    const langLower = lang.toLowerCase();
    if (langLower === 'common') return { color: '#ffffff' };
    if (langLower === 'elvish') return { color: '#ffd700' };
    if (langLower === 'dwarvish') return { color: '#ff6b35' };
    if (langLower === 'infernal') return { color: '#dc2626', textShadow: '0 0 8px #dc2626', border: '1px solid #dc2626', boxShadow: '0 0 8px #dc2626, inset 0 0 4px rgba(220, 38, 38, 0.3)' };
    if (langLower === 'abyssal') return { color: '#a855f7', textShadow: '0 0 8px #a855f7', border: '1px solid #a855f7', boxShadow: '0 0 8px #a855f7, inset 0 0 4px rgba(168, 85, 247, 0.3)' };
    if (langLower === 'draconic') return { color: '#dc2626', border: '1px solid #dc2626', boxShadow: '0 0 8px #dc2626' };
    if (langLower === 'celestial') return { color: '#c0c0c0', textShadow: '0 0 8px #c0c0c0', border: '1px solid #c0c0c0', boxShadow: '0 0 8px #c0c0c0, inset 0 0 4px rgba(192, 192, 192, 0.3)' };
    if (langLower === 'giant') return { color: '#ffffff', textShadow: '0 0 8px #ffffff', border: '1px solid #ffffff', boxShadow: '0 0 8px #ffffff, inset 0 0 4px rgba(255, 255, 255, 0.3)' };
    if (langLower === 'gnomish') return { color: '#7dd3fc' };
    if (langLower === 'halfling') return { color: '#c4b5fd' };
    if (langLower === 'orc' || langLower === 'orcish') return { color: '#22c55e' };
    return { color: 'rgba(255, 255, 255, 0.9)' };
  };
  
  // Get size indicators
  const getSizeIndicators = () => {
    const sizeStr = race?.size?.toLowerCase() || '';
    const sizes = [
      { letter: 'S', color: '#ffd700', match: 'small' },
      { letter: 'M', color: '#ff6b35', match: 'medium' },
      { letter: 'L', color: '#dc2626', match: 'large' },
    ];
    return sizes.filter(s => sizeStr.includes(s.match));
  };
  
  // Combined traits from race and subrace
  const allTraits = [...(race?.traits || []), ...(subrace?.traits || [])];
  
  // Trait style helper - same as RaceCard
  const getTraitStyle = (traitName: string): { icon: string | null; abbr: string; color: string; bgColor: string } => {
    const traitLower = traitName.toLowerCase();
    if (traitLower.includes('darkvision')) return { icon: '/images/icons/passives/darkvision.png', abbr: '👁', color: '#a855f7', bgColor: '#581c87' };
    if (traitLower.includes('hellish') || traitLower.includes('fire')) return { icon: '/images/icons/passives/hellish-resistance.png', abbr: '🔥', color: '#dc2626', bgColor: '#7f1d1d' };
    if (traitLower.includes('dwarven resilience')) return { icon: '/images/icons/passives/dwarven-resilience.png', abbr: '🛡', color: '#d97706', bgColor: '#78350f' };
    if (traitLower.includes('stonecunning')) return { icon: '/images/passives/icons/stonecunning.png', abbr: '🪨', color: '#b8b8b8', bgColor: '#3b3b3b' };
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
  // Title content - gender icon after name, level badge on right (same as RaceCard layout)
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
      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {genderLabel} {race?.name || 'Character'}
        <span style={{
          color: genderColor,
          fontSize: '20px',
          fontWeight: 'bold',
          textShadow: `0 0 8px ${genderColorRgba}`,
        }}>
          {genderSymbol}
        </span>
      </span>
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
  
  // Language tags - same as RaceCard (padding 2px 6px, no wrapper div - CardStyle handles layout)
  const topLeftContent = race?.languages && race.languages.length > 0 ? (
    <>
      {race.languages.map((lang, i) => {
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
  
  // Type tags - same pattern as RaceCard (Humanoid tag + one legacy tag if applicable)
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
  
  // Left side content - trait icon orbs (same as RaceCard)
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
  
  // Description content - same layout as RaceCard (inner box with 8px 10px padding, description, ability bonus row, size/speed row)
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
          {subrace?.description || `A ${subrace?.name || 'character'} of the ${race?.name || ''} lineage.`}
        </p>
        
        {/* Ability Points - same as RaceCard */}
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
            subrace?.abilityBonus?.split(',').map((bonus, i) => {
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
                    textShadow: '0 0 4px rgba(255, 107, 53, 0.5)',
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
      </div>

      {/* Size and Speed Row - same as RaceCard */}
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
          {getSizeIndicators().map((size) => (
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
          ))}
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
            {race?.speed?.replace(/[^0-9]/g, '') || '30'}ft
          </span>
        </div>
      </div>
    </>
  );
  
  // Custom box shadow for gender card hover
  const getBoxShadow = () => {
    if (isHovered) {
      return `0 0 30px ${genderColorRgba}, 0 15px 40px rgba(0,0,0,0.7)`;
    }
    return '0 10px 30px rgba(0,0,0,0.5)';
  };

  // Tilt transform for 3D effect
  const getTiltTransform = () => {
    if (transitionPhase !== 'idle') return '';
    return `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;
  };

  // Get subrace name formatted for image path
  const formattedSubraceName = subrace?.name?.toLowerCase().replace(/\s+/g, '-') || 'default';
  const formattedRaceName = race?.name?.toLowerCase().replace(/\s+/g, '-') || 'default';

  // Common card props - gun metal blue border with gender-specific hover glow
  const cardProps = {
    imageName: gender,
    getLayerImage: (_name: string, layerNum: number) => getGenderLayerImage(formattedRaceName, formattedSubraceName, gender, layerNum),
    getBaseImage: (_name: string) => getGenderBaseImage(formattedRaceName, formattedSubraceName, gender),
    hasLayers: false,
    titleContent,
    topLeftContent,
    typeTagsContent,
    descriptionContent,
    leftSideContent,
    hoverBorderColor: genderColor,
    glowColor: genderColorRgba,
  };

  return (
    <>
      {/* Main card */}
      <CardStyle
        ref={ref}
        {...cardProps}
        isActive={transitionPhase === 'idle'}
        isHovering={isHovered}
        tilt={transitionPhase === 'idle' ? tilt : { x: 0, y: 0 }}
        boxShadow={getBoxShadow()}
        onClick={transitionPhase === 'idle' ? onClick : undefined}
        onMouseMove={transitionPhase === 'idle' ? onMouseMove : undefined}
        onMouseEnter={transitionPhase === 'idle' ? onMouseEnter : undefined}
        onMouseLeave={transitionPhase === 'idle' ? onMouseLeave : undefined}
        onContextMenu={handleContextMenu}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        style={{
          cursor: transitionPhase === 'idle' ? 'pointer' : 'default',
          transform: getTiltTransform(),
          transition: transitionPhase === 'idle' 
            ? 'transform 0.1s ease-out, border-color 0.3s ease, box-shadow 0.3s ease' 
            : 'border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease',
          ...getAnimationStyle(),
        }}
      />
      
      {/* Zoomed overlay card - rendered via portal to escape overflow:clip */}
      {isRightClickZoomed && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 2147483647,
            pointerEvents: 'auto',
          }}
          onContextMenu={handleContextMenu}
          onMouseUp={handleMouseUp}
        >
          <CardStyle
            {...cardProps}
            isActive={true}
            isHovering={true}
            tilt={tilt}
            boxShadow={`0 0 60px ${genderColor}, 0 30px 80px rgba(0,0,0,0.9)`}
            onMouseMove={onMouseMove}
            style={{
              transform: getTiltTransform(),
              transition: 'transform 0.1s ease-out',
              zoom: 1.5,
            }}
          />
        </div>,
        document.body
      )}
    </>
  );
});

GenderCard.displayName = 'GenderCard';

export default GenderCard;
