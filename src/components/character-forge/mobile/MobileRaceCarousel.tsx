'use client';

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Race } from '@/types/characterForge';
import RaceCard from '../race-selection/RaceCard';

interface MobileRaceCarouselProps {
  races: Race[];
  allRaces: Race[]; // All races including hidden linked races for lookup
  onSelectRace: (race: Race) => void;
  linkedRaceToggles: Record<number, boolean>;
  onToggleLinkedRace: (index: number) => void;
  onIndexChange?: (index: number) => void;
}

export default function MobileRaceCarousel({
  races,
  allRaces,
  onSelectRace,
  linkedRaceToggles,
  onToggleLinkedRace,
  onIndexChange
}: MobileRaceCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [disableTransition, setDisableTransition] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [cardWidth, setCardWidth] = useState(0);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const velocityRef = useRef(0);
  const lastTimeRef = useRef(0);
  const lastXRef = useRef(0);
  
  // Threshold for swipe to trigger navigation (in pixels)
  const SWIPE_THRESHOLD = 50;
  // Velocity threshold for quick swipes
  const VELOCITY_THRESHOLD = 0.5;
  // Animation duration in ms
  const ANIMATION_DURATION = 300;
  // Gap between cards
  const CARD_GAP = 20;
  
  // Measure container width to determine card spacing
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        // Use container width as the slide width
        setCardWidth(containerRef.current.offsetWidth);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);
  
  // Calculate the linked race for a given race index
  const getLinkedRace = useCallback((race: Race): Race | null => {
    if (!race.linkedRace) return null;
    return allRaces.find(r => r.name === race.linkedRace) || null;
  }, [allRaces]);
  
  // Get indices for visible cards (previous, current, next)
  const getVisibleIndices = useCallback(() => {
    if (races.length === 0) return [];
    if (races.length === 1) return [0];
    if (races.length === 2) return [
      (currentIndex - 1 + races.length) % races.length,
      currentIndex,
      (currentIndex + 1) % races.length
    ];
    
    return [
      (currentIndex - 1 + races.length) % races.length,
      currentIndex,
      (currentIndex + 1) % races.length
    ];
  }, [currentIndex, races.length]);
  
  // Handle touch start
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (isAnimating) return;
    
    const touch = e.touches[0];
    setIsDragging(true);
    setStartX(touch.clientX);
    setCurrentX(touch.clientX);
    lastXRef.current = touch.clientX;
    lastTimeRef.current = Date.now();
    velocityRef.current = 0;
  }, [isAnimating]);
  
  // Handle touch move
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || isAnimating) return;
    
    const touch = e.touches[0];
    const now = Date.now();
    const deltaTime = Math.max(now - lastTimeRef.current, 1);
    const deltaX = touch.clientX - lastXRef.current;
    
    // Calculate velocity (pixels per millisecond)
    velocityRef.current = velocityRef.current * 0.5 + (deltaX / deltaTime) * 0.5;
    
    setCurrentX(touch.clientX);
    lastXRef.current = touch.clientX;
    lastTimeRef.current = now;
    
    // Calculate drag offset
    const dragOffset = touch.clientX - startX;
    setTranslateX(dragOffset);
  }, [isDragging, startX, isAnimating]);
  
  // Navigate to a new index with animation
  const navigateTo = useCallback((newIndex: number, direction: 'left' | 'right') => {
    setIsAnimating(true);
    setDisableTransition(false);
    
    // Calculate target translation (full card width + gap)
    const slideDistance = cardWidth + CARD_GAP;
    const targetTranslate = direction === 'left' ? -slideDistance : slideDistance;
    
    setTranslateX(targetTranslate);
    
    // After animation completes, update index and reset position instantly
    setTimeout(() => {
      // Disable transition before resetting to prevent flick-back
      setDisableTransition(true);
      setCurrentIndex(newIndex);
      setTranslateX(0);
      
      // Re-enable transition after the state update
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setDisableTransition(false);
          setIsAnimating(false);
        });
      });
    }, ANIMATION_DURATION);
  }, [cardWidth]);
  
  // Handle touch end
  const handleTouchEnd = useCallback(() => {
    if (!isDragging || isAnimating) return;
    
    setIsDragging(false);
    const dragOffset = currentX - startX;
    const velocity = velocityRef.current;
    
    // Determine if we should navigate based on drag distance or velocity
    const distanceThresholdMet = Math.abs(dragOffset) > SWIPE_THRESHOLD;
    const velocityThresholdMet = Math.abs(velocity) > VELOCITY_THRESHOLD;
    
    // Determine direction: positive = swiping right (go to previous), negative = swiping left (go to next)
    // Use velocity if it's significant, otherwise use drag offset direction
    const direction = velocityThresholdMet ? velocity : dragOffset;
    
    if (distanceThresholdMet || velocityThresholdMet) {
      if (direction > 0) {
        // Swiped right - go to previous
        const newIndex = currentIndex > 0 ? currentIndex - 1 : races.length - 1;
        navigateTo(newIndex, 'right');
      } else {
        // Swiped left - go to next
        const newIndex = currentIndex < races.length - 1 ? currentIndex + 1 : 0;
        navigateTo(newIndex, 'left');
      }
    } else {
      // Snap back to current position (spring back animation)
      setTranslateX(0);
    }
  }, [isDragging, currentX, startX, currentIndex, races.length, navigateTo, isAnimating]);

  // Notify parent when current index changes
  useEffect(() => {
    onIndexChange?.(currentIndex);
  }, [currentIndex, onIndexChange]);
  
  // Memoize visible cards data
  const visibleCards = useMemo(() => {
    const indices = getVisibleIndices();
    return indices.map((index, position) => {
      const race = races[index];
      const linkedRace = race ? getLinkedRace(race) : null;
      const showingLinkedRace = linkedRaceToggles[index] || false;
      
      // Position: 0 = previous, 1 = current, 2 = next
      const relativePosition = position - 1; // -1, 0, 1
      
      return {
        index,
        race,
        linkedRace,
        showingLinkedRace,
        relativePosition
      };
    });
  }, [getVisibleIndices, races, getLinkedRace, linkedRaceToggles]);

  if (races.length === 0) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255, 255, 255, 0.6)'
      }}>
        No races available
      </div>
    );
  }

  const slideDistance = cardWidth + CARD_GAP;

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        touchAction: 'none',
        overscrollBehavior: 'none'
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Cards track - contains all visible cards */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateX(${translateX}px)`,
          transition: (isDragging || disableTransition) ? 'none' : `transform ${ANIMATION_DURATION}ms ease-out`,
          willChange: 'transform'
        }}
      >
        {visibleCards.map(({ index, race, linkedRace, showingLinkedRace, relativePosition }) => (
          <div
            key={`card-${index}-${relativePosition}`}
            style={{
              position: 'absolute',
              transform: `translateX(${relativePosition * slideDistance}px)`,
              transition: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div style={{ position: 'relative' }}>
              <RaceCard
                race={race}
                index={index}
                isActive={relativePosition === 0}
                isSelected={false}
                cardStyle={{}}
                onCardClick={() => {}}
                onSelectRace={onSelectRace}
                isSpinning={false}
                isDragging={isDragging}
                selectionAnimating={false}
                linkedRace={linkedRace}
                showingLinkedRace={showingLinkedRace}
                onToggleLinkedRace={() => onToggleLinkedRace(index)}
                isMobile={true}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
