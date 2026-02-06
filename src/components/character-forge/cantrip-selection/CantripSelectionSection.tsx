'use client';

import React, { useState, useMemo, useRef, memo } from 'react';
import { CantripCard } from '@/components/character-forge';
import { CantripData } from '@/hooks/useCantripSelection';
import { useWindowWidth } from '@/hooks/useWindowWidth';

interface CantripSelectionSectionProps {
  cantripsKnown: number;
  slottedCantrips: (string | null)[];
  availableCantrips: CantripData[];
  draggedCantrip: string | null;
  cantripViewMode: 'grid' | 'table';
  cantripDragOffset: number;
  isCantripDragging: boolean;
  cantripCardScale: number;
  cantripCardContainerRef: (node: HTMLDivElement | null) => void;
  cantripCardContainerEl: HTMLDivElement | null;
  cantripCardsWrapperRef: React.RefObject<HTMLDivElement | null>;
  setSlottedCantrips: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  setDraggedCantrip: React.Dispatch<React.SetStateAction<string | null>>;
  setDragPosition: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  setCantripDragOffset: React.Dispatch<React.SetStateAction<number>>;
  setCantripViewMode: React.Dispatch<React.SetStateAction<'grid' | 'table'>>;
  handleCantripDragStart: (e: React.MouseEvent | React.TouchEvent) => void;
  handleCantripDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  handleCantripDragEnd: () => void;
  activeClassName: string;
  onConfirm?: () => void;
}

function CantripSelectionSectionComponent({
  cantripsKnown,
  slottedCantrips,
  availableCantrips,
  draggedCantrip,
  cantripViewMode,
  cantripDragOffset,
  isCantripDragging,
  cantripCardScale,
  cantripCardContainerRef,
  cantripCardContainerEl,
  cantripCardsWrapperRef,
  setSlottedCantrips,
  setDraggedCantrip,
  setDragPosition,
  setCantripDragOffset,
  setCantripViewMode,
  handleCantripDragStart,
  handleCantripDragMove,
  handleCantripDragEnd,
  activeClassName,
  onConfirm,
}: CantripSelectionSectionProps) {
  // Get window width for responsive scaling
  const { windowWidth } = useWindowWidth();
  
  // Responsive scale values - 20% smaller for 1080p screens
  const is1080p = windowWidth < 2000;
  const slotScale = is1080p ? 0.42 : 0.53;
  const cardScale = is1080p ? 0.46 : 0.58;
  const slotSizeMultiplier = is1080p ? 0.46 : 0.57;

  // School filter state
  const [selectedSchool, setSelectedSchool] = useState<string>('All');
  
  // Scrollbar dragging state
  const [isScrollbarDragging, setIsScrollbarDragging] = useState(false);
  const scrollbarRef = useRef<HTMLDivElement | null>(null);
  
  // Container ref for scroll calculations
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Get unique schools from available cantrips
  const schools = useMemo(() => {
    const uniqueSchools = [...new Set(availableCantrips.map(c => c.school))];
    return ['All', ...uniqueSchools.sort()];
  }, [availableCantrips]);
  
  // Filter cantrips by selected school and sort alphabetically
  const filteredCantrips = useMemo(() => {
    const cantripsToSort = selectedSchool === 'All' 
      ? [...availableCantrips] 
      : availableCantrips.filter(c => c.school === selectedSchool);
    
    return cantripsToSort.sort((a, b) => a.name.localeCompare(b.name));
  }, [availableCantrips, selectedSchool]);

  // VIRTUALIZATION: Fixed pixel dimensions for absolute positioning
  const cardLayout = useMemo(() => {
    const baseWidth = Math.min(windowWidth * 0.156, 600);
    const visualWidth = baseWidth * cardScale;
    const gap = 20;
    const step = visualWidth + gap;
    
    return { baseWidth, visualWidth, gap, step };
  }, [windowWidth, cardScale]);
  
  // Calculate visible range based on scroll offset
  const { startIndex, endIndex } = useMemo(() => {
    const scrollOffset = Math.abs(cantripDragOffset);
    const containerWidth = windowWidth;
    const visibleCount = Math.ceil(containerWidth / cardLayout.step) + 2;
    const buffer = 10;
    const rawStartIndex = Math.floor(scrollOffset / cardLayout.step);
    const start = Math.max(0, rawStartIndex - buffer);
    const end = Math.min(filteredCantrips.length - 1, rawStartIndex + visibleCount + buffer);
    
    return { startIndex: start, endIndex: end };
  }, [cantripDragOffset, windowWidth, cardLayout.step, filteredCantrips.length]);
  
  // Left padding before first card
  const cardListPadding = 30;
  
  // Total width of all cards for scrolling limits
  const totalWidth = filteredCantrips.length * cardLayout.step + cardListPadding * 2;

  // No cantrips for this class
  if (cantripsKnown === 0) {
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
          {activeClassName}
        </h3>
        <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', maxWidth: '400px' }}>
          This class does not learn cantrips at level 1. Your martial prowess comes from training and discipline, not arcane study.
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
        animation: 'slideInFromRight 0.5s ease-out forwards',
      }}
    >
      <style>
        {`
          @keyframes slideInFromRight {
            from {
              opacity: 0;
              transform: translateX(100px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>
      {/* Cantrip Slots Section */}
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
          {slottedCantrips.map((cantripId, index) => {
            const slottedCantripData = cantripId ? availableCantrips.find(c => c.id === cantripId) : null;
            return (
              <div
                key={index}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.4)';
                }}
                onDragLeave={(e) => {
                  e.currentTarget.style.borderColor = cantripId ? 'rgba(59, 130, 246, 0.5)' : 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
                  e.currentTarget.style.boxShadow = 'none';
                  if (draggedCantrip && !slottedCantrips.includes(draggedCantrip)) {
                    const newSlots = [...slottedCantrips];
                    newSlots[index] = draggedCantrip;
                    setSlottedCantrips(newSlots);
                  }
                  setDraggedCantrip(null);
                }}
                style={{
                  position: 'relative',
                  width: `calc(min(15.6vw, 600px) * ${slotSizeMultiplier})`,
                  height: `calc(min(27vw, 1040px) * ${slotSizeMultiplier})`,
                  backgroundColor: cantripId ? 'transparent' : 'rgba(0, 0, 0, 0.5)',
                  borderRadius: '8px',
                  border: cantripId ? '2px solid rgba(59, 130, 246, 0.5)' : '2px dashed rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  cursor: cantripId ? 'pointer' : 'default',
                  overflow: 'hidden',
                }}
                onClick={() => {
                  if (cantripId) {
                    const newSlots = [...slottedCantrips];
                    newSlots[index] = null;
                    setSlottedCantrips(newSlots);
                  }
                }}
              >
                {slottedCantripData ? (
                  <div style={{
                    transform: `scale(${slotScale})`,
                    transformOrigin: 'center center',
                  }}>
                    <CantripCard
                      name={slottedCantripData.name}
                      school={slottedCantripData.school}
                      description={slottedCantripData.description}
                      castingTime={slottedCantripData.castingTime}
                      range={slottedCantripData.range}
                      duration={slottedCantripData.duration}
                      components={slottedCantripData.components}
                      material={slottedCantripData.material}
                      element={slottedCantripData.element}
                      ritual={slottedCantripData.ritual}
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
          const allSlotsFilled = slottedCantrips.every(c => c !== null);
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
              Confirm Cantrips
            </button>
          );
        })()}
      </div>

      {/* Available Cantrips - Main Container */}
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
        {/* Header with Title and View Toggle */}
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
          }}>
            Available Cantrips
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
              onClick={() => setCantripViewMode('grid')}
              style={{
                padding: 'clamp(6px, 0.4vw, 10px)',
                borderRadius: 'clamp(4px, 0.28vw, 8px)',
                border: 'none',
                backgroundColor: cantripViewMode === 'grid' 
                  ? 'rgba(59, 130, 246, 0.8)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: cantripViewMode === 'grid' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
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
              onClick={() => setCantripViewMode('table')}
              style={{
                padding: 'clamp(6px, 0.4vw, 10px)',
                borderRadius: 'clamp(4px, 0.28vw, 8px)',
                border: 'none',
                backgroundColor: cantripViewMode === 'table' 
                  ? 'rgba(59, 130, 246, 0.8)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: cantripViewMode === 'table' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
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
        {cantripViewMode === 'table' ? (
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
                {filteredCantrips.map((cantrip) => {
                  const isSlotted = slottedCantrips.includes(cantrip.id);
                  return (
                    <tr 
                      key={cantrip.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
                        opacity: isSlotted ? 0.4 : 1,
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: '#fff', fontWeight: '500' }}>{cantrip.name}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)' }}>
                        <span style={{
                          backgroundColor: 'rgba(59, 130, 246, 0.2)',
                          color: '#3b82f6',
                          padding: 'clamp(2px, 0.15vw, 4px) clamp(6px, 0.4vw, 10px)',
                          borderRadius: 'clamp(3px, 0.2vw, 6px)',
                          fontSize: 'clamp(8px, 0.5vw, 11px)',
                          fontWeight: '600',
                        }}>
                          {cantrip.school}
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{cantrip.description}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'center' }}>
                        <button
                          onClick={() => {
                            if (!isSlotted) {
                              const emptySlotIndex = slottedCantrips.findIndex(s => s === null);
                              if (emptySlotIndex !== -1) {
                                const newSlots = [...slottedCantrips];
                                newSlots[emptySlotIndex] = cantrip.id;
                                setSlottedCantrips(newSlots);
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
                width: '100%',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div
                ref={(node) => {
                  cantripCardContainerRef(node);
                  containerRef.current = node;
                }}
                onWheel={(e) => {
                  e.preventDefault();
                  const containerWidth = containerRef.current?.clientWidth || 800;
                  const maxOffset = Math.min(0, containerWidth - totalWidth - 50);
                  setCantripDragOffset(prev => Math.max(maxOffset, Math.min(0, prev - e.deltaY)));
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
                  ref={cantripCardsWrapperRef}
                  style={{
                    position: 'relative',
                    width: `${totalWidth}px`,
                    height: '100%',
                    transform: `translateX(${cantripDragOffset}px)`,
                    transition: isCantripDragging ? 'none' : 'transform 0.1s ease-out',
                  }}
                >
                  {/* Render only visible cantrips with absolute positioning */}
                  {filteredCantrips.slice(startIndex, endIndex + 1).map((cantrip, idx) => {
                    const actualIndex = startIndex + idx;
                    const isSlotted = slottedCantrips.includes(cantrip.id);
                    const leftPosition = actualIndex * cardLayout.step + cardListPadding;
                    
                    return (
                      <div
                        key={cantrip.id}
                        draggable={!isSlotted}
                        onDragStart={(e) => {
                          if (!isSlotted) {
                            setDraggedCantrip(cantrip.id);
                            setDragPosition({ x: e.clientX, y: e.clientY });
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
                          setDraggedCantrip(null);
                          setDragPosition(null);
                        }}
                        onClick={() => {
                          if (!isSlotted) {
                            const emptySlotIndex = slottedCantrips.findIndex(s => s === null);
                            if (emptySlotIndex !== -1) {
                              const newSlots = [...slottedCantrips];
                              newSlots[emptySlotIndex] = cantrip.id;
                              setSlottedCantrips(newSlots);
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
                          opacity: draggedCantrip === cantrip.id ? 0.3 : (isSlotted ? 0.4 : 1),
                          transition: 'opacity 0.2s ease',
                        }}
                      >
                        <CantripCard
                          name={cantrip.name}
                          school={cantrip.school}
                          description={cantrip.description}
                          castingTime={cantrip.castingTime}
                          range={cantrip.range}
                          duration={cantrip.duration}
                          components={cantrip.components}
                          material={cantrip.material}
                          element={cantrip.element}
                          ritual={cantrip.ritual}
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
              const containerWidth = containerRef.current?.clientWidth || windowWidth * 0.9;
              const scrollableDistance = Math.max(1, totalWidth - containerWidth);
              const thumbWidth = Math.max(10, (containerWidth / totalWidth) * 100);
              const scrollProgress = Math.abs(cantripDragOffset) / scrollableDistance;
              const thumbPosition = scrollProgress * (100 - thumbWidth);
              
              return (
                <div 
                  ref={scrollbarRef}
                  onClick={(e) => {
                    if (!scrollbarRef.current) return;
                    const rect = scrollbarRef.current.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    const percentage = clickX / rect.width;
                    const newOffset = -percentage * scrollableDistance;
                    setCantripDragOffset(Math.max(-scrollableDistance, Math.min(0, newOffset)));
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsScrollbarDragging(true);
                    const handleMouseMove = (ev: MouseEvent) => {
                      if (!scrollbarRef.current) return;
                      const rect = scrollbarRef.current.getBoundingClientRect();
                      const clickX = ev.clientX - rect.left;
                      const percentage = Math.max(0, Math.min(1, clickX / rect.width));
                      const newOffset = -percentage * scrollableDistance;
                      setCantripDragOffset(Math.max(-scrollableDistance, Math.min(0, newOffset)));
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
                    transition: (isCantripDragging || isScrollbarDragging) ? 'none' : 'left 0.1s ease-out',
                    cursor: 'grab',
                  }} />
                </div>
              );
            })()}
          </>
        )}
      </div>
    </div>
  );
}

// Memoize to prevent unnecessary re-renders when parent re-renders
// Critical for performance with many cantrips
export const CantripSelectionSection = memo(CantripSelectionSectionComponent);
