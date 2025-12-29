'use client';

import { useState, useEffect } from 'react';

/**
 * Custom hook to track window width with responsive breakpoint helpers
 * Commonly used for responsive card positioning in the character forge
 */
export function useWindowWidth() {
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1920);
  
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  /**
   * Get translateY value based on screen resolution for card positioning
   * @returns CSS translateY value appropriate for current screen size
   */
  const getTranslateY = () => {
    if (windowWidth >= 3200) return '-360px'; // 4K
    if (windowWidth >= 2400) return '-270px'; // 1440p
    return '-210px'; // 1080p
  };
  
  /**
   * Get translateY value for selected/active card positioning
   * @returns CSS translateY value for selected card
   */
  const getSelectedTranslateY = () => {
    if (windowWidth >= 3200) return '-438px'; // 4K
    if (windowWidth >= 2400) return '-320px'; // 1440p
    return '-260px'; // 1080p
  };

  /**
   * Get card scale based on screen resolution
   * @returns Scale multiplier appropriate for current screen size
   */
  const getCardScale = () => {
    if (windowWidth >= 2400) return 1.35; // 1440p and above
    return 1.2; // 1080p
  };
  
  return {
    windowWidth,
    getTranslateY,
    getSelectedTranslateY,
    getCardScale,
  };
}
