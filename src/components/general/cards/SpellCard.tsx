'use client';

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { getSpellLayerImage, getSpellBaseImage } from '@/lib/imageUtils';
import CardStyle from '@/components/ui/CardStyle';

// Auto-scaling text component that reduces font size to fit container
function AutoScalingText({ 
  text, 
  maxFontSize = 12, 
  minFontSize = 8,
  lineHeight = 1.4,
  style = {} 
}: { 
  text: string; 
  maxFontSize?: number; 
  minFontSize?: number;
  lineHeight?: number;
  style?: React.CSSProperties;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [fontSize, setFontSize] = useState(maxFontSize);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    if (!container || !textEl) return;

    // Reset to max size first
    let currentSize = maxFontSize;
    textEl.style.fontSize = `${currentSize}px`;
    
    // Binary search for optimal font size
    const containerHeight = container.clientHeight;
    
    while (currentSize > minFontSize && textEl.scrollHeight > containerHeight) {
      currentSize -= 0.5;
      textEl.style.fontSize = `${currentSize}px`;
    }
    
    setFontSize(currentSize);
  }, [text, maxFontSize, minFontSize]);

  return (
    <div 
      ref={containerRef} 
      style={{ 
        flex: 1, 
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <p
        ref={textRef}
        style={{
          color: 'rgba(255, 255, 255, 0.9)',
          lineHeight: lineHeight,
          textAlign: 'left',
          margin: 0,
          fontSize: `${fontSize}px`,
          ...style,
        }}
      >
        {text}
      </p>
    </div>
  );
}

interface SpellCardProps {
  name: string;
  level: number | string;
  school?: string;
  castingTime?: string;
  range?: string;
  duration?: string;
  components?: string;
  material?: string;  // Specific material required
  element?: string;  // Fire, Cold, Lightning, Acid, Poison, etc.
  ritual?: boolean;
  description?: string;
  imagePath?: string;
  locked?: boolean; // Whether the spell is locked (not available at current level)
  unlockLevel?: number; // Character level required to unlock
  damage?: string;
}

export default function SpellCard({
  name,
  level,
  school = 'Evocation',
  castingTime = '1 action',
  range = '60 feet',
  duration = 'Instantaneous',
  components = 'V, S',
  material,
  element,
  ritual = false,
  description = '',
  imagePath,
  locked = false,
  unlockLevel,
}: SpellCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const zoomedCardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isRightClickZoomed, setIsRightClickZoomed] = useState(false);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  const levelNum = typeof level === 'number' ? level : parseInt(level.toString().replace(/\D/g, '')) || 1;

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

  // Color based on spell school or level
  const getPrimaryColor = () => {
    const schoolName = school.toLowerCase();
    
    // Enchantment school gets pink-purple theme
    if (schoolName === 'enchantment') {
      return '#e879f9'; // pink-purple (fuchsia)
    }
    // Divination school gets yellow theme
    if (schoolName === 'divination') {
      return '#facc15'; // bright yellow
    }
    // Necromancy school gets white green theme
    if (schoolName === 'necromancy') {
      return '#86efac'; // slightly more green
    }
    // Conjuration school gets deep blue theme
    if (schoolName === 'conjuration') {
      return '#60a5fa'; // white blue
    }
    // Abjuration school gets white theme
    if (schoolName === 'abjuration') {
      return '#ffffff'; // white
    }
    
    // Otherwise use level-based colors
    if (levelNum >= 7) return '#f59e0b'; // amber/gold for high level
    if (levelNum >= 4) return '#ef4444'; // red for mid-high
    if (levelNum >= 2) return '#3b82f6'; // blue for mid
    return '#22c55e'; // green for low
  };

  const primaryColor = getPrimaryColor();

  // Get element color for damage type tags
  const getElementColor = (elementType: string) => {
    const elementName = elementType.toLowerCase();
    if (elementName === 'acid') return '#84cc16'; // yellow-green
    if (elementName === 'bludgeoning') return '#a3a3a3'; // gray
    if (elementName === 'cold') return '#bfdbfe'; // pale blue
    if (elementName === 'fire') return '#f97316'; // orange
    if (elementName === 'force') return '#ef4444'; // red (force should be red)
    if (elementName === 'lightning') return '#3b82f6'; // blue
    if (elementName === 'necrotic') return '#86efac'; // light green
    if (elementName === 'piercing') return '#fca5a5'; // light red
    if (elementName === 'poison') return '#22c55e'; // green
    if (elementName === 'psychic') return '#f97316'; // pink
    if (elementName === 'radiant') return '#fbbf24'; // gold
    if (elementName === 'slashing') return '#f87171'; // red
    if (elementName === 'thunder') return '#a855f7'; // purple
    return '#ef4444'; // default red
  };

  // Get action type display
  const getActionType = () => {
    const ct = castingTime.toLowerCase();
    if (ct.includes('bonus action') && ct.includes('action')) return '1 Action + Bonus Action Cast';
    if (ct.includes('bonus action')) return '1 Bonus Action Cast';
    if (ct.includes('reaction')) return '1 Reaction Cast';
    if (ct.includes('minute')) return castingTime + ' Cast';
    if (ct.includes('hour')) return castingTime + ' Cast';
    if (ct.includes('action')) return '1 Action Cast';
    return castingTime + ' Cast';
  };

  // Get action type color
  const getActionColor = () => {
    const ct = castingTime.toLowerCase();
    if (ct.includes('reaction')) return '#f59e0b'; // amber for reaction
    if (ct.includes('bonus action')) return '#22c55e'; // green for bonus action
    return '#3b82f6'; // blue for action
  };

  const actionColor = getActionColor();

  const isThemedCard = school.toLowerCase() === 'enchantment' || school.toLowerCase() === 'divination' || school.toLowerCase() === 'necromancy' || school.toLowerCase() === 'conjuration' || school.toLowerCase() === 'abjuration';

  // Title content for CardStyle
  const titleColor = element ? getElementColor(element) : '#fff';
  const titleContent = (
    <h3 style={{ 
      color: titleColor,
      fontSize: '20px',
      fontWeight: 'bold',
      textShadow: element 
        ? `0 0 10px ${titleColor}, 0 0 20px ${titleColor}80, 0 2px 8px rgba(0,0,0,0.9)` 
        : '0 2px 8px rgba(0,0,0,0.9)',
      margin: 0,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
    }}>
      <span>{name}</span>
      <span style={{
        fontSize: '14px',
        fontWeight: '600',
        color: primaryColor,
        textShadow: `0 0 8px ${primaryColor}`,
        padding: '2px 8px',
        borderRadius: '4px',
        border: `1px solid ${primaryColor}40`,
        boxShadow: `0 0 8px ${primaryColor}30`,
      }}>
        Level {levelNum}
      </span>
    </h3>
  );

  // Subtitle content (Action Type)
  const subtitleContent = (
    <span style={{
      fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))',
      fontWeight: '700',
      color: actionColor,
      textShadow: `0 0 6px ${actionColor}`,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    }}>
      {getActionType()}
    </span>
  );

  // Type tags content (School + Element + Ritual)
  const typeTagsContent = (
    <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{
        backgroundColor: `${primaryColor}30`,
        border: `1px solid ${primaryColor}60`,
        borderRadius: '3px',
        padding: '1px 5px',
        color: primaryColor,
        whiteSpace: 'nowrap',
      }}>
        {school}
      </span>
      {element && (
        <span style={{
          backgroundColor: `${getElementColor(element)}30`,
          border: `1px solid ${getElementColor(element)}60`,
          borderRadius: '3px',
          padding: '1px 5px',
          color: getElementColor(element),
          whiteSpace: 'nowrap',
        }}>
          {element}
        </span>
      )}
      {/* Damage tag (if present) */}
      {typeof (damage) !== 'undefined' && damage && (
        <span style={{
          backgroundColor: `${element ? getElementColor(element) : '#ef4444'}30`,
          border: `1px solid ${element ? getElementColor(element) : '#ef4444'}60`,
          borderRadius: '3px',
          padding: '1px 5px',
          color: element ? getElementColor(element) : '#ef4444',
          whiteSpace: 'nowrap',
        }}>
          {damage}
        </span>
      )}
      {ritual && (
        <span style={{
          backgroundColor: 'rgba(168, 85, 247, 0.3)',
          border: '1px solid rgba(168, 85, 247, 0.6)',
          borderRadius: '3px',
          padding: '1px 5px',
          color: '#a855f7',
          whiteSpace: 'nowrap',
        }}>
          Ritual
        </span>
      )}
    </div>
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
          <AutoScalingText 
            text={description} 
            maxFontSize={12} 
            minFontSize={7}
            lineHeight={1.4}
          />
        )}

        {/* Material Row (if material component required) */}
        {material && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: '6px',
          }}>
            <span style={{
              fontSize: 'var(--stats-font-size, clamp(6px, 0.5vw, 10px))',
              fontWeight: '500',
              color: '#f59e0b',
              textAlign: 'center',
              fontStyle: 'italic',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {material}
            </span>
          </div>
        )}

        {/* Duration Row */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginTop: '6px',
          paddingTop: '6px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))', fontWeight: '600' }}>
            <span style={{ color: primaryColor, textShadow: `0 0 6px ${primaryColor}80` }}>{duration}</span>
            <span style={{ color: 'rgba(255, 255, 255, 0.7)', textTransform: 'uppercase' }}>DUR</span>
          </span>
        </div>
      </div>

      {/* Components and Range Row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '6px',
        flexShrink: 0,
      }}>
        {/* Components (V, S, M) on bottom left */}
        <span style={{
          fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))',
          fontWeight: '700',
          color: '#f59e0b',
          textShadow: '0 0 6px #f59e0b',
        }}>
          {components}
        </span>
        {/* Range on bottom right */}
        <span style={{
          fontSize: 'var(--stats-font-size, clamp(7px, 0.55vw, 11px))',
          fontWeight: '700',
          color: '#22c55e',
          textShadow: '0 0 6px #22c55e',
        }}>
          {range}
        </span>
      </div>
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
        getLayerImage={getSpellLayerImage}
        getBaseImage={getSpellBaseImage}
        hasLayers={true}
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
        {...(isThemedCard && { hoverBorderColor: primaryColor })}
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
      <div style={{ position: 'relative' }}>
        <CardStyle
          ref={cardRef}
          imageName={name}
          getLayerImage={getSpellLayerImage}
          getBaseImage={getSpellBaseImage}
          hasLayers={isHovering || isRightClickZoomed}
          maxLayers={3}
          isActive={isHovering || isRightClickZoomed}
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
          {...(isThemedCard && { hoverBorderColor: primaryColor })}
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
            opacity: isRightClickZoomed ? 0.3 : locked ? 0.4 : 1,
            filter: locked ? 'grayscale(100%)' : 'none',
            zIndex: isHovering ? 10 : 1,
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        />
        {locked && unlockLevel && (
          <div style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            pointerEvents: 'none',
          }}>
            <span style={{
              fontSize: 'clamp(10px, 0.7vw, 14px)',
              fontWeight: '700',
              color: '#f59e0b',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              whiteSpace: 'nowrap',
            }}>
              Unlocks at Level {unlockLevel}
            </span>
          </div>
        )}
      </div>
      {zoomedCard}
    </>
  );
}
