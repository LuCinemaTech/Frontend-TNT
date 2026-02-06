'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName, getLineageLore } from '@/utils/lineageUtils';
import { SpellCard, CantripCard, PassiveCard } from '@/components/general/cards';
import { spellsApi, passivesApi } from '@/utils/api';
import { getLanguageStyle } from '@/lib/styleUtils';
import { getPassiveBaseImage, getPassiveLayerImage, getCantripBaseImage, getCantripLayerImage, getSpellBaseImage, getSpellLayerImage } from '@/lib/imageUtils';

// Track which images exist (loaded successfully) vs don't exist (404)
declare global {
  interface Window {
    __preloadedImages?: Set<string>;
    __failedImages?: Set<string>;
  }
}

// Preload an image and track success/failure
function preloadImage(src: string) {
  // Skip if already processed
  if (typeof window !== 'undefined') {
    if (window.__preloadedImages?.has(src) || window.__failedImages?.has(src)) return;
  }
  
  const img = new window.Image();
  img.onload = () => {
    if (typeof window !== 'undefined') {
      window.__preloadedImages = window.__preloadedImages || new Set();
      window.__preloadedImages.add(src);
    }
  };
  img.onerror = () => {
    if (typeof window !== 'undefined') {
      window.__failedImages = window.__failedImages || new Set();
      window.__failedImages.add(src);
    }
  };
  img.src = src;
}

// Preload ALL card images - both base AND layer versions
// This lets CardStyle know which ones exist before trying to render
function preloadAbilityImages(name: string, type: 'passive' | 'cantrip' | 'spell') {
  const getBase = type === 'passive' ? getPassiveBaseImage : type === 'cantrip' ? getCantripBaseImage : getSpellBaseImage;
  const getLayer = type === 'passive' ? getPassiveLayerImage : type === 'cantrip' ? getCantripLayerImage : getSpellLayerImage;
  
  // Preload BASE image (non-layer fallback)
  preloadImage(getBase(name));
  
  // Preload ALL layer images (layer1, layer2, layer3)
  for (let i = 1; i <= 3; i++) {
    preloadImage(getLayer(name, i));
  }
}

// 2024 D&D races that can choose Small or Medium size
const RACES_2024_CHOOSE_SIZE = ['aasimar', 'dragonborn', 'goliath', 'orc', 'tiefling'];

interface AbilitiesPanelProps {
  bloodline: SubRace;
  parentRace: Race;
  viewMode: 'bloodline' | 'lineage';
  showAbilitiesPanel: boolean;
  selectedSize?: 'Small' | 'Medium';
  onSizeChange?: (size: 'Small' | 'Medium') => void;
  characterLevel?: number; // Current character level for unlocking spells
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
  onSizeChange,
  characterLevel = 1,
}: AbilitiesPanelProps) {

  // Early return if bloodline is undefined
  if (!bloodline) {
    return null;
  }

  const lineageLore = getLineageLore(bloodline);
  const [cardContainerEl, setCardContainerEl] = useState<HTMLDivElement | null>(null);
  const [cardScale, setCardScale] = useState(0.35);
  const [legacyMapping, setLegacyMapping] = useState<any>(null);
  const [cantripsData, setCantripsData] = useState<any>(null);
  const [spellsData, setSpellsData] = useState<any>(null);
  const [passivesData, setPassivesData] = useState<any>(null);
  
  // View mode state for abilities panel
  const [abilityViewMode, setAbilityViewMode] = useState<'grid' | 'table'>('grid');
  const [abilityFilter, setAbilityFilter] = useState<'all' | 'passives' | 'cantrips' | 'spells'>('all');
  
  // Load spell data from API
  useEffect(() => {
    Promise.all([
      fetch('/data/fiendish-legacy-mapping.json').then(res => res.json()), // Keep mapping file locally
      spellsApi.getCantrips(),
      spellsApi.getAll(),
      passivesApi.getAll()
    ])
      .then(([mapping, cantripsArray, spellsArray, passivesArray]) => {
        setLegacyMapping(mapping);
        // Convert cantrips array to object keyed by slug
        const cantripsObj: Record<string, any> = {};
        cantripsArray.forEach((c: any) => {
          cantripsObj[c.slug] = c;
        });
        setCantripsData(cantripsObj);
        // Convert passives array to object keyed by slug, with type mapped from passive_type
        const passivesObj: Record<string, any> = {};
        passivesArray.forEach((p: any) => {
          passivesObj[p.slug] = {
            ...p,
            type: p.passive_type || 'skill',
            damageType: p.damage_type,
          };
        });
        setPassivesData(passivesObj);
        // Group spells by level as arrays
        const spellsByLevel: Record<string, any[]> = {};
        spellsArray.forEach((s: any) => {
          const level = s.level || '1st Level';
          if (!spellsByLevel[level]) {
            spellsByLevel[level] = [];
          }
          spellsByLevel[level].push({
            name: s.name,
            level: s.level,
            school: s.school,
            castingTime: s.casting_time,
            range: s.spell_range,
            duration: s.duration,
            description: s.description,
          });
        });
        setSpellsData(spellsByLevel);
      })
      .catch(err => console.error('Failed to load spell data:', err));
  }, []);
  
  // PRELOAD ALL CARD IMAGES when data loads - so zoom is instant
  useEffect(() => {
    if (!passivesData || !cantripsData || !spellsData || !legacyMapping || !bloodline || !parentRace) return;
    
    // Get all racial traits
    const allTraits = [...new Set([...parentRace.traits, ...bloodline.traits])];
    const legacyTraitNames = ['infernal legacy', 'abyssal legacy', 'chthonic legacy'];
    
    // Preload passive ability images
    allTraits
      .filter(trait => !legacyTraitNames.includes(trait.toLowerCase()))
      .forEach(trait => {
        const slug = trait.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '');
        if (passivesData[slug]) {
          preloadAbilityImages(passivesData[slug].name, 'passive');
        }
      });
    
    // Preload legacy cantrips and spells
    const legacyTrait = allTraits.find(trait => legacyTraitNames.includes(trait.toLowerCase()));
    if (legacyTrait) {
      const legacyName = legacyTrait.toLowerCase().replace(' legacy', '');
      const legacy = legacyMapping.legacies?.[legacyName];
      if (legacy) {
        // Base cantrip (thaumaturgy)
        if (legacyMapping.baseCantrip) {
          preloadAbilityImages(legacyMapping.baseCantrip, 'cantrip');
        }
        // Legacy cantrip
        if (legacy.cantrip) {
          preloadAbilityImages(legacy.cantrip, 'cantrip');
        }
        // Legacy spells
        if (legacy.level3Spell) {
          preloadAbilityImages(legacy.level3Spell, 'spell');
        }
        if (legacy.level5Spell) {
          preloadAbilityImages(legacy.level5Spell, 'spell');
        }
      }
    }
  }, [passivesData, cantripsData, spellsData, legacyMapping, bloodline, parentRace]);
  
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
  const cardsWrapperRef = useRef<HTMLDivElement>(null);
  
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
              {(() => {
                const legacyTraits = ['infernal legacy', 'abyssal legacy', 'chthonic legacy'];
                // Find which legacy the bloodline has
                const bloodlineLegacy = bloodline.traits.find(t => legacyTraits.includes(t.toLowerCase()));
                // Filter parent race traits to remove any legacy trait (bloodline's legacy will be included from bloodline.traits)
                const filteredParentTraits = bloodlineLegacy 
                  ? parentRace.traits.filter(t => !legacyTraits.includes(t.toLowerCase()))
                  : parentRace.traits;
                return [...new Set([...bloodline.traits, ...filteredParentTraits])].map((trait, i) => (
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
                ));
              })()}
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
                Choose your own Ability Bonus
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
                      border: currentSize === 'Small' ? '2px solid #ff6b35' : '2px solid rgba(255, 255, 255, 0.2)',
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
                      border: currentSize === 'Medium' ? '2px solid #ff6b35' : '2px solid rgba(255, 255, 255, 0.2)',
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
              letterSpacing: '0.5px',
              display: 'block',
              textAlign: 'center'
            }}>
              Languages
            </span>
            <div style={{ marginTop: 'clamp(4px, 0.28vw, 8px)', display: 'flex', gap: 'clamp(3px, 0.2vw, 6px)' }}>
              {parentRace.languages.map((lang, i) => {
                const langStyle = getLanguageStyle(lang);
                return (
                  <span
                    key={i}
                    style={{
                      flex: 1,
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: 'clamp(2px, 0.13vw, 4px)',
                      padding: 'clamp(4px, 0.28vw, 8px) clamp(6px, 0.4vw, 12px)',
                      fontSize: 'clamp(10px, 0.65vw, 14px)',
                      fontWeight: '600',
                      color: langStyle.color,
                      textShadow: langStyle.textShadow,
                      border: langStyle.border,
                      boxShadow: langStyle.boxShadow,
                      textAlign: 'center'
                    }}
                  >
                    {lang}
                  </span>
                );
              })}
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
        {/* Header with Filter Tabs and View Toggle */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'clamp(12px, 0.8vw, 20px)',
          flexShrink: 0,
        }}>
          {/* Filter Tabs */}
          <div style={{
            display: 'flex',
            gap: 'clamp(4px, 0.3vw, 8px)',
          }}>
            {(['all', 'passives', 'cantrips', 'spells'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setAbilityFilter(filter)}
                style={{
                  padding: 'clamp(4px, 0.3vw, 8px) clamp(8px, 0.6vw, 16px)',
                  borderRadius: 'clamp(4px, 0.28vw, 8px)',
                  border: 'none',
                  backgroundColor: abilityFilter === filter 
                    ? 'rgba(255, 107, 53, 0.8)' 
                    : 'rgba(255, 255, 255, 0.1)',
                  color: abilityFilter === filter ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                  fontSize: 'clamp(9px, 0.55vw, 13px)',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s ease',
                }}
              >
                {filter}
              </button>
            ))}
          </div>
          
          {/* View Toggle */}
          <div style={{
            display: 'flex',
            gap: 'clamp(4px, 0.25vw, 6px)',
          }}>
            <button
              onClick={() => setAbilityViewMode('grid')}
              style={{
                padding: 'clamp(6px, 0.4vw, 10px)',
                borderRadius: 'clamp(4px, 0.28vw, 8px)',
                border: 'none',
                backgroundColor: abilityViewMode === 'grid' 
                  ? 'rgba(255, 107, 53, 0.8)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: abilityViewMode === 'grid' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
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
              onClick={() => setAbilityViewMode('table')}
              style={{
                padding: 'clamp(6px, 0.4vw, 10px)',
                borderRadius: 'clamp(4px, 0.28vw, 8px)',
                border: 'none',
                backgroundColor: abilityViewMode === 'table' 
                  ? 'rgba(255, 107, 53, 0.8)' 
                  : 'rgba(255, 255, 255, 0.1)',
                color: abilityViewMode === 'table' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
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

      {viewMode === 'bloodline' && (() => {
        // Wait for data to load
        if (!passivesData || !legacyMapping || !cantripsData || !spellsData) return <div style={{ color: 'white' }}>Loading abilities...</div>;
        
        // Helper function to find a passive by trait name
        const findPassive = (traitName: string) => {
          const slug = traitName.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '');
          return passivesData[slug] || null;
        };
        
        // Helper function to find a spell in spells.json by name
        const findSpell = (name: string) => {
          for (const level of Object.values(spellsData) as any[]) {
            const spell = level.find((s: any) => s.name === name);
            if (spell) return spell;
          }
          return null;
        };
        
        // Helper function to find a cantrip by name
        const findCantrip = (name: string) => {
          const slug = name.toLowerCase().replace(/\s+/g, '-');
          if (cantripsData[slug]) {
            return cantripsData[slug];
          }
          const cantripArray = spellsData['Cantrip'] || [];
          return cantripArray.find((s: any) => s.name === name);
        };
        
        // Get all racial traits (combined from parent race and bloodline)
        const allTraits = [...new Set([...parentRace.traits, ...bloodline.traits])];
        
        // Get passive abilities for the traits (excluding legacy traits which grant spells)
        const legacyTraitNames = ['infernal legacy', 'abyssal legacy', 'chthonic legacy'];
        const passiveAbilities = allTraits
          .filter(trait => !legacyTraitNames.includes(trait.toLowerCase()))
          .map(trait => findPassive(trait))
          .filter(Boolean);
        
        // Check if bloodline has a legacy trait and get the legacy spells
        let legacyCantrip = null;
        let level3Spell = null;
        let level5Spell = null;
        let thaumaturgy = null;
        
        const legacyTrait = allTraits.find(trait => legacyTraitNames.includes(trait.toLowerCase()));
        if (legacyTrait) {
          const legacyName = legacyTrait.toLowerCase().replace(' legacy', '');
          const legacy = legacyMapping.legacies[legacyName];
          if (legacy) {
            thaumaturgy = findCantrip(legacyMapping.baseCantrip);
            legacyCantrip = findCantrip(legacy.cantrip);
            level3Spell = findSpell(legacy.level3Spell);
            level5Spell = findSpell(legacy.level5Spell);
          }
        }
        
        // Check if we have any abilities to show
        const hasAbilities = passiveAbilities.length > 0 || thaumaturgy || legacyCantrip || level3Spell || level5Spell;
        
        if (!hasAbilities) {
          return (
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: 'clamp(12px, 0.8vw, 16px)'
            }}>
              No racial abilities found for this bloodline
            </div>
          );
        }

        // Filter abilities based on abilityFilter
        const showPassives = abilityFilter === 'all' || abilityFilter === 'passives';
        const showCantrips = abilityFilter === 'all' || abilityFilter === 'cantrips';
        const showSpells = abilityFilter === 'all' || abilityFilter === 'spells';

        // Collect all cantrips
        const cantrips = [thaumaturgy, legacyCantrip].filter(Boolean);
        // Collect all spells
        const spells = [
          level3Spell ? { ...level3Spell, unlockLevel: 3, locked: characterLevel < 3 } : null,
          level5Spell ? { ...level5Spell, unlockLevel: 5, locked: characterLevel < 5 } : null,
        ].filter(Boolean);

        // Check if any abilities match filter
        const hasFilteredAbilities = 
          (showPassives && passiveAbilities.length > 0) ||
          (showCantrips && cantrips.length > 0) ||
          (showSpells && spells.length > 0);

        if (!hasFilteredAbilities) {
          return (
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: 'clamp(12px, 0.8vw, 16px)'
            }}>
              No {abilityFilter === 'all' ? 'abilities' : abilityFilter} found
            </div>
          );
        }

        // Table View
        if (abilityViewMode === 'table') {
          return (
            <div style={{
              height: '100%',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 'clamp(10px, 0.65vw, 14px)',
              }}>
                <thead>
                  <tr style={{
                    borderBottom: '1px solid rgba(255, 107, 53, 0.3)',
                    position: 'sticky',
                    top: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.95)',
                    zIndex: 1,
                  }}>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Name</th>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Type</th>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Action</th>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Passives */}
                  {showPassives && passiveAbilities.map((passive: any, index: number) => (
                    <tr 
                      key={`passive-${index}`}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: '#fff', fontWeight: '500' }}>{passive.name}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)' }}>
                        <span style={{
                          backgroundColor: 'rgba(168, 85, 247, 0.2)',
                          color: '#a855f7',
                          padding: 'clamp(2px, 0.15vw, 4px) clamp(6px, 0.4vw, 10px)',
                          borderRadius: 'clamp(3px, 0.2vw, 6px)',
                          fontSize: 'clamp(8px, 0.5vw, 11px)',
                          fontWeight: '600',
                        }}>
                          Passive
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.6)' }}>—</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{passive.description}</td>
                    </tr>
                  ))}
                  {/* Cantrips */}
                  {showCantrips && cantrips.map((cantrip: any, index: number) => (
                    <tr 
                      key={`cantrip-${index}`}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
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
                          Cantrip
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.6)' }}>{cantrip.castingTime || '1 Action'}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{cantrip.description}</td>
                    </tr>
                  ))}
                  {/* Spells */}
                  {showSpells && spells.map((spell: any, index: number) => (
                    <tr 
                      key={`spell-${index}`}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
                        opacity: spell.locked ? 0.4 : 1,
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: '#fff', fontWeight: '500' }}>
                        {spell.name}
                        {spell.locked && (
                          <span style={{
                            marginLeft: 'clamp(6px, 0.4vw, 10px)',
                            fontSize: 'clamp(7px, 0.45vw, 10px)',
                            color: 'rgba(255, 107, 53, 0.8)',
                          }}>
                            (Lvl {spell.unlockLevel})
                          </span>
                        )}
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)' }}>
                        <span style={{
                          backgroundColor: 'rgba(34, 197, 94, 0.2)',
                          color: '#22c55e',
                          padding: 'clamp(2px, 0.15vw, 4px) clamp(6px, 0.4vw, 10px)',
                          borderRadius: 'clamp(3px, 0.2vw, 6px)',
                          fontSize: 'clamp(8px, 0.5vw, 11px)',
                          fontWeight: '600',
                        }}>
                          Level {spell.level} Spell
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.6)' }}>{spell.castingTime || '1 Action'}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{spell.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        // Grid View (Cards)
        return (
          <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Left Arrow */}
            <button
              onClick={() => {
                setDragOffset(prev => Math.min(0, prev + 300));
              }}
              style={{
                position: 'absolute',
                left: '8px',
                top: '45%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: 'clamp(32px, 2.5vw, 48px)',
                height: 'clamp(32px, 2.5vw, 48px)',
                borderRadius: '50%',
                border: '2px solid rgba(255, 107, 53, 0.6)',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: '#ff6b35',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                opacity: dragOffset >= 0 ? 0.3 : 1,
                pointerEvents: dragOffset >= 0 ? 'none' : 'auto',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.3)';
                e.currentTarget.style.borderColor = '#ff6b35';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.6)';
              }}
            >
              <svg width="clamp(16px, 1.2vw, 24px)" height="clamp(16px, 1.2vw, 24px)" viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
              </svg>
            </button>

            {/* Right Arrow */}
            <button
              onClick={() => {
                const containerWidth = cardContainerEl?.clientWidth || 800;
                const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                const extraBuffer = 200;
                const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                setDragOffset(prev => Math.max(maxOffset, prev - 300));
              }}
              style={{
                position: 'absolute',
                right: '8px',
                top: '45%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: 'clamp(32px, 2.5vw, 48px)',
                height: 'clamp(32px, 2.5vw, 48px)',
                borderRadius: '50%',
                border: '2px solid rgba(255, 107, 53, 0.6)',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: '#ff6b35',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.3)';
                e.currentTarget.style.borderColor = '#ff6b35';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.6)';
              }}
            >
              <svg width="clamp(16px, 1.2vw, 24px)" height="clamp(16px, 1.2vw, 24px)" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/>
              </svg>
            </button>

            {/* Cards Container */}
            <div 
              ref={cardContainerRef}
              onMouseDown={handleDragStart}
              onMouseMove={handleDragMove}
              onMouseUp={handleDragEnd}
              onMouseLeave={handleDragEnd}
              onTouchStart={handleDragStart}
              onTouchMove={handleDragMove}
              onTouchEnd={handleDragEnd}
              onWheel={(e) => {
                e.preventDefault();
                const containerWidth = cardContainerEl?.clientWidth || 800;
                const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                const extraBuffer = 200; // Extra space for scaled cards
                const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                setDragOffset(prev => Math.max(maxOffset, Math.min(0, prev - e.deltaY)));
              }}
              style={{ 
                flex: 1,
                width: 'calc(100% + 10px)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-start',
                overflow: 'hidden',
                position: 'relative',
                gap: `calc(min(15.6vw, 600px) * ${cardScale} * 0.55)`,
                cursor: isDragging ? 'grabbing' : 'grab',
                userSelect: 'none',
                marginLeft: '-10px',
                paddingLeft: '10px',
              }}
            >
              <div
                ref={cardsWrapperRef}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: `calc(min(15.6vw, 600px) * ${cardScale} * 0.55)`,
                  transform: `translateX(${dragOffset}px)`,
                  transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                  paddingRight: '150px', // Extra space so last card can scroll fully into view
                }}
              >
                {/* Racial Passive Abilities for Bloodline */}
                {showPassives && passiveAbilities.map((passive: any, index: number) => (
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
              
              {/* Thaumaturgy - Base cantrip for tieflings */}
              {showCantrips && thaumaturgy && (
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
              
              {/* Legacy Cantrip */}
              {showCantrips && legacyCantrip && (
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
              
              {/* Level 3 Unlock Spell */}
              {showSpells && level3Spell && (
                <div 
                  style={{ 
                    position: 'relative',
                    marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                    transform: `scale(${cardScale})`,
                    transformOrigin: 'center center',
                  }}>
                  <SpellCard
                    name={level3Spell.name}
                    level={level3Spell.level}
                    school={level3Spell.school}
                    castingTime={level3Spell.castingTime}
                    range={level3Spell.range}
                    duration={level3Spell.duration}
                    description={level3Spell.description}
                    locked={characterLevel < 3}
                    unlockLevel={3}
                  />
                </div>
              )}
              
              {/* Level 5 Unlock Spell */}
              {showSpells && level5Spell && (
                <div 
                  style={{ 
                    position: 'relative',
                    marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                    transform: `scale(${cardScale})`,
                    transformOrigin: 'center center',
                  }}>
                  <SpellCard
                    name={level5Spell.name}
                    level={level5Spell.level}
                    school={level5Spell.school}
                    castingTime={level5Spell.castingTime}
                    range={level5Spell.range}
                    duration={level5Spell.duration}
                    description={level5Spell.description}
                    locked={characterLevel < 5}
                    unlockLevel={5}
                  />
                </div>
              )}
              </div>
            </div>

            {/* Bottom Scroll Slider */}
            <div style={{
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 60px',
            }}>
              <div 
                style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '3px',
                  position: 'relative',
                  cursor: 'pointer',
                }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const percent = clickX / rect.width;
                  const containerWidth = cardContainerEl?.clientWidth || 800;
                  const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                  const extraBuffer = 200; // Extra space for scaled cards
                  const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                  setDragOffset(percent * maxOffset);
                }}
              >
                <div 
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: `${(() => {
                      const containerWidth = cardContainerEl?.clientWidth || 800;
                      const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                      const extraBuffer = 200; // Extra space for scaled cards
                      const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                      if (maxOffset === 0) return 0;
                      const scrollPercent = dragOffset / maxOffset; // 0 to 1
                      const thumbWidthPercent = wrapperWidth <= containerWidth ? 100 : (containerWidth / wrapperWidth) * 100;
                      const maxLeft = 100 - thumbWidthPercent;
                      return scrollPercent * maxLeft;
                    })()}%`,
                    width: `${(() => {
                      const containerWidth = cardContainerEl?.clientWidth || 800;
                      const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                      if (wrapperWidth <= containerWidth) return 100;
                      return (containerWidth / wrapperWidth) * 100;
                    })()}%`,
                    height: '100%',
                    backgroundColor: '#ff6b35',
                    borderRadius: '3px',
                    transition: isDragging ? 'none' : 'left 0.1s ease-out',
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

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
        
        // Get passive abilities for the traits (excluding legacy traits which grant spells)
        const legacyTraitNames = ['infernal legacy', 'abyssal legacy', 'chthonic legacy'];
        const passiveAbilities = allTraits
          .filter(trait => !legacyTraitNames.includes(trait.toLowerCase()))
          .map(trait => findPassive(trait))
          .filter(Boolean);
        
        // Get the spells for this lineage
        const thaumaturgy = findCantrip(legacyMapping.baseCantrip);
        const legacyCantrip = findCantrip(legacy.cantrip);
        const level3Spell = findSpell(legacy.level3Spell);
        const level5Spell = findSpell(legacy.level5Spell);

        // Filter abilities based on abilityFilter
        const showPassives = abilityFilter === 'all' || abilityFilter === 'passives';
        const showCantrips = abilityFilter === 'all' || abilityFilter === 'cantrips';
        const showSpells = abilityFilter === 'all' || abilityFilter === 'spells';

        // Collect all cantrips
        const cantrips = [thaumaturgy, legacyCantrip].filter(Boolean);
        // Collect all spells
        const spells = [
          level3Spell ? { ...level3Spell, unlockLevel: 3, locked: characterLevel < 3 } : null,
          level5Spell ? { ...level5Spell, unlockLevel: 5, locked: characterLevel < 5 } : null,
        ].filter(Boolean);

        // Check if any abilities match filter
        const hasFilteredAbilities = 
          (showPassives && passiveAbilities.length > 0) ||
          (showCantrips && cantrips.length > 0) ||
          (showSpells && spells.length > 0);

        if (!hasFilteredAbilities) {
          return (
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: 'clamp(12px, 0.8vw, 16px)'
            }}>
              No {abilityFilter === 'all' ? 'abilities' : abilityFilter} found
            </div>
          );
        }

        // Table View
        if (abilityViewMode === 'table') {
          return (
            <div style={{
              height: '100%',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 'clamp(10px, 0.65vw, 14px)',
              }}>
                <thead>
                  <tr style={{
                    borderBottom: '1px solid rgba(255, 107, 53, 0.3)',
                    position: 'sticky',
                    top: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.95)',
                    zIndex: 1,
                  }}>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Name</th>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Type</th>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Action</th>
                    <th style={{ padding: 'clamp(8px, 0.5vw, 12px)', textAlign: 'left', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600' }}>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Passives */}
                  {showPassives && passiveAbilities.map((passive: any, index: number) => (
                    <tr 
                      key={`passive-${index}`}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: '#fff', fontWeight: '500' }}>{passive.name}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)' }}>
                        <span style={{
                          backgroundColor: 'rgba(168, 85, 247, 0.2)',
                          color: '#a855f7',
                          padding: 'clamp(2px, 0.15vw, 4px) clamp(6px, 0.4vw, 10px)',
                          borderRadius: 'clamp(3px, 0.2vw, 6px)',
                          fontSize: 'clamp(8px, 0.5vw, 11px)',
                          fontWeight: '600',
                        }}>
                          Passive
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.6)' }}>—</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{passive.description}</td>
                    </tr>
                  ))}
                  {/* Cantrips */}
                  {showCantrips && cantrips.map((cantrip: any, index: number) => (
                    <tr 
                      key={`cantrip-${index}`}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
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
                          Cantrip
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.6)' }}>{cantrip.castingTime || '1 Action'}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{cantrip.description}</td>
                    </tr>
                  ))}
                  {/* Spells */}
                  {showSpells && spells.map((spell: any, index: number) => (
                    <tr 
                      key={`spell-${index}`}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background-color 0.2s ease',
                        opacity: spell.locked ? 0.4 : 1,
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: '#fff', fontWeight: '500' }}>
                        {spell.name}
                        {spell.locked && (
                          <span style={{
                            marginLeft: 'clamp(6px, 0.4vw, 10px)',
                            fontSize: 'clamp(7px, 0.45vw, 10px)',
                            color: 'rgba(255, 107, 53, 0.8)',
                          }}>
                            (Lvl {spell.unlockLevel})
                          </span>
                        )}
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)' }}>
                        <span style={{
                          backgroundColor: 'rgba(34, 197, 94, 0.2)',
                          color: '#22c55e',
                          padding: 'clamp(2px, 0.15vw, 4px) clamp(6px, 0.4vw, 10px)',
                          borderRadius: 'clamp(3px, 0.2vw, 6px)',
                          fontSize: 'clamp(8px, 0.5vw, 11px)',
                          fontWeight: '600',
                        }}>
                          Level {spell.level} Spell
                        </span>
                      </td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.6)' }}>{spell.castingTime || '1 Action'}</td>
                      <td style={{ padding: 'clamp(8px, 0.5vw, 12px)', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '400px' }}>{spell.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        // Grid View (Cards)
        return (
          <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Left Arrow */}
            <button
              onClick={() => {
                setDragOffset(prev => Math.min(0, prev + 300));
              }}
              style={{
                position: 'absolute',
                left: '8px',
                top: '45%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: 'clamp(32px, 2.5vw, 48px)',
                height: 'clamp(32px, 2.5vw, 48px)',
                borderRadius: '50%',
                border: '2px solid rgba(255, 107, 53, 0.6)',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: '#ff6b35',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                opacity: dragOffset >= 0 ? 0.3 : 1,
                pointerEvents: dragOffset >= 0 ? 'none' : 'auto',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.3)';
                e.currentTarget.style.borderColor = '#ff6b35';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.6)';
              }}
            >
              <svg width="clamp(16px, 1.2vw, 24px)" height="clamp(16px, 1.2vw, 24px)" viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
              </svg>
            </button>

            {/* Right Arrow */}
            <button
              onClick={() => {
                const containerWidth = cardContainerEl?.clientWidth || 800;
                const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                const extraBuffer = 200;
                const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                setDragOffset(prev => Math.max(maxOffset, prev - 300));
              }}
              style={{
                position: 'absolute',
                right: '8px',
                top: '45%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                width: 'clamp(32px, 2.5vw, 48px)',
                height: 'clamp(32px, 2.5vw, 48px)',
                borderRadius: '50%',
                border: '2px solid rgba(255, 107, 53, 0.6)',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: '#ff6b35',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.3)';
                e.currentTarget.style.borderColor = '#ff6b35';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.6)';
              }}
            >
              <svg width="clamp(16px, 1.2vw, 24px)" height="clamp(16px, 1.2vw, 24px)" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/>
              </svg>
            </button>

            {/* Cards Container */}
            <div 
              ref={cardContainerRef}
              onMouseDown={handleDragStart}
              onMouseMove={handleDragMove}
              onMouseUp={handleDragEnd}
              onMouseLeave={handleDragEnd}
              onTouchStart={handleDragStart}
              onTouchMove={handleDragMove}
              onTouchEnd={handleDragEnd}
              onWheel={(e) => {
                e.preventDefault();
                const containerWidth = cardContainerEl?.clientWidth || 800;
                const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                const extraBuffer = 200; // Extra space for scaled cards
                const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                setDragOffset(prev => Math.max(maxOffset, Math.min(0, prev - e.deltaY)));
              }}
              style={{ 
                flex: 1,
                width: 'calc(100% + 10px)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-start',
                overflow: 'hidden',
                position: 'relative',
                gap: `calc(min(15.6vw, 600px) * ${cardScale} * 0.55)`,
                cursor: isDragging ? 'grabbing' : 'grab',
                userSelect: 'none',
                marginLeft: '-10px',
                paddingLeft: '10px',
              }}
            >
              <div
                ref={cardsWrapperRef}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: `calc(min(15.6vw, 600px) * ${cardScale} * 0.55)`,
                  transform: `translateX(${dragOffset}px)`,
                  transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                  paddingRight: '150px', // Extra space so last card can scroll fully into view
                }}
              >
                {/* Racial Passive Abilities */}
                {showPassives && passiveAbilities.map((passive: any, index: number) => (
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
                {showCantrips && thaumaturgy && (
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
                {showCantrips && legacyCantrip && (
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
                
                {/* Level 3 Unlock Spell */}
                {showSpells && level3Spell && (
                  <div 
                    style={{ 
                      position: 'relative',
                      marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                      transform: `scale(${cardScale})`,
                      transformOrigin: 'center center',
                    }}>
                    <SpellCard
                      name={level3Spell.name}
                      level={level3Spell.level}
                      school={level3Spell.school}
                      castingTime={level3Spell.castingTime}
                      range={level3Spell.range}
                      duration={level3Spell.duration}
                      description={level3Spell.description}
                      locked={characterLevel < 3}
                      unlockLevel={3}
                    />
                  </div>
                )}
                
                {/* Level 5 Unlock Spell */}
                {showSpells && level5Spell && (
                  <div 
                    style={{ 
                      position: 'relative',
                      marginLeft: `calc(min(15.6vw, 600px) * ${cardScale} / 2)`,
                      transform: `scale(${cardScale})`,
                      transformOrigin: 'center center',
                    }}>
                    <SpellCard
                      name={level5Spell.name}
                      level={level5Spell.level}
                      school={level5Spell.school}
                      castingTime={level5Spell.castingTime}
                      range={level5Spell.range}
                      duration={level5Spell.duration}
                      description={level5Spell.description}
                      locked={characterLevel < 5}
                      unlockLevel={5}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Scroll Slider */}
            <div style={{
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 60px',
            }}>
              <div 
                style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '3px',
                  position: 'relative',
                  cursor: 'pointer',
                }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const percent = clickX / rect.width;
                  const containerWidth = cardContainerEl?.clientWidth || 800;
                  const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                  const extraBuffer = 200; // Extra space for scaled cards
                  const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                  setDragOffset(percent * maxOffset);
                }}
              >
                <div 
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: `${(() => {
                      const containerWidth = cardContainerEl?.clientWidth || 800;
                      const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                      const extraBuffer = 200; // Extra space for scaled cards
                      const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
                      if (maxOffset === 0) return 0;
                      const scrollPercent = dragOffset / maxOffset; // 0 to 1
                      const thumbWidthPercent = wrapperWidth <= containerWidth ? 100 : (containerWidth / wrapperWidth) * 100;
                      const maxLeft = 100 - thumbWidthPercent;
                      return scrollPercent * maxLeft;
                    })()}%`,
                    width: `${(() => {
                      const containerWidth = cardContainerEl?.clientWidth || 800;
                      const wrapperWidth = cardsWrapperRef.current?.scrollWidth || containerWidth;
                      if (wrapperWidth <= containerWidth) return 100;
                      return (containerWidth / wrapperWidth) * 100;
                    })()}%`,
                    height: '100%',
                    backgroundColor: '#ff6b35',
                    borderRadius: '3px',
                    transition: isDragging ? 'none' : 'left 0.1s ease-out',
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

      </div>
    </div>
    </>
  );
}

