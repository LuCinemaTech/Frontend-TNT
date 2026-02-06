'use client';

import React from 'react';
import { BackgroundInfo } from '@/hooks/useBackgroundSelection';

// Background emoji mapping
const getBackgroundEmoji = (name: string): string => {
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

interface BackgroundSelectionSectionProps {
  backgrounds: BackgroundInfo[];
  backgroundPosition: number;
  isBackgroundDragging: boolean;
  selectedBackground: string | null;
  onDragStart: (e: React.MouseEvent | React.TouchEvent) => void;
  onDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  onDragEnd: () => void;
  setBackgroundPosition: (value: number | ((prev: number) => number)) => void;
  setSelectedBackground: (background: string | null) => void;
}

export function BackgroundSelectionSection({
  backgrounds,
  backgroundPosition,
  isBackgroundDragging,
  selectedBackground,
  onDragStart,
  onDragMove,
  onDragEnd,
  setBackgroundPosition,
  setSelectedBackground,
}: BackgroundSelectionSectionProps) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <h3 style={{ color: '#fff', margin: '0 0 24px 0', fontSize: '20px', textAlign: 'center' }}>
        Choose Your Background
      </h3>
      
      {/* Background Cards Carousel */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '70%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'visible',
        }}
        onMouseDown={onDragStart}
        onMouseMove={onDragMove}
        onMouseUp={onDragEnd}
        onMouseLeave={onDragEnd}
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY > 0 ? 1 : -1;
          setBackgroundPosition(prev => prev + delta);
        }}
      >
        {backgrounds.map((bg, index) => {
          const offset = index - backgroundPosition;
          const totalBg = backgrounds.length;
          const normalizedOffset = ((offset % totalBg) + totalBg + totalBg / 2) % totalBg - totalBg / 2;
          const isCenter = Math.abs(normalizedOffset) < 0.5;
          const scale = isCenter ? 1 : Math.max(0.6, 1 - Math.abs(normalizedOffset) * 0.15);
          const translateX = normalizedOffset * 280;
          const zIndex = 100 - Math.abs(Math.round(normalizedOffset));
          const opacity = Math.max(0, 1 - Math.abs(normalizedOffset) * 0.3);
          const blur = isCenter ? 0 : Math.min(3, Math.abs(normalizedOffset) * 1.5);
          
          if (Math.abs(normalizedOffset) > 4) return null;
          
          return (
            <div
              key={bg.name}
              onClick={() => {
                if (isCenter) {
                  setSelectedBackground(bg.name);
                } else {
                  setBackgroundPosition(index);
                }
              }}
              style={{
                position: 'absolute',
                width: '260px',
                height: '360px',
                backgroundColor: selectedBackground === bg.name ? 'rgba(147, 112, 219, 0.3)' : 'rgba(0, 0, 0, 0.85)',
                borderRadius: '16px',
                border: selectedBackground === bg.name 
                  ? '3px solid #9370db' 
                  : isCenter 
                    ? '2px solid rgba(147, 112, 219, 0.6)' 
                    : '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: selectedBackground === bg.name 
                  ? '0 0 30px rgba(147, 112, 219, 0.5), 0 10px 40px rgba(0,0,0,0.5)'
                  : '0 10px 40px rgba(0,0,0,0.5)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                transform: `translateX(${translateX}px) scale(${scale})`,
                zIndex,
                opacity,
                filter: `blur(${blur}px)`,
                transition: isBackgroundDragging ? 'none' : 'all 0.3s ease-out',
                cursor: 'pointer',
                overflow: 'hidden',
              }}
            >
              {/* Background Icon/Image Area */}
              <div style={{
                width: '100%',
                height: '80px',
                backgroundColor: 'rgba(147, 112, 219, 0.2)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '12px',
              }}>
                <span style={{ fontSize: '40px' }}>
                  {getBackgroundEmoji(bg.name)}
                </span>
              </div>
              
              {/* Background Name */}
              <h4 style={{
                color: '#fff',
                fontSize: '18px',
                fontWeight: 'bold',
                margin: '0 0 8px 0',
                textAlign: 'center',
              }}>
                {bg.name}
              </h4>
              
              {/* Description */}
              <p style={{
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '12px',
                lineHeight: '1.4',
                margin: '0 0 12px 0',
                flex: 1,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
              }}>
                {bg.description}
              </p>
              
              {/* Skills */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '4px',
                marginBottom: '8px',
              }}>
                {bg.skillProficiencies.map(skill => (
                  <span key={skill} style={{
                    backgroundColor: 'rgba(59, 130, 246, 0.3)',
                    color: '#60a5fa',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: '600',
                  }}>
                    {skill}
                  </span>
                ))}
              </div>
              
              {/* Feature */}
              <div style={{
                backgroundColor: 'rgba(147, 112, 219, 0.2)',
                borderRadius: '6px',
                padding: '8px',
              }}>
                <span style={{
                  color: '#9370db',
                  fontSize: '11px',
                  fontWeight: '600',
                }}>
                  {bg.feature}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Selected Background Info */}
      {selectedBackground && (
        <div style={{
          marginTop: '20px',
          padding: '16px 24px',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          borderRadius: '12px',
          border: '1px solid rgba(147, 112, 219, 0.4)',
          maxWidth: '600px',
          textAlign: 'center',
        }}>
          <p style={{ color: '#9370db', fontSize: '14px', margin: 0 }}>
            ✓ {selectedBackground} selected - Click the class card to continue
          </p>
        </div>
      )}
    </div>
  );
}

export default BackgroundSelectionSection;
