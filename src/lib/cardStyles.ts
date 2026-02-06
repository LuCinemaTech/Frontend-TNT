import { Race } from '@/types/characterForge';

interface CardStyleOptions {
  index: number;
  position: number;
  totalItems: number;
  selectedRace: string | null;
  selectionAnimating: boolean;
  isDragging: boolean;
  isSpinning: boolean;
  cardSpacing?: number;
}

interface CardStyle {
  transform: string;
  zIndex: number;
  opacity: number;
  filter: string;
  transition: string;
}

/**
 * Calculate the visual style for a race card in the carousel
 */
export function calculateCardStyle({
  index,
  position,
  totalItems,
  selectedRace,
  selectionAnimating,
  isDragging,
  isSpinning,
  cardSpacing = 160
}: CardStyleOptions): CardStyle {
  if (totalItems === 0) {
    return {
      transform: 'none',
      zIndex: 0,
      opacity: 1,
      filter: 'none',
      transition: 'none'
    };
  }

  // When animating selection
  if (selectionAnimating) {
    const positionMod = ((position % totalItems) + totalItems) % totalItems;
    let diff = index - positionMod;
    if (diff > totalItems / 2) diff -= totalItems;
    if (diff < -totalItems / 2) diff += totalItems;
    
    // Check if this card's race is the selected one
    const isSelectedIndex = Math.round(position) === index || 
      ((Math.round(position) % totalItems) + totalItems) % totalItems === index;
    
    if (isSelectedIndex && selectedRace) {
      return {
        transform: 'translateX(-480px) translateY(0px) scale(1.35)',
        zIndex: 0,
        opacity: 0,
        filter: 'blur(0px)',
        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      };
    } else {
      return {
        transform: `translateX(${1500 + diff * 50}px) scale(0.7)`,
        zIndex: 1,
        opacity: 0,
        filter: 'blur(10px)',
        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      };
    }
  }

  // Normal carousel positioning
  const positionMod = ((position % totalItems) + totalItems) % totalItems;
  let diff = index - positionMod;
  
  if (diff > totalItems / 2) diff -= totalItems;
  if (diff < -totalItems / 2) diff += totalItems;
  
  const absPos = Math.abs(diff);
  
  const xOffset = diff * cardSpacing;
  const zIndex = Math.round(100 - absPos * 10);
  const scale = Math.max(0.8, 1 - absPos * 0.06);
  const opacity = Math.max(0.4, 1 - absPos * 0.18);
  const blur = Math.min(absPos * 2, 5);
  
  return {
    transform: `translateX(${xOffset}px) scale(${scale})`,
    zIndex,
    opacity,
    filter: `blur(${blur}px)`,
    transition: isDragging ? 'none' : 'all 0.4s ease-out',
  };
}

/**
 * Calculate if a card is currently the active (centered) card
 */
export function isActiveCard(index: number, position: number, totalItems: number): boolean {
  if (totalItems === 0) return false;
  const activeIndex = ((Math.round(position) % totalItems) + totalItems) % totalItems;
  return index === activeIndex;
}

/**
 * Get the active card index from the current position
 */
export function getActiveIndex(position: number, totalItems: number): number {
  if (totalItems === 0) return 0;
  return ((Math.round(position) % totalItems) + totalItems) % totalItems;
}

/**
 * Calculate the visual style for a vertical carousel card
 */
export function calculateVerticalCardStyle({
  index,
  position,
  totalItems,
  isDragging,
  cardSpacing = 140
}: {
  index: number;
  position: number;
  totalItems: number;
  isDragging: boolean;
  cardSpacing?: number;
}): CardStyle {
  if (totalItems === 0) {
    return {
      transform: 'none',
      zIndex: 0,
      opacity: 1,
      filter: 'none',
      transition: 'none'
    };
  }

  // Normal carousel positioning (vertical)
  const positionMod = ((position % totalItems) + totalItems) % totalItems;
  let diff = index - positionMod;
  
  if (diff > totalItems / 2) diff -= totalItems;
  if (diff < -totalItems / 2) diff += totalItems;
  
  const absPos = Math.abs(diff);
  
  const yOffset = diff * cardSpacing;
  const zIndex = Math.round(100 - absPos * 10);
  const scale = Math.max(0.7, 1 - absPos * 0.1);
  const opacity = 1; // Keep cards fully opaque to prevent see-through issues
  const blur = Math.min(absPos * 2.5, 6);
  
  return {
    transform: `translateY(${yOffset}px) scale(${scale})`,
    zIndex,
    opacity,
    filter: `blur(${blur}px)`,
    transition: isDragging ? 'none' : 'all 0.4s ease-out',
  };
}
