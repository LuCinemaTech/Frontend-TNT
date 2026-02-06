'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getPassiveLayerImage, getPassiveBaseImage } from '@/lib/imageUtils';
import CardStyle from '@/components/ui/CardStyle';

interface PassiveCardProps {
  name: string;
  type: string;
  source?: string;
  description?: string;
  duration?: string;
  effect?: string;
  damageType?: string;
  range?: string;
  bonus?: string;
  skill?: string;
  uses?: string;
}

export default function PassiveCard({
  name,
  type,
  source = 'Racial',
  description = '',
  duration,
  effect,
  damageType,
  range,
  bonus,
  skill,
  uses,
}: PassiveCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const zoomedCardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  
  // Always pass true - CardStyle auto-detects if layers exist via preload cache
  const hasLayers = true;

  // Get color based on type
  const getTypeColor = () => {
    switch (type.toLowerCase()) {
      case 'resistance': return '#ef4444'; // red
      case 'sense': return '#a855f7'; // purple
      case 'skill': return '#3b82f6'; // blue
      case 'combat': return '#f97316'; // orange
      case 'magic': return '#8b5cf6'; // violet
      case 'saving throw': return '#22c55e'; // green
      case 'spellcasting': return '#c084fc'; // light purple
      default: return '#ff6b35'; // default orange
    }
  };

  const primaryColor = getTypeColor();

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

  // Action color for passive
  const actionColor = '#a855f7'; // purple for passive

  // Title content for CardStyle
  const titleContent = (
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
      <span>{name}</span>
      <span style={{
        fontSize: '12px',
        fontWeight: '600',
        color: primaryColor,
        textShadow: `0 0 8px ${primaryColor}`,
        padding: '2px 8px',
        borderRadius: '4px',
        border: `1px solid ${primaryColor}40`,
        boxShadow: `0 0 8px ${primaryColor}30`,
        textTransform: 'capitalize',
      }}>
        {type}
      </span>
    </h3>
  );

  // Subtitle content (Passive indicator)
  const subtitleContent = (
    <span style={{
      fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))',
      fontWeight: '700',
      color: actionColor,
      textShadow: `0 0 6px ${actionColor}`,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    }}>
      Passive
    </span>
  );

  // Build stats array for display
  const stats = [];
  if (effect) stats.push({ label: 'Effect', value: effect, color: primaryColor });
  if (damageType) {
    // For resistances, show "Fire Resistance" instead of "Fire DAMAGE"
    const damageLabel = type.toLowerCase() === 'resistance' ? 'Resistance' : 'Damage';
    stats.push({ label: damageLabel, value: damageType, color: '#ef4444' });
  }
  if (range) stats.push({ label: 'Range', value: range, color: '#22c55e' });
  if (bonus) stats.push({ label: 'Bonus', value: bonus, color: '#3b82f6' });
  if (skill) stats.push({ label: 'Skill', value: skill, color: '#a855f7' });
  if (duration) stats.push({ label: 'Duration', value: duration, color: '#f59e0b' });
  if (uses) stats.push({ label: 'Uses', value: uses, color: '#ec4899' });

  // Type tags content (Source)
  const typeTagsContent = (
    <span style={{
      backgroundColor: `${primaryColor}30`,
      border: `1px solid ${primaryColor}60`,
      borderRadius: '3px',
      padding: '1px 5px',
      color: primaryColor,
      whiteSpace: 'nowrap',
    }}>
      {source}
    </span>
  );

  // Description content for CardStyle
  const descriptionContent = (
    <>
      {/* Inner Description Box */}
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
        {description && (
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            lineHeight: '1.4',
            textAlign: 'left',
            margin: 0,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {description}
          </p>
        )}

        {/* Stats Row */}
        {stats.length > 0 && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '6px',
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}>
            {stats.slice(0, 3).map((stat, idx) => (
              <span key={idx} style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))', fontWeight: '600' }}>
                <span style={{ color: stat.color, textShadow: `0 0 6px ${stat.color}80` }}>{stat.value}</span>
                <span style={{ color: 'rgba(255, 255, 255, 0.7)', textTransform: 'uppercase' }}>{stat.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Stats Row */}
      {stats.length > 3 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          marginTop: '6px',
          flexShrink: 0,
        }}>
          {stats.slice(3).map((stat, idx) => (
            <span key={idx} style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))', fontWeight: '600' }}>
              <span style={{ color: stat.color, textShadow: `0 0 6px ${stat.color}80` }}>{stat.value}</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.7)', textTransform: 'uppercase' }}>{stat.label}</span>
            </span>
          ))}
        </div>
      )}
    </>
  );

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
        imageName={name}
        getLayerImage={getPassiveLayerImage}
        getBaseImage={getPassiveBaseImage}
        hasLayers={hasLayers}
        maxLayers={3}
        isActive={true}
        isHovering={true}
        tilt={tilt}
        titleContent={titleContent}
        subtitleContent={subtitleContent}
        descriptionContent={descriptionContent}
        typeTagsContent={typeTagsContent}
        cardWidth={cardWidth}
        cardHeight={cardHeight}
        glowColor={`${primaryColor}80`}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onContextMenu={handleContextMenu}
        style={{
          pointerEvents: 'auto',
          zoom: 1.5,
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      />
    </div>,
    document.body
  ) : null;

  return (
    <>
      <CardStyle
        ref={cardRef}
        imageName={name}
        getLayerImage={getPassiveLayerImage}
        getBaseImage={getPassiveBaseImage}
        hasLayers={hasLayers}
        maxLayers={3}
        isActive={true}
        isHovering={isHovering}
        tilt={tilt}
        titleContent={titleContent}
        subtitleContent={subtitleContent}
        descriptionContent={descriptionContent}
        typeTagsContent={typeTagsContent}
        cardWidth={cardWidth}
        cardHeight={cardHeight}
        glowColor={`${primaryColor}40`}
        hoverShimmerColor={`${primaryColor}20`}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        style={{
          position: 'absolute',
          left: `calc(${cardWidth} / -2)`,
          top: `calc(${cardHeight} / -2)`,
          cursor: 'pointer',
          opacity: isRightClickZoomed ? 0.3 : 1,
          zIndex: isHovering ? 10 : 1,
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      />
      {zoomedCard}
    </>
  );
}
