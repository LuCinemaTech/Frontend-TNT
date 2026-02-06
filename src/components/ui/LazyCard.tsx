'use client';

import React, { useState, useRef, useEffect, ReactNode, useCallback } from 'react';

interface LazyCardProps {
  children: ReactNode;
  width: string;
  height: string;
  rootMargin?: number; // pixels to extend visibility check
  placeholder?: ReactNode;
}

/**
 * LazyCard - Only renders children when the card is near the viewport
 * Uses getBoundingClientRect to check actual screen visibility (works with CSS transforms)
 */
export function LazyCard({ 
  children, 
  width, 
  height, 
  rootMargin = 600,
  placeholder 
}: LazyCardProps) {
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const checkVisibility = useCallback(() => {
    const element = containerRef.current;
    if (!element || hasBeenVisible) return;

    const rect = element.getBoundingClientRect();
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    
    // Check if element is within extended viewport (including margin)
    const isInViewport = 
      rect.right >= -rootMargin &&
      rect.left <= windowWidth + rootMargin &&
      rect.bottom >= -rootMargin &&
      rect.top <= windowHeight + rootMargin;

    if (isInViewport) {
      setHasBeenVisible(true);
    }
  }, [hasBeenVisible, rootMargin]);

  useEffect(() => {
    // Initial check
    checkVisibility();
    
    // If already visible, no need for listeners
    if (hasBeenVisible) return;

    // Throttled scroll/resize handler using RAF
    let ticking = false;
    const handleUpdate = () => {
      if (!ticking) {
        rafRef.current = requestAnimationFrame(() => {
          checkVisibility();
          ticking = false;
        });
        ticking = true;
      }
    };

    // Listen for scroll, resize, and custom transform events
    window.addEventListener('scroll', handleUpdate, { passive: true });
    window.addEventListener('resize', handleUpdate, { passive: true });
    
    // MutationObserver to detect parent transform changes (for carousel)
    const parent = containerRef.current?.parentElement;
    let mutationObserver: MutationObserver | null = null;
    
    if (parent) {
      mutationObserver = new MutationObserver(handleUpdate);
      mutationObserver.observe(parent, { 
        attributes: true, 
        attributeFilter: ['style'] 
      });
    }

    // Also check periodically for transform changes
    const intervalId = setInterval(checkVisibility, 200);

    return () => {
      window.removeEventListener('scroll', handleUpdate);
      window.removeEventListener('resize', handleUpdate);
      mutationObserver?.disconnect();
      clearInterval(intervalId);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [checkVisibility, hasBeenVisible]);

  return (
    <div
      ref={containerRef}
      style={{
        width,
        height,
        minWidth: width,
        minHeight: height,
      }}
    >
      {hasBeenVisible ? children : (
        placeholder || (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          />
        )
      )}
    </div>
  );
}

export default LazyCard;
