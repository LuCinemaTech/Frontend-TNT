'use client';

import React, { useState, useMemo, useRef, memo } from 'react';
import { createPortal } from 'react-dom';
import { CantripCard } from '@/components/character-forge';
import { SpellData } from '@/hooks/useSpellSelection';
import { useWindowWidth } from '@/hooks/useWindowWidth';

interface SpellSelectionSectionProps {
  spellsKnown: number;
  slottedSpells: (string | null)[];
  availableSpells: SpellData[];
  spellDragOffset: number;
  isSpellDragging: boolean;
  spellCardsWrapperRef: React.RefObject<HTMLDivElement | null>;
  setSlottedSpells: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  setSpellDragOffset: React.Dispatch<React.SetStateAction<number>>;
  handleSpellDragStart: (e: React.MouseEvent | React.TouchEvent) => void;
  handleSpellDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  handleSpellDragEnd: () => void;
  onConfirm?: () => void;
  activeClassName?: string;
}

function SpellSelectionSectionComponent({
  spellsKnown,
  slottedSpells,
  availableSpells,
  spellDragOffset,
  isSpellDragging,
  spellCardsWrapperRef,
  setSlottedSpells,
  setSpellDragOffset,
  handleSpellDragStart,
  handleSpellDragMove,
  handleSpellDragEnd,
  onConfirm,
  activeClassName,
}: SpellSelectionSectionProps) {
  // Get window width for responsive scaling
  const { windowWidth } = useWindowWidth();
  
  // Responsive scale values - 20% smaller for 1080p screens
  const is1080p = windowWidth < 2000;
  const slotScale = is1080p ? 0.42 : 0.53;
  const cardScale = is1080p ? 0.46 : 0.58;
  const slotSizeMultiplier = is1080p ? 0.46 : 0.57;
  const cardMarginMultiplier = is1080p ? 0.58 : 0.72;
  const dragPreviewScale = is1080p ? 0.42 : 0.53;

  // State for custom drag preview
  const [draggedSpell, setDraggedSpell] = useState<string | null>(null);
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null);

  // State for scrollbar dragging
  const [isScrollbarDragging, setIsScrollbarDragging] = useState(false);
  const scrollbarRef = useRef<HTMLDivElement | null>(null);

  // School filter state
  const [selectedSchool, setSelectedSchool] = useState<string>('All');
  
  // View mode state
  const [spellViewMode, setSpellViewMode] = useState<'grid' | 'table'>('grid');
  
  // Container ref for scroll calculations
  const spellCardContainerRef = useRef<HTMLDivElement | null>(null);

  // Get unique schools from available spells
  const schools = useMemo(() => {
    const uniqueSchools = [...new Set(availableSpells.map(s => s.school))];
    return ['All', ...uniqueSchools.sort()];
  }, [availableSpells]);
  
  // Filter spells by selected school and sort by level then alphabetically
  const filteredSpells = useMemo(() => {
    const spellsToSort = selectedSchool === 'All' 
      ? [...availableSpells] 
      : availableSpells.filter(s => s.school === selectedSchool);
    
    // Sort by level (numeric) first, then alphabetically by name
    return spellsToSort.sort((a, b) => {
      // Parse level as number (handle strings like "1", "2", etc.)
      const levelA = parseInt(a.level) || 0;
      const levelB = parseInt(b.level) || 0;
      
      if (levelA !== levelB) {
        return levelA - levelB;
      }
      
      // Same level, sort alphabetically
      return a.name.localeCompare(b.name);
    });
  }, [availableSpells, selectedSchool]);
  
  // VIRTUALIZATION: Fixed pixel dimensions for absolute positioning
  const cardLayout = useMemo(() => {
    // Card visual width after scale (what the user sees)
    const baseWidth = Math.min(windowWidth * 0.156, 600);
    const visualWidth = baseWidth * cardScale;
    const visualHeight = Math.min(windowWidth * 0.27, 1040) * cardScale;
    
    // Gap between cards (in visual/scaled space)
    const gap = 20;
    
    // Step = how far apart each card's left edge is
    const step = visualWidth + gap;
    
    return { baseWidth, visualWidth, visualHeight, gap, step };
  }, [windowWidth, cardScale]);
  
  // Calculate visible range based on scroll offset
  const { startIndex, endIndex } = useMemo(() => {
    const scrollOffset = Math.abs(spellDragOffset);
    const containerWidth = windowWidth;
    
    // How many cards fit in visible area
    const visibleCount = Math.ceil(containerWidth / cardLayout.step) + 2;
    
    // Buffer for smooth scrolling
    const buffer = 10;
    
    // Start index based on scroll
    const rawStartIndex = Math.floor(scrollOffset / cardLayout.step);
    const start = Math.max(0, rawStartIndex - buffer);
    const end = Math.min(filteredSpells.length - 1, rawStartIndex + visibleCount + buffer);
    
    return { startIndex: start, endIndex: end };
  }, [spellDragOffset, windowWidth, cardLayout.step, filteredSpells.length]);
  
  // Left padding before first card
  const cardListPadding = 30;
  
  // Total width of all cards for scrolling limits (includes padding on both ends)
  const totalWidth = filteredSpells.length * cardLayout.step + cardListPadding * 2;

  // Get the dragged spell data for the preview
  const draggedSpellData = draggedSpell ? availableSpells.find(s => s.id === draggedSpell) : null;

  // No spells for this class (either spellsKnown is 0 or no spells in class list)
  if (spellsKnown === 0 || availableSpells.length === 0) {
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{ fontSize: '48px', marginBottom: '16px' }}>⚔️</span>
        <h3 style={{ color: '#fff', margin: '0 0 8px 0', fontSize: '20px' }}>
          {activeClassName || 'This Class'}
        </h3>
        <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', maxWidth: '400px' }}>
          This class does not learn spells at level 1. Your power comes from training, discipline, and martial prowess.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        gap: '16px',
      }}
    >
      {/* Spell Slots Section */}
      <div
        style={{
          height: '50%',
          minHeight: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: '16px',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ flex: 1, display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
          {slottedSpells.map((spellId, index) => {
            const slottedSpellData = spellId ? availableSpells.find(s => s.id === spellId) : null;
            return (
              <div
                key={index}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.4)';
                }}
                onDragLeave={(e) => {
                  e.currentTarget.style.borderColor = spellId ? 'rgba(59, 130, 246, 0.5)' : 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
                  e.currentTarget.style.boxShadow = 'none';
                  const droppedSpellId = e.dataTransfer.getData('spellId');
                  if (droppedSpellId && !slottedSpells.includes(droppedSpellId)) {
                    const newSlots = [...slottedSpells];
                    newSlots[index] = droppedSpellId;
                    setSlottedSpells(newSlots);
                  }
                }}
                style={{
                  position: 'relative',
                  width: `calc(min(15.6vw, 600px) * ${slotSizeMultiplier})`,
                  height: `calc(min(27vw, 1040px) * ${slotSizeMultiplier})`,
                  backgroundColor: spellId ? 'transparent' : 'rgba(0, 0, 0, 0.5)',
                  borderRadius: '8px',
                  border: spellId ? '2px solid rgba(59, 130, 246, 0.5)' : '2px dashed rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  cursor: spellId ? 'pointer' : 'default',
                  overflow: 'hidden',
                }}
                onClick={() => {
                  if (spellId) {
                    const newSlots = [...slottedSpells];
                    newSlots[index] = null;
                    setSlottedSpells(newSlots);
                  }
                }}
              >
                {slottedSpellData ? (
                  <div style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    transform: `translate(-50%, -50%) scale(${slotScale})`,
                  }}>
                    <CantripCard
                      name={slottedSpellData.name}
                      school={slottedSpellData.school}
                      description={slottedSpellData.description}
                      castingTime={slottedSpellData.castingTime}
                      range={slottedSpellData.range}
                      duration={slottedSpellData.duration}
                      level={slottedSpellData.level}
                      element={slottedSpellData.element}
                      damage={slottedSpellData.damage}
                      disableInternalPositioning={true}
                    />
                  </div>
                ) : (
                  <>
                    <span style={{ fontSize: '32px', color: 'rgba(255,255,255,0.3)' }}>+</span>
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', position: 'absolute', bottom: '12px' }}>
                      Slot {index + 1}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
        
        {/* Confirm Button */}
        {(() => {
          const allSlotsFilled = slottedSpells.every(s => s !== null);
          return (
            <button
              onClick={() => allSlotsFilled && onConfirm?.()}
              disabled={!allSlotsFilled}
              style={{
                width: `calc(min(15.6vw, 600px) * ${slotSizeMultiplier})`,
                height: '40px',
                marginTop: '16px',
                backgroundColor: allSlotsFilled ? 'rgba(59, 130, 246, 0.8)' : 'rgba(100, 100, 100, 0.4)',
                border: allSlotsFilled ? '2px solid rgba(59, 130, 246, 1)' : '2px solid rgba(100, 100, 100, 0.3)',
                borderRadius: '8px',
                color: allSlotsFilled ? '#fff' : 'rgba(255, 255, 255, 0.4)',
                fontSize: '14px',
                fontWeight: '600',
                cursor: allSlotsFilled ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s ease',
                alignSelf: 'center',
              }}
            >
              Confirm Spells
            </button>
          );
        })()}
      </div>

      {/* Available Spells - Main Container */}
      <div
        style={{
          height: '50%',
          minHeight: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: '16px',
          padding: '16px',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'clamp(6px, 0.4vw, 10px)',
          flexShrink: 0,
        }}>
          <h3 style={{ 
            color: '#fff', 
            margin: 0, 
            fontSize: 'clamp(14px, 1vw, 20px)',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            Available Spells
            <span style={{
              fontSize: 'clamp(11px, 0.75vw, 14px)',
              fontWeight: '500',
              color: 'rgba(255, 255, 255, 0.6)',
            }}>
              ({filteredSpells.length})
            </span>
          </h3>
          
          {/* School Filter Buttons */}
          <div style={{ 
            display: 'flex', 
            gap: 'clamp(4px, 0.25vw, 8px)', 
            flexWrap: 'wrap',
            justifyContent: 'center',
            flex: 1,
            marginLeft: 'clamp(8px, 0.5vw, 16px)',
            marginRight: 'clamp(8px, 0.5vw, 16px)',
          }}>
            {schools.map((school) => (
              <button
                key={school}
                onClick={() => setSelectedSchool(school)}
                style={{
                  padding: 'clamp(3px, 0.2vw, 6px) clamp(8px, 0.5vw, 12px)',
                  borderRadius: 'clamp(3px, 0.2vw, 6px)',
                  border: 'none',
                  backgroundColor: selectedSchool === school 
                    ? 'rgba(59, 130, 246, 0.8)' 
                    : 'rgba(255, 255, 255, 0.1)',
                  color: selectedSchool === school ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                  cursor: 'pointer',
                  fontSize: 'clamp(10px, 0.6vw, 13px)',
                  fontWeight: '500',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {school}
              </button>
            ))}
          </div>
          
          {/* View Toggle */}
          <div style={{ display: 'flex', gap: 'clamp(4px, 0.25vw, 6px)' }}>
            <button
              onClick={() => setSpellViewMode('grid')}
              style={{
                padding: 'clamp(6px, 0.4vw, 10px)',
                borderRadius: 'clamp(4px, 0.28vw, 8px)',
                border: 'none',
                backgroundColor: spellViewMode === 'grid' 
                  ? 'rgba(59, 130, 246, 0.8)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: spellViewMode === 'grid' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
              title="Grid View"
            >
              <svg width="clamp(14px, 0.9vw, 18px)" height="clamp(14px, 0.9vw, 18px)" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </button>
            <button
              onClick={() => setSpellViewMode('table')}
              style={{
                padding: 'clamp(6px, 0.4vw, 10px)',
                borderRadius: 'clamp(4px, 0.28vw, 8px)',
                border: 'none',
                backgroundColor: spellViewMode === 'table' 
                  ? 'rgba(59, 130, 246, 0.8)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: spellViewMode === 'table' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
              title="Table View"
            >
              <svg width="clamp(14px, 0.9vw, 18px)" height="clamp(14px, 0.9vw, 18px)" viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="4" width="18" height="3" rx="1" />
                <rect x="3" y="10.5" width="18" height="3" rx="1" />
                <rect x="3" y="17" width="18" height="3" rx="1" />
              </svg>
            </button>
          </div>
        </div>

        {/* Table View */}
        {spellViewMode === 'table' ? (
          <div className="orange-scrollbar" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'clamp(10px, 0.65vw, 14px)' }}>
              <thead>
                <tr style={{
                  borderBottom: '1px solid rgba(59, 130, 246, 0.3)',
                  position: 'sticky',
                  top: 0,
                  backgroundColor: 'rgba(0, 0, 0, 0.95)',
                  zIndex: 1,
                }}>
                  <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Name</th>
                  <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>School</th>
                  <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Description</th>
                  <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'center', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSpells.map((spell) => {
                  const isSlotted = slottedSpells.includes(spell.id);
                  return (
                    <tr 
                      key={spell.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
                        opacity: isSlotted ? 0.4 : 1,
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: '#fff', fontWeight: '500' }}>{spell.name}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)' }}>
                        <span style={{
                          backgroundColor: 'rgba(59, 130, 246, 0.2)',
                          color: '#3b82f6',
                          padding: 'clamp(2px, 0.15vw, 4px) clamp(6px, 0.4vw, 10px)',
                          borderRadius: 'clamp(3px, 0.2vw, 6px)',
                          fontSize: 'clamp(8px, 0.5vw, 11px)',
                          fontWeight: '600',
                        }}>
                          {spell.school}
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{spell.description}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'center' }}>
                        <button
                          onClick={() => {
                            if (!isSlotted) {
                              const emptySlotIndex = slottedSpells.findIndex(s => s === null);
                              if (emptySlotIndex !== -1) {
                                const newSlots = [...slottedSpells];
                                newSlots[emptySlotIndex] = spell.id;
                                setSlottedSpells(newSlots);
                              }
                            }
                          }}
                          disabled={isSlotted}
                          style={{
                            padding: 'clamp(4px, 0.3vw, 8px) clamp(8px, 0.5vw, 12px)',
                            borderRadius: 'clamp(3px, 0.2vw, 6px)',
                            border: 'none',
                            backgroundColor: isSlotted ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.8)',
                            color: '#fff',
                            fontSize: 'clamp(9px, 0.55vw, 12px)',
                            fontWeight: '600',
                            cursor: isSlotted ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {isSlotted ? 'Slotted' : 'Add'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
        <>
        {/* Grid View - Absolute positioning for exact pixel control */}
        <div
          style={{
            flex: 1,
            height: 'calc(100% - 24px)',
            width: 'calc(100% + 40px)',
            marginLeft: '-20px',
            paddingLeft: '20px',
            paddingRight: '20px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div
            ref={spellCardContainerRef}
            onWheel={(e) => {
              e.preventDefault();
              const containerWidth = spellCardContainerRef.current?.clientWidth || 800;
              const maxOffset = Math.min(0, containerWidth - totalWidth - 50);
              setSpellDragOffset(prev => Math.max(maxOffset, Math.min(0, prev - e.deltaY)));
            }}
            style={{ 
              height: '100%',
              width: '100%',
              overflow: 'visible',
              position: 'relative',
              userSelect: 'none',
            }}
          >
          {/* Inner wrapper with total width, translates on scroll */}
          <div
            ref={spellCardsWrapperRef}
            style={{
              position: 'relative',
              width: `${totalWidth}px`,
              height: '100%',
              transform: `translateX(${spellDragOffset}px)`,
              transition: isSpellDragging ? 'none' : 'transform 0.1s ease-out',
            }}
          >
            {/* Render only visible spells with absolute positioning */}
            {filteredSpells.slice(startIndex, endIndex + 1).map((spell, idx) => {
              const actualIndex = startIndex + idx;
              const isSlotted = slottedSpells.includes(spell.id);
              const leftPosition = actualIndex * cardLayout.step + cardListPadding;
              
              return (
                <div
                  key={spell.id}
                  draggable={!isSlotted}
                  onDragStart={(e) => {
                    if (!isSlotted) {
                      setDraggedSpell(spell.id);
                      setDragPosition({ x: e.clientX, y: e.clientY });
                      e.dataTransfer.setData('spellId', spell.id);
                      e.dataTransfer.effectAllowed = 'move';
                      const emptyImg = new Image();
                      emptyImg.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                      e.dataTransfer.setDragImage(emptyImg, 0, 0);
                    }
                  }}
                  onDrag={(e) => {
                    if (e.clientX !== 0 && e.clientY !== 0) {
                      setDragPosition({ x: e.clientX, y: e.clientY });
                    }
                  }}
                  onDragEnd={() => {
                    setDraggedSpell(null);
                    setDragPosition(null);
                  }}
                  onClick={() => {
                    if (!isSlotted) {
                      const emptySlotIndex = slottedSpells.findIndex(s => s === null);
                      if (emptySlotIndex !== -1) {
                        const newSlots = [...slottedSpells];
                        newSlots[emptySlotIndex] = spell.id;
                        setSlottedSpells(newSlots);
                      }
                    }
                  }}
                  style={{ 
                    position: 'absolute',
                    left: `${leftPosition}px`,
                    top: '50%',
                    transform: `translateY(-50%) scale(${cardScale})`,
                    transformOrigin: 'left center',
                    cursor: isSlotted ? 'not-allowed' : 'grab',
                    opacity: draggedSpell === spell.id ? 0.3 : (isSlotted ? 0.4 : 1),
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  <CantripCard
                    name={spell.name}
                    school={spell.school}
                    description={spell.description}
                    castingTime={spell.castingTime}
                    range={spell.range}
                    duration={spell.duration}
                    level={spell.level}
                    element={spell.element}
                    damage={spell.damage}
                    disableInternalPositioning={true}
                  />
                  {isSlotted && (
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: 'rgba(59, 130, 246, 0.9)',
                      color: '#fff',
                      padding: '8px 16px',
                      borderRadius: '4px',
                      fontSize: '14px',
                      fontWeight: '600',
                      whiteSpace: 'nowrap',
                    }}>
                      ✓ Slotted
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        </div>

        {/* Scrollbar for Grid View */}
        {(() => {
          const containerWidth = spellCardContainerRef.current?.clientWidth || windowWidth * 0.9;
          const scrollableDistance = Math.max(1, totalWidth - containerWidth);
          const thumbWidth = Math.max(10, (containerWidth / totalWidth) * 100);
          const scrollProgress = Math.abs(spellDragOffset) / scrollableDistance;
          const thumbPosition = scrollProgress * (100 - thumbWidth);
          
          const handleScrollbarClick = (e: React.MouseEvent<HTMLDivElement>) => {
            if (!scrollbarRef.current) return;
            const rect = scrollbarRef.current.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const percentage = clickX / rect.width;
            const newOffset = -percentage * scrollableDistance;
            setSpellDragOffset(Math.max(-scrollableDistance, Math.min(0, newOffset)));
          };
          
          const handleScrollbarDrag = (e: React.MouseEvent<HTMLDivElement>) => {
            if (!isScrollbarDragging || !scrollbarRef.current) return;
            const rect = scrollbarRef.current.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const percentage = Math.max(0, Math.min(1, clickX / rect.width));
            const newOffset = -percentage * scrollableDistance;
            setSpellDragOffset(Math.max(-scrollableDistance, Math.min(0, newOffset)));
          };
          
          return (
            <div 
              ref={scrollbarRef}
              onClick={handleScrollbarClick}
              onMouseDown={(e) => {
                e.preventDefault();
                setIsScrollbarDragging(true);
                // Add window event listeners for drag
                const handleMouseMove = (ev: MouseEvent) => {
                  if (!scrollbarRef.current) return;
                  const rect = scrollbarRef.current.getBoundingClientRect();
                  const clickX = ev.clientX - rect.left;
                  const percentage = Math.max(0, Math.min(1, clickX / rect.width));
                  const newOffset = -percentage * scrollableDistance;
                  setSpellDragOffset(Math.max(-scrollableDistance, Math.min(0, newOffset)));
                };
                const handleMouseUp = () => {
                  setIsScrollbarDragging(false);
                  window.removeEventListener('mousemove', handleMouseMove);
                  window.removeEventListener('mouseup', handleMouseUp);
                };
                window.addEventListener('mousemove', handleMouseMove);
                window.addEventListener('mouseup', handleMouseUp);
              }}
              style={{
                width: '100%',
                height: '12px',
                backgroundColor: 'transparent',
                borderRadius: '6px',
                marginTop: '4px',
                position: 'relative',
                cursor: 'pointer',
                padding: '3px 0',
              }}
            >
              <div style={{
                position: 'absolute',
                top: '3px',
                height: '6px',
                width: '100%',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '3px',
              }} />
              <div style={{
                position: 'absolute',
                top: '3px',
                height: '6px',
                width: `${thumbWidth}%`,
                backgroundColor: isScrollbarDragging ? 'rgba(59, 130, 246, 1)' : 'rgba(59, 130, 246, 0.8)',
                borderRadius: '3px',
                left: `${Math.max(0, Math.min(100 - thumbWidth, thumbPosition))}%`,
                transition: (isSpellDragging || isScrollbarDragging) ? 'none' : 'left 0.1s ease-out',
                cursor: 'grab',
              }} />
            </div>
          );
        })()}
        </>
        )}
      </div>

      {/* Custom Drag Preview Portal */}
      {draggedSpell && dragPosition && draggedSpellData && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            left: dragPosition.x,
            top: dragPosition.y,
            transform: `translate(-50%, -50%) scale(${dragPreviewScale})`,
            pointerEvents: 'none',
            zIndex: 99999,
            filter: 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.6))',
          }}
        >
          <CantripCard
            name={draggedSpellData.name}
            school={draggedSpellData.school}
            description={draggedSpellData.description}
            castingTime={draggedSpellData.castingTime}
            range={draggedSpellData.range}
            duration={draggedSpellData.duration}
            level={draggedSpellData.level}
            element={draggedSpellData.element}
            damage={draggedSpellData.damage}
            disableInternalPositioning={true}
          />
        </div>,
        document.body
      )}
    </div>
  );
}

// Memoize to prevent unnecessary re-renders when parent re-renders
// Critical for performance with many spells
export const SpellSelectionSection = memo(SpellSelectionSectionComponent);
export default SpellSelectionSection;
