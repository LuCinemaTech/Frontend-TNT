'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { normalizeClassPosition } from '@/utils/characterForgeUtils';

// ============================================================================
// CLASS CAROUSEL HOOKS
// ============================================================================

interface UseClassCarouselOptions {
  totalClasses: number;
  isClassCardZooming?: boolean;
}

export function useClassCarousel({ totalClasses, isClassCardZooming = false }: UseClassCarouselOptions) {
  const [classPosition, setClassPosition] = useState(0);
  const [isClassDragging, setIsClassDragging] = useState(false);
  const [isClassSpinning, setIsClassSpinning] = useState(false);
  
  const classLastX = useRef(0);
  const classLastTime = useRef(0);
  const classVelocityRef = useRef(0);
  const classAnimationRef = useRef<number | null>(null);
  const classHasDragged = useRef(false);
  const classStartX = useRef(0);

  // Normalize position to keep it in a reasonable range for infinite cycling
  const normalizePosition = useCallback((pos: number) => {
    return normalizeClassPosition(pos, totalClasses);
  }, [totalClasses]);

  // Animate to target position smoothly
  const animateToPosition = useCallback((targetPos: number) => {
    const animate = () => {
      setClassPosition(prev => {
        const diff = targetPos - prev;
        if (Math.abs(diff) < 0.01) {
          setIsClassSpinning(false);
          const normalized = normalizePosition(targetPos);
          if (normalized !== targetPos) {
            return normalized;
          }
          return targetPos;
        }
        classAnimationRef.current = requestAnimationFrame(animate);
        return prev + diff * 0.12;
      });
    };
    classAnimationRef.current = requestAnimationFrame(animate);
  }, [normalizePosition]);

  // Spin with momentum
  const startSpin = useCallback((initialVelocity: number) => {
    setIsClassSpinning(true);
    let vel = initialVelocity;
    
    const spin = () => {
      vel *= 0.97;
      setClassPosition(prev => {
        let newPos = prev + vel * 0.008;
        if (newPos < 0) newPos += totalClasses;
        if (newPos >= totalClasses * 4) newPos -= totalClasses;
        return newPos;
      });
      
      if (Math.abs(vel) < 0.8) {
        setClassPosition(prev => {
          const target = Math.round(prev);
          animateToPosition(target);
          return prev;
        });
        return;
      }
      
      classAnimationRef.current = requestAnimationFrame(spin);
    };
    
    classAnimationRef.current = requestAnimationFrame(spin);
  }, [animateToPosition, totalClasses]);

  const handlePrev = useCallback(() => {
    if (isClassSpinning || isClassCardZooming) return;
    setClassPosition(prev => prev - 1);
  }, [isClassSpinning, isClassCardZooming]);

  const handleNext = useCallback(() => {
    if (isClassSpinning || isClassCardZooming) return;
    setClassPosition(prev => prev + 1);
  }, [isClassSpinning, isClassCardZooming]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (isClassCardZooming) return;
    if (classAnimationRef.current) {
      cancelAnimationFrame(classAnimationRef.current);
    }
    setIsClassDragging(true);
    setIsClassSpinning(false);
    classLastX.current = e.clientY;
    classStartX.current = e.clientY;
    classLastTime.current = Date.now();
    classVelocityRef.current = 0;
    classHasDragged.current = false;
  }, [isClassCardZooming]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isClassDragging || isClassCardZooming) return;
    
    const currentTime = Date.now();
    const deltaTime = Math.max(currentTime - classLastTime.current, 1);
    const deltaY = e.clientY - classLastX.current;
    const totalDelta = Math.abs(e.clientY - classStartX.current);
    
    if (totalDelta > 5) {
      classHasDragged.current = true;
    }
    
    const spacing = typeof window !== 'undefined' ? Math.min(window.innerHeight * 0.12, 200) : 160;
    
    classVelocityRef.current = classVelocityRef.current * 0.5 + (deltaY / deltaTime) * 30 * 0.5;
    setClassPosition(prev => {
      let newPos = prev - deltaY / spacing;
      if (newPos < 0) newPos += totalClasses;
      if (newPos >= totalClasses * 4) newPos -= totalClasses;
      return newPos;
    });
    
    classLastX.current = e.clientY;
    classLastTime.current = currentTime;
  }, [isClassDragging, isClassCardZooming, totalClasses]);

  const handleMouseUp = useCallback(() => {
    if (!isClassDragging) return;
    setIsClassDragging(false);
    
    if (Math.abs(classVelocityRef.current) > 3) {
      startSpin(-classVelocityRef.current);
    } else if (classHasDragged.current) {
      setIsClassSpinning(true);
      setClassPosition(prev => {
        const target = Math.round(prev);
        animateToPosition(target);
        return prev;
      });
    }
    
    setTimeout(() => {
      classHasDragged.current = false;
    }, 50);
  }, [isClassDragging, startSpin, animateToPosition]);

  const handleMouseLeave = useCallback(() => {
    if (isClassDragging) {
      handleMouseUp();
    }
  }, [isClassDragging, handleMouseUp]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.3 : -0.3;
    setClassPosition(prev => {
      let newPos = prev + delta;
      if (newPos < 0) newPos += totalClasses;
      if (newPos >= totalClasses) newPos -= totalClasses;
      return newPos;
    });
  }, [totalClasses]);

  // Get active class index
  const activeClassIndex = ((Math.round(classPosition) % totalClasses) + totalClasses) % totalClasses;

  return {
    classPosition,
    setClassPosition,
    isClassDragging,
    isClassSpinning,
    activeClassIndex,
    classHasDragged,
    animateToPosition,
    handlePrev,
    handleNext,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    handleWheel,
  };
}

// ============================================================================
// CANTRIP SELECTION HOOKS
// ============================================================================

interface UseCantripSelectionOptions {
  maxCantrips: number;
}

export function useCantripSelection({ maxCantrips }: UseCantripSelectionOptions) {
  const [slottedCantrips, setSlottedCantrips] = useState<(string | null)[]>([]);
  const [draggedCantrip, setDraggedCantrip] = useState<string | null>(null);
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null);
  const [cantripDragOffset, setCantripDragOffset] = useState(0);
  const [isCantripDragging, setIsCantripDragging] = useState(false);
  const [cantripViewMode, setCantripViewMode] = useState<'grid' | 'table'>('grid');
  
  const cantripDragStartX = useRef(0);
  const cantripDragStartOffset = useRef(0);
  const cantripLastDragX = useRef(0);
  const cantripVelocityRef = useRef(0);
  const cantripAnimationRef = useRef<number | null>(null);
  const cantripCardsWrapperRef = useRef<HTMLDivElement | null>(null);
  const cantripCardContainerRef = useRef<HTMLDivElement | null>(null);

  // Initialize slots when maxCantrips changes
  useEffect(() => {
    if (maxCantrips > 0 && slottedCantrips.length !== maxCantrips) {
      setSlottedCantrips(Array(maxCantrips).fill(null));
    }
  }, [maxCantrips, slottedCantrips.length]);

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if ('button' in e && e.button !== 0) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setIsCantripDragging(true);
    cantripDragStartX.current = clientX;
    cantripDragStartOffset.current = cantripDragOffset;
    cantripLastDragX.current = clientX;
    cantripVelocityRef.current = 0;
    if (cantripAnimationRef.current) {
      cancelAnimationFrame(cantripAnimationRef.current);
      cantripAnimationRef.current = null;
    }
  }, [cantripDragOffset]);

  const handleDragMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isCantripDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const delta = clientX - cantripDragStartX.current;
    cantripVelocityRef.current = clientX - cantripLastDragX.current;
    cantripLastDragX.current = clientX;
    const containerWidth = cantripCardContainerRef.current?.clientWidth || 800;
    const wrapperWidth = cantripCardsWrapperRef.current?.scrollWidth || containerWidth;
    const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth : 0;
    const newOffset = Math.max(maxOffset, Math.min(0, cantripDragStartOffset.current + delta));
    setCantripDragOffset(newOffset);
  }, [isCantripDragging]);

  const handleDragEnd = useCallback(() => {
    if (!isCantripDragging) return;
    setIsCantripDragging(false);
    
    const momentum = cantripVelocityRef.current * 8;
    let currentOffset = cantripDragOffset;
    let currentVelocity = momentum;
    
    const containerWidth = cantripCardContainerRef.current?.clientWidth || 800;
    const wrapperWidth = cantripCardsWrapperRef.current?.scrollWidth || containerWidth;
    const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth : 0;
    
    const animate = () => {
      currentVelocity *= 0.92;
      currentOffset += currentVelocity;
      
      if (currentOffset > 0) {
        currentOffset = 0;
        currentVelocity = 0;
      }
      if (currentOffset < maxOffset) {
        currentOffset = maxOffset;
        currentVelocity = 0;
      }
      
      setCantripDragOffset(currentOffset);
      
      if (Math.abs(currentVelocity) > 0.5) {
        cantripAnimationRef.current = requestAnimationFrame(animate);
      }
    };
    
    cantripAnimationRef.current = requestAnimationFrame(animate);
  }, [isCantripDragging, cantripDragOffset]);

  const slotCantrip = useCallback((cantripId: string, slotIndex?: number) => {
    if (slottedCantrips.includes(cantripId)) return;
    
    setSlottedCantrips(prev => {
      const newSlots = [...prev];
      const targetIndex = slotIndex ?? prev.findIndex(s => s === null);
      if (targetIndex !== -1 && targetIndex < newSlots.length) {
        newSlots[targetIndex] = cantripId;
      }
      return newSlots;
    });
  }, [slottedCantrips]);

  const unslotCantrip = useCallback((slotIndex: number) => {
    setSlottedCantrips(prev => {
      const newSlots = [...prev];
      newSlots[slotIndex] = null;
      return newSlots;
    });
  }, []);

  const resetCantrips = useCallback(() => {
    setSlottedCantrips(Array(maxCantrips).fill(null));
    setCantripDragOffset(0);
    setDraggedCantrip(null);
    setDragPosition(null);
  }, [maxCantrips]);

  const allSlotsFilled = slottedCantrips.length > 0 && slottedCantrips.every(c => c !== null);

  return {
    slottedCantrips,
    setSlottedCantrips,
    draggedCantrip,
    setDraggedCantrip,
    dragPosition,
    setDragPosition,
    cantripDragOffset,
    setCantripDragOffset,
    isCantripDragging,
    cantripViewMode,
    setCantripViewMode,
    cantripCardsWrapperRef,
    cantripCardContainerRef,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    slotCantrip,
    unslotCantrip,
    resetCantrips,
    allSlotsFilled,
  };
}

// ============================================================================
// SPELL SELECTION HOOKS
// ============================================================================

interface UseSpellSelectionOptions {
  maxSpells: number;
}

export function useSpellSelection({ maxSpells }: UseSpellSelectionOptions) {
  const [slottedSpells, setSlottedSpells] = useState<(string | null)[]>([]);
  const [spellDragOffset, setSpellDragOffset] = useState(0);
  const [isSpellDragging, setIsSpellDragging] = useState(false);
  
  const spellDragStartX = useRef(0);
  const spellDragStartOffset = useRef(0);
  const spellCardsWrapperRef = useRef<HTMLDivElement | null>(null);

  // Initialize slots when maxSpells changes
  useEffect(() => {
    if (maxSpells > 0 && slottedSpells.length !== maxSpells) {
      setSlottedSpells(Array(maxSpells).fill(null));
    }
  }, [maxSpells, slottedSpells.length]);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsSpellDragging(true);
    spellDragStartX.current = e.clientX;
    spellDragStartOffset.current = spellDragOffset;
  }, [spellDragOffset]);

  const handleDragMove = useCallback((e: React.MouseEvent) => {
    if (!isSpellDragging) return;
    const deltaX = e.clientX - spellDragStartX.current;
    const wrapperWidth = spellCardsWrapperRef.current?.scrollWidth || 800;
    const containerWidth = 800;
    const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth : 0;
    setSpellDragOffset(Math.max(maxOffset, Math.min(0, spellDragStartOffset.current + deltaX)));
  }, [isSpellDragging]);

  const handleDragEnd = useCallback(() => {
    setIsSpellDragging(false);
  }, []);

  const slotSpell = useCallback((spellId: string, slotIndex?: number) => {
    if (slottedSpells.includes(spellId)) return;
    
    setSlottedSpells(prev => {
      const newSlots = [...prev];
      const targetIndex = slotIndex ?? prev.findIndex(s => s === null);
      if (targetIndex !== -1 && targetIndex < newSlots.length) {
        newSlots[targetIndex] = spellId;
      }
      return newSlots;
    });
  }, [slottedSpells]);

  const unslotSpell = useCallback((slotIndex: number) => {
    setSlottedSpells(prev => {
      const newSlots = [...prev];
      newSlots[slotIndex] = null;
      return newSlots;
    });
  }, []);

  const resetSpells = useCallback(() => {
    setSlottedSpells(Array(maxSpells).fill(null));
    setSpellDragOffset(0);
  }, [maxSpells]);

  const allSlotsFilled = slottedSpells.length > 0 && slottedSpells.every(s => s !== null);

  return {
    slottedSpells,
    setSlottedSpells,
    spellDragOffset,
    setSpellDragOffset,
    isSpellDragging,
    spellCardsWrapperRef,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    slotSpell,
    unslotSpell,
    resetSpells,
    allSlotsFilled,
  };
}

// ============================================================================
// BACKGROUND SELECTION HOOKS
// ============================================================================

interface UseBackgroundSelectionOptions {
  totalBackgrounds: number;
}

export function useBackgroundSelection({ totalBackgrounds }: UseBackgroundSelectionOptions) {
  const [backgroundPosition, setBackgroundPosition] = useState(0);
  const [selectedBackground, setSelectedBackground] = useState<string | null>(null);
  const [isBackgroundDragging, setIsBackgroundDragging] = useState(false);
  
  const backgroundDragStartX = useRef(0);
  const backgroundDragStartPos = useRef(0);

  const activeBackgroundIndex = ((Math.round(backgroundPosition) % totalBackgrounds) + totalBackgrounds) % totalBackgrounds;

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsBackgroundDragging(true);
    backgroundDragStartX.current = e.clientX;
    backgroundDragStartPos.current = backgroundPosition;
  }, [backgroundPosition]);

  const handleDragMove = useCallback((e: React.MouseEvent) => {
    if (!isBackgroundDragging) return;
    const deltaX = e.clientX - backgroundDragStartX.current;
    const sensitivity = 0.005;
    setBackgroundPosition(backgroundDragStartPos.current - deltaX * sensitivity);
  }, [isBackgroundDragging]);

  const handleDragEnd = useCallback(() => {
    if (isBackgroundDragging) {
      setBackgroundPosition(Math.round(backgroundPosition));
      setIsBackgroundDragging(false);
    }
  }, [isBackgroundDragging, backgroundPosition]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 1 : -1;
    setBackgroundPosition(prev => prev + delta);
  }, []);

  const resetBackground = useCallback(() => {
    setBackgroundPosition(0);
    setSelectedBackground(null);
  }, []);

  return {
    backgroundPosition,
    setBackgroundPosition,
    selectedBackground,
    setSelectedBackground,
    isBackgroundDragging,
    activeBackgroundIndex,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleWheel,
    resetBackground,
  };
}

// ============================================================================
// GENDER TILT EFFECT HOOKS
// ============================================================================

export function useGenderTiltEffect() {
  const [maleTilt, setMaleTilt] = useState({ x: 0, y: 0 });
  const [femaleTilt, setFemaleTilt] = useState({ x: 0, y: 0 });
  const [isMaleHovered, setIsMaleHovered] = useState(false);
  const [isFemaleHovered, setIsFemaleHovered] = useState(false);
  
  const maleCardRef = useRef<HTMLDivElement>(null);
  const femaleCardRef = useRef<HTMLDivElement>(null);
  const maleTiltTargetRef = useRef({ x: 0, y: 0 });
  const femaleTiltTargetRef = useRef({ x: 0, y: 0 });
  const maleTiltCurrentRef = useRef({ x: 0, y: 0 });
  const femaleTiltCurrentRef = useRef({ x: 0, y: 0 });
  const maleTiltAnimRef = useRef<number | null>(null);
  const femaleTiltAnimRef = useRef<number | null>(null);

  // Male card tilt animation
  const animateMaleTilt = useCallback(() => {
    const lerpFactor = 0.08;
    const current = maleTiltCurrentRef.current;
    const target = maleTiltTargetRef.current;
    
    const newX = current.x + (target.x - current.x) * lerpFactor;
    const newY = current.y + (target.y - current.y) * lerpFactor;
    
    maleTiltCurrentRef.current = { x: newX, y: newY };
    setMaleTilt({ x: newX, y: newY });
    
    if (Math.abs(target.x - newX) > 0.01 || Math.abs(target.y - newY) > 0.01) {
      maleTiltAnimRef.current = requestAnimationFrame(animateMaleTilt);
    } else {
      maleTiltCurrentRef.current = { ...target };
      setMaleTilt({ ...target });
      maleTiltAnimRef.current = null;
    }
  }, []);

  // Female card tilt animation
  const animateFemaleTilt = useCallback(() => {
    const lerpFactor = 0.08;
    const current = femaleTiltCurrentRef.current;
    const target = femaleTiltTargetRef.current;
    
    const newX = current.x + (target.x - current.x) * lerpFactor;
    const newY = current.y + (target.y - current.y) * lerpFactor;
    
    femaleTiltCurrentRef.current = { x: newX, y: newY };
    setFemaleTilt({ x: newX, y: newY });
    
    if (Math.abs(target.x - newX) > 0.01 || Math.abs(target.y - newY) > 0.01) {
      femaleTiltAnimRef.current = requestAnimationFrame(animateFemaleTilt);
    } else {
      femaleTiltCurrentRef.current = { ...target };
      setFemaleTilt({ ...target });
      femaleTiltAnimRef.current = null;
    }
  }, []);

  const handleMaleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!maleCardRef.current) return;
    const rect = maleCardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    maleTiltTargetRef.current = { x: y * -10, y: x * 10 };
    if (!maleTiltAnimRef.current) {
      maleTiltAnimRef.current = requestAnimationFrame(animateMaleTilt);
    }
  }, [animateMaleTilt]);

  const handleMaleMouseLeave = useCallback(() => {
    maleTiltTargetRef.current = { x: 0, y: 0 };
    if (!maleTiltAnimRef.current) {
      maleTiltAnimRef.current = requestAnimationFrame(animateMaleTilt);
    }
  }, [animateMaleTilt]);

  const handleFemaleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!femaleCardRef.current) return;
    const rect = femaleCardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    femaleTiltTargetRef.current = { x: y * -10, y: x * 10 };
    if (!femaleTiltAnimRef.current) {
      femaleTiltAnimRef.current = requestAnimationFrame(animateFemaleTilt);
    }
  }, [animateFemaleTilt]);

  const handleFemaleMouseLeave = useCallback(() => {
    femaleTiltTargetRef.current = { x: 0, y: 0 };
    if (!femaleTiltAnimRef.current) {
      femaleTiltAnimRef.current = requestAnimationFrame(animateFemaleTilt);
    }
  }, [animateFemaleTilt]);

  return {
    maleCardRef,
    femaleCardRef,
    maleTilt,
    femaleTilt,
    isMaleHovered,
    isFemaleHovered,
    setIsMaleHovered,
    setIsFemaleHovered,
    handleMaleMouseMove,
    handleMaleMouseLeave,
    handleFemaleMouseMove,
    handleFemaleMouseLeave,
  };
}

// ============================================================================
// CANTRIP/SPELL DATA HOOKS
// ============================================================================

import { spellsApi } from '@/utils/api';

export function useCantripsData() {
  const [cantripsData, setCantripsData] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    spellsApi.getCantrips()
      .then((cantripsArray: any[]) => {
        // Convert array to object keyed by slug
        const cantripsObj: Record<string, any> = {};
        cantripsArray.forEach((c: any) => {
          cantripsObj[c.slug] = c;
        });
        setCantripsData(cantripsObj);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load cantrips:', err);
        setLoading(false);
      });
  }, []);

  return { cantripsData, loading };
}

export function useSpellsData() {
  const [spellsData, setSpellsData] = useState<Record<string, any[]> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    spellsApi.getAll()
      .then((spellsArray: any[]) => {
        // Group spells by level
        const spellsByLevel: Record<string, any> = {};
        spellsArray.forEach((s: any) => {
          const level = s.level || '1st Level';
          if (!spellsByLevel[level]) {
            spellsByLevel[level] = {};
          }
          spellsByLevel[level][s.slug] = s;
        });
        setSpellsData(spellsByLevel);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load spells:', err);
        setLoading(false);
      });
  }, []);

  return { spellsData, loading };
}

// ============================================================================
// CARD SCALE CALCULATION HOOK
// ============================================================================

export function useCardScale(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [cardScale, setCardScale] = useState(0.35);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    const calculateScale = () => {
      const containerHeight = container.clientHeight;
      if (containerHeight === 0) return;
      
      const vwHeight = window.innerWidth * 0.27;
      const cardNaturalHeight = Math.min(vwHeight, 1040);
      const scale = (containerHeight * 0.95) / cardNaturalHeight;
      setCardScale(Math.max(0.2, Math.min(scale, 1)));
    };
    
    calculateScale();
    window.addEventListener('resize', calculateScale);
    const resizeObserver = new ResizeObserver(calculateScale);
    resizeObserver.observe(container);
    
    return () => {
      window.removeEventListener('resize', calculateScale);
      resizeObserver.disconnect();
    };
  }, [containerRef]);

  return cardScale;
}
