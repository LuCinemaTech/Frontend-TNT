'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName, getLineageLore } from '@/utils/lineageUtils';
import SpellCard from './SpellCard';
import CantripCard from './CantripCard';
import PassiveCard from './PassiveCard';

// 2024 D&D races that can choose Small or Medium size
const RACES_2024_CHOOSE_SIZE = ['aasimar', 'dragonborn', 'goliath', 'orc', 'tiefling'];

interface AbilitiesPanelProps {
  bloodline: SubRace;
  parentRace: Race;
  viewMode: 'bloodline' | 'lineage';
  showAbilitiesPanel: boolean;
  selectedSize?: 'Small' | 'Medium';
  onSizeChange?: (size: 'Small' | 'Medium') => void;
}

// Responsive info panel dimensions - scales based on viewport
const PANEL_WIDTH = 'calc(100% - 100px)';
const PANEL_HEIGHT = '100%';

export default function AbilitiesPanel({
  bloodline,
  parentRace,
  viewMode,
  showAbilitiesPanel,
  selectedSize,
  onSizeChange
}: AbilitiesPanelProps) {

  const lineageLore = getLineageLore(bloodline);
  const [cardContainerEl, setCardContainerEl] = useState<HTMLDivElement | null>(null);
  const [cardScale, setCardScale] = useState(0.35);
  const [legacyMapping, setLegacyMapping] = useState<any>(null);
  const [cantripsData, setCantripsData] = useState<any>(null);
  const [spellsData, setSpellsData] = useState<any>(null);
  const [passivesData, setPassivesData] = useState<any>(null);
  
  // Load spell data from separate JSON files
  useEffect(() => {
    Promise.all([
      fetch('/data/fiendish-legacy-mapping.json').then(res => res.json()),
      fetch('/data/cantrips.json').then(res => res.json()),
      fetch('/data/spells.json').then(res => res.json()),
      fetch('/data/passives.json').then(res => res.json())
    ])
      .then(([mapping, cantrips, spells, passives]) => {
        setLegacyMapping(mapping);
        setCantripsData(cantrips);
        setPassivesData(passives);
        setSpellsData(spells);
      })
      .catch(err => console.error('Failed to load spell data:', err));
  }, []);
  
  // Callback ref - triggers when element mounts/unmounts
  const cardContainerRef = useCallback((node: HTMLDivElement | null) => {
    setCardContainerEl(node);
  }, []);
  
  // Calculate scale based on container height
  useEffect(() => {
    if (!cardContainerEl) return;
    
    const calculateScale = () => {
      const containerHeight = cardContainerEl.clientHeight;
      if (containerHeight === 0) return;
      
      const vwHeight = window.innerWidth * 0.27;
      const cardNaturalHeight = Math.min(vwHeight, 1040);
      const scale = (containerHeight * 0.95) / cardNaturalHeight;
      setCardScale(Math.max(0.2, Math.min(scale, 1)));
    };
    
    calculateScale();
    window.addEventListener('resize', calculateScale);
    const resizeObserver = new ResizeObserver(calculateScale);
    resizeObserver.observe(cardContainerEl);
    
    return () => {
      window.removeEventListener('resize', calculateScale);
      resizeObserver.disconnect();
    };
  }, [cardContainerEl, showAbilitiesPanel]);
  
  // Check if this race can choose size
  const raceName = parentRace.name?.toLowerCase() || '';
  const canChooseSize = RACES_2024_CHOOSE_SIZE.some(r => raceName.includes(r));
  const sizeStr = parentRace.size?.toLowerCase() || '';
  const hasMultipleSizes = sizeStr.includes(' or ') || 
    (sizeStr.includes('small') && sizeStr.includes('medium'));
  const showSizeSelector = canChooseSize || hasMultipleSizes;
  
  // Local state for size selection if no external control
  const [localSelectedSize, setLocalSelectedSize] = useState<'Small' | 'Medium'>('Medium');
  const currentSize = selectedSize ?? localSelectedSize;
  
  // Drag slide state for abilities
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragStartOffset = useRef(0);
  const lastDragX = useRef(0);
  const velocityRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    // Don't start drag on right-click (used for card zoom)
    if ('button' in e && e.button !== 0) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setIsDragging(true);
    dragStartX.current = clientX;
    dragStartOffset.current = dragOffset;
    lastDragX.current = clientX;
    velocityRef.current = 0;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  };
  
  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const delta = clientX - dragStartX.current;
    velocityRef.current = clientX - lastDragX.current;
    lastDragX.current = clientX;
    setDragOffset(dragStartOffset.current + delta);
  };
  
  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    // Apply momentum
    const momentum = velocityRef.current * 8;
    let currentOffset = dragOffset;
    let currentVelocity = momentum;
    
    const animate = () => {
      currentVelocity *= 0.92; // friction
      currentOffset += currentVelocity;
      
      // Clamp to bounds (don't scroll past start)
      if (currentOffset > 0) {
        currentOffset = 0;
        currentVelocity = 0;
      }
      
      setDragOffset(currentOffset);
      
      if (Math.abs(currentVelocity) > 0.5) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    
    animationRef.current = requestAnimationFrame(animate);
  };
  
  const handleSizeSelect = (size: 'Small' | 'Medium') => {
    if (onSizeChange) {
      onSizeChange(size);
    } else {
      setLocalSelectedSize(size);
    }
  };
  
  const displayName = viewMode === 'lineage' 
    ? getLineageName(bloodline)
    : bloodline.name;

  return (
    <>
    <div
      style={{
        width: PANEL_WIDTH,
        height: PANEL_HEIGHT,
        flexShrink: 0,
        margin: '0 50px 0 30px',
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(14px, 1vw, 24px)',
        opacity: showAbilitiesPanel ? 1 : 0,
        transform: showAbilitiesPanel ? 'translateX(0)' : 'translateX(30px)',
        transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
        pointerEvents: showAbilitiesPanel ? 'auto' : 'none',
      }}
    >
      {/* Top Two Boxes - Side by Side (OUTSIDE the main container) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 'clamp(14px, 1vw, 24px)',
        flexShrink: 0
      }}>
        {/* LEFT BOX - Title/Header Info */}
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          borderRadius: 'clamp(10px, 0.7vw, 16px)',
          padding: 'clamp(12px, 0.9vw, 24px)',
          border: '2px solid rgba(255, 107, 53, 0.4)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <h2 style={{
            color: '#ff6b35',
            fontSize: 'clamp(10px, 0.65vw, 14px)',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            marginBottom: 'clamp(4px, 0.35vw, 10px)'
          }}>
            {viewMode === 'lineage' ? 'Lineage' : 'Bloodline'}
          </h2>
          <h3 style={{
            color: '#fff',
            fontSize: 'clamp(22px, 1.5vw, 38px)',
            fontWeight: 'bold',
            marginBottom: 'clamp(3px, 0.25vw, 6px)',
            textShadow: '0 2px 20px rgba(255, 107, 53, 0.3)',
            lineHeight: '1.1'
          }}>
            {displayName}
          </h3>
          {viewMode === 'lineage' && (
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 'clamp(10px, 0.65vw, 14px)', marginTop: 'clamp(2px, 0.2vw, 4px)' }}>
              {bloodline.name}
            </p>
          )}
          {/* Description in left box */}
          <p style={{
            color: 'rgba(255, 255, 255, 0.75)',
            fontSize: 'clamp(10px, 0.65vw, 14px)',
            lineHeight: '1.5',
            marginTop: 'clamp(6px, 0.5vw, 12px)'
          }}>
            {bloodline.description}
          </p>

          {/* Racial Traits */}
          <div style={{
            backgroundColor: 'rgba(255, 107, 53, 0.08)',
            borderRadius: 'clamp(4px, 0.28vw, 8px)',
            padding: 'clamp(6px, 0.4vw, 12px)',
            border: '1px solid rgba(255, 107, 53, 0.2)',
            marginTop: 'clamp(4px, 0.28vw, 8px)'
          }}>
            <span style={{
              color: '#ff6b35',
              fontSize: 'clamp(7px, 0.45vw, 10px)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Racial Traits
            </span>
            <div style={{ marginTop: 'clamp(4px, 0.28vw, 8px)', display: 'flex', flexWrap: 'wrap', gap: 'clamp(3px, 0.2vw, 6px)' }}>
              {[...new Set([...bloodline.traits, ...parentRace.traits])].map((trait, i) => (
                <span
                  key={i}
                  style={{
                    backgroundColor: 'rgba(255, 107, 53, 0.2)',
                    border: '1px solid rgba(255, 107, 53, 0.4)',
                    borderRadius: 'clamp(2px, 0.13vw, 4px)',
                    padding: 'clamp(2px, 0.13vw, 4px) clamp(4px, 0.28vw, 8px)',
                    fontSize: 'clamp(8px, 0.52vw, 12px)',
                    fontWeight: '600',
                    color: '#ff6b35'
                  }}
                >
                  {trait}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT BOX - Stats, Languages, Traits */}
        <div style={{
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          borderRadius: 'clamp(10px, 0.7vw, 16px)',
          padding: 'clamp(10px, 0.7vw, 18px)',
          border: '2px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(6px, 0.45vw, 12px)'
        }}>
          {/* Stats Grid - 2x2 */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'clamp(5px, 0.35vw, 10px)'
          }}>
            {/* Ability Bonus */}
            <div style={{
              backgroundColor: 'rgba(255, 107, 53, 0.15)',
              borderRadius: 'clamp(4px, 0.28vw, 8px)',
              padding: 'clamp(6px, 0.4vw, 12px)',
              textAlign: 'center',
              border: '1px solid rgba(255, 107, 53, 0.3)'
            }}>
              <span style={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: 'clamp(7px, 0.45vw, 10px)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Ability Bonus
              </span>
              <p style={{
                color: '#ff6b35',
                fontSize: 'clamp(9px, 0.6vw, 14px)',
                fontWeight: '700',
                marginTop: 'clamp(2px, 0.13vw, 4px)'
              }}>
                {bloodline.abilityBonus}
              </p>
            </div>

            {/* Size */}
            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: 'clamp(4px, 0.28vw, 8px)',
              padding: 'clamp(6px, 0.4vw, 12px)',
              textAlign: 'center'
            }}>
              <span style={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: 'clamp(7px, 0.45vw, 10px)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Size
              </span>
              {showSizeSelector ? (
                <div style={{
                  display: 'flex',
                  gap: 'clamp(3px, 0.2vw, 6px)',
                  justifyContent: 'center',
                  marginTop: 'clamp(2px, 0.13vw, 4px)'
                }}>
                  <button
                    onClick={() => handleSizeSelect('Small')}
                    style={{
                      backgroundColor: currentSize === 'Small' ? 'rgba(255, 107, 53, 0.4)' : 'rgba(255, 255, 255, 0.1)',
                      border: currentSize === 'Small' ? '2px solid #ff6b35' : '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: 'clamp(2px, 0.13vw, 4px)',
                      padding: 'clamp(2px, 0.13vw, 4px) clamp(4px, 0.28vw, 8px)',
                      color: currentSize === 'Small' ? '#ff6b35' : '#fff',
                      fontSize: 'clamp(8px, 0.52vw, 12px)',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Small
                  </button>
                  <button
                    onClick={() => handleSizeSelect('Medium')}
                    style={{
                      backgroundColor: currentSize === 'Medium' ? 'rgba(255, 107, 53, 0.4)' : 'rgba(255, 255, 255, 0.1)',
                      border: currentSize === 'Medium' ? '2px solid #ff6b35' : '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: 'clamp(2px, 0.13vw, 4px)',
                      padding: 'clamp(2px, 0.13vw, 4px) clamp(4px, 0.28vw, 8px)',
                      color: currentSize === 'Medium' ? '#ff6b35' : '#fff',
                      fontSize: 'clamp(8px, 0.52vw, 12px)',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Medium
                  </button>
                </div>
              ) : (
                <p style={{
                  color: '#fff',
                  fontSize: 'clamp(9px, 0.6vw, 14px)',
                  fontWeight: '700',
                  marginTop: 'clamp(2px, 0.13vw, 4px)'
                }}>
                  {parentRace.size}
                </p>
              )}
            </div>

            {/* Speed */}
            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: 'clamp(4px, 0.28vw, 8px)',
              padding: 'clamp(6px, 0.4vw, 12px)',
              textAlign: 'center'
            }}>
              <span style={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: 'clamp(7px, 0.45vw, 10px)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Speed
              </span>
              <p style={{
                color: '#fff',
                fontSize: 'clamp(9px, 0.6vw, 14px)',
                fontWeight: '700',
                marginTop: 'clamp(2px, 0.13vw, 4px)'
              }}>
                {parentRace.speed}
              </p>
            </div>

            {/* Base Race */}
            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: 'clamp(4px, 0.28vw, 8px)',
              padding: 'clamp(6px, 0.4vw, 12px)',
              textAlign: 'center'
            }}>
              <span style={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: 'clamp(7px, 0.45vw, 10px)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Base Race
              </span>
              <p style={{
                color: '#fff',
                fontSize: 'clamp(9px, 0.6vw, 14px)',
                fontWeight: '700',
                marginTop: 'clamp(2px, 0.13vw, 4px)'
              }}>
                {parentRace.name}
              </p>
            </div>
          </div>

          {/* Languages */}
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderRadius: 'clamp(4px, 0.28vw, 8px)',
            padding: 'clamp(6px, 0.4vw, 12px)'
          }}>
            <span style={{
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: 'clamp(7px, 0.45vw, 10px)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Languages
            </span>
            <div style={{ marginTop: 'clamp(4px, 0.28vw, 8px)', display: 'flex', flexWrap: 'wrap', gap: 'clamp(3px, 0.2vw, 6px)' }}>
              {parentRace.languages.map((lang, i) => (
                <span
                  key={i}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: 'clamp(2px, 0.13vw, 4px)',
                    padding: 'clamp(2px, 0.13vw, 4px) clamp(4px, 0.28vw, 8px)',
                    fontSize: 'clamp(8px, 0.52vw, 12px)',
                    color: '#fff'
                  }}
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Container - Below the two boxes */}
      <div
        style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.92)',
          borderRadius: 'clamp(12px, 0.83vw, 20px)',
          padding: 'clamp(16px, 1.2vw, 32px)',
          border: '2px solid rgba(255, 107, 53, 0.4)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
      {viewMode === 'lineage' && (() => {
        // Get the lineage type from the bloodline name
        const lineageName = getLineageName(bloodline, false).toLowerCase();
        
        // Wait for all data to load
        if (!legacyMapping || !cantripsData || !spellsData || !passivesData) return <div style={{ color: 'white' }}>Loading spells...</div>;
        
        const legacy = legacyMapping.legacies[lineageName];
        if (!legacy) return null;
        
        // Helper function to find a spell in spells.json by name
        const findSpell = (name: string) => {
          for (const level of Object.values(spellsData) as any[]) {
            const spell = level.find((s: any) => s.name === name);
            if (spell) return spell;
          }
          return null;
        };
        
        // Helper function to find a cantrip by name (check cantrips.json first, then spells.json Cantrip array)
        const findCantrip = (name: string) => {
          // Check cantrips.json (keyed by slug)
          const slug = name.toLowerCase().replace(/\s+/g, '-');
          if (cantripsData[slug]) {
            return cantripsData[slug];
          }
          // Fallback to spells.json Cantrip array
          const cantripArray = spellsData['Cantrip'] || [];
          return cantripArray.find((s: any) => s.name === name);
        };
        
        // Helper function to find a passive by trait name
        const findPassive = (traitName: string) => {
          const slug = traitName.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '');
          return passivesData[slug] || null;
        };
        
        // Get all racial traits (combined from parent race and bloodline)
        const allTraits = [...new Set([...parentRace.traits, ...bloodline.traits])];
        
        // Get passive abilities for the traits
        const passiveAbilities = allTraits
          .map(trait => findPassive(trait))
          .filter(Boolean);
        
        // Get the spells for this lineage
        const thaumaturgy = findCantrip(legacyMapping.baseCantrip);
        const legacyCantrip = findCantrip(legacy.cantrip);
        const level3Spell = findSpell(legacy.level3Spell);
        const level5Spell = findSpell(legacy.level5Spell);
        
        return (
          <div 
            ref={cardContainerRef}
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
            style={{ 
              height: '100%', 
              width: '100%',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'flex-start',
              overflow: 'hidden',
              position: 'relative',
              gap: `calc(min(15.6vw, 600px) * ${cardScale} * 0.55)`,
              cursor: isDragging ? 'grabbing' : 'grab',
              userSelect: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: `calc(min(15.6vw, 600px) * ${cardScale} * 0.55)`,
                transform: `translateX(${dragOffset}px)`,
                transition: isDragging ? 'none' : 'transform 0.1s ease-out',
              }}
            >
            {/* Racial Passive Abilities */}
            {passiveAbilities.map((passive: any, index: number) => (
              <div 
                key={`passive-${index}`}
                style={{ 
                  position: 'relative',
                  marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                  transform: `scale(${cardScale})`,
                  transformOrigin: 'center center',
                }}>
                <PassiveCard
                  name={passive.name}
                  type={passive.type}
                  source={passive.source}
                  description={passive.description}
                  duration={passive.duration}
                  effect={passive.effect}
                  damageType={passive.damageType}
                  range={passive.range}
                  bonus={passive.bonus}
                  skill={passive.skill}
                  uses={passive.uses}
                />
              </div>
            ))}
            {/* Thaumaturgy - Base cantrip all tieflings get */}
            {thaumaturgy && (
              <div 
                style={{ 
                  position: 'relative',
                  marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                  transform: `scale(${cardScale})`,
                  transformOrigin: 'center center',
                }}>
                <CantripCard
                  name={thaumaturgy.name}
                  school={thaumaturgy.school}
                  castingTime={thaumaturgy.castingTime}
                  range={thaumaturgy.range}
                  duration={thaumaturgy.duration}
                  description={thaumaturgy.description}
                />
              </div>
            )}
            
            {/* Legacy Cantrip - Specific to the lineage */}
            {legacyCantrip && (
              <div 
                style={{ 
                  position: 'relative',
                  marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                  transform: `scale(${cardScale})`,
                  transformOrigin: 'center center',
                }}>
                <CantripCard
                  name={legacyCantrip.name}
                  school={legacyCantrip.school}
                  castingTime={legacyCantrip.castingTime}
                  range={legacyCantrip.range}
                  duration={legacyCantrip.duration}
                  description={legacyCantrip.description}
                />
              </div>
            )}
            
            {/* Level 3 Spell */}
            {level3Spell && (
              <div 
                style={{ 
                  position: 'relative',
                  marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                  transform: `scale(${cardScale})`,
                  transformOrigin: 'center center',
                }}>
                <SpellCard
                  name={level3Spell.name}
                  level={3}
                  school={level3Spell.school}
                  castingTime={level3Spell.castingTime}
                  range={level3Spell.range}
                  duration={level3Spell.duration}
                  description={level3Spell.description}
                />
              </div>
            )}
            
            {/* Level 5 Spell */}
            {level5Spell && (
              <div 
                style={{ 
                  position: 'relative',
                  marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                  transform: `scale(${cardScale})`,
                  transformOrigin: 'center center',
                }}>
                <SpellCard
                  name={level5Spell.name}
                  level={5}
                  school={level5Spell.school}
                  castingTime={level5Spell.castingTime}
                  range={level5Spell.range}
                  duration={level5Spell.duration}
                  description={level5Spell.description}
                />
              </div>
            )}
            </div>
          </div>
        );
      })()}

      </div>
    </div>
    </>
  );
}
