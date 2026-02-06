'use client';

import React from 'react';
import { BackgroundInfo } from '@/hooks/useBackgroundSelection';
import BackgroundCard, { getBackgroundColor, getBackgroundEmoji } from '@/components/general/cards/BackgroundCard';
import { useWindowWidth } from '@/hooks/useWindowWidth';

interface BackgroundSelectionProps {
  backgrounds: BackgroundInfo[];
  backgroundPosition: number;
  isBackgroundDragging: boolean;
  selectedBackground: string | null;
  onDragStart: (e: React.MouseEvent | React.TouchEvent) => void;
  onDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  onDragEnd: () => void;
  setBackgroundPosition: (value: number | ((prev: number) => number)) => void;
  setSelectedBackground: (background: string | null) => void;
  onConfirm?: () => void;
}

export function BackgroundSelection({
  backgrounds,
  backgroundPosition,
  isBackgroundDragging,
  selectedBackground,
  onDragStart,
  onDragMove,
  onDragEnd,
  setBackgroundPosition,
  setSelectedBackground,
  onConfirm,
}: BackgroundSelectionProps) {
  const { windowWidth } = useWindowWidth();
  const is1080p = windowWidth < 2000;
  
  // Calculate active background
  const totalBackgrounds = backgrounds.length;
  const activeBackgroundIndex = totalBackgrounds > 0 
    ? ((Math.round(backgroundPosition) % totalBackgrounds) + totalBackgrounds) % totalBackgrounds 
    : 0;
  const activeBackground = backgrounds[activeBackgroundIndex] || null;

  // The centered background is always ready to confirm
  const canConfirm = activeBackground !== null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        gap: '16px',
      }}
    >
      {/* Background Carousel Section - Top Box */}
      <div
        style={{
          height: '55%',
          minHeight: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: '16px',
          border: '1px solid rgba(147, 112, 219, 0.3)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Carousel Container */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            cursor: 'grab',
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
          {/* Full-size flex container for centering */}
          <div style={{ 
            position: 'absolute',
            inset: 0,
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            overflow: 'visible',
          }}>
            {/* Zero-size centering point */}
            <div style={{ position: 'relative', width: 0, height: 0, overflow: 'visible' }}>
              {backgrounds.map((bg, index) => {
                const offset = index - backgroundPosition;
                const normalizedOffset = ((offset % totalBackgrounds) + totalBackgrounds + totalBackgrounds / 2) % totalBackgrounds - totalBackgrounds / 2;
                const isCenter = Math.abs(normalizedOffset) < 0.5;
                const scale = isCenter ? 1 : Math.max(0.7, 1 - Math.abs(normalizedOffset) * 0.12);
                const translateX = normalizedOffset * (is1080p ? 200 : 260);
                const zIndex = 100 - Math.abs(Math.round(normalizedOffset));
                const opacity = Math.max(0, 1 - Math.abs(normalizedOffset) * 0.25);
                const blur = isCenter ? 0 : Math.min(3, Math.abs(normalizedOffset) * 1.5);
                
                if (Math.abs(normalizedOffset) > 4) return null;
                
                return (
                  <div
                    key={bg.name}
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      transform: `translateX(${translateX}px) scale(${scale})`,
                      zIndex,
                      opacity,
                      filter: `blur(${blur}px)`,
                      transition: isBackgroundDragging ? 'none' : 'all 0.3s ease-out',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      if (isCenter) {
                        setSelectedBackground(bg.name);
                      } else {
                        setBackgroundPosition(index);
                      }
                    }}
                  >
                    <BackgroundCard
                      background={bg}
                      isActive={isCenter}
                      isSelected={selectedBackground === bg.name}
                      onClick={() => {}}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Select Background Button */}
        <button
          onClick={() => {
            if (activeBackground) {
              setSelectedBackground(activeBackground.name);
              onConfirm?.();
            }
          }}
          disabled={!canConfirm}
          style={{
            marginTop: '16px',
            padding: '12px 32px',
            backgroundColor: canConfirm ? 'rgba(147, 112, 219, 0.3)' : 'rgba(100, 100, 100, 0.2)',
            border: `2px solid ${canConfirm ? '#9370db' : '#555'}`,
            borderRadius: '8px',
            color: canConfirm ? '#fff' : '#888',
            fontSize: '14px',
            fontWeight: '600',
            cursor: canConfirm ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s ease',
            alignSelf: 'center',
            opacity: canConfirm ? 1 : 0.6,
          }}
          onMouseEnter={(e) => {
            if (canConfirm) {
              e.currentTarget.style.backgroundColor = 'rgba(147, 112, 219, 0.5)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(147, 112, 219, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            if (canConfirm) {
              e.currentTarget.style.backgroundColor = 'rgba(147, 112, 219, 0.3)';
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
        >
          Select Background
        </button>
      </div>

      {/* Background Info Section - Bottom Box */}
      <div
        style={{
          height: '45%',
          minHeight: 0,
          display: 'flex',
          gap: '16px',
        }}
      >
        {/* Left Panel - Background Details */}
        <div
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: '16px',
            border: `1px solid ${activeBackground ? getBackgroundColor(activeBackground.name) + '4D' : 'rgba(147, 112, 219, 0.3)'}`,
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
          }}
        >
        {activeBackground ? (
          <>
            {/* Header */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              marginBottom: '12px',
              paddingBottom: '10px',
              borderBottom: `1px solid ${getBackgroundColor(activeBackground.name)}33`,
              flexShrink: 0,
            }}>
              <span style={{ fontSize: is1080p ? '28px' : '32px' }}>{getBackgroundEmoji(activeBackground.name)}</span>
              <div style={{ flex: 1 }}>
                <h3 style={{ 
                  color: '#fff', 
                  margin: 0, 
                  fontSize: is1080p ? '18px' : '22px',
                  fontWeight: 'bold',
                }}>
                  {activeBackground.name}
                </h3>
                <p style={{ 
                  color: 'rgba(255, 255, 255, 0.7)', 
                  margin: '4px 0 0 0', 
                  fontSize: is1080p ? '13px' : '14px',
                  lineHeight: '1.4',
                }}>
                  {activeBackground.description}
                </p>
              </div>
            </div>

            {/* YOU GAIN Section */}
            <div style={{
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
              borderRadius: '8px',
              padding: '12px',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              marginBottom: '10px',
              flexShrink: 0,
            }}>
              <h4 style={{ 
                color: '#22c55e', 
                margin: '0 0 12px 0', 
                fontSize: is1080p ? '14px' : '16px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                <span>✦</span> You Gain
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {/* Skill Proficiencies */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <span style={{ 
                    color: '#60a5fa', 
                    fontSize: is1080p ? '13px' : '14px',
                    fontWeight: '600',
                    minWidth: is1080p ? '130px' : '150px',
                    flexShrink: 0,
                  }}>
                    Skill Proficiency:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {activeBackground.skillProficiencies.map(skill => (
                      <span key={skill} style={{
                        backgroundColor: 'rgba(59, 130, 246, 0.3)',
                        color: '#93c5fd',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontSize: is1080p ? '12px' : '13px',
                        fontWeight: '500',
                      }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tool Proficiencies */}
                {activeBackground.toolProficiencies && activeBackground.toolProficiencies.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{ 
                      color: '#c4b5fd', 
                      fontSize: is1080p ? '13px' : '14px',
                      fontWeight: '600',
                      minWidth: is1080p ? '130px' : '150px',
                      flexShrink: 0,
                    }}>
                      Tool Proficiency:
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {activeBackground.toolProficiencies.map(tool => (
                        <span key={tool} style={{
                          backgroundColor: 'rgba(147, 112, 219, 0.3)',
                          color: '#ddd6fe',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: is1080p ? '12px' : '13px',
                          fontWeight: '500',
                        }}>
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Languages */}
                {activeBackground.languages && activeBackground.languages > 0 && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{ 
                      color: '#4ade80', 
                      fontSize: is1080p ? '13px' : '14px',
                      fontWeight: '600',
                      minWidth: is1080p ? '130px' : '150px',
                      flexShrink: 0,
                    }}>
                      Languages:
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{
                        backgroundColor: 'rgba(34, 197, 94, 0.3)',
                        color: '#86efac',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontSize: is1080p ? '12px' : '13px',
                        fontWeight: '500',
                      }}>
                        Choose {activeBackground.languages} Language{activeBackground.languages > 1 ? 's' : ''}
                      </span>
                      <span style={{
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontSize: is1080p ? '11px' : '12px',
                        fontStyle: 'italic',
                      }}>
                        Select from Standard or Exotic languages (see Language Tables)
                      </span>
                    </div>
                  </div>
                )}

                {/* Equipment */}
                {activeBackground.equipment && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{ 
                      color: '#fbbf24', 
                      fontSize: is1080p ? '13px' : '14px',
                      fontWeight: '600',
                      minWidth: is1080p ? '130px' : '150px',
                      flexShrink: 0,
                    }}>
                      Equipment:
                    </span>
                    <span style={{
                      color: 'rgba(255, 255, 255, 0.85)',
                      fontSize: is1080p ? '12px' : '13px',
                      lineHeight: '1.5',
                    }}>
                      {activeBackground.equipment}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Feature Section */}
            <div style={{
              backgroundColor: `${getBackgroundColor(activeBackground.name)}15`,
              borderRadius: '8px',
              padding: '14px',
              border: `1px solid ${getBackgroundColor(activeBackground.name)}33`,
              flexShrink: 0,
            }}>
              <h4 style={{ 
                color: getBackgroundColor(activeBackground.name), 
                margin: '0 0 8px 0', 
                fontSize: is1080p ? '14px' : '15px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                <span>⚜</span> Feature: {activeBackground.feature}
              </h4>
              <p style={{
                color: 'rgba(255, 255, 255, 0.85)',
                fontSize: is1080p ? '13px' : '14px',
                lineHeight: '1.5',
                margin: 0,
              }}>
                {activeBackground.featureDescription}
              </p>
            </div>
          </>
        ) : (
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '14px',
          }}>
            Select a background to view details
          </div>
        )}
        </div>

        {/* Right Panel - Language Selection */}
        <div
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: '16px',
            border: '1px solid rgba(147, 112, 219, 0.3)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            overflow: 'hidden',
          }}
        >
          {/* Top Section - Language Selection Cards (50% height) */}
          <div
            style={{
              height: '50%',
              minHeight: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              gap: '16px',
              overflow: 'hidden',
            }}
          >
            {/* Language Slot 1 */}
            <div 
              style={{ 
                aspectRatio: '15.6 / 27',
                height: '100%',
                maxHeight: '100%',
                border: '2px dashed rgba(74, 222, 128, 0.5)',
                borderRadius: '12px',
                backgroundColor: 'rgba(74, 222, 128, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(74, 222, 128, 0.8)';
                e.currentTarget.style.backgroundColor = 'rgba(74, 222, 128, 0.15)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(74, 222, 128, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(74, 222, 128, 0.5)';
                e.currentTarget.style.backgroundColor = 'rgba(74, 222, 128, 0.08)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '2px dashed rgba(74, 222, 128, 0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  color: '#4ade80',
                }}
              >
                +
              </div>
              <span
                style={{
                  color: '#4ade80',
                  fontSize: '9px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  textAlign: 'center',
                  padding: '0 8px',
                }}
              >
                Choose 1 Language
              </span>
            </div>

            {/* Language Slot 2 */}
            <div 
              style={{ 
                aspectRatio: '15.6 / 27',
                height: '100%',
                maxHeight: '100%',
                border: '2px dashed rgba(74, 222, 128, 0.5)',
                borderRadius: '12px',
                backgroundColor: 'rgba(74, 222, 128, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(74, 222, 128, 0.8)';
                e.currentTarget.style.backgroundColor = 'rgba(74, 222, 128, 0.15)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(74, 222, 128, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(74, 222, 128, 0.5)';
                e.currentTarget.style.backgroundColor = 'rgba(74, 222, 128, 0.08)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '2px dashed rgba(74, 222, 128, 0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  color: '#4ade80',
                }}
              >
                +
              </div>
              <span
                style={{
                  color: '#4ade80',
                  fontSize: '9px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  textAlign: 'center',
                  padding: '0 8px',
                }}
              >
                Choose 1 Language
              </span>
            </div>
          </div>

          {/* Bottom Section (50% height) - Reserved for future use */}
          <div
            style={{
              height: '50%',
              minHeight: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            {/* Reserved for future content */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BackgroundSelection;
