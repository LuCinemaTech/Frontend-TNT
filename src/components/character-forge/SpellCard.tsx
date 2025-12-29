'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getSpellLayerImage } from '@/lib/imageUtils';

interface SpellCardProps {
  name: string;
  level: number | string;
  school?: string;
  castingTime?: string;
  range?: string;
  duration?: string;
  description?: string;
  imagePath?: string;
}

export default function SpellCard({
  name,
  level,
  school = 'Evocation',
  castingTime = '1 action',
  range = '60 feet',
  duration = 'Instantaneous',
  description = '',
  imagePath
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

  const primaryColor = '#ff6b35';

  const getLightReflection = () => {
    const lightX = 50 - (tilt.y * 2);
    const lightY = 50 - (tilt.x * 2);
    return `radial-gradient(ellipse at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)`;
  };

  const reflectionOpacity = 1;

  const getFloatingTitleEffect = () => {
    const liftHeight = 22;
    const moveStrength = 0.08;
    const offsetX = -tilt.y * moveStrength;
    const offsetY = tilt.x * moveStrength;
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      boxShadow: `0 ${liftHeight}px ${liftHeight + 6}px rgba(0, 0, 0, 0.7)`,
    };
  };

  const getFloatingDescriptionEffect = () => {
    const liftHeight = 20;
    const moveStrength = 0.08;
    const offsetX = -tilt.y * moveStrength;
    const offsetY = tilt.x * moveStrength;
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.7}deg) rotateY(${-tilt.y * 0.7}deg)`,
      boxShadow: `0 ${liftHeight}px ${liftHeight + 5}px rgba(0, 0, 0, 0.7)`,
    };
  };

  const getHoloShimmer = () => {
    const shimmerX = 50 + (tilt.y * 5);
    return `linear-gradient(${135 + tilt.y * 3}deg, transparent ${shimmerX - 30}%, rgba(255, 100, 100, 0.08) ${shimmerX - 20}%, rgba(255, 200, 100, 0.1) ${shimmerX - 10}%, rgba(200, 255, 150, 0.1) ${shimmerX}%, rgba(100, 200, 255, 0.1) ${shimmerX + 10}%, rgba(150, 100, 255, 0.08) ${shimmerX + 20}%, transparent ${shimmerX + 30}%)`;
  };

  // Floating effect for the character layer image - moves opposite to tilt for parallax
  const getFloatingLayerEffect = () => {
    const liftHeight = 15;
    const parallaxStrength = 0.3;
    
    const offsetX = -tilt.y * parallaxStrength;
    const offsetY = tilt.x * parallaxStrength;
    
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.5}deg) rotateY(${-tilt.y * 0.5}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 8}px rgba(0, 0, 0, 0.7))`,
    };
  };

  // Floating effect for layer3 - even higher above layer2
  const getFloatingLayer3Effect = () => {
    const liftHeight = 25;
    const parallaxStrength = 0.5;
    
    const offsetX = -tilt.y * parallaxStrength;
    const offsetY = tilt.x * parallaxStrength;
    
    return {
      transform: `translateZ(${liftHeight}px) translateX(${offsetX}px) translateY(${offsetY}px) rotateX(${-tilt.x * 0.4}deg) rotateY(${-tilt.y * 0.4}deg)`,
      filter: `drop-shadow(0 ${liftHeight}px ${liftHeight + 10}px rgba(0, 0, 0, 0.7))`,
    };
  };

  const renderCardContent = () => (
    <>
      {/* Layer 0 - Background/Base Image */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
        <img 
          src={getSpellLayerImage(name, 0)}
          alt={name}
          draggable={false}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', pointerEvents: 'none', userSelect: 'none' }}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
      </div>

      {/* Holographic shimmer - on layer0 only */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: getHoloShimmer(),
        pointerEvents: 'none', zIndex: 1,
        opacity: reflectionOpacity,
        transition: 'background 0.1s ease-out',
        mixBlendMode: 'screen',
      }} />

      {/* Floating Layer 1 - above shimmer */}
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
        ...getFloatingLayerEffect(),
      }}>
        <img 
          src={getSpellLayerImage(name, 1)}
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
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        {/* Plasma screen contrast effect */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          pointerEvents: 'none',
          zIndex: 1,
          filter: `contrast(${Math.max(0.3, 1 - 0.0015 * (tilt.x * tilt.x + tilt.y * tilt.y))})`,
          transition: 'filter 0.35s ease',
          mixBlendMode: 'normal',
        }} />
        {/* Subtle reflection overlay */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: `radial-gradient(ellipse at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.02) 0%, transparent 60%)`,
          pointerEvents: 'none',
          transition: 'background 0.1s ease-out',
        }} />
      </div>

      {/* Floating Layer 2 - above layer 1 */}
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
        ...getFloatingLayerEffect(),
      }}>
        <img 
          src={getSpellLayerImage(name, 2)}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            filter: `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x < 0 ? tilt.x * tilt.x : 0) + (tilt.y < 0 ? tilt.y * tilt.y : 0)))})`,
            transition: 'filter 0.35s ease',
          }}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        {/* Plasma screen contrast effect */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          pointerEvents: 'none',
          zIndex: 1,
          filter: `contrast(${Math.max(0.3, 1 - 0.0015 * (tilt.x * tilt.x + tilt.y * tilt.y))})`,
          transition: 'filter 0.12s cubic-bezier(.4,1.6,.6,1)',
          mixBlendMode: 'normal',
        }} />
        {/* Subtle reflection overlay */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: `radial-gradient(ellipse at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.025) 0%, transparent 55%)`,
          pointerEvents: 'none',
          transition: 'background 0.1s ease-out',
        }} />
      </div>

      {/* Floating Layer 3 - highest layer */}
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
        ...getFloatingLayer3Effect(),
      }}>
        <img 
          src={getSpellLayerImage(name, 3)}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            pointerEvents: 'none',
            userSelect: 'none',
            filter: `brightness(${Math.max(0.05, 1 - 0.003 * ((tilt.x > 0 ? tilt.x * tilt.x : 0) + (tilt.y > 0 ? tilt.y * tilt.y : 0)))})`,
            transition: 'filter 0.35s ease',
          }}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        {/* Plasma screen contrast effect */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          pointerEvents: 'none',
          zIndex: 1,
          filter: `contrast(${Math.max(0.3, 1 - 0.0015 * (tilt.x * tilt.x + tilt.y * tilt.y))})`,
          transition: 'filter 0.12s cubic-bezier(.4,1.6,.6,1)',
          mixBlendMode: 'normal',
        }} />
        {/* Subtle reflection overlay */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: `radial-gradient(ellipse at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.03) 0%, transparent 50%)`,
          pointerEvents: 'none',
          transition: 'background 0.1s ease-out',
        }} />
      </div>

      {/* Light reflection */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: getLightReflection(),
        opacity: reflectionOpacity,
        transition: 'opacity 0.4s ease-out, background 0.1s ease-out',
        pointerEvents: 'none', zIndex: 5,
      }} />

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
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: getLightReflection(),
          opacity: reflectionOpacity,
          transition: 'opacity 0.4s ease-out',
          pointerEvents: 'none', borderRadius: '4%',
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
          <span>{name}</span>
          <span style={{
            fontSize: '14px',
            fontWeight: '600',
            color: 'transparent',
            background: `linear-gradient(135deg, #ffd700 0%, #fff 20%, #ffd700 40%, #f0a500 60%, #fff 80%, #ffd700 100%)`,
            backgroundSize: '200% 200%',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: 'none',
            filter: 'drop-shadow(0 0 4px rgba(255, 215, 0, 0.6)) drop-shadow(0 2px 4px rgba(0,0,0,0.8))',
            padding: '1% 3%',
            borderRadius: '4px',
            border: '1px solid rgba(255, 215, 0, 0.4)',
            boxShadow: '0 0 8px rgba(255, 215, 0, 0.3), inset 0 0 4px rgba(255, 255, 255, 0.1)',
          }}>
            LvL {levelNum}
          </span>
        </h3>
      </div>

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
        containerType: 'inline-size',
        ...getFloatingDescriptionEffect(),
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: getLightReflection(),
          opacity: reflectionOpacity,
          transition: 'opacity 0.4s ease-out',
          pointerEvents: 'none', borderRadius: '4%',
        }} />

        {/* School Tag Row */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '4px',
          justifyContent: 'center',
          marginBottom: '6px',
          flexShrink: 0,
          position: 'relative',
        }}>
          <span style={{
            backgroundColor: `${primaryColor}30`,
            border: `1px solid ${primaryColor}60`,
            borderRadius: '3px',
            padding: '1px 5px',
            fontSize: '8px',
            color: primaryColor,
            whiteSpace: 'nowrap',
          }}>
            {school}
          </span>
        </div>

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
              fontSize: '9px',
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

          {/* Cast & Duration Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '9px', fontWeight: '600' }}>
              <span style={{ color: primaryColor, textShadow: `0 0 6px ${primaryColor}80` }}>{castingTime}</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '8px', textTransform: 'uppercase' }}>CAST</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '9px', fontWeight: '600' }}>
              <span style={{ color: primaryColor, textShadow: `0 0 6px ${primaryColor}80` }}>{duration}</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '8px', textTransform: 'uppercase' }}>DUR</span>
            </span>
          </div>
        </div>

        {/* Range Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          marginTop: '6px',
          flexShrink: 0,
        }}>
          <span style={{
            fontSize: '9px',
            fontWeight: '700',
            color: '#22c55e',
            textShadow: '0 0 6px #22c55e',
          }}>
            {range}
          </span>
        </div>
      </div>
    </>
  );

  // Use same card dimensions as RaceCard for zoomed view
  const zoomedCardWidth = 'min(15.6vw, 600px)';
  const zoomedCardHeight = 'min(27vw, 1040px)';

  const zoomedCard = isRightClickZoomed && typeof document !== 'undefined' ? createPortal(
    <div
      ref={zoomedCardRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
      style={{
        position: 'fixed', top: '50%', left: '50%',
        width: zoomedCardWidth,
        height: zoomedCardHeight,
        borderRadius: '12px',
        backgroundColor: 'rgb(20, 20, 25)',
        border: `3px solid ${primaryColor}`,
        boxShadow: `0 0 60px ${primaryColor}80, 0 25px 80px rgba(0, 0, 0, 0.9)`,
        overflow: 'hidden', cursor: 'pointer',
        transform: `translate(-50%, -50%) perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transformStyle: 'preserve-3d',
        zIndex: 99999,
        zoom: 1.5,
        containerType: 'inline-size',
      }}
    >
      {renderCardContent()}
    </div>,
    document.body
  ) : null;

  // Use same card dimensions as RaceCard
  const cardWidth = 'min(15.6vw, 600px)';
  const cardHeight = 'min(27vw, 1040px)';

  return (
    <>
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        style={{
          position: 'absolute',
          left: 'calc(min(15.6vw, 600px) / -2)',
          top: 'calc(min(27vw, 1040px) / -2)',
          width: cardWidth,
          height: cardHeight,
          borderRadius: '12px',
          backgroundColor: 'rgb(20, 20, 25)',
          border: `${isHovering ? '3px' : '2px'} solid ${isHovering ? primaryColor : 'rgba(255,255,255,0.1)'}`,
          boxShadow: isHovering ? `0 0 40px ${primaryColor}40, 0 20px 60px rgba(0,0,0,0.8)` : '0 10px 40px rgba(0,0,0,0.6)',
          overflow: 'hidden',
          cursor: 'pointer',
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: 'preserve-3d',
          transition: 'box-shadow 0.3s ease-out, border-color 0.3s ease, border-width 0.3s ease',
          zIndex: isHovering ? 10 : 1,
          opacity: isRightClickZoomed ? 0.3 : 1,
          containerType: 'inline-size',
        }}
      >
        {renderCardContent()}
      </div>
      {zoomedCard}
    </>
  );
}
