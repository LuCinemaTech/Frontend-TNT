'use client';

import React, { useState, useEffect, useRef } from 'react';

interface CrossfadeBackgroundProps {
  src: string;
  transitionDuration?: number; // in ms
  style?: React.CSSProperties;
}

/**
 * A background component that smoothly crossfades between images.
 * Uses two stacked layers with opacity transitions.
 */
export default function CrossfadeBackground({ 
  src, 
  transitionDuration = 1200,
  style = {} 
}: CrossfadeBackgroundProps) {
  // Use two layers that alternate
  const [layer1Src, setLayer1Src] = useState(src);
  const [layer2Src, setLayer2Src] = useState(src);
  const [activeLayer, setActiveLayer] = useState<1 | 2>(1);
  
  const prevSrcRef = useRef(src);
  const activeLayerRef = useRef<1 | 2>(1);

  useEffect(() => {
    // Same image, no change needed
    if (src === prevSrcRef.current) {
      return;
    }

    // Preload the new image
    const img = new Image();
    
    img.onload = () => {
      // Set the new image on the inactive layer
      if (activeLayerRef.current === 1) {
        setLayer2Src(src);
        // Small delay to ensure the image is set before fading
        requestAnimationFrame(() => {
          activeLayerRef.current = 2;
          setActiveLayer(2);
        });
      } else {
        setLayer1Src(src);
        requestAnimationFrame(() => {
          activeLayerRef.current = 1;
          setActiveLayer(1);
        });
      }
      prevSrcRef.current = src;
    };
    
    img.onerror = () => {
      // On error, still try to show it
      if (activeLayerRef.current === 1) {
        setLayer2Src(src);
        activeLayerRef.current = 2;
        setActiveLayer(2);
      } else {
        setLayer1Src(src);
        activeLayerRef.current = 1;
        setActiveLayer(1);
      }
      prevSrcRef.current = src;
    };
    
    img.src = src;
  }, [src]); // Only depend on src changes

  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    transition: `opacity ${transitionDuration}ms ease-in-out`,
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1, ...style }}>
      {/* Layer 1 */}
      <div
        style={{
          ...baseStyle,
          backgroundImage: `url(${layer1Src})`,
          opacity: activeLayer === 1 ? 1 : 0,
          zIndex: activeLayer === 1 ? 1 : 0,
        }}
      />
      
      {/* Layer 2 */}
      <div
        style={{
          ...baseStyle,
          backgroundImage: `url(${layer2Src})`,
          opacity: activeLayer === 2 ? 1 : 0,
          zIndex: activeLayer === 2 ? 1 : 0,
        }}
      />
    </div>
  );
}