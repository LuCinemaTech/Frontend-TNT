'use client';

import React from 'react';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName } from '@/utils/lineageUtils';

// Map bloodline names to their lineage image names
// Bloodline (subrace name) -> Lineage image name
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

// Get the image name for a subrace (handles bloodline/lineage naming)
function getSubraceImageName(subrace: SubRace): string {
  const subraceLower = subrace.name.toLowerCase();
  // Check if there's a mapping for this bloodline name
  if (bloodlineToLineageImageMap[subraceLower]) {
    return bloodlineToLineageImageMap[subraceLower];
  }
  // Otherwise use the subrace name directly
  return subraceLower.replace(/\s+/g, '-');
}

interface SelectedSubraceCardProps {
  subrace: SubRace;
  parentRace: Race;
  viewMode: 'bloodline' | 'lineage';
  cyclingOutCard: number | null;
  selectedSubraceIndex: number;
  subraceCardsVisible: boolean;
  isTransitioningOut?: boolean;
  onConfirm: () => void;
}

export default function SelectedSubraceCard({
  subrace,
  parentRace,
  viewMode,
  cyclingOutCard,
  selectedSubraceIndex,
  subraceCardsVisible,
  isTransitioningOut = false,
  onConfirm
}: SelectedSubraceCardProps) {
  const isCustom = subrace.name.toLowerCase().includes('custom');
  const displayName = isCustom
    ? `Create Custom ${viewMode === 'lineage' ? 'Lineage' : 'Bloodline'}`
    : (viewMode === 'lineage' 
      ? getLineageName(subrace)
      : subrace.name);
  
  const buttonText = isCustom
    ? `Create Custom ${viewMode === 'lineage' ? 'Lineage' : 'Bloodline'}`
    : `Confirm ${viewMode === 'lineage' ? getLineageName(subrace) : subrace.name}`;

  // Calculate transform based on state - position card to the left of center
  // translateY matches back cards at -250
  const getTransform = () => {
    if (isTransitioningOut) {
      return 'translateX(-100vw) translateY(-250px) scale(1.35)';
    }
    if (cyclingOutCard === selectedSubraceIndex) {
      return 'translateX(-300px) translateY(-200px) scale(1.35)';
    }
    return 'translateX(-300px) translateY(-300px) scale(1.35)';
  };

  // Calculate opacity based on state
  const getOpacity = () => {
    if (isTransitioningOut) return 0;
    if (!subraceCardsVisible) return 0;
    if (cyclingOutCard === selectedSubraceIndex) return 0;
    return 1;
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: '-150px',
        top: '0',
        width: '300px',
        height: '520px',
        backgroundColor: 'rgb(20, 20, 25)',
        borderRadius: '12px',
        border: '3px solid #ff6b35',
        boxShadow: '0 0 40px rgba(255, 107, 53, 0.4), 0 20px 60px rgba(0,0,0,0.8)',
        cursor: 'pointer',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transform: getTransform(),
        zIndex: cyclingOutCard === selectedSubraceIndex ? 9980 : 10000,
        opacity: getOpacity(),
        transition: isTransitioningOut 
          ? 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)' 
          : 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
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
            } else if (imgElement) {
              imgElement.style.display = 'none';
            }
          }}
        />
      </div>

      {/* Card Info */}
      <div style={{ padding: '16px', textAlign: 'center', flex: 1 }}>
        <h3 style={{ 
          color: '#fff', 
          fontSize: '24px', 
          fontWeight: 'bold',
          marginBottom: '8px'
        }}>
          {displayName}
        </h3>
        <p style={{ 
          color: '#ff6b35', 
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '6px'
        }}>
          {subrace.abilityBonus}
        </p>
        <p style={{ 
          color: 'rgba(255,255,255,0.5)', 
          fontSize: '12px'
        }}>
          {viewMode === 'lineage' ? subrace.name : subrace.traits.join(' • ')}
        </p>
      </div>

      {/* Confirm Selection Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onConfirm();
        }}
        style={{
          width: 'calc(100% - 24px)',
          margin: '0 12px 12px 12px',
          padding: '12px',
          background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
          border: 'none',
          borderRadius: '8px',
          color: '#fff',
          fontSize: '14px',
          fontWeight: '600',
          cursor: 'pointer',
          transition: 'all 0.3s ease'
        }}
      >
        {buttonText}
      </button>
    </div>
  );
}
