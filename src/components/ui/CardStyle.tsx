'use client';

import React, { forwardRef, ReactNode, useState, useEffect, useCallback, memo } from 'react';
import ImageWithFade from './ImageWithFade';

// Declare global types for preload caches
declare global {
  interface Window {
    __preloadedImages?: Set<string>;
    __failedImages?: Set<string>;
  }
}

// Types for layer configuration
export interface CardLayer {
  src: string;
  alt?: string;
}

export interface CardStyleProps {
  // Image configuration
  imageName: string;
  getLayerImage?: (name: string, layerNum: number) => string;
  getBaseImage?: (name: string) => string;
  hasLayers?: boolean; // If true, uses base image + layer1-3; if false, uses single base image
  maxLayers?: number; // Default 3 (layer1, layer2, layer3)
  
  // Card state
  isActive?: boolean;
  isHovering?: boolean;
  isMobile?: boolean;
  
  // Tilt state (passed from parent for 3D effects)
  tilt?: { x: number; y: number };
  
  // Custom content slots
  titleContent?: ReactNode;
  subtitleContent?: ReactNode; // e.g., action type indicator below title
  descriptionContent?: ReactNode;
  typeTagsContent?: ReactNode; // e.g., Humanoid, Infernal Legacy tags
  topLeftContent?: ReactNode; // e.g., language tags
  leftSideContent?: ReactNode; // e.g., ability orbs
  rightSideContent?: ReactNode;
  bottomCenterContent?: ReactNode; // e.g., action type indicator
  overlayContent?: ReactNode; // Content that overlays the entire card
  
  // Styling
  cardWidth?: string;
  cardHeight?: string;
  scale?: number; // Scale factor - uses CSS transform to scale entire card uniformly (1 = full size, 0.5 = half size)
  borderColor?: string;
  hoverBorderColor?: string;
  glowColor?: string;
  boxShadow?: string; // Custom box shadow override
  backgroundColor?: string;
  
  // Title box styling
  titleBackgroundColor?: string;
  titleBorderColor?: string;
  
  // Description box styling
  descriptionBackgroundColor?: string;
  descriptionBorderColor?: string;
  descriptionHeight?: string;
  descriptionFontSize?: string; // Font size for description text (default: '13px')
  tagFontSize?: string; // Font size for language tags (default: '11px')
  typeFontSize?: string; // Font size for card type tags like Humanoid/Infernal Legacy (default: '11px')
  statsFontSize?: string; // Font size for ability points/stats section (default: '9px')
  
  // Effects
  showHoloShimmer?: boolean;
  showLightReflection?: boolean;
  reflectionOpacity?: number;
  hoverShimmerColor?: string; // Custom shimmer color for non-active hover
  
  // Additional styles
  style?: React.CSSProperties;
  className?: string;
  
  // Event handlers
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseEnter?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onContextMenu?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseDown?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseUp?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

const CardStyle = forwardRef<HTMLDivElement, CardStyleProps>(({
  imageName,
  getLayerImage,
  getBaseImage,
  hasLayers = false,
  maxLayers = 3,
  isActive = false,
  isHovering = false,
  isMobile = false,
  tilt = { x: 0, y: 0 },
  titleContent,
  subtitleContent,
  descriptionContent,
  typeTagsContent,
  topLeftContent,
  leftSideContent,
  rightSideContent,
  bottomCenterContent,
  overlayContent,
  cardWidth,
  cardHeight,
  scale = 1,
  borderColor = '#2a3439',
  hoverBorderColor = '#ff6b35',
  glowColor = 'rgba(255, 107, 53, 0.4)',
  boxShadow,
  backgroundColor = 'rgb(20, 20, 25)',
  titleBackgroundColor = 'rgba(0, 0, 0, 0.75)',
  titleBorderColor = 'rgba(255, 255, 255, 0.15)',
  descriptionBackgroundColor = 'rgba(0, 0, 0, 0.75)',
  descriptionBorderColor = 'rgba(255, 255, 255, 0.15)',
  descriptionHeight = '30%',
  descriptionFontSize = 'clamp(9px, 0.47vw, 13px)',
  tagFontSize = 'clamp(9px, 0.47vw, 11px)',
  typeFontSize = 'clamp(9px, 0.47vw, 11px)',
  statsFontSize = 'clamp(7px, 0.45vw, 11px)',
  showHoloShimmer = true,
  showLightReflection = true,
  reflectionOpacity = 1,
  hoverShimmerColor = 'rgba(255, 107, 53, 0.1)',
  style,
  className,
  onClick,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  onContextMenu,
  onMouseDown,
  onMouseUp,
}, ref) => {
  // Track if layer images failed to load - fall back to base image
  const [layerLoadFailed, setLayerLoadFailed] = useState(false);
  
  // Check if layer1 is already known to not exist (from preloading)
  // This prevents the delay of waiting for a 404
  const checkLayerExists = useCallback(() => {
    if (!hasLayers || !getLayerImage) return true;
    const layer1Src = getLayerImage(imageName, 1);
    // If we've preloaded and know this image failed, skip layers
    if (typeof window !== 'undefined' && window.__failedImages?.has(layer1Src)) {
      return false;
    }
    // If we've preloaded and know this image exists, use layers
    if (typeof window !== 'undefined' && window.__preloadedImages?.has(layer1Src)) {
      return true;
    }
    // Unknown - let it try and handle onError
    return true;
  }, [hasLayers, getLayerImage, imageName]);
  
  // Determine if we should use layers based on preload cache
  const shouldUseLayers = hasLayers && checkLayerExists() && !layerLoadFailed;
  
  // Reset layer load state when imageName changes
  useEffect(() => {
    setLayerLoadFailed(false);
  }, [imageName]);

  // Track image version for cache busting
  const [imageVersion, setImageVersion] = useState<string>(() => {
    if (typeof window !== 'undefined' && (window as any).__imageVersion) {
      return (window as any).__imageVersion;
    }
    return '';
  });

  // Listen for dev reload event to clear failed/preloaded caches and retry layers
  useEffect(() => {
    const onReload = () => {
      // Clear caches if present
      try {
        if (typeof window !== 'undefined' && (window as any).__preloadedImages) (window as any).__preloadedImages.clear();
        if (typeof window !== 'undefined' && (window as any).__failedImages) (window as any).__failedImages.clear();
        // Clear sessionStorage caches
        sessionStorage.removeItem('preloaded-images-cache');
        sessionStorage.removeItem('failed-images-cache');
      } catch (e) {}
      // Reset layer failure state and trigger rerender
      setLayerLoadFailed(false);
      // Update image version to force new URLs
      if (typeof window !== 'undefined' && (window as any).__imageVersion) {
        setImageVersion((window as any).__imageVersion);
      }
    };

    window.addEventListener('images:reload', onReload);
    return () => window.removeEventListener('images:reload', onReload);
  }, []);
  
  // Default responsive card dimensions matching RaceCard
  const defaultCardWidth = isMobile ? '323px' : 'min(15.6vw, 600px)';
  const defaultCardHeight = isMobile ? '561px' : 'min(27vw, 1040px)';
  
  const actualCardWidth = cardWidth || defaultCardWidth;
  const actualCardHeight = cardHeight || defaultCardHeight;
  
  // Calculate actual reflection opacity based on active state
  const actualReflectionOpacity = (isActive && !isMobile) ? reflectionOpacity : 0;
  
  // Get current border color
  const currentBorderColor = isHovering ? hoverBorderColor : borderColor;
  
  // Get box shadow based on hover state (can be overridden by boxShadow prop)
  const getDefaultBoxShadow = () => {
    if (isHovering) {
      return `0 0 40px ${glowColor}, 0 20px 60px rgba(0,0,0,0.8)`;
    }
    return '0 10px 40px rgba(0,0,0,0.6)';
  };
  
  const actualBoxShadow = boxShadow !== undefined ? boxShadow : getDefaultBoxShadow();
  
  // Light reflection based on tilt
  const getLightReflection = () => {
    if (isMobile || !isActive) return 'transparent';
    const lightX = 50 - (tilt.y * 2);
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)`;
  };
  
  // Subtle reflection for image area
  const getSubtleReflection = () => {
    const lightX = 50 - (tilt.y * 2);
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.06) 0%, transparent 50%)`;
  };
  
  // Holographic shimmer effect
  const getHoloShimmer = () => {
    if (isMobile || !isActive) return 'transparent';
    const shimmerX = 50 + (tilt.y * 5);
    return `
      linear-gradient(
        ${135 + tilt.y * 3}deg,
        transparent ${shimmerX - 30}%,
        rgba(255, 100, 100, 0.08) ${shimmerX - 20}%,
        rgba(255, 200, 100, 0.1) ${shimmerX - 10}%,
        rgba(200, 255, 150, 0.1) ${shimmerX}%,
        rgba(100, 200, 255, 0.1) ${shimmerX + 10}%,
        rgba(150, 100, 255, 0.08) ${shimmerX + 20}%,
        transparent ${shimmerX + 30}%
      )
    `;
  };
  
  // Floating title box effect
  const getFloatingTitleEffect = (): React.CSSProperties => {
    if (isMobile || !isActive) return {};
    
    const liftHeight = 22;
    const moveStrength = 0.08;
    const offsetX = -tilt.y * moveStrength;
    const offsetY = tilt.x * moveStrength;
    
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      boxShadow: `
        0 ${liftHeight}px ${liftHeight + 6}px rgba(0, 0, 0, 0.7),
        0 ${liftHeight + 4}px ${liftHeight + 12}px rgba(0, 0, 0, 0.4)
      `,
    };
  };
  
  // Floating description box effect
  const getFloatingDescriptionEffect = (): React.CSSProperties => {
    if (isMobile || !isActive) return {};
    
    const liftHeight = 20;
    const moveStrength = 0.08;
    const offsetX = -tilt.y * moveStrength;
    const offsetY = tilt.x * moveStrength;
    
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      boxShadow: `
        0 ${liftHeight}px ${liftHeight + 5}px rgba(0, 0, 0, 0.7),
        0 ${liftHeight + 3}px ${liftHeight + 10}px rgba(0, 0, 0, 0.4)
      `,
    };
  };
  
  // Floating effect for layer images - creates parallax effect
  const getFloatingLayerEffect = (layerNum: number): React.CSSProperties => {
    if (isMobile || !isActive) return {};
    
    // Higher layers float more
    const baseLift = 15;
    const liftPerLayer = 5;
    const liftHeight = baseLift + (layerNum * liftPerLayer);
    
    const parallaxStrength = 0.3 + (layerNum * 0.1);
    const offsetX = -tilt.y * parallaxStrength;
    const offsetY = tilt.x * parallaxStrength;
    
    const rotateMultiplier = Math.max(0.3, 0.5 - (layerNum * 0.05));
    
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * rotateMultiplier}deg) rotateY(${-tilt.y * rotateMultiplier}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 8}px rgba(0, 0, 0, 0.7))`,
    };
  };
  
  // Floating effect for side content
  const getFloatingSideEffect = (): React.CSSProperties => {
    if (isMobile || !isActive) return {};
    
    const liftHeight = 10;
    
    return {
      transform: `translateZ(${liftHeight}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 5}px rgba(0, 0, 0, 0.6))`,
    };
  };
  
  // Generate image source for a layer or base image
  // All layers use -layer{num} suffix (layer0, layer1, layer2, layer3)
  const getImageSource = (layerNum: number = 0): string | null => {
    // Use getLayerImage for all layers (0-3)
    if (getLayerImage) {
      let result = getLayerImage(imageName, layerNum);
      // Append imageVersion for cache busting if not already present
      if (result && imageVersion && !result.includes('v=')) {
        result = `${result}${result.includes('?') ? '&' : '?'}v=${imageVersion}`;
      }
      // Return null if empty string to prevent React warning
      return result || null;
    }
    // Fallback to a default pattern
    const formattedName = imageName.toLowerCase().replace(/\s+/g, '-');
    let url = `/images/${formattedName}-layer${layerNum}.png`;
    if (imageVersion) {
      url = `${url}?v=${imageVersion}`;
    }
    return url;
  };
  
  // Get base image source (non-layer fallback)
  const getBaseImageSource = (): string | null => {
    if (getBaseImage) {
      let result = getBaseImage(imageName);
      // Append imageVersion for cache busting if not already present
      if (result && imageVersion && !result.includes('v=')) {
        result = `${result}${result.includes('?') ? '&' : '?'}v=${imageVersion}`;
      }
      return result || null;
    }
    // Fallback to default pattern
    const formattedName = imageName.toLowerCase().replace(/\s+/g, '-');
    let url = `/images/${formattedName}.png`;
    if (imageVersion) {
      url = `${url}?v=${imageVersion}`;
    }
    return url;
  };
  
  // Handler for when layer1 fails to load - triggers fallback to base image
  const handleLayerError = () => {
    setLayerLoadFailed(true);
    // Also add to failed cache for future reference
    if (getLayerImage && typeof window !== 'undefined') {
      const layer1Src = getLayerImage(imageName, 1);
      window.__failedImages = window.__failedImages || new Set();
      window.__failedImages.add(layer1Src);
    }
  };
  
  // Render layers (base image + layer1 through layer{maxLayers}) or single base image
  const renderImageLayers = () => {
    // If shouldUseLayers is false, show single base image
    if (!shouldUseLayers) {
      // Single base image (no layers)
      return (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
        }}>
          {/* Subtle light reflection */}
          {isActive && showLightReflection && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: getSubtleReflection(),
              pointerEvents: 'none',
              zIndex: 3,
              opacity: actualReflectionOpacity,
              transition: 'opacity 0.4s ease-out, background 0.1s ease-out',
            }} />
          )}
          {/* Use base image (non-layer) if available, otherwise fall back to layer0 */}
          {(getBaseImageSource() || getImageSource()) && (
            <ImageWithFade 
              src={getBaseImageSource() || getImageSource()!}
              alt={imageName}
              draggable={false}
              fadeDuration={250}
              priority={false}
              sizes="(max-width: 768px) 350px, (max-width: 1200px) 450px, 600px"
              style={{
                objectFit: 'cover',
                objectPosition: 'center 20%',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            />
          )}
        </div>
      );
    }
    
    // Layered images (base image + layer1 through layer{maxLayers})
    return (
      <>
        {/* Base layer (no -layer suffix) */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
        }}>
          {/* Subtle light reflection on image */}
          {isActive && showLightReflection && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: getSubtleReflection(),
              pointerEvents: 'none',
              zIndex: 3,
              opacity: actualReflectionOpacity,
              transition: 'opacity 0.4s ease-out, background 0.1s ease-out',
            }} />
          )}
          {/* Shimmer effect on hover for non-active cards */}
          {isHovering && !isActive && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(45deg, transparent 40%, ${hoverShimmerColor} 50%, transparent 60%)`,
              backgroundSize: '200% 200%',
              animation: 'shimmer 2s infinite linear',
              pointerEvents: 'none',
              zIndex: 2
            }} />
          )}
          {getImageSource(0) && (
            <ImageWithFade 
              src={getImageSource(0)!}
              alt={imageName}
              draggable={false}
              fadeDuration={250}
              priority={false}
              sizes="(max-width: 768px) 350px, (max-width: 1200px) 450px, 600px"
              style={{
                objectFit: 'cover',
                objectPosition: 'center 20%',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            />
          )}
        </div>
        
        {/* Floating layers (layer1 through layer{maxLayers}) */}
        {!isMobile && Array.from({ length: maxLayers }, (_, i) => i + 1).map((layerNum) => (
          <div 
            key={`layer-${layerNum}`}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              pointerEvents: 'none',
              zIndex: layerNum + 1,
              transformStyle: 'preserve-3d',
              transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
              ...(isActive ? getFloatingLayerEffect(layerNum) : {}),
            }}
          >
            {getImageSource(layerNum) && (
              <ImageWithFade 
                src={getImageSource(layerNum)!}
                alt=""
                draggable={false}
                fadeDuration={250}
                priority={false}
                sizes="(max-width: 768px) 350px, (max-width: 1200px) 450px, 600px"
                // If layer1 fails to load, fall back to base image
                onError={layerNum === 1 ? handleLayerError : undefined}
                style={{
                  objectFit: 'cover',
                  objectPosition: 'center 20%',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  // Layer 2 and 3 get brightness effect based on tilt
                  filter: isActive && layerNum >= 2
                    ? `brightness(${Math.max(0.05, 1 - 0.003 * ((layerNum === 2 ? (tilt.x < 0 ? tilt.x * tilt.x : 0) + (tilt.y < 0 ? tilt.y * tilt.y : 0) : (tilt.x > 0 ? tilt.x * tilt.x : 0) + (tilt.y > 0 ? tilt.y * tilt.y : 0))))})`
                    : undefined,
                }}
              />
            )}
            {/* Holographic shimmer effect - on layer1 only */}
            {layerNum === 1 && isActive && showHoloShimmer && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: getHoloShimmer(),
                pointerEvents: 'none',
                zIndex: 1,
                opacity: actualReflectionOpacity,
                transition: 'background 0.1s ease-out',
                mixBlendMode: 'screen',
              }} />
            )}
            {/* Plasma screen contrast effect - layer1 only */}
            {layerNum === 1 && isActive && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                zIndex: 1,
                filter: `contrast(${Math.max(0.3, 1 - 0.0015 * (tilt.x * tilt.x + tilt.y * tilt.y))})`,
                transition: 'filter 0.35s ease',
                mixBlendMode: 'normal',
              }} />
            )}
            {/* Plasma screen contrast effect - layer2 and layer3 */}
            {layerNum >= 2 && isActive && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                zIndex: 1,
                filter: `contrast(${Math.max(0.3, 1 - 0.0015 * (tilt.x * tilt.x + tilt.y * tilt.y))})`,
                transition: 'filter 0.12s cubic-bezier(.4,1.6,.6,1)',
                mixBlendMode: 'normal',
              }} />
            )}
            {/* Subtle reflection overlay */}
            {isActive && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `radial-gradient(ellipse at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,${layerNum === 1 ? 0.02 : layerNum === 2 ? 0.025 : 0.03}) 0%, transparent ${layerNum === 1 ? 60 : layerNum === 2 ? 55 : 50}%)`,
                pointerEvents: 'none',
                transition: 'background 0.1s ease-out',
              }} />
            )}
          </div>
        ))}
      </>
    );
  };
  
  return (
    <div
      ref={ref}
      className={className}
      onClick={onClick}
      onMouseMove={onMouseMove}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onContextMenu={onContextMenu}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      style={{
        width: actualCardWidth,
        height: actualCardHeight,
        backgroundColor,
        borderRadius: '12px',
        boxShadow: actualBoxShadow,
        overflow: 'hidden',
        display: 'flex',
        transformStyle: 'preserve-3d',
        flexDirection: 'column',
        position: 'relative',
        '--type-font-size': typeFontSize,
        '--tag-font-size': tagFontSize,
        // Apply CSS transform scale if scale !== 1
        ...(scale !== 1 && {
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }),
        ...style,
      } as React.CSSProperties}
    >
      {/* Default border overlay - always visible, uses inset box-shadow so it overlays without affecting layout */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: '12px',
        boxShadow: `inset 0 0 0 3px ${borderColor}`,
        pointerEvents: 'none',
        zIndex: 99998,
        opacity: isHovering ? 0 : 1,
        transition: 'opacity 0.3s ease',
      }} />
      
      {/* Hover glow border overlay - uses inset box-shadow so it overlays without affecting layout */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: '12px',
        boxShadow: `inset 0 0 0 3px ${hoverBorderColor}`,
        pointerEvents: 'none',
        zIndex: 99999,
        opacity: isHovering ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }} />
      
      {/* Image layers */}
      {renderImageLayers()}
      
      {/* Overlay content (full card overlay) */}
      {overlayContent && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 10,
          pointerEvents: 'none',
        }}>
          {overlayContent}
        </div>
      )}
      
      {/* Title Box */}
      {titleContent && (
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          right: '12px',
          padding: '10px 16px',
          backgroundColor: titleBackgroundColor,
          borderRadius: '8px',
          border: `1px solid ${titleBorderColor}`,
          zIndex: 9999,
          textAlign: 'center',
          overflow: 'visible',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale' as const,
          transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out',
          transformStyle: 'preserve-3d',
          ...getFloatingTitleEffect(),
        }}>
          {/* Light reflection overlay */}
          {showLightReflection && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: getLightReflection(),
              opacity: actualReflectionOpacity,
              transition: 'opacity 0.4s ease-out',
              pointerEvents: 'none',
              borderRadius: '8px',
            }} />
          )}
          {titleContent}
        </div>
      )}

      {/* Subtitle Content (e.g., Action Type) */}
      {subtitleContent && (
        <div style={{
          position: 'absolute',
          top: '70px',
          left: '12px',
          right: '12px',
          zIndex: 9999,
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          {subtitleContent}
        </div>
      )}
      
      {/* Top Left Content (e.g., language tags) */}
      {topLeftContent && (
        <div style={{
          position: 'absolute',
          top: '68px',
          left: '12px',
          zIndex: 10000,
          display: 'flex',
          gap: '4px',
          flexWrap: 'wrap',
          fontSize: tagFontSize,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...getFloatingSideEffect(),
        }}>
          {topLeftContent}
        </div>
      )}
      
      {/* Left Side Content (e.g., ability orbs) */}
      {leftSideContent && (
        <div style={{
          position: 'absolute',
          left: '12px',
          top: '18%',
          bottom: '42%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: '8px',
          zIndex: 4,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...getFloatingSideEffect(),
        }}>
          {leftSideContent}
        </div>
      )}
      
      {/* Right Side Content */}
      {rightSideContent && (
        <div style={{
          position: 'absolute',
          right: '12px',
          top: '100px',
          bottom: '42%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: '8px',
          zIndex: 4,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...getFloatingSideEffect(),
        }}>
          {rightSideContent}
        </div>
      )}
      
      {/* Description Box */}
      {descriptionContent && (
        <div style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          right: '12px',
          height: descriptionHeight,
          padding: '10px',
          backgroundColor: descriptionBackgroundColor,
          borderRadius: '8px',
          border: `1px solid ${descriptionBorderColor}`,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'visible',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale' as const,
          transition: 'transform 0.1s ease-out, box-shadow 0.1s ease-out',
          transformStyle: 'preserve-3d',
          ...getFloatingDescriptionEffect(),
        }}>
          {/* Light reflection overlay */}
          {showLightReflection && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: getLightReflection(),
              opacity: actualReflectionOpacity,
              transition: 'opacity 0.4s ease-out',
              pointerEvents: 'none',
              borderRadius: '8px',
            }} />
          )}
          {/* Type tags row (e.g., Humanoid, Infernal Legacy) */}
          {typeTagsContent && (
            <div style={{ 
              fontSize: typeFontSize,
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px',
              justifyContent: 'center',
              marginBottom: '6px',
              flexShrink: 0,
            }}>
              {typeTagsContent}
            </div>
          )}
          <div style={{ 
            fontSize: descriptionFontSize, 
            flex: 1,
            minHeight: 0,
            display: 'flex', 
            flexDirection: 'column',
            '--stats-font-size': statsFontSize,
          } as React.CSSProperties}>
            {descriptionContent}
          </div>
        </div>
      )}
      
      {/* Bottom Center Content (e.g., Action Type) */}
      {bottomCenterContent && (
        <div style={{
          position: 'absolute',
          bottom: '2%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10001,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          {bottomCenterContent}
        </div>
      )}
      
      {/* CSS Animation for shimmer */}
      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: -200% -200%; }
          100% { background-position: 200% 200%; }
        }
      `}</style>
    </div>
  );
});

CardStyle.displayName = 'CardStyle';

// Memoize to prevent unnecessary re-renders for better performance
// This is critical when many cards are rendered at once (e.g., cantrip selection)
export default memo(CardStyle);
