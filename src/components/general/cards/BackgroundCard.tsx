'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import CardStyle from '@/components/ui/CardStyle';
import { BackgroundInfo } from '@/hooks/useBackgroundSelection';

// Get background image layer for CardStyle
export const getBackgroundLayerImage = (name: string, layerNum: number): string => {
  // Backgrounds use single card images, no layers
  const safeName = name.toLowerCase().replace(/\s+/g, '-');
  return `/images/cards/backgrounds/${safeName}-card.png`;
};

// Get background base image
export const getBackgroundBaseImage = (name: string): string => {
  const safeName = name.toLowerCase().replace(/\s+/g, '-');
  return `/images/cards/backgrounds/${safeName}-card.png`;
};

// Background emoji mapping for fallback display
export const getBackgroundEmoji = (name: string): string => {
  const emojiMap: Record<string, string> = {
    'Acolyte': '⛪',
    'Charlatan': '🎭',
    'Criminal': '🗡️',
    'Entertainer': '🎪',
    'Folk Hero': '🛡️',
    'Guild Artisan': '🔨',
    'Hermit': '🏔️',
    'Noble': '👑',
    'Outlander': '🏕️',
    'Sage': '📚',
    'Sailor': '⚓',
    'Soldier': '⚔️',
    'Urchin': '🐀',
  };
  return emojiMap[name] || '📜';
};

// Background color mapping
export const getBackgroundColor = (name: string): string => {
  const colorMap: Record<string, string> = {
    'Acolyte': '#9370db',
    'Charlatan': '#e879f9',
    'Criminal': '#ef4444',
    'Entertainer': '#f59e0b',
    'Folk Hero': '#22c55e',
    'Guild Artisan': '#f97316',
    'Hermit': '#6366f1',
    'Noble': '#eab308',
    'Outlander': '#84cc16',
    'Sage': '#3b82f6',
    'Sailor': '##06b6d4',
    'Soldier': '#dc2626',
    'Urchin': '#78716c',
  };
  return colorMap[name] || '#9370db';
};

export interface BackgroundCardProps {
  background: BackgroundInfo;
  isActive: boolean;
  isSelected: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
}

export default function BackgroundCard({ background, isActive, isSelected, onClick, style }: BackgroundCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const zoomedCardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  const primaryColor = getBackgroundColor(background.name);

  // Smooth tilt animation
  const animateTilt = useCallback(() => {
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
      currentTiltRef.current = { ...targetTiltRef.current };
      setTilt({ ...targetTiltRef.current });
      isAnimatingRef.current = false;
      animationFrameRef.current = null;
    }
  }, []);

  const startAnimation = useCallback(() => {
    if (!isAnimatingRef.current) {
      isAnimatingRef.current = true;
      animationFrameRef.current = requestAnimationFrame(animateTilt);
    }
  }, [animateTilt]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const ref = isRightClickZoomed ? zoomedCardRef.current : cardRef.current;
    if (!ref) return;
    const rect = ref.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    targetTiltRef.current = { x: y * -10, y: x * 10 };
    startAnimation();
  };

  const handleMouseEnter = () => setIsHovering(true);
  const handleMouseLeave = () => {
    setIsHovering(false);
    targetTiltRef.current = { x: 0, y: 0 };
    startAnimation();
  };

  const handleContextMenu = (e: React.MouseEvent) => e.preventDefault();
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2) {
      e.preventDefault();
      setIsRightClickZoomed(true);
    }
  };
  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 2) setIsRightClickZoomed(false);
  };

  useEffect(() => {
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (e.button === 2) setIsRightClickZoomed(false);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Card dimensions
  const cardWidth = 'min(15.6vw, 600px)';
  const cardHeight = 'min(27vw, 1040px)';

  // Zoomed card portal
  const zoomedCard = isRightClickZoomed && typeof document !== 'undefined' ? createPortal(
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99998,
        pointerEvents: 'none',
      }}
    >
      <CardStyle
        ref={zoomedCardRef}
        imageName={background.name}
        getLayerImage={getBackgroundLayerImage}
        getBaseImage={getBackgroundBaseImage}
        hasLayers={false}
        isActive={true}
        isHovering={true}
        tilt={tilt}
        cardWidth={cardWidth}
        cardHeight={cardHeight}
        borderColor={primaryColor}
        hoverBorderColor={primaryColor}
        glowColor={`${primaryColor}80`}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onContextMenu={handleContextMenu}
        style={{
          pointerEvents: 'auto',
          zoom: 1.5,
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
        titleContent={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>{getBackgroundEmoji(background.name)}</span>
            <span style={{ 
              color: '#fff', 
              fontSize: 'clamp(12px, 0.8vw, 16px)', 
              fontWeight: 'bold',
              textShadow: '0 2px 4px rgba(0,0,0,0.8)'
            }}>
              {background.name}
            </span>
          </div>
        }
        typeTagsContent={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', justifyContent: 'center' }}>
            {background.skillProficiencies.slice(0, 2).map(skill => (
              <span key={skill} style={{
                backgroundColor: 'rgba(59, 130, 246, 0.3)',
                color: '#60a5fa',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: 'clamp(8px, 0.5vw, 10px)',
                fontWeight: '600',
              }}>
                {skill}
              </span>
            ))}
          </div>
        }
        descriptionContent={
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '6px',
            height: '100%',
            overflow: 'hidden'
          }}>
            <p style={{
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: 'clamp(8px, 0.5vw, 11px)',
              lineHeight: '1.3',
              margin: 0,
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {background.description}
            </p>
            <div style={{
              backgroundColor: `${primaryColor}33`,
              borderRadius: '4px',
              padding: '4px 6px',
              marginTop: 'auto',
            }}>
              <span style={{
                color: primaryColor,
                fontSize: 'clamp(7px, 0.45vw, 9px)',
                fontWeight: '600',
              }}>
                ✦ {background.feature}
              </span>
            </div>
          </div>
        }
      />
    </div>,
    document.body
  ) : null;

  return (
    <>
    <div
      ref={cardRef}
      style={{ ...style, opacity: isRightClickZoomed ? 0.3 : 1 }}
      onClick={onClick}
      onContextMenu={handleContextMenu}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      <CardStyle
        imageName={background.name}
        getLayerImage={getBackgroundLayerImage}
        getBaseImage={getBackgroundBaseImage}
        hasLayers={false}
        isActive={isActive}
        isHovering={isHovering}
        tilt={tilt}
        borderColor={isSelected ? primaryColor : '#2a3439'}
        hoverBorderColor={primaryColor}
        glowColor={`${primaryColor}66`}
        boxShadow={isSelected ? `0 0 30px ${primaryColor}80, 0 10px 40px rgba(0,0,0,0.5)` : undefined}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        scale={0.65}
        style={{
          position: 'absolute',
          left: `calc(${cardWidth} * 0.65 / -2)`,
          top: `calc(${cardHeight} * 0.65 / -2)`,
        }}
        titleContent={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>{getBackgroundEmoji(background.name)}</span>
            <span style={{ 
              color: '#fff', 
              fontSize: 'clamp(12px, 0.8vw, 16px)', 
              fontWeight: 'bold',
              textShadow: '0 2px 4px rgba(0,0,0,0.8)'
            }}>
              {background.name}
            </span>
          </div>
        }
        typeTagsContent={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', justifyContent: 'center' }}>
            {background.skillProficiencies.slice(0, 2).map(skill => (
              <span key={skill} style={{
                backgroundColor: 'rgba(59, 130, 246, 0.3)',
                color: '#60a5fa',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: 'clamp(8px, 0.5vw, 10px)',
                fontWeight: '600',
              }}>
                {skill}
              </span>
            ))}
          </div>
        }
        descriptionContent={
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '6px',
            height: '100%',
            overflow: 'hidden'
          }}>
            <p style={{
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: 'clamp(8px, 0.5vw, 11px)',
              lineHeight: '1.3',
              margin: 0,
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {background.description}
            </p>
            <div style={{
              backgroundColor: `${primaryColor}33`,
              borderRadius: '4px',
              padding: '4px 6px',
              marginTop: 'auto',
            }}>
              <span style={{
                color: primaryColor,
                fontSize: 'clamp(7px, 0.45vw, 9px)',
                fontWeight: '600',
              }}>
                ✦ {background.feature}
              </span>
            </div>
          </div>
        }
        overlayContent={
          isSelected ? (
            <div style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              backgroundColor: primaryColor,
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 10px ${primaryColor}`,
            }}>
              <span style={{ color: '#fff', fontSize: '14px' }}>✓</span>
            </div>
          ) : null
        }
      />
    </div>
    {zoomedCard}
    </>
  );
}
