'use client';

import React from 'react';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName } from '@/utils/lineageUtils';

// Map bloodline names to their lineage image names
const bloodlineToLineageImageMap: Record<string, string> = {
  // Tiefling bloodlines -> lineage images
  'asmodeus tiefling': 'infernal-tiefling',
  'baalzebul tiefling': 'abyssal-tiefling',
  'zariel tiefling': 'chthonic-tiefling',
  'dispater tiefling': 'dispater-tiefling',
  'fierna tiefling': 'fierna-tiefling',
  'glasya tiefling': 'glasya-tiefling',
  'levistus tiefling': 'levistus-tiefling',
  'mammon tiefling': 'mammon-tiefling',
  'mephistopheles tiefling': 'mephistopheles-tiefling',
  'custom tiefling': 'tiefling',
  
  // Dwarf bloodlines -> lineage images
  'hill dwarf': 'hill-dwarf',
  'mountain dwarf': 'mountain-dwarf',
  
  // Elf bloodlines -> lineage images
  'high elf': 'high-elf',
  'wood elf': 'wood-elf',
  'dark elf': 'drow',
  'drow': 'drow',
  
  // Halfling bloodlines -> lineage images
  'lightfoot': 'lightfoot-halfling',
  'stout': 'stout-halfling',
  'lightfoot halfling': 'lightfoot-halfling',
  'stout halfling': 'stout-halfling',
  
  // Human bloodlines -> lineage images
  'standard human': 'human',
  'variant human': 'human',
  
  // Dragonborn bloodlines -> lineage images
  'chromatic': 'chromatic-dragonborn',
  'metallic': 'metallic-dragonborn',
  'chromatic dragonborn': 'chromatic-dragonborn',
  'metallic dragonborn': 'metallic-dragonborn',
  
  // Gnome bloodlines -> lineage images
  'forest gnome': 'forest-gnome',
  'rock gnome': 'rock-gnome',
  
  // Half-Elf bloodlines -> lineage images
  'half-elf (high)': 'half-elf',
  'half-elf (wood)': 'half-elf',
  
  // Half-Orc bloodlines -> lineage images
  'standard half-orc': 'half-orc',
  'mark of finding': 'half-orc',
  
  // Orc bloodlines -> lineage images
  'gruumsh orc': 'orc',
  'exiled orc': 'orc',
  
  // Goliath bloodlines -> lineage images
  'stone goliath': 'goliath',
  'cloud goliath': 'goliath',
  'storm goliath': 'goliath',
};

// Get the image name for a subrace
function getSubraceImageName(subrace: SubRace): string {
  const subraceLower = subrace.name.toLowerCase();
  if (bloodlineToLineageImageMap[subraceLower]) {
    return bloodlineToLineageImageMap[subraceLower];
  }
  return subraceLower.replace(/\s+/g, '-');
}

interface SubraceCardProps {
  subrace: SubRace;
  index: number;
  selectedSubraceIndex: number;
  totalSubraces: number;
  isHovered: boolean;
  isCardCycling: boolean;
  cyclingOutCard: number | null;
  subraceCardsVisible: boolean;
  viewMode: 'bloodline' | 'lineage';
  parentRace: Race;
  onSubraceClick: (index: number) => void;
  onMouseEnter: (index: number) => void;
  onMouseLeave: () => void;
}

export default function SubraceCard({
  subrace,
  index,
  selectedSubraceIndex,
  totalSubraces,
  isHovered,
  isCardCycling,
  cyclingOutCard,
  subraceCardsVisible,
  viewMode,
  parentRace,
  onSubraceClick,
  onMouseEnter,
  onMouseLeave
}: SubraceCardProps) {
  // This is a fanned card (not the main selected one)
  // Calculate fan position - cards fan out from behind the main card
  const behindIndex = index > selectedSubraceIndex 
    ? index - selectedSubraceIndex 
    : totalSubraces - selectedSubraceIndex + index;
  
  // Check if this card is about to become the top card
  const isNextUp = isCardCycling && behindIndex === 1;
  
  // Cards stay mostly hidden behind main card, fan out on hover
  const baseRotation = 3 * behindIndex;
  const rotation = isNextUp ? 0 : (isHovered ? 25 + (behindIndex * 2) : baseRotation);
  
  // Position cards to the left of center - Y aligns with info panel
  const translateX = '-300px';
  const translateY = isNextUp ? -250 : -250;

  return (
    <div
      onClick={() => !isCardCycling && onSubraceClick(index)}
      onMouseEnter={() => !isCardCycling && onMouseEnter(index)}
      onMouseLeave={onMouseLeave}
      style={{
        position: 'absolute',
        left: '-150px',
        top: '0',
        width: '300px',
        height: '520px',
        backgroundColor: 'rgb(25, 25, 30)',
        borderRadius: '12px',
        border: isNextUp ? '3px solid #ff6b35' : (isHovered ? '3px solid #ff6b35' : '2px solid rgba(255, 107, 53, 0.2)'),
        boxShadow: isNextUp 
          ? '0 0 40px rgba(255, 107, 53, 0.4), 0 20px 60px rgba(0,0,0,0.8)'
          : (isHovered 
            ? '0 0 30px rgba(255, 107, 53, 0.4), 0 15px 40px rgba(0,0,0,0.7)'
            : '0 10px 30px rgba(0,0,0,0.5)'),
        cursor: 'pointer',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transform: `translateX(${translateX}) translateY(${translateY}px) scale(1.35) rotate(${rotation}deg)`,
        transformOrigin: 'bottom center',
        zIndex: isNextUp ? 9995 : (9990 - behindIndex),
        opacity: subraceCardsVisible ? (isNextUp ? 1 : (isHovered ? 1 : 1.0)) : 0,
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Card Image Area */}
      <div style={{
        width: '100%',
        height: '320px',
        backgroundColor: 'rgba(255,255,255,0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        overflow: 'hidden'
      }}>
        <img 
          src={`/images/races/${getSubraceImageName(subrace)}-race-pfp.png`}
          alt={subrace.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%'
          }}
          onError={(e) => {
            const imgElement = e.currentTarget;
            // Fall back to parent race image if subrace image doesn't exist
            if (imgElement && !imgElement.dataset.fallback) {
              imgElement.dataset.fallback = 'true';
              imgElement.src = `/images/races/${parentRace.name.toLowerCase().replace(/\s+/g, '-')}-race-pfp.png`;
            }
          }}
        />
      </div>

      {/* Card Info */}
      <div style={{ padding: '16px', textAlign: 'center', flex: 1 }}>
        <h3 style={{ 
          color: '#fff', 
          fontSize: '20px', 
          fontWeight: 'bold',
          marginBottom: '8px'
        }}>
          {viewMode === 'lineage' ? getLineageName(subrace) : subrace.name}
        </h3>
        <p style={{ 
          color: '#ff6b35', 
          fontSize: '13px',
          fontWeight: '600',
          marginBottom: '6px'
        }}>
          {subrace.abilityBonus}
        </p>
        <p style={{ 
          color: 'rgba(255,255,255,0.5)', 
          fontSize: '11px'
        }}>
          {viewMode === 'lineage' ? subrace.name : subrace.traits.slice(0, 2).join(' • ')}
        </p>
      </div>
    </div>
  );
}
