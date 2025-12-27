'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface UseCarouselOptions {
  totalItems: number;
  cardSpacing?: number;
  storageKey?: string;
  disabled?: boolean;
}

interface UseCarouselReturn {
  position: number;
  setPosition: React.Dispatch<React.SetStateAction<number>>;
  activeIndex: number;
  isDragging: boolean;
  isSpinning: boolean;
  hasDragged: React.MutableRefObject<boolean>;
  handlePrev: () => void;
  handleNext: () => void;
  handleCardClick: (index: number) => void;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUp: () => void;
  handleMouseLeave: () => void;
  handleTouchStart: (e: React.TouchEvent) => void;
  handleTouchMove: (e: React.TouchEvent) => void;
  handleTouchEnd: () => void;
  handleWheel: (e: React.WheelEvent) => void;
}

export function useCarousel({
  totalItems,
  cardSpacing = 160,
  storageKey,
  disabled = false
}: UseCarouselOptions): UseCarouselReturn {
  const [position, setPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  
  const lastX = useRef(0);
  const lastTime = useRef(0);
  const velocityRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  const hasDragged = useRef(false);
  const startX = useRef(0);

  // Active index calculation
  const activeIndex = totalItems > 0 
    ? ((Math.round(position) % totalItems) + totalItems) % totalItems 
    : 0;

  // Load position from localStorage
  useEffect(() => {
    if (storageKey) {
      const savedPosition = localStorage.getItem(storageKey);
      if (savedPosition !== null) {
        setPosition(parseInt(savedPosition, 10));
      }
    }
  }, [storageKey]);

  // Save position to localStorage
  useEffect(() => {
    if (storageKey && totalItems > 0) {
      localStorage.setItem(storageKey, Math.round(position).toString());
    }
  }, [position, totalItems, storageKey]);

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Animate to target position smoothly
  const animateToPosition = useCallback((targetPos: number) => {
    const animate = () => {
      setPosition(prev => {
        const diff = targetPos - prev;
        if (Math.abs(diff) < 0.005) {
          setIsSpinning(false);
          return targetPos;
        }
        animationRef.current = requestAnimationFrame(animate);
        return prev + diff * 0.04; // Very slow and smooth animation
      });
    };
    animationRef.current = requestAnimationFrame(animate);
  }, []);

  // Spin with momentum
  const startSpin = useCallback((initialVelocity: number) => {
    if (totalItems === 0) return;
    
    setIsSpinning(true);
    let vel = initialVelocity;
    
    const spin = () => {
      vel *= 0.97;
      setPosition(prev => prev + vel * 0.008);
      
      if (Math.abs(vel) < 0.8) {
        setPosition(prev => {
          const target = Math.round(prev);
          animateToPosition(target);
          return prev;
        });
        return;
      }
      
      animationRef.current = requestAnimationFrame(spin);
    };
    
    animationRef.current = requestAnimationFrame(spin);
  }, [totalItems, animateToPosition]);

  const handlePrev = useCallback(() => {
    if (isSpinning) return;
    setIsSpinning(true);
    animateToPosition(Math.round(position) - 1);
  }, [isSpinning, position, animateToPosition]);

  const handleNext = useCallback(() => {
    if (isSpinning) return;
    setIsSpinning(true);
    animateToPosition(Math.round(position) + 1);
  }, [isSpinning, position, animateToPosition]);

  const handleCardClick = useCallback((index: number) => {
    if (index !== activeIndex) {
      const currentRounded = Math.round(position);
      const currentMod = ((currentRounded % totalItems) + totalItems) % totalItems;
      let diff = index - currentMod;
      
      if (diff > totalItems / 2) diff -= totalItems;
      if (diff < -totalItems / 2) diff += totalItems;
      
      setIsSpinning(true);
      animateToPosition(currentRounded + diff);
    }
  }, [activeIndex, position, totalItems, animateToPosition]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled) return;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsDragging(true);
    setIsSpinning(false);
    lastX.current = e.clientX;
    startX.current = e.clientX;
    lastTime.current = Date.now();
    velocityRef.current = 0;
    hasDragged.current = false;
  }, [disabled]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || disabled) return;
    
    const currentTime = Date.now();
    const deltaTime = Math.max(currentTime - lastTime.current, 1);
    const deltaX = e.clientX - lastX.current;
    const totalDelta = Math.abs(e.clientX - startX.current);
    
    if (totalDelta > 5) {
      hasDragged.current = true;
    }
    
    velocityRef.current = velocityRef.current * 0.5 + (deltaX / deltaTime) * 30 * 0.5;
    setPosition(prev => prev - deltaX / cardSpacing);
    
    lastX.current = e.clientX;
    lastTime.current = currentTime;
  }, [isDragging, cardSpacing, disabled]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    
    if (Math.abs(velocityRef.current) > 3) {
      startSpin(-velocityRef.current);
    } else if (hasDragged.current) {
      setIsSpinning(true);
      setPosition(prev => {
        const target = Math.round(prev);
        animateToPosition(target);
        return prev;
      });
    }
    
    setTimeout(() => {
      hasDragged.current = false;
    }, 50);
  }, [isDragging, startSpin, animateToPosition]);

  const handleMouseLeave = useCallback(() => {
    if (isDragging) {
      handleMouseUp();
    }
  }, [isDragging, handleMouseUp]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (disabled) return;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    const touch = e.touches[0];
    setIsDragging(true);
    setIsSpinning(false);
    lastX.current = touch.clientX;
    startX.current = touch.clientX;
    lastTime.current = Date.now();
    velocityRef.current = 0;
    hasDragged.current = false;
  }, [disabled]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || disabled) return;
    
    const touch = e.touches[0];
    const currentTime = Date.now();
    const deltaTime = Math.max(currentTime - lastTime.current, 1);
    const deltaX = touch.clientX - lastX.current;
    const totalDelta = Math.abs(touch.clientX - startX.current);
    
    if (totalDelta > 5) {
      hasDragged.current = true;
    }
    
    velocityRef.current = velocityRef.current * 0.5 + (deltaX / deltaTime) * 30 * 0.5;
    setPosition(prev => prev - deltaX / cardSpacing);
    
    lastX.current = touch.clientX;
    lastTime.current = currentTime;
  }, [isDragging, cardSpacing, disabled]);

  const handleTouchEnd = useCallback(() => {
    handleMouseUp();
  }, [handleMouseUp]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (disabled || isSpinning) return;
    
    // Use deltaY for vertical scroll, deltaX for horizontal
    const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
    
    if (Math.abs(delta) > 0) {
      e.preventDefault();
      // Scroll down/right = next card, scroll up/left = prev card
      if (delta > 0) {
        setIsSpinning(true);
        animateToPosition(Math.round(position) + 1);
      } else {
        setIsSpinning(true);
        animateToPosition(Math.round(position) - 1);
      }
    }
  }, [disabled, isSpinning, position, animateToPosition]);

  return {
    position,
    setPosition,
    activeIndex,
    isDragging,
    isSpinning,
    hasDragged,
    handlePrev,
    handleNext,
    handleCardClick,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleWheel
  };
}
