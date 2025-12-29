'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Race } from '@/types/characterForge';
import { getRaceProfileImage, getRaceLayerImage } from '@/lib/imageUtils';

interface RaceCardProps {
  race: Race;
  index: number;
  isActive: boolean;
  isSelected: boolean;
  cardStyle: React.CSSProperties;
  onCardClick: (index: number) => void;
  onSelectRace: (race: Race) => void;
  isSpinning: boolean;
  isDragging: boolean;
  selectionAnimating: boolean;
  linkedRace?: Race | null;
  showingLinkedRace?: boolean;
  onToggleLinkedRace?: () => void;
  level?: number;
  onRightClickZoomChange?: (isZoomed: boolean) => void;
  isMobile?: boolean;
}

// Animation states for linked race swap
type SwapAnimationState = 'idle' | 'exiting' | 'entering';

export default function RaceCard({
  race,
  index,
  isActive,
  isSelected,
  cardStyle,
  onCardClick,
  onSelectRace,
  isSpinning,
  isDragging,
  selectionAnimating,
  linkedRace,
  showingLinkedRace = false,
  onToggleLinkedRace,
  level = 1,
  onRightClickZoomChange,
  isMobile = false
}: RaceCardProps) {
  const hasLinkedRace = !!race.linkedRace && !!linkedRace;
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  
  // Swap animation state: idle -> exiting -> entering-start -> entering -> idle
  const [swapAnimation, setSwapAnimation] = useState<SwapAnimationState>('idle');
  const [displayedShowingLinked, setDisplayedShowingLinked] = useState(showingLinkedRace);
  const prevShowingLinkedRef = useRef(showingLinkedRace);
  
  // Handle swap animation when showingLinkedRace changes
  useEffect(() => {
    if (prevShowingLinkedRef.current !== showingLinkedRace && isActive) {
      // Start exit animation - card flies up off screen
      setSwapAnimation('exiting');
      
      // After exit completes, swap the displayed race and position new card below screen
      const exitTimer = setTimeout(() => {
        setDisplayedShowingLinked(showingLinkedRace);
        // Set to 'entering' which positions card at translateY(100vh) - below screen
        setSwapAnimation('entering');
        
        // Use requestAnimationFrame to ensure the below-screen position is rendered
        // before starting the animation to fly up into view
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setSwapAnimation('idle');
          });
        });
      }, 350); // Match the animation duration
      
      prevShowingLinkedRef.current = showingLinkedRace;
      return () => clearTimeout(exitTimer);
    } else if (prevShowingLinkedRef.current !== showingLinkedRace) {
      // Not active, just update immediately
      setDisplayedShowingLinked(showingLinkedRace);
      prevShowingLinkedRef.current = showingLinkedRace;
    }
  }, [showingLinkedRace, isActive]);
  
  // Smooth tilt animation using lerp (linear interpolation)
  const animateTilt = () => {
    const lerpFactor = 0.08; // Higher = faster response
    
    const newX = currentTiltRef.current.x + (targetTiltRef.current.x - currentTiltRef.current.x) * lerpFactor;
    const newY = currentTiltRef.current.y + (targetTiltRef.current.y - currentTiltRef.current.y) * lerpFactor;
    
    currentTiltRef.current = { x: newX, y: newY };
    setTilt({ x: newX, y: newY });
    
    // Check if we're close enough to stop
    const deltaX = Math.abs(targetTiltRef.current.x - newX);
    const deltaY = Math.abs(targetTiltRef.current.y - newY);
    
    if (deltaX > 0.01 || deltaY > 0.01) {
      // Continue animation
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    } else {
      // Snap to target and stop
      currentTiltRef.current = { ...targetTiltRef.current };
      setTilt({ ...targetTiltRef.current });
      isAnimatingRef.current = false;
      animationFrameRef.current = null;
    }
  };
  
  const startAnimation = () => {
    if (!isAnimatingRef.current) {
      isAnimatingRef.current = true;
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    }
  };
  
  // Handle mouse move for tilt effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Tilt effect works on active card OR when right-click zoomed
    if (!cardRef.current || (!isActive && !isRightClickZoomed)) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate distance from center (-1 to 1)
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    
    // Set target tilt (max 10 degrees for subtler effect)
    targetTiltRef.current = {
      x: y * -10, // Inverted for natural feel
      y: x * 10
    };
    
    startAnimation();
  };
  
  const handleMouseEnter = () => {
    setIsHovering(true);
  };
  
  const handleMouseLeave = () => {
    setIsHovering(false);
    // Don't cancel right-click zoom on mouse leave - only on mouse up
    targetTiltRef.current = { x: 0, y: 0 };
    startAnimation();
  };
  
  // Handle right-click zoom
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent default context menu
  };
  
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2) { // Right mouse button
      e.preventDefault();
      setIsRightClickZoomed(true);
      onRightClickZoomChange?.(true);
    }
  };
  
  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 2) { // Right mouse button
      setIsRightClickZoomed(false);
      onRightClickZoomChange?.(false);
    }
  };
  
  // Also handle mouse leaving window while right-click is held
  useEffect(() => {
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        setIsRightClickZoomed(false);
        onRightClickZoomChange?.(false);
      }
    };
    
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [onRightClickZoomChange]);
  
  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);
  
  // The race to actually display (either primary or linked) - use animated state
  const displayedRace = displayedShowingLinked && linkedRace ? linkedRace : race;
  // The race we can switch to (use real state for button tooltip)
  const switchTargetRace = showingLinkedRace ? race : linkedRace;
  
  // Get swap animation transform - use viewport units to fly fully off screen
  const getSwapTransform = () => {
    switch (swapAnimation) {
      case 'exiting':
        return 'translateY(-100vh)'; // Fly up off the screen
      case 'entering':
        return 'translateY(100vh)'; // Start below the screen
      default:
        return 'translateY(0)'; // Normal position
    }
  };
  
  // Determine if we should animate the swap transition
  const shouldAnimateSwap = swapAnimation === 'exiting' || swapAnimation === 'idle';
  
  // Gold glow for races with linked races - only on hover
  const getBorderColor = () => {
    if (hasLinkedRace && isHovering) return '#b8860b'; // Dark gold
    if (isHovering) return '#ff6b35'; // Orange
    return 'rgba(255,255,255,0.1)';
  };
  
  const getBoxShadow = () => {
    if (hasLinkedRace && isHovering) {
      return '0 0 30px #b8860b, 0 0 60px rgba(184, 134, 11, 0.8), 0 0 90px rgba(184, 134, 11, 0.5), 0 0 120px rgba(184, 134, 11, 0.3), 0 20px 60px rgba(0,0,0,0.8)';
    }
    if (isHovering) {
      return '0 0 40px rgba(255, 107, 53, 0.4), 0 20px 60px rgba(0,0,0,0.8)';
    }
    return '0 10px 40px rgba(0,0,0,0.6)';
  };

  // Responsive card dimensions - scale proportionally to screen resolution
  // At 1080p (1920px): ~300x520px
  // At 1440p (2560px): ~400x693px  
  // At 4K (3840px): ~600x1040px
  // Using 15.6vw width maintains ~same visual size across resolutions
  // Mobile uses fixed pixel sizes for crisp rendering
  const cardWidth = isMobile ? '323px' : 'min(15.6vw, 600px)';
  const cardHeight = isMobile ? '561px' : 'min(27vw, 1040px)';

  // Calculate light reflection position based on tilt
  const getLightReflection = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return 'transparent';
    // Light comes from opposite direction of tilt
    const lightX = 50 - (tilt.y * 2); // percentage position
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)`;
  };

  // Floating title box effect - counter-rotates to stay level while card tilts
  const getFloatingTitleEffect = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return {};
    
    const liftHeight = 22; // pixels the box is lifted above the card
    const moveStrength = 0.08; // subtle counter-movement
    
    const offsetX = -tilt.y * moveStrength;
    const offsetY = tilt.x * moveStrength;
    
    // Counter-rotate against the card's tilt so the title stays level
    // This creates the effect of the title floating independently above the tilting card
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      boxShadow: `
        0 ${liftHeight}px ${liftHeight + 6}px rgba(0, 0, 0, 0.7),
        0 ${liftHeight + 4}px ${liftHeight + 12}px rgba(0, 0, 0, 0.4)
      `,
    };
  };

  // Floating description box effect - counter-rotates to stay level
  const getFloatingDescriptionEffect = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return {};
    
    const liftHeight = 20;
    const moveStrength = 0.08; // subtle counter-movement
    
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

  // Floating effect for language tags container
  const getFloatingLanguagesEffect = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return {};
    
    const liftHeight = 8;
    
    return {
      transform: `translateZ(${liftHeight}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 4}px rgba(0, 0, 0, 0.6))`,
    };
  };

  // Floating effect for orbs container
  const getFloatingOrbsEffect = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return {};
    
    const liftHeight = 10;
    
    return {
      transform: `translateZ(${liftHeight}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 5}px rgba(0, 0, 0, 0.6))`,
    };
  };

  // Floating effect for the character layer image - moves opposite to tilt for parallax
  const getFloatingLayerEffect = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return {};
    
    const liftHeight = 15; // Higher lift for more dramatic effect
    const parallaxStrength = 0.3; // pixels of movement for parallax effect
    
    // Move layer2 in opposite direction of tilt to create depth parallax
    const offsetX = -tilt.y * parallaxStrength; // opposite horizontal movement
    const offsetY = tilt.x * parallaxStrength; // opposite vertical movement
    
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.5}deg) rotateY(${-tilt.y * 0.5}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 8}px rgba(0, 0, 0, 0.7))`,
    };
  };

  // Floating effect for layer3 - even higher above layer2, moves same direction as layer2
  const getFloatingLayer3Effect = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return {};
    
    const liftHeight = 25; // 10px higher than layer2
    const parallaxStrength = 0.5; // reduced movement
    
    // Move same direction as layer2 (counter to tilt)
    const offsetX = -tilt.y * parallaxStrength;
    const offsetY = tilt.x * parallaxStrength;
    
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.4}deg) rotateY(${-tilt.y * 0.4}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 10}px rgba(0, 0, 0, 0.7))`,
    };
  };

  // Subtle reflection for the image area
  const getSubtleReflection = () => {
    const lightX = 50 - (tilt.y * 2);
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.06) 0%, transparent 50%)`;
  };

  // Holographic shimmer effect that follows tilt
  const getHoloShimmer = () => {
    if (isMobile || (!isActive && !isRightClickZoomed)) return 'transparent';
    
    // Calculate shimmer position based on tilt (moves opposite to tilt direction)
    const shimmerX = 50 + (tilt.y * 5); // percentage position
    const shimmerY = 50 + (tilt.x * 5);
    
    // Create a rainbow gradient that shifts with tilt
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

  // Reflection opacity for fade effect - always visible on active cards or when right-click zoomed
  const reflectionOpacity = (isActive || isRightClickZoomed) && !isMobile ? 1 : 0;

  // Get tilt transform - combine with cardStyle transform and swap animation
  const getCombinedTransform = () => {
    const baseTransform = cardStyle?.transform || '';
    const swapTransform = getSwapTransform();
    
    // When selection is animating, just use the base transform from cardStyle (no tilt effects)
    if (selectionAnimating) {
      return swapTransform !== 'translateY(0)' ? `${baseTransform} ${swapTransform}` : baseTransform;
    }
    
    // Apply tilt transform if active OR right-click zoomed
    if (!isActive && !isRightClickZoomed) {
      return swapTransform !== 'translateY(0)' ? `${baseTransform} ${swapTransform}` : baseTransform;
    }
    const tiltTransform = `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;
    const combined = baseTransform ? `${baseTransform} ${tiltTransform}` : tiltTransform;
    return swapTransform !== 'translateY(0)' ? `${combined} ${swapTransform}` : combined;
  };
  
  // Get the transition for the card - include swap animation when needed
  const getCardTransition = () => {
    // When selection is animating, use the transition from cardStyle directly (includes transform)
    if (selectionAnimating && cardStyle?.transition) {
      return cardStyle.transition;
    }
    
    const baseTransition = cardStyle?.transition?.replace(/transform[^,]*(,|$)/g, '') || '';
    if (shouldAnimateSwap && swapAnimation !== 'idle') {
      // During swap animation, we need transform transition - use ease-out for natural feel
      return baseTransition ? `${baseTransition}, transform 0.35s ease-out` : 'transform 0.35s ease-out';
    }
    return baseTransition || 'none';
  };

  return (
    <>
      {/* Linked Race Flip Icon - Outside the tilting card */}
      {hasLinkedRace && isActive && switchTargetRace && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleLinkedRace?.();
          }}
          title={`Switch to ${switchTargetRace.name}`}
          style={{
            position: 'absolute',
            bottom: isMobile ? 'calc(-561px / 2 + 8px)' : 'calc(min(27vw, 1040px) / -2 + 8px)',
            right: isMobile ? 'calc(-323px / 2 + 8px)' : 'calc(min(15.6vw, 600px) / -2 + 8px)',
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.7)',
            border: '2px solid #ffd700',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            color: '#ffd700',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 10px rgba(255, 215, 0, 0.4)',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1) rotate(180deg)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 215, 0, 0.6)';
            e.currentTarget.style.background = 'rgba(255, 215, 0, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
            e.currentTarget.style.boxShadow = '0 2px 10px rgba(255, 215, 0, 0.4)';
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
          }}
        >
          ⇄
        </button>
      )}
      
      <div
        ref={cardRef}
        onClick={() => {
          if (!isSpinning && !isDragging && !selectionAnimating) {
            if (isActive) {
              // If clicking the active card, select the race (go to subrace screen)
              onSelectRace(displayedRace);
            } else {
              // If clicking a non-active card, navigate to it
              onCardClick(index);
            }
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        style={{
          position: 'absolute',
          left: isMobile ? '-161.5px' : 'calc(min(15.6vw, 600px) / -2)',
          top: isMobile ? '-280.5px' : 'calc(min(27vw, 1040px) / -2)',
          width: cardWidth,
          height: cardHeight,
          backgroundColor: 'rgb(20, 20, 25)',
          borderRadius: '12px',
          border: `${isHovering ? '3px' : '2px'} solid ${getBorderColor()}`,
          boxShadow: isRightClickZoomed 
            ? `0 0 60px ${hasLinkedRace ? 'rgba(255, 215, 0, 0.8)' : 'rgba(255, 107, 53, 0.8)'}, 0 25px 80px rgba(0, 0, 0, 0.9)`
            : getBoxShadow(),
          cursor: 'pointer',
          overflow: 'hidden',
          display: 'flex',
          transformStyle: 'preserve-3d',
          flexDirection: 'column',
          // Disable pointer events when race selection is animating (in bloodline/lineage view)
          pointerEvents: selectionAnimating ? 'none' : 'auto',
          ...cardStyle,
          // Override opacity and filter when right-click zoomed for full visibility
          ...(isRightClickZoomed && {
            opacity: 1,
            filter: 'none',
          }),
          transform: getCombinedTransform(),
          // Use CSS zoom for crisp scaling (renders at native resolution)
          zoom: isRightClickZoomed ? 1.5 : 1,
          // Include swap animation transition when needed
          transition: isRightClickZoomed 
            ? 'zoom 0.3s ease-out, box-shadow 0.3s ease-out, opacity 0.3s ease-out, filter 0.3s ease-out'
            : getCardTransition(),
          ...(isRightClickZoomed && { 
            zIndex: 9999,
          }),
        }}
      >

      {/* Full Card Image */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}>
        {/* Subtle light reflection on image */}
        {isActive && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: getSubtleReflection(),
            pointerEvents: 'none',
            zIndex: 3,
            opacity: reflectionOpacity,
            transition: 'opacity 0.4s ease-out, background 0.1s ease-out',
          }} />
        )}
        {/* Shimmer effect on hover - only for background cards, not when zoomed */}
        {isHovering && !isActive && !isRightClickZoomed && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: hasLinkedRace 
              ? 'linear-gradient(45deg, transparent 40%, rgba(255, 215, 0, 0.1) 50%, transparent 60%)'
              : 'linear-gradient(45deg, transparent 40%, rgba(255, 107, 53, 0.1) 50%, transparent 60%)',
            backgroundSize: '200% 200%',
            animation: 'shimmer 2s infinite linear',
            pointerEvents: 'none',
            zIndex: 2
          }} />
        )}
        <img 
          key={displayedRace.name}
          src={getRaceLayerImage(displayedRace.name, 0)}
          alt={displayedRace.name}
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            transition: 'opacity 0.3s ease',
            pointerEvents: 'none',
            userSelect: 'none',
            imageRendering: 'auto',
            WebkitFontSmoothing: 'antialiased',
          }}
          onError={(e) => {
            // Hide the layer if it doesn't exist
            e.currentTarget.style.display = 'none';
          }}
        />
        <span key={`${displayedRace.name}-fallback`} style={{ fontSize: '120px', opacity: 0.4, display: 'none' }}>👤</span>
      </div>

      {/* Holographic shimmer effect - on layer0 only */}
      {(isActive || isRightClickZoomed) && !isMobile && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: getHoloShimmer(),
          pointerEvents: 'none',
          zIndex: 1,
          opacity: reflectionOpacity,
          transition: 'background 0.1s ease-out',
          mixBlendMode: 'screen',
        }} />
      )}

      {/* Floating Character Layer 1 - above shimmer */}
      {!isMobile && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 2,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...((isActive || isRightClickZoomed) ? getFloatingLayerEffect() : {}),
        }}>
          <img 
            src={getRaceLayerImage(displayedRace.name, 1)}
            alt=""
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              pointerEvents: 'none',
              userSelect: 'none',
              transition: 'filter 0.35s ease',
            }}
            onError={(e) => {
              // Hide the layer if it doesn't exist
              e.currentTarget.style.display = 'none';
            }}
          />
          {/* Plasma screen contrast effect */}
          {(isActive || isRightClickZoomed) && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              pointerEvents: 'none',
              zIndex: 1,
              // Nonlinear plasma effect: quadratic dropoff, min 0.3
              filter: `contrast(${Math.max(0.3, 1 - 0.0015 * (tilt.x * tilt.x + tilt.y * tilt.y))})`,
              transition: 'filter 0.35s ease',
              mixBlendMode: 'normal',
            }} />
          )}
          {/* Subtle reflection overlay */}
          {(isActive || isRightClickZoomed) && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `radial-gradient(ellipse at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.02) 0%, transparent 60%)`,
              pointerEvents: 'none',
              transition: 'background 0.1s ease-out',
            }} />
          )}
        </div>
      )}

      {/* Floating Character Layer 2 - above layer 1 */}
      {!isMobile && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 3,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...((isActive || isRightClickZoomed) ? getFloatingLayerEffect() : {}),
        }}>
          <img 
            src={getRaceLayerImage(displayedRace.name, 2)}
            alt=""
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              pointerEvents: 'none',
              userSelect: 'none',
              filter: (isActive || isRightClickZoomed)
                ? `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x < 0 ? tilt.x * tilt.x : 0) + (tilt.y < 0 ? tilt.y * tilt.y : 0)))})`
                : undefined,
              transition: 'filter 0.35s ease',
            }}
            onError={(e) => {
              // Hide the layer if it doesn't exist
              e.currentTarget.style.display = 'none';
            }}
          />
          {/* Plasma screen contrast effect */}
          {(isActive || isRightClickZoomed) && (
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
          {(isActive || isRightClickZoomed) && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `radial-gradient(ellipse at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.025) 0%, transparent 55%)`,
              pointerEvents: 'none',
              transition: 'background 0.1s ease-out',
            }} />
          )}
        </div>
      )}

      {/* Floating Character Layer 3 - highest layer */}
      {!isMobile && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 4,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...((isActive || isRightClickZoomed) ? getFloatingLayer3Effect() : {}),
        }}>
          <img 
            src={getRaceLayerImage(displayedRace.name, 3)}
            alt=""
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 20%',
              pointerEvents: 'none',
              userSelect: 'none',
              filter: (isActive || isRightClickZoomed)
                ? `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x > 0 ? tilt.x * tilt.x : 0) + (tilt.y > 0 ? tilt.y * tilt.y : 0)))})`
                : undefined,
              transition: 'filter 0.35s ease',
            }}
            onError={(e) => {
              // Hide the layer if it doesn't exist
              e.currentTarget.style.display = 'none';
            }}
          />
          {/* Plasma screen contrast effect */}
          {(isActive || isRightClickZoomed) && (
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
          {(isActive || isRightClickZoomed) && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `radial-gradient(ellipse at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.03) 0%, transparent 50%)`,
              pointerEvents: 'none',
              transition: 'background 0.1s ease-out',
            }} />
          )}
        </div>
      )}

      {/* Top Title Box */}
      <div style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        right: '12px',
        padding: '10px 16px',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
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
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: getLightReflection(),
          opacity: reflectionOpacity,
          transition: 'opacity 0.4s ease-out',
          pointerEvents: 'none',
          borderRadius: '8px',
        }} />
        <h3 style={{ 
          color: '#fff', 
          fontSize: '20px', 
          fontWeight: 'bold',
          textShadow: '0 2px 8px rgba(0,0,0,0.9)',
          margin: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
        }}>
          <span>{displayedRace.name}</span>
          <span style={{
            fontSize: '14px',
            fontWeight: '600',
            color: 'transparent',
            background: `linear-gradient(135deg, 
              #ffd700 0%, 
              #fff 20%, 
              #ffd700 40%, 
              #f0a500 60%, 
              #fff 80%, 
              #ffd700 100%)`,
            backgroundSize: '200% 200%',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: 'none',
            filter: 'drop-shadow(0 0 4px rgba(255, 215, 0, 0.6)) drop-shadow(0 2px 4px rgba(0,0,0,0.8))',
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1px solid rgba(255, 215, 0, 0.4)',
            boxShadow: '0 0 8px rgba(255, 215, 0, 0.3), inset 0 0 4px rgba(255, 255, 255, 0.1)',
          }}>
            LvL {level}
          </span>
        </h3>
      </div>

      {/* Languages - Below Title */}
      {displayedRace.languages && displayedRace.languages.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '58px',
          left: '12px',
          zIndex: 5,
          display: 'flex',
          gap: '4px',
          flexWrap: 'wrap',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...getFloatingLanguagesEffect(),
        }}>
          {displayedRace.languages.map((lang, i) => {
            // Language color mapping
            const getLanguageStyle = (language: string): { color: string; textShadow?: string; animation?: string; border?: string; boxShadow?: string } => {
              const langLower = language.toLowerCase();
              if (langLower === 'common') return { color: '#ffffff' };
              if (langLower === 'elvish') return { color: '#ffd700' };
              if (langLower === 'dwarvish') return { color: '#ff6b35' };
              if (langLower === 'infernal') return { 
                color: '#dc2626', 
                textShadow: '0 0 8px #dc2626', 
                border: '1px solid #dc2626',
                boxShadow: '0 0 8px #dc2626, inset 0 0 4px rgba(220, 38, 38, 0.3)'
              };
              if (langLower === 'abyssal') return { 
                color: '#a855f7', 
                textShadow: '0 0 8px #a855f7',
                border: '1px solid #a855f7',
                boxShadow: '0 0 8px #a855f7, inset 0 0 4px rgba(168, 85, 247, 0.3)'
              };
              if (langLower === 'draconic') {
                return { 
                  color: '#dc2626', 
                  animation: 'draconicCycle 3s infinite',
                  border: '1px solid #dc2626',
                  boxShadow: '0 0 8px #dc2626'
                };
              }
              if (langLower === 'celestial') return { 
                color: '#c0c0c0', 
                textShadow: '0 0 8px #c0c0c0',
                border: '1px solid #c0c0c0',
                boxShadow: '0 0 8px #c0c0c0, inset 0 0 4px rgba(192, 192, 192, 0.3)'
              };
              if (langLower === 'giant') return { 
                color: '#ffffff', 
                textShadow: '0 0 8px #ffffff',
                border: '1px solid #ffffff',
                boxShadow: '0 0 8px #ffffff, inset 0 0 4px rgba(255, 255, 255, 0.3)'
              };
              if (langLower === 'gnomish') return { color: '#7dd3fc' };
              if (langLower === 'halfling') return { color: '#c4b5fd' };
              if (langLower === 'orc' || langLower === 'orcish') return { color: '#22c55e' };
              return { color: 'rgba(255, 255, 255, 0.9)' }; // Default
            };
            
            const langStyle = getLanguageStyle(lang);
            const isDraconic = lang.toLowerCase() === 'draconic';
            
            return (
              <span
                key={i}
                className={isDraconic ? 'draconic-lang' : ''}
                style={{
                  position: 'relative',
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  border: langStyle.border || '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '3px',
                  padding: '2px 6px',
                  fontSize: '8px',
                  color: langStyle.color,
                  textShadow: langStyle.textShadow || 'none',
                  animation: langStyle.animation || 'none',
                  boxShadow: langStyle.boxShadow || 'none',
                  overflow: 'hidden',
                }}
              >
                <span style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: getLightReflection(),
                  opacity: reflectionOpacity,
                  transition: 'opacity 0.4s ease-out',
                  pointerEvents: 'none',
                }} />
                <span style={{ position: 'relative' }}>{lang}</span>
              </span>
            );
          })}
        </div>
      )}

      {/* Ability Orbs - Vertical left side */}
      {displayedRace.traits && displayedRace.traits.length > 0 && (
        <div style={{
          position: 'absolute',
          left: '12px',
          top: '100px',
          bottom: '42%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: '8px',
          zIndex: 4,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.1s ease-out, filter 0.1s ease-out',
          ...getFloatingOrbsEffect(),
        }}>
          {displayedRace.traits
            .filter(trait => {
              const traitLower = trait.toLowerCase();
              // Exclude Infernal Legacy from orbs (shown above description box)
              return !traitLower.includes('legacy') && !traitLower.includes('infernal');
            })
            .slice(0, 5)
            .map((trait, i) => {
            // Get trait icon path and color - use actual images where available
            const getTraitStyle = (traitName: string): { icon: string | null; abbr: string; color: string; bgColor: string } => {
              const traitLower = traitName.toLowerCase();
              if (traitLower.includes('darkvision')) return { icon: '/images/passives/icons/darkvision.png', abbr: '👁', color: '#a855f7', bgColor: '#581c87' };
              if (traitLower.includes('hellish') || traitLower.includes('fire')) return { icon: '/images/passives/icons/hellish-resistance.png', abbr: '🔥', color: '#dc2626', bgColor: '#7f1d1d' };
              if (traitLower.includes('dwarven resilience')) return { icon: '/images/passives/icons/dwarven-resilience.png', abbr: '🛡', color: '#d97706', bgColor: '#78350f' };
              if (traitLower.includes('stonecunning')) return { icon: '/images/passives/icons/stonecunning.png', abbr: '🪨', color: '#b8b8b8', bgColor: '#3b3b3b' };
              if (traitLower.includes('infernal') || traitLower.includes('legacy')) return { icon: null, abbr: '😈', color: '#f97316', bgColor: '#7c2d12' };
              if (traitLower.includes('resistance')) return { icon: null, abbr: '🛡', color: '#22c55e', bgColor: '#14532d' };
              if (traitLower.includes('magic') || traitLower.includes('cantrip')) return { icon: null, abbr: '✨', color: '#3b82f6', bgColor: '#1e3a8a' };
              if (traitLower.includes('fey') || traitLower.includes('charm')) return { icon: null, abbr: '🧚', color: '#ec4899', bgColor: '#831843' };
              if (traitLower.includes('trance') || traitLower.includes('sleep')) return { icon: null, abbr: '💤', color: '#6366f1', bgColor: '#312e81' };
              if (traitLower.includes('breath')) return { icon: null, abbr: '🐉', color: '#ef4444', bgColor: '#7f1d1d' };
              if (traitLower.includes('lucky')) return { icon: null, abbr: '🍀', color: '#22c55e', bgColor: '#14532d' };
              if (traitLower.includes('brave')) return { icon: null, abbr: '⚔️', color: '#eab308', bgColor: '#713f12' };
              if (traitLower.includes('stone') || traitLower.includes('cunning')) return { icon: null, abbr: '🪨', color: '#78716c', bgColor: '#292524' };
              if (traitLower.includes('relentless') || traitLower.includes('endurance')) return { icon: null, abbr: '💪', color: '#ef4444', bgColor: '#7f1d1d' };
              if (traitLower.includes('skill') || traitLower.includes('versatil')) return { icon: null, abbr: '📚', color: '#0ea5e9', bgColor: '#0c4a6e' };
              // Default
              return { icon: null, abbr: '⚡', color: '#ff6b35', bgColor: '#7c2d12' };
            };
            
            const traitStyle = getTraitStyle(trait);
            
            return (
              <div
                key={i}
                title={trait}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: traitStyle.icon ? 'transparent' : traitStyle.bgColor,
                  border: traitStyle.icon ? 'none' : `2px solid ${traitStyle.color}`,
                  boxShadow: traitStyle.icon ? 'none' : `0 0 10px ${traitStyle.color}40, inset 0 0 8px ${traitStyle.color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  cursor: 'default',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.15)';
                  if (!traitStyle.icon) {
                    e.currentTarget.style.boxShadow = `0 0 16px ${traitStyle.color}80, inset 0 0 12px ${traitStyle.color}50`;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  if (!traitStyle.icon) {
                    e.currentTarget.style.boxShadow = `0 0 10px ${traitStyle.color}40, inset 0 0 8px ${traitStyle.color}30`;
                  }
                }}
              >
                {traitStyle.icon ? (
                  <img 
                    src={traitStyle.icon} 
                    alt={trait}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                ) : (
                  traitStyle.abbr
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Description Box */}
      <div style={{
        position: 'absolute',
        bottom: '12px',
        left: '12px',
        right: '12px',
        height: '30%',
        padding: '10px',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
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
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: getLightReflection(),
          opacity: reflectionOpacity,
          transition: 'opacity 0.4s ease-out',
          pointerEvents: 'none',
          borderRadius: '8px',
        }} />
        
        {/* Traits row - Infernal Legacy, Humanoid, etc. */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '4px',
          justifyContent: 'center',
          marginBottom: '6px',
          flexShrink: 0,
          position: 'relative',
        }}>
          {/* Humanoid type tag */}
          <span style={{
            backgroundColor: 'rgba(107, 114, 128, 0.4)',
            border: '1px solid rgba(107, 114, 128, 0.6)',
            borderRadius: '3px',
            padding: '1px 5px',
            fontSize: '8px',
            color: '#9ca3af',
            whiteSpace: 'nowrap',
          }}>
            Humanoid
          </span>
          {/* Infernal Legacy trait */}
          {displayedRace.traits.some(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) && (
            <span style={{
              backgroundColor: 'rgba(249, 115, 22, 0.3)',
              border: '1px solid rgba(249, 115, 22, 0.6)',
              borderRadius: '3px',
              padding: '1px 5px',
              fontSize: '8px',
              color: '#f97316',
              whiteSpace: 'nowrap',
            }}>
              {displayedRace.traits.find(t => t.toLowerCase().includes('legacy') || t.toLowerCase().includes('infernal')) || 'Infernal Legacy'}
            </span>
          )}
        </div>
        
        {/* Description - inner box */}
        <div style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          borderRadius: '6px',
          padding: '8px 10px',
          boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <p style={{ 
            color: 'rgba(255, 255, 255, 0.9)', 
            fontSize: '9px',
            lineHeight: '1.4',
            textAlign: 'left',
            margin: 0,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {displayedRace.description}
          </p>
          
          {/* Ability Points - Bottom of description box */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}>
            {displayedRace.abilityBonus?.split(',').map((bonus, i) => {
              const trimmed = bonus.trim();
              const match = trimmed.match(/([+-]?\d+)\s*(.+)/);
              if (!match) return null;
              const [, value, stat] = match;
              return (
                <span
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px',
                    fontSize: '9px',
                    fontWeight: '600',
                  }}
                >
                  <span style={{
                    color: hasLinkedRace ? '#ffd700' : '#ff6b35',
                    textShadow: `0 0 6px ${hasLinkedRace ? 'rgba(255, 215, 0, 0.5)' : 'rgba(255, 107, 53, 0.5)'}`,
                  }}>
                    {value}
                  </span>
                  <span style={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '8px',
                    textTransform: 'uppercase',
                  }}>
                    {stat}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Size and Speed Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '6px',
          flexShrink: 0,
        }}>
          {/* Size Indicator - Left */}
          <div style={{
            display: 'flex',
            gap: '3px',
            alignItems: 'center',
          }}>
            {(() => {
              // 2024 PHB races that can choose Small or Medium
              const races2024ChooseSize = [
                'aasimar', 'dragonborn', 'goliath', 'orc', 'tiefling'
              ];
              const raceName = displayedRace.name?.toLowerCase() || '';
              const sizeStr = displayedRace.size?.toLowerCase() || '';
              
              // Check if this race can choose size (2024 rules)
              const canChooseSize = races2024ChooseSize.some(r => raceName.includes(r));
              
              const sizes: { letter: string; color: string; match: string }[] = [
                { letter: 'S', color: '#ffd700', match: 'small' },
                { letter: 'M', color: '#ff6b35', match: 'medium' },
                { letter: 'L', color: '#dc2626', match: 'large' },
              ];
              
              let activeSizes = sizes.filter(s => sizeStr.includes(s.match));
              
              // For 2024 races that can choose, show S/M if they're Medium (most are)
              if (canChooseSize && activeSizes.length === 1 && activeSizes[0].match === 'medium') {
                activeSizes = [sizes[0], sizes[1]]; // S and M
              }
              
              return activeSizes.map((size) => (
                <span
                  key={size.letter}
                  style={{
                    fontSize: '9px',
                    fontWeight: '700',
                    color: size.color,
                    textShadow: `0 0 6px ${size.color}`,
                  }}
                >
                  {size.letter}
                </span>
              ));
            })()}
          </div>
          
          {/* Speed Indicator - Right */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
          }}>
            <span style={{
              fontSize: '9px',
              fontWeight: '700',
              color: '#22c55e',
              textShadow: '0 0 6px #22c55e',
            }}>
              {displayedRace.speed?.replace(/[^0-9]/g, '') || '30'}ft
            </span>
          </div>
        </div>
      </div>
      
      {/* CSS Animation for shimmer */}
      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: -200% -200%; }
          100% { background-position: 200% 200%; }
        }
        @keyframes draconicCycle {
          0% { color: #dc2626; text-shadow: 0 0 8px #dc2626; border-color: #dc2626; box-shadow: 0 0 8px #dc2626; }
          20% { color: #ffffff; text-shadow: 0 0 8px #ffffff; border-color: #ffffff; box-shadow: 0 0 8px #ffffff; }
          40% { color: #22c55e; text-shadow: 0 0 8px #22c55e; border-color: #22c55e; box-shadow: 0 0 8px #22c55e; }
          60% { color: #9ca3af; text-shadow: 0 0 8px #9ca3af; border-color: #9ca3af; box-shadow: 0 0 8px #9ca3af; }
          80% { color: #3b82f6; text-shadow: 0 0 8px #3b82f6; border-color: #3b82f6; box-shadow: 0 0 8px #3b82f6; }
          100% { color: #dc2626; text-shadow: 0 0 8px #dc2626; border-color: #dc2626; box-shadow: 0 0 8px #dc2626; }
        }
      `}</style>
      </div>
    </>
  );
}
