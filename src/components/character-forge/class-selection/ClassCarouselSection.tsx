'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { ClassCard, SubclassCard } from '@/components/character-forge';
import { calculateVerticalCardStyle } from '@/lib/cardStyles';
import {
  bloodlineToClassImageInfo,
  type ClassInfo,
  type ClassDataInfo,
} from '@/services/characterForgeService';
import { SubRace, Race } from '@/types/characterForge';
import type { RaceSubraceInfo } from './ClassCard';

// Class color themes - matches ClassCard.tsx
const classColors: Record<string, { primary: string; secondary: string; glow: string }> = {
  barbarian: { primary: '#dc2626', secondary: 'rgba(220, 38, 38, 0.3)', glow: 'rgba(220, 38, 38, 0.4)' },
  bard: { primary: '#22c55e', secondary: 'rgba(34, 197, 94, 0.3)', glow: 'rgba(34, 197, 94, 0.4)' },
  cleric: { primary: '#fbbf24', secondary: 'rgba(251, 191, 36, 0.3)', glow: 'rgba(251, 191, 36, 0.4)' },
  druid: { primary: '#16a34a', secondary: 'rgba(22, 163, 74, 0.3)', glow: 'rgba(22, 163, 74, 0.4)' },
  fighter: { primary: '#78716c', secondary: 'rgba(120, 113, 108, 0.3)', glow: 'rgba(120, 113, 108, 0.4)' },
  monk: { primary: '#0ea5e9', secondary: 'rgba(14, 165, 233, 0.3)', glow: 'rgba(14, 165, 233, 0.4)' },
  paladin: { primary: '#ffd700', secondary: 'rgba(255, 215, 0, 0.3)', glow: 'rgba(255, 215, 0, 0.4)' },
  ranger: { primary: '#22c55e', secondary: 'rgba(34, 197, 94, 0.3)', glow: 'rgba(34, 197, 94, 0.4)' },
  rogue: { primary: '#6b7280', secondary: 'rgba(107, 114, 128, 0.3)', glow: 'rgba(107, 114, 128, 0.4)' },
  sorcerer: { primary: '#3b82f6', secondary: 'rgba(59, 130, 246, 0.3)', glow: 'rgba(59, 130, 246, 0.4)' },
  warlock: { primary: '#7c3aed', secondary: 'rgba(124, 58, 237, 0.3)', glow: 'rgba(124, 58, 237, 0.4)' },
  wizard: { primary: '#3b82f6', secondary: 'rgba(59, 130, 246, 0.3)', glow: 'rgba(59, 130, 246, 0.4)' },
};

// Helper to convert hex to rgba
const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

interface ClassCarouselSectionProps {
  classPosition: number;
  isClassDragging: boolean;
  isClassSpinning: boolean;
  classHasDragged: React.MutableRefObject<boolean>;
  activeClass: ClassInfo;
  activeClassData: ClassDataInfo;
  classes: ClassInfo[];
  totalClasses: number;
  confirmedSubrace: SubRace | null;
  parentRace: Race | null | undefined;
  selectedSize?: 'Small' | 'Medium';
  selectedGender: 'male' | 'female' | null;
  isMobile: boolean;
  classConfirmed?: boolean;
  isGoingBackToClass?: boolean;
  viewMode?: 'lineage' | 'bloodline';
  onClassPrev: () => void;
  onClassNext: () => void;
  onClassMouseDown: (e: React.MouseEvent) => void;
  onClassMouseMove: (e: React.MouseEvent) => void;
  onClassMouseUp: () => void;
  onClassMouseLeave: () => void;
  onClassWheel: (deltaY: number) => void;
  setClassPosition: (value: number | ((prev: number) => number)) => void;
  setClassConfirmed: (confirmed: boolean) => void;
  setSlottedCantrips: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  onRightClickZoomChange: (isZoomed: boolean) => void;
  onBackToClassComplete?: () => void;
  rightContent?: React.ReactNode;
}

export function ClassCarouselSection({
  classPosition,
  isClassDragging,
  isClassSpinning,
  classHasDragged,
  activeClass,
  activeClassData,
  classes,
  totalClasses,
  confirmedSubrace,
  parentRace,
  selectedSize,
  selectedGender,
  isMobile,
  classConfirmed = false,
  isGoingBackToClass = false,
  viewMode = 'bloodline',
  onClassPrev,
  onClassNext,
  onClassMouseDown,
  onClassMouseMove,
  onClassMouseUp,
  onClassMouseLeave,
  onClassWheel,
  setClassPosition,
  setClassConfirmed,
  setSlottedCantrips,
  onRightClickZoomChange,
  onBackToClassComplete,
  rightContent,
}: ClassCarouselSectionProps) {
  const subraceLower = confirmedSubrace?.name.toLowerCase() || '';
  const imageInfo = bloodlineToClassImageInfo[subraceLower];

  // Get class-specific colors
  const activeClassColors = useMemo(() => {
    const classNameLower = activeClass?.name?.toLowerCase() || '';
    return classColors[classNameLower] || { primary: '#3b82f6', secondary: 'rgba(59, 130, 246, 0.3)', glow: 'rgba(59, 130, 246, 0.4)' };
  }, [activeClass?.name]);

  // Transition state for confirming class selection
  const [isConfirming, setIsConfirming] = useState(false);
  // Track when the exit animation is complete and content should slide in
  const [showRightContent, setShowRightContent] = useState(false);
  // Track when right content is exiting (for back animation)
  const [isRightContentExiting, setIsRightContentExiting] = useState(false);
  // Track when class info should slide in from top (for back animation)
  const [showClassInfo, setShowClassInfo] = useState(true);

  // If classConfirmed is already true on mount (restored from localStorage), show right content
  useEffect(() => {
    if (classConfirmed && !isGoingBackToClass && !isRightContentExiting) {
      setShowClassInfo(false);
      setShowRightContent(true);
    }
  }, [classConfirmed, isGoingBackToClass, isRightContentExiting]);

  // Reset states when classConfirmed becomes false (going back)
  useEffect(() => {
    if (!classConfirmed && !isGoingBackToClass) {
      setIsConfirming(false);
      setShowRightContent(false);
      setIsRightContentExiting(false);
      setShowClassInfo(true);
    }
  }, [classConfirmed, isGoingBackToClass]);

  // Handle back to class animation sequence
  useEffect(() => {
    if (isGoingBackToClass && classConfirmed) {
      // Step 1: Start right content exit animation
      setIsRightContentExiting(true);
      setShowClassInfo(false);
      
      // Step 2: After right content exits, show class info and complete
      setTimeout(() => {
        setClassConfirmed(false);
        setShowRightContent(false);
        setIsRightContentExiting(false);
        // Small delay then slide class info in from top
        setTimeout(() => {
          setShowClassInfo(true);
          onBackToClassComplete?.();
        }, 30);
      }, 200);
    }
  }, [isGoingBackToClass, classConfirmed, setClassConfirmed, onBackToClassComplete]);

  // Handle confirm class with slide up transition
  const handleConfirmClass = () => {
    setIsConfirming(true);
    // Wait for class info to slide up and fade out (200ms)
    setTimeout(() => {
      const cantripsCount = activeClassData?.cantripsKnown || 0;
      setSlottedCantrips(Array(cantripsCount).fill(null));
      setClassConfirmed(true);
      setShowClassInfo(false);
      // Small delay then show right content sliding in
      setTimeout(() => {
        setShowRightContent(true);
      }, 30);
    }, 200);
  };

  // Build raceSubraceInfo for ClassCard display
  const raceSubraceInfo: RaceSubraceInfo | undefined = useMemo(() => {
    if (!parentRace) return undefined;
    
    // Combine parent race traits with subrace traits
    const allTraits = [
      ...parentRace.traits,
      ...(confirmedSubrace?.traits || [])
    ];
    
    // Use subrace ability bonus if available, otherwise parent race
    const abilityBonus = confirmedSubrace?.abilityBonus || parentRace.abilityBonus;
    
    return {
      raceName: parentRace.name,
      subraceName: confirmedSubrace?.name,
      traits: allTraits,
      languages: parentRace.languages,
      speed: parentRace.speed,
      size: parentRace.size,
      abilityBonus: abilityBonus,
    };
  }, [parentRace, confirmedSubrace]);

  return (
    <div 
      style={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'row',
        overflow: 'hidden',
        animation: 'classCardsSlideIn 0.6s ease-out forwards',
        padding: '20px',
        gap: '20px',
      }}
    >
      {/* Left Column - Class Carousel (30% width) */}
      <div
        style={{
          width: '30%',
          flexShrink: 0,
          height: '100%',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: '16px',
          border: `1px solid ${activeClassColors.secondary}`,
          overflow: 'hidden',
        }}
      >
        {/* Carousel Area */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: classConfirmed ? 'default' : (isClassDragging ? 'grabbing' : 'grab'),
            userSelect: 'none',
            overflow: 'hidden',
            pointerEvents: classConfirmed ? 'none' : 'auto',
          }}
          onMouseDown={classConfirmed ? undefined : onClassMouseDown}
          onMouseMove={classConfirmed ? undefined : onClassMouseMove}
          onMouseUp={classConfirmed ? undefined : onClassMouseUp}
          onMouseLeave={classConfirmed ? undefined : onClassMouseLeave}
          onWheel={classConfirmed ? undefined : (e) => {
            e.preventDefault();
            onClassWheel(e.deltaY);
          }}
        >
          {/* Up Arrow */}
          <button
            onClick={onClassPrev}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '5%',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 200,
              background: 'rgba(0,0,0,0.6)',
              border: '2px solid rgba(255,255,255,0.3)',
              borderRadius: '50%',
              width: '50px',
              height: '50px',
              color: '#fff',
              fontSize: '24px',
              cursor: 'pointer',
              display: (classConfirmed || isConfirming) ? 'none' : 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: (classConfirmed || isConfirming) ? 'none' : 'auto',
            }}
          >
            ▲
          </button>

          {/* Cards Container */}
          <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}>
            <div style={{ position: 'relative', width: 0, height: 0, overflow: 'visible' }}>
              {classes.map((classInfo, index) => {
                const classCardStyle = calculateVerticalCardStyle({
                  index,
                  position: classPosition,
                  totalItems: classes.length,
                  isDragging: isClassDragging,
                  cardSpacing: 140
                });
                
                const activeClassIndex = ((Math.round(classPosition) % classes.length) + classes.length) % classes.length;
                const isActiveClass = index === activeClassIndex;
                
                return (
                  <ClassCard
                    key={classInfo.name}
                    classInfo={classInfo}
                    index={index}
                    isActive={isActiveClass}
                    onClick={() => {
                      if (!classHasDragged.current && !isClassSpinning && !isConfirming) {
                        if (!isActiveClass) {
                          let diff = index - (classPosition % classes.length);
                          if (diff > classes.length / 2) diff -= classes.length;
                          if (diff < -classes.length / 2) diff += classes.length;
                          setClassPosition(classPosition + diff);
                        } else {
                          handleConfirmClass();
                        }
                      }
                    }}
                    isDragging={isClassDragging}
                    gender={selectedGender}
                    imageRace={imageInfo?.race}
                    imageSubraceFolder={imageInfo?.subraceFolder}
                    imageLineage={imageInfo?.lineage}
                    isMobile={isMobile}
                    cardStyle={classCardStyle}
                    onRightClickZoomChange={onRightClickZoomChange}
                    raceSubraceInfo={raceSubraceInfo}
                    selectedSize={selectedSize}
                    viewMode={viewMode}
                  />
                );
              })}
            </div>
          </div>

          {/* Down Arrow */}
          <button
            onClick={onClassNext}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              bottom: '5%',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 200,
              background: 'rgba(0,0,0,0.6)',
              border: '2px solid rgba(255,255,255,0.3)',
              borderRadius: '50%',
              width: '50px',
              height: '50px',
              color: '#fff',
              fontSize: '24px',
              cursor: 'pointer',
              display: (classConfirmed || isConfirming) ? 'none' : 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: (classConfirmed || isConfirming) ? 'none' : 'auto',
            }}
          >
            ▼
          </button>
        </div>
      </div>

      {/* Right Column - Content Area (70% width) */}
      <div
        style={{
          width: '70%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          overflow: 'hidden',
        }}
      >
        {/* Class Info Content - slides up when confirming, slides down when going back */}
        {!classConfirmed && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              transform: isConfirming 
                ? 'translateY(-100%)' 
                : showClassInfo 
                  ? 'translateY(0)' 
                  : 'translateY(-100%)',
              opacity: isConfirming ? 0 : showClassInfo ? 1 : 0,
              transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
              pointerEvents: isConfirming ? 'none' : 'auto',
            }}
          >
        {/* Class Name Header */}
        <div
          style={{
            backgroundColor: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: '16px',
            border: `1px solid ${activeClassColors.secondary}`,
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h2 style={{ 
              color: '#fff', 
              margin: 0, 
              fontSize: '28px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '2px',
            }}>
              {activeClass.name}
            </h2>
            <p style={{
              color: hexToRgba(activeClassColors.primary, 0.8),
              margin: '4px 0 0 0',
              fontSize: '14px',
            }}>
              {(activeClassData?.cantripsKnown || 0) > 0 ? 'Spellcaster' : 'Martial'} Class
            </p>
          </div>
        </div>

        {/* Main Content Area */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            gap: '20px',
            overflow: 'hidden',
          }}
        >
          {/* Description Box */}
          <div
            style={{
              flex: 2,
              backgroundColor: 'rgba(0,0,0,0.8)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              borderRadius: '16px',
              border: `1px solid ${activeClassColors.secondary}`,
              padding: '24px',
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <h3 style={{ 
              color: hexToRgba(activeClassColors.primary, 0.7), 
              margin: '0 0 12px 0', 
              fontSize: '18px', 
              textTransform: 'uppercase',
              letterSpacing: '2px',
            }}>
              Class Description
            </h3>
            <p style={{ 
              color: 'rgba(255,255,255,0.85)', 
              margin: 0, 
              lineHeight: '1.8',
              fontSize: '15px',
            }}>
              {activeClassData?.description}
            </p>

            {/* Subclass Preview */}
            {activeClassData?.subclasses && activeClassData.subclasses.length > 0 && (
              <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
                <h4 style={{ 
                  color: hexToRgba(activeClassColors.primary, 0.7), 
                  margin: '0 0 12px 0', 
                  fontSize: '18px', 
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                }}>
                  Available Subclass (Level 3)
                </h4>
                <div
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    borderRadius: '16px',
                    border: `1px solid ${activeClassColors.secondary}`,
                    padding: '16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '12px',
                      justifyContent: 'flex-start',
                    }}
                  >
                    {activeClassData.subclasses.map((subclass, idx) => (
                      <div key={subclass.name} style={{ marginRight: '8px' }}>
                        <SubclassCard
                          subclass={subclass}
                          className={activeClass.name}
                          index={idx}
                          isActive={true}
                          level={3}
                          isMobile={isMobile}
                        />
                      </div>
                    ))}
                    {/* Custom Subclass Slot */}
                    <div 
                      style={{ 
                        marginRight: '8px',
                        width: 'calc(min(15.6vw, 600px) * 0.585)',
                        height: 'calc(min(27vw, 1040px) * 0.585)',
                        border: `2px dashed ${hexToRgba(activeClassColors.primary, 0.5)}`,
                        borderRadius: '12px',
                        backgroundColor: hexToRgba(activeClassColors.primary, 0.08),
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = hexToRgba(activeClassColors.primary, 0.8);
                        e.currentTarget.style.backgroundColor = hexToRgba(activeClassColors.primary, 0.15);
                        e.currentTarget.style.boxShadow = `0 0 20px ${activeClassColors.glow}`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = hexToRgba(activeClassColors.primary, 0.5);
                        e.currentTarget.style.backgroundColor = hexToRgba(activeClassColors.primary, 0.08);
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '50%',
                          border: `2px dashed ${hexToRgba(activeClassColors.primary, 0.6)}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '24px',
                          color: activeClassColors.primary,
                        }}
                      >
                        +
                      </div>
                      <span
                        style={{
                          color: activeClassColors.primary,
                          fontSize: '12px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          textAlign: 'center',
                          padding: '0 8px',
                        }}
                      >
                        Create Custom
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stats Panel */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {/* Hit Die Box */}
            <div
              style={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '16px',
                border: `1px solid ${activeClassColors.secondary}`,
                padding: '20px',
                textAlign: 'center',
              }}
            >
              <h4 style={{ 
                color: 'rgba(255,255,255,0.5)', 
                margin: '0 0 8px 0', 
                fontSize: '11px', 
                textTransform: 'uppercase',
                letterSpacing: '2px',
              }}>
                Hit Die
              </h4>
              <div style={{ 
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                {activeClassData?.hitDie === 'd6' ? (
                  <Image 
                    src="/images/icons/lightining-d6.png" 
                    alt="d6"
                    width={48}
                    height={48}
                    quality={75}
                    style={{
                      objectFit: 'contain',
                    }}
                  />
                ) : (
                  <span style={{
                    color: activeClassColors.primary,
                    fontSize: '28px',
                    fontWeight: 700,
                  }}>
                    {activeClassData?.hitDie || 'd8'}
                  </span>
                )}
              </div>
            </div>

            {/* Primary Ability Box */}
            <div
              style={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '16px',
                border: `1px solid ${activeClassColors.secondary}`,
                padding: '20px',
                textAlign: 'center',
              }}
            >
              <h4 style={{ 
                color: 'rgba(255,255,255,0.5)', 
                margin: '0 0 8px 0', 
                fontSize: '11px', 
                textTransform: 'uppercase',
                letterSpacing: '2px',
              }}>
                Primary Ability
              </h4>
              <p style={{ 
                color: activeClassColors.primary, 
                margin: 0, 
                fontSize: '18px',
                fontWeight: 600,
              }}>
                {activeClassData?.primaryAbility}
              </p>
            </div>

            {/* Saving Throws Box */}
            <div
              style={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '16px',
                border: `1px solid ${activeClassColors.secondary}`,
                padding: '20px',
                textAlign: 'center',
              }}
            >
              <h4 style={{ 
                color: 'rgba(255,255,255,0.5)', 
                margin: '0 0 8px 0', 
                fontSize: '11px', 
                textTransform: 'uppercase',
                letterSpacing: '2px',
              }}>
                Saving Throws
              </h4>
              <p style={{ 
                color: activeClassColors.primary, 
                margin: 0, 
                fontSize: '16px',
                fontWeight: 600,
              }}>
                {activeClassData?.savingThrows}
              </p>
            </div>

            {/* Spellcasting Info */}
            <div
              style={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '16px',
                border: `1px solid ${activeClassColors.secondary}`,
                padding: '20px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <h4 style={{ 
                color: 'rgba(255,255,255,0.5)', 
                margin: '0 0 12px 0', 
                fontSize: '11px', 
                textTransform: 'uppercase',
                letterSpacing: '2px',
                textAlign: 'center',
              }}>
                Spellcasting (Lv. 1)
              </h4>
              <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ 
                    color: activeClassColors.primary, 
                    margin: 0, 
                    fontSize: '28px',
                    fontWeight: 700,
                  }}>
                    {activeClassData?.cantripsKnown || 0}
                  </p>
                  <p style={{ 
                    color: hexToRgba(activeClassColors.primary, 0.6), 
                    margin: '4px 0 0 0', 
                    fontSize: '11px',
                    textTransform: 'uppercase',
                  }}>
                    Cantrips
                  </p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ 
                    color: activeClassColors.primary, 
                    margin: 0, 
                    fontSize: '28px',
                    fontWeight: 700,
                  }}>
                    {activeClassData?.spellsKnown || 0}
                  </p>
                  <p style={{ 
                    color: hexToRgba(activeClassColors.primary, 0.6), 
                    margin: '4px 0 0 0', 
                    fontSize: '11px',
                    textTransform: 'uppercase',
                  }}>
                    Spells
                  </p>
                </div>
              </div>
              
              {/* Select Class Button */}
              <button
                onClick={handleConfirmClass}
                disabled={isConfirming}
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  marginTop: 'auto',
                  backgroundColor: hexToRgba(activeClassColors.primary, 0.8),
                  border: `2px solid ${activeClassColors.primary}`,
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = activeClassColors.primary;
                  e.currentTarget.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = hexToRgba(activeClassColors.primary, 0.8);
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                Select {activeClass.name}
              </button>
            </div>
          </div>
        </div>
          </div>
        )}

        {/* Right Content - slides in from right, slides out to right when going back */}
        {classConfirmed && rightContent && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              transform: isRightContentExiting 
                ? 'translateX(100%)' 
                : showRightContent 
                  ? 'translateX(0)' 
                  : 'translateX(100%)',
              opacity: isRightContentExiting ? 0 : 1,
              transition: 'transform 0.2s ease-in, opacity 0.2s ease-in',
            }}
          >
            {rightContent}
          </div>
        )}
      </div>
    </div>
  );
}

export default ClassCarouselSection;
