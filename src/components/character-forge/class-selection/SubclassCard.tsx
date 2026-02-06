'use client';

import React, { forwardRef, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import CardStyle from '@/components/ui/CardStyle';

export interface SubclassInfo {
  name: string;
  description: string;
  icon: string;
  color: string;
}

interface SubclassCardProps {
  subclass: SubclassInfo;
  className: string;
  index: number;
  isActive?: boolean;
  onClick?: () => void;
  level?: number;
  isMobile?: boolean;
}

// Class color overrides (use class theme color instead of subclass color)
const classColorOverrides: Record<string, string> = {
  sorcerer: '#3b82f6',
};

// Card uses standard dimensions with CSS transform scale for uniform sizing
// Scale is applied via CardStyle's scale prop for proportional shrinking

const SubclassCard = forwardRef<HTMLDivElement, SubclassCardProps>(({
  subclass,
  className,
  index,
  isActive = true,
  onClick,
  level = 1,
  isMobile = false,
}, ref) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  // Use class color override if available, otherwise use subclass color
  const cardColor = classColorOverrides[className.toLowerCase()] || subclass.color;

  // Smooth tilt animation using lerp
  const animateTilt = () => {
    const lerpFactor = 0.08;
    
    const newX = currentTiltRef.current.x + (targetTiltRef.current.x - currentTiltRef.current.x) * lerpFactor;
    const newY = currentTiltRef.current.y + (targetTiltRef.current.y - currentTiltRef.current.y) * lerpFactor;
    
    currentTiltRef.current = { x: newX, y: newY };
    setTilt({ x: newX, y: newY });
    
    const deltaX = Math.abs(targetTiltRef.current.x - newX);
    const deltaY = Math.abs(targetTiltRef.current.y - newY);
    
    if (deltaX > 0.01 || deltaY > 0.01) {
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    } else {
      isAnimatingRef.current = false;
    }
  };

  const startAnimation = () => {
    if (!isAnimatingRef.current) {
      isAnimatingRef.current = true;
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    }
  };

  // Ref for zoomed card
  const zoomedCardRef = useRef<HTMLDivElement>(null);

  // Handle mouse move for tilt effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile) return;
    
    // Use zoomed card ref if zoomed, otherwise use main card ref
    const activeRef = isRightClickZoomed ? zoomedCardRef : cardRef;
    if (!activeRef.current && !isRightClickZoomed) return;
    if (!isActive && !isRightClickZoomed) return;
    
    let centerX: number, centerY: number, halfWidth: number, halfHeight: number;
    
    if (isRightClickZoomed && zoomedCardRef.current) {
      const rect = zoomedCardRef.current.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      halfWidth = rect.width / 2;
      halfHeight = rect.height / 2;
    } else if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      halfWidth = rect.width / 2;
      halfHeight = rect.height / 2;
    } else {
      return;
    }
    
    const mouseX = e.clientX - centerX;
    const mouseY = e.clientY - centerY;
    
    const maxTilt = 10;
    const tiltX = Math.max(-maxTilt, Math.min(maxTilt, -(mouseY / halfHeight) * maxTilt));
    const tiltY = Math.max(-maxTilt, Math.min(maxTilt, (mouseX / halfWidth) * maxTilt));
    
    targetTiltRef.current = { x: tiltX, y: tiltY };
    startAnimation();
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    targetTiltRef.current = { x: 0, y: 0 };
    startAnimation();
  };

  // Right-click zoom handlers
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2 && isActive) {
      e.preventDefault();
      setIsRightClickZoomed(true);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 2) {
      setIsRightClickZoomed(false);
    }
  };

  // Global mouseup listener
  useEffect(() => {
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        setIsRightClickZoomed(false);
      }
    };
    
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Get subclass image path
  const getSubclassLayerImage = (name: string, layer: number): string => {
    // Map subclass names to image paths
    const subclassImages: Record<string, string> = {
      'Draconic Bloodline': '/images/classes/tieflings/subclasses/female-black-draconic-sorcerer',
    };
    
    const basePath = subclassImages[name];
    if (basePath) {
      return `${basePath}-layer${layer}.png`;
    }
    // Return a placeholder path that won't cause network issues (handled by onError)
    return `/images/placeholder-subclass-layer${layer}.png`;
  };

  // Get box shadow
  const getBoxShadow = () => {
    if (isHovering && isActive) {
      return `0 0 40px ${cardColor}66, 0 20px 60px rgba(0,0,0,0.8)`;
    }
    if (isActive) {
      return `0 0 20px ${cardColor}4D, 0 10px 40px rgba(0,0,0,0.6)`;
    }
    return '0 10px 30px rgba(0,0,0,0.5)';
  };

  // Get border color
  const getBorderColor = () => {
    if (isHovering && isActive) {
      return cardColor;
    }
    if (isActive) {
      return `${cardColor}80`;
    }
    return 'rgba(255, 255, 255, 0.15)';
  };

  // Tilt transform
  const getTiltTransform = () => {
    if ((!isActive && !isRightClickZoomed) || isMobile) return '';
    return `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;
  };

  // Title content
  const titleContent = (
    <h3 style={{ 
      color: '#fff', 
      fontSize: '18px', 
      fontWeight: 'bold',
      textShadow: '0 1px 4px rgba(0,0,0,0.9)',
      margin: 0,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
    }}>
      <span style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '4px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {subclass.name}
      </span>
      <span style={{
        fontSize: '12px',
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
        filter: 'drop-shadow(0 0 2px rgba(255, 215, 0, 0.6)) drop-shadow(0 1px 2px rgba(0,0,0,0.8))',
        padding: '2px 6px',
        borderRadius: '3px',
        border: '1px solid rgba(255, 215, 0, 0.4)',
        boxShadow: '0 0 4px rgba(255, 215, 0, 0.3), inset 0 0 2px rgba(255, 255, 255, 0.1)',
        flexShrink: 0,
      }}>
        LvL {level}
      </span>
    </h3>
  );

  // Type tags (subclass type)
  const typeTagsContent = (
    <>
      <span style={{
        backgroundColor: `${cardColor}4D`,
        border: `1px solid ${cardColor}`,
        borderRadius: '4px',
        padding: '3px 8px',
        color: cardColor,
        whiteSpace: 'nowrap',
        fontSize: '11px',
      }}>
        {className}
      </span>
    </>
  );

  // Description content
  const descriptionContent = (
    <p style={{ 
      color: 'rgba(255, 255, 255, 0.9)', 
      lineHeight: '1.4',
      textAlign: 'center',
      margin: 0,
      fontSize: '12px',
      display: '-webkit-box',
      WebkitLineClamp: 3,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
    }}>
      {subclass.description}
    </p>
  );

  // Icon content for top left
  const topLeftContent = (
    <div style={{
      fontSize: '18px',
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))',
    }}>
      {subclass.icon}
    </div>
  );

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    }
  };

  // Get transition based on state
  const getCardTransition = () => {
    if (isRightClickZoomed) return 'zoom 0.3s ease-out, box-shadow 0.3s ease-out, opacity 0.3s ease-out, filter 0.3s ease-out';
    return 'all 0.3s ease-out';
  };

  // Scale factor for the card
  const cardScale = 0.585;

  return (
    <>
      {/* Wrapper div with scaled dimensions for proper layout */}
      <div
        style={{
          width: `calc(min(15.6vw, 600px) * ${cardScale})`,
          height: `calc(min(27vw, 1040px) * ${cardScale})`,
          position: 'relative',
          overflow: 'visible',
          flexShrink: 0,
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      >
        <div style={{
          transform: `scale(${cardScale})`,
          transformOrigin: 'top left',
          width: 'min(15.6vw, 600px)',
          height: 'min(27vw, 1040px)',
        }}>
          <CardStyle
            ref={cardRef}
            imageName={subclass.name}
            getLayerImage={getSubclassLayerImage}
            hasLayers={false}
            maxLayers={1}
            isActive={isActive || isRightClickZoomed}
            isHovering={isHovering}
            isMobile={isMobile}
            tilt={tilt}
            titleContent={titleContent}
            typeTagsContent={typeTagsContent}
            descriptionContent={descriptionContent}
            topLeftContent={topLeftContent}
            glowColor={`${cardColor}66`}
            borderColor={`${cardColor}80`}
            hoverBorderColor={cardColor}
            boxShadow={getBoxShadow()}
            descriptionHeight="30%"
            onClick={handleCardClick}
            style={{
              cursor: 'pointer',
              pointerEvents: 'auto',
              transform: getTiltTransform(),
              transition: getCardTransition(),
              backgroundImage: `linear-gradient(180deg, ${cardColor}33 0%, rgba(0, 0, 0, 0.9) 60%)`,
            }}
          />
        </div>
      </div>

      {/* Zoomed overlay card - rendered via portal */}
      {isRightClickZoomed && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 2147483647,
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}
          onContextMenu={handleContextMenu}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
        >
          <CardStyle
            ref={zoomedCardRef}
            imageName={subclass.name}
            getLayerImage={getSubclassLayerImage}
            hasLayers={false}
            maxLayers={1}
            isActive={true}
            isHovering={true}
            isMobile={false}
            tilt={tilt}
            titleContent={titleContent}
            typeTagsContent={typeTagsContent}
            descriptionContent={descriptionContent}
            topLeftContent={topLeftContent}
            cardWidth="min(20vw, 500px)"
            cardHeight="min(35vw, 870px)"
            glowColor={`${cardColor}66`}
            borderColor={`${cardColor}80`}
            hoverBorderColor={cardColor}
            boxShadow={`0 0 60px ${cardColor}, 0 30px 80px rgba(0,0,0,0.9)`}
            style={{
              backgroundImage: `linear-gradient(180deg, ${cardColor}33 0%, rgba(0, 0, 0, 0.9) 60%)`,
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 0.1s ease-out',
            }}
          />
        </div>,
        document.body
      )}
    </>
  );
});

SubclassCard.displayName = 'SubclassCard';

export default SubclassCard;
