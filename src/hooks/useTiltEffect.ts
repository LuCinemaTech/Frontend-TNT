'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface TiltState {
  x: number;
  y: number;
}

interface UseTiltEffectOptions {
  /** Maximum tilt angle in degrees (default: 10) */
  maxTilt?: number;
  /** Lerp factor for smooth animation (default: 0.08) */
  lerpFactor?: number;
  /** Whether the tilt effect is enabled (default: true) */
  enabled?: boolean;
}

interface UseTiltEffectReturn {
  /** Current tilt state { x, y } in degrees */
  tilt: TiltState;
  /** Whether the element is being hovered */
  isHovering: boolean;
  /** Ref to attach to the element */
  cardRef: React.RefObject<HTMLDivElement | null>;
  /** Handler for mouse move events */
  handleMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
  /** Handler for mouse enter events */
  handleMouseEnter: () => void;
  /** Handler for mouse leave events */
  handleMouseLeave: () => void;
  /** Get light reflection gradient based on current tilt */
  getLightReflection: () => string;
  /** Get subtle reflection gradient (lower opacity) */
  getSubtleReflection: () => string;
  /** Opacity value for reflection overlay */
  reflectionOpacity: number;
}

/**
 * Custom hook for smooth 3D tilt effect on card elements
 * Uses linear interpolation for smooth animation
 */
export function useTiltEffect(options: UseTiltEffectOptions = {}): UseTiltEffectReturn {
  const { maxTilt = 10, lerpFactor = 0.08, enabled = true } = options;
  
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<TiltState>({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  
  const targetTiltRef = useRef<TiltState>({ x: 0, y: 0 });
  const currentTiltRef = useRef<TiltState>({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  
  const animateTilt = useCallback(() => {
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
  }, [lerpFactor]);
  
  const startAnimation = useCallback(() => {
    if (!isAnimatingRef.current) {
      isAnimatingRef.current = true;
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    }
  }, [animateTilt]);
  
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !enabled) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate distance from center (-1 to 1)
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    
    // Set target tilt (inverted for natural feel)
    targetTiltRef.current = {
      x: y * -maxTilt,
      y: x * maxTilt
    };
    
    startAnimation();
  }, [enabled, maxTilt, startAnimation]);
  
  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
  }, []);
  
  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    targetTiltRef.current = { x: 0, y: 0 };
    startAnimation();
  }, [startAnimation]);
  
  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);
  
  /**
   * Get light reflection gradient based on current tilt
   * Light comes from opposite direction of tilt
   */
  const getLightReflection = useCallback(() => {
    if (!isHovering) return 'transparent';
    const lightX = 50 - (tilt.y * 2);
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)`;
  }, [isHovering, tilt.x, tilt.y]);
  
  /**
   * Get subtle reflection gradient (lower opacity, always visible)
   */
  const getSubtleReflection = useCallback(() => {
    const lightX = 50 - (tilt.y * 2);
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.06) 0%, transparent 50%)`;
  }, [tilt.x, tilt.y]);
  
  const reflectionOpacity = isHovering ? 1 : 0;
  
  return {
    tilt,
    isHovering,
    cardRef,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    getLightReflection,
    getSubtleReflection,
    reflectionOpacity,
  };
}
