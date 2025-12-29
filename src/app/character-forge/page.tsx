'use client';

import { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import Sidebar from '@/components/layout/Sidebar';
import {
  RaceCard,
  SelectedBloodlineCard,
  FannedBloodlineCard,
  SelectedLineageCard,
  FannedLineageCard,
  AbilitiesPanel,
  HelpPanel,
  LineageInfoModal,
  shouldShowLineageInfoModal
} from '@/components/character-forge';
import { MobileRaceCarousel } from '@/components/character-forge/mobile';
import {
  useCarousel,
  useRaceSelection,
  useSubraceSelection,
  useRacesData,
  useDeviceType
} from '@/hooks';
import { calculateCardStyle } from '@/lib/cardStyles';
import { getRaceBackgroundImage } from '@/lib/imageUtils';
import { SubRace } from '@/types/characterForge';

// Map bloodline names to their lineage image names for gender selection
const bloodlineToLineageImageMap: Record<string, string> = {
  // Tiefling bloodlines -> lineage images
  'asmodeus tiefling': 'infernal-tiefling',
  'baalzebul tiefling': 'abyssal-tiefling',
  'zariel tiefling': 'chthonic-tiefling',
  'dispater tiefling': 'dispater-tiefling',
  'fierna tiefling': 'fierna-tiefling',
  'glasya tiefling': 'glasya-tiefling',
  'levistus tiefling': 'levistus-tiefling',
  'mammon tiefling': 'mammon-tiefling',
  'mephistopheles tiefling': 'mephistopheles-tiefling',
  'custom tiefling': 'tiefling',
  
  // Dwarf bloodlines
  'hill dwarf': 'hill-dwarf',
  'mountain dwarf': 'mountain-dwarf',
  
  // Elf bloodlines
  'high elf': 'high-elf',
  'wood elf': 'wood-elf',
  'dark elf': 'drow',
  'drow': 'drow',
  
  // Halfling bloodlines
  'lightfoot': 'lightfoot-halfling',
  'stout': 'stout-halfling',
  'lightfoot halfling': 'lightfoot-halfling',
  'stout halfling': 'stout-halfling',
  
  // Human bloodlines
  'standard human': 'human',
  'variant human': 'human',
  
  // Dragonborn bloodlines
  'chromatic': 'chromatic-dragonborn',
  'metallic': 'metallic-dragonborn',
  'chromatic dragonborn': 'chromatic-dragonborn',
  'metallic dragonborn': 'metallic-dragonborn',
  
  // Gnome bloodlines
  'forest gnome': 'forest-gnome',
  'rock gnome': 'rock-gnome',
  
  // Half-Elf bloodlines
  'half-elf (high)': 'half-elf',
  'half-elf (wood)': 'half-elf',
  
  // Half-Orc bloodlines
  'standard half-orc': 'half-orc',
  'mark of finding': 'half-orc',
  
  // Orc bloodlines
  'gruumsh orc': 'orc',
  'exiled orc': 'orc',
  
  // Goliath bloodlines
  'stone goliath': 'goliath',
  'cloud goliath': 'goliath',
  'storm goliath': 'goliath',
};

// Map bloodlines to their SRD-only class image folder and lineage name
// SRD 5.1 Creative Commons races: Human, Elf (High), Dwarf (Hill), Halfling (Lightfoot), 
// Dragonborn, Gnome (Rock), Half-Elf, Half-Orc, Tiefling
const bloodlineToClassImageInfo: Record<string, { folder: string; lineage: string }> = {
  // Tiefling bloodlines -> all map to infernal (SRD only has infernal tiefling)
  'asmodeus tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'baalzebul tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'zariel tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'dispater tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'fierna tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'glasya tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'levistus tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'mammon tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'mephistopheles tiefling': { folder: 'tieflings', lineage: 'infernal' },
  'custom tiefling': { folder: 'tieflings', lineage: 'infernal' },
  
  // Dwarf bloodlines -> all map to hill dwarf (SRD only has hill dwarf)
  'hill dwarf': { folder: 'dwarves', lineage: 'hill' },
  'mountain dwarf': { folder: 'dwarves', lineage: 'hill' },
  
  // Elf bloodlines -> all map to high elf (SRD only has high elf)
  'high elf': { folder: 'elves', lineage: 'high' },
  'wood elf': { folder: 'elves', lineage: 'high' },
  'dark elf': { folder: 'elves', lineage: 'high' },
  'drow': { folder: 'elves', lineage: 'high' },
  
  // Halfling bloodlines -> all map to lightfoot (SRD only has lightfoot)
  'lightfoot': { folder: 'halflings', lineage: 'lightfoot' },
  'stout': { folder: 'halflings', lineage: 'lightfoot' },
  'lightfoot halfling': { folder: 'halflings', lineage: 'lightfoot' },
  'stout halfling': { folder: 'halflings', lineage: 'lightfoot' },
  
  // Human bloodlines
  'standard human': { folder: 'humans', lineage: 'standard' },
  'variant human': { folder: 'humans', lineage: 'standard' },
  
  // Dragonborn bloodlines -> SRD has base dragonborn
  'chromatic': { folder: 'dragonborn', lineage: 'chromatic' },
  'metallic': { folder: 'dragonborn', lineage: 'chromatic' },
  'chromatic dragonborn': { folder: 'dragonborn', lineage: 'chromatic' },
  'metallic dragonborn': { folder: 'dragonborn', lineage: 'chromatic' },
  
  // Gnome bloodlines -> all map to rock gnome (SRD only has rock gnome)
  'forest gnome': { folder: 'gnomes', lineage: 'rock' },
  'rock gnome': { folder: 'gnomes', lineage: 'rock' },
  
  // Half-Elf bloodlines
  'half-elf (high)': { folder: 'half-elves', lineage: 'standard' },
  'half-elf (wood)': { folder: 'half-elves', lineage: 'standard' },
  
  // Half-Orc bloodlines
  'standard half-orc': { folder: 'half-orcs', lineage: 'standard' },
  'mark of finding': { folder: 'half-orcs', lineage: 'standard' },
  
  // Orc bloodlines -> map to half-orc (Orc not in SRD)
  'gruumsh orc': { folder: 'half-orcs', lineage: 'standard' },
  'exiled orc': { folder: 'half-orcs', lineage: 'standard' },
  
  // Goliath bloodlines -> not in SRD, default to human
  'stone goliath': { folder: 'humans', lineage: 'standard' },
  'cloud goliath': { folder: 'humans', lineage: 'standard' },
  'storm goliath': { folder: 'humans', lineage: 'standard' },
};

// Get the lineage image name for gender selection
function getGenderImageName(subrace: SubRace): string {
  const subraceLower = subrace.name.toLowerCase();
  if (bloodlineToLineageImageMap[subraceLower]) {
    return bloodlineToLineageImageMap[subraceLower];
  }
  return subraceLower.replace(/\s+/g, '-');
}

// Get the class image path based on class, gender, and subrace
// Format: /images/classes/{folder}/{class}-{gender}-{lineage}.png
function getClassImagePath(className: string, gender: 'male' | 'female' | null, subrace: SubRace | null): string {
  if (!gender || !subrace) {
    return `/images/classes/${className.toLowerCase()}-pfp.png`;
  }
  
  const subraceLower = subrace.name.toLowerCase();
  const imageInfo = bloodlineToClassImageInfo[subraceLower];
  
  if (imageInfo) {
    return `/images/classes/${imageInfo.folder}/${className.toLowerCase()}-${gender}-${imageInfo.lineage}.png`;
  }
  
  // Fallback to generic class image
  return `/images/classes/${className.toLowerCase()}-pfp.png`;
}

export default function CharacterForgePage() {
  const { selectedGame } = useGame();
  const { isMobile, hasMounted } = useDeviceType();
  
  // Fetch races data (includes all races, even hidden ones for lookup)
  const { races: allRaces, loading } = useRacesData({ selectedGame });
  
  // Filter out hidden linked races for the carousel display
  const races = useMemo(() => 
    allRaces.filter(race => !race.isLinkedRaceHidden),
    [allRaces]
  );
  
  // Track which card index is showing its linked race variant
  const [linkedRaceToggles, setLinkedRaceToggles] = useState<Record<number, boolean>>({});
  
  // Track if any card is being right-click zoomed (disables carousel)
  const [isRightClickZooming, setIsRightClickZooming] = useState(false);
  
  // Class carousel state with drag support
  const [classPosition, setClassPosition] = useState(0);
  const [isClassDragging, setIsClassDragging] = useState(false);
  const [isClassSpinning, setIsClassSpinning] = useState(false);
  const classLastX = useRef(0);
  const classLastTime = useRef(0);
  const classVelocityRef = useRef(0);
  const classAnimationRef = useRef<number | null>(null);
  const classHasDragged = useRef(false);
  const classStartX = useRef(0);
  
  const classes = [
    { name: 'Barbarian', description: 'A fierce warrior who can enter a battle rage' },
    { name: 'Bard', description: 'An inspiring magician whose music creates magic' },
    { name: 'Cleric', description: 'A priestly champion who wields divine magic' },
    { name: 'Druid', description: 'A priest of the Old Faith, wielding nature\'s power' },
    { name: 'Fighter', description: 'A master of martial combat, skilled with weapons' },
    { name: 'Monk', description: 'A master of martial arts, harnessing body\'s power' },
    { name: 'Paladin', description: 'A holy warrior bound to a sacred oath' },
    { name: 'Ranger', description: 'A warrior who combats threats on civilization\'s edge' },
    { name: 'Rogue', description: 'A scoundrel who uses stealth and trickery' },
    { name: 'Sorcerer', description: 'A spellcaster who draws on inherent magic' },
    { name: 'Warlock', description: 'A wielder of magic derived from a bargain' },
    { name: 'Wizard', description: 'A scholarly magic-user of arcane power' }
  ];
  // Responsive card dimensions for class selection - scales from 1080p to 4K
  // Base: 252px width at 1080p (1920px) = 13.12vw (doubled from original 126px)
  const getClassCardWidth = () => {
    if (typeof window === 'undefined') return 252;
    const vw = window.innerWidth;
    // clamp(252, 13.12vw, 468) - min 252px, preferred 13.12vw, max 468px
    return Math.min(Math.max(252, vw * 0.1312), 468);
  };
  const getClassCardGap = () => {
    if (typeof window === 'undefined') return 10;
    const vw = window.innerWidth;
    // clamp(10, 0.75vw, 28) - scales gap proportionally (doubled)
    return Math.min(Math.max(10, vw * 0.0075), 28);
  };
  const [cardWidth, setCardWidth] = useState(() => getClassCardWidth());
  const [cardGap, setCardGap] = useState(() => getClassCardGap());
  const totalClassWidth = cardWidth + cardGap;
  const totalClasses = classes.length;
  
  // Gender card tilt effect states
  const maleCardRef = useRef<HTMLDivElement>(null);
  const femaleCardRef = useRef<HTMLDivElement>(null);
  const [maleTilt, setMaleTilt] = useState({ x: 0, y: 0 });
  const [femaleTilt, setFemaleTilt] = useState({ x: 0, y: 0 });
  
  // Update class card dimensions on resize
  useEffect(() => {
    const handleResize = () => {
      setCardWidth(getClassCardWidth());
      setCardGap(getClassCardGap());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [isMaleHovered, setIsMaleHovered] = useState(false);
  const [isFemaleHovered, setIsFemaleHovered] = useState(false);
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
  
  
  // Reset position to keep it in a reasonable range for infinite cycling
  const normalizeClassPosition = useCallback((pos: number) => {
    // Keep position within 0 to totalClasses range for seamless looping
    if (pos < 0) {
      return pos + totalClasses;
    } else if (pos >= totalClasses * 4) {
      return pos - totalClasses;
    }
    return pos;
  }, [totalClasses]);
  
  // Animate to target position smoothly
  const animateClassToPosition = useCallback((targetPos: number) => {
    const animate = () => {
      setClassPosition(prev => {
        const diff = targetPos - prev;
        if (Math.abs(diff) < 0.01) {
          setIsClassSpinning(false);
          // Normalize after animation completes
          const normalized = normalizeClassPosition(targetPos);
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
  }, [normalizeClassPosition]);
  
  // Spin with momentum
  const startClassSpin = useCallback((initialVelocity: number) => {
    setIsClassSpinning(true);
    let vel = initialVelocity;
    
    const spin = () => {
      vel *= 0.97;
      setClassPosition(prev => {
        let newPos = prev + vel * 0.008;
        // Keep in valid range during spin
        if (newPos < 0) newPos += totalClasses;
        if (newPos >= totalClasses * 4) newPos -= totalClasses;
        return newPos;
      });
      
      if (Math.abs(vel) < 0.8) {
        setClassPosition(prev => {
          const target = Math.round(prev);
          animateClassToPosition(target);
          return prev;
        });
        return;
      }
      
      classAnimationRef.current = requestAnimationFrame(spin);
    };
    
    classAnimationRef.current = requestAnimationFrame(spin);
  }, [animateClassToPosition, totalClasses]);
  
  const handleClassPrev = () => {
    if (isClassSpinning) return;
    setClassPosition(prev => prev - 1);
  };
  
  const handleClassNext = () => {
    if (isClassSpinning) return;
    setClassPosition(prev => prev + 1);
  };
  
  const handleClassMouseDown = useCallback((e: React.MouseEvent) => {
    if (classAnimationRef.current) {
      cancelAnimationFrame(classAnimationRef.current);
    }
    setIsClassDragging(true);
    setIsClassSpinning(false);
    classLastX.current = e.clientX;
    classStartX.current = e.clientX;
    classLastTime.current = Date.now();
    classVelocityRef.current = 0;
    classHasDragged.current = false;
  }, []);
  
  const handleClassMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isClassDragging) return;
    
    const currentTime = Date.now();
    const deltaTime = Math.max(currentTime - classLastTime.current, 1);
    const deltaX = e.clientX - classLastX.current;
    const totalDelta = Math.abs(e.clientX - classStartX.current);
    
    if (totalDelta > 5) {
      classHasDragged.current = true;
    }
    
    classVelocityRef.current = classVelocityRef.current * 0.5 + (deltaX / deltaTime) * 30 * 0.5;
    setClassPosition(prev => {
      let newPos = prev - deltaX / totalClassWidth;
      // Keep in valid range during drag
      if (newPos < 0) newPos += totalClasses;
      if (newPos >= totalClasses * 4) newPos -= totalClasses;
      return newPos;
    });
    
    classLastX.current = e.clientX;
    classLastTime.current = currentTime;
  }, [isClassDragging, totalClassWidth, totalClasses]);
  
  const handleClassMouseUp = useCallback(() => {
    if (!isClassDragging) return;
    setIsClassDragging(false);
    
    if (Math.abs(classVelocityRef.current) > 3) {
      startClassSpin(-classVelocityRef.current);
    } else if (classHasDragged.current) {
      setIsClassSpinning(true);
      setClassPosition(prev => {
        const target = Math.round(prev);
        animateClassToPosition(target);
        return prev;
      });
    }
    
    setTimeout(() => {
      classHasDragged.current = false;
    }, 50);
  }, [isClassDragging, startClassSpin, animateClassToPosition]);
  
  const handleClassMouseLeave = useCallback(() => {
    if (isClassDragging) {
      handleClassMouseUp();
    }
  }, [isClassDragging, handleClassMouseUp]);
  
  // Race selection state
  const {
    selectedRace,
    selectionAnimating,
    viewMode,
    showInfoPanel,
    subraceCardsVisible,
    selectedRaceObject,
    confirmedSubrace,
    isTransitioningToClass,
    subraceExitDirection,
    showClassSelection,
    showGenderSelection,
    selectedGender,
    genderTransitionPhase,
    pendingGender,
    setViewMode,
    handleSelectRace,
    handleConfirmSubrace,
    handleSelectGender,
    handleBack: handleBackRace,
    handleBackToRaceSelection,
    handleBackToGenderSelection
  } = useRaceSelection({ races: allRaces }); // Use allRaces for selection logic

  // Selected size state for races that can choose (2024 rules)
  const [selectedSize, setSelectedSize] = useState<'Small' | 'Medium'>('Medium');

  // Lineage info modal state
  const [showLineageInfoModal, setShowLineageInfoModal] = useState(false);

  // Show lineage info modal when entering lineage mode (if not dismissed)
  useEffect(() => {
    if (viewMode === 'lineage' && shouldShowLineageInfoModal()) {
      // Small delay so the view transition happens first
      const timer = setTimeout(() => {
        setShowLineageInfoModal(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [viewMode]);

  // Filter subraces - remove non-CC bloodlines (Baalzebul, Zariel) in bloodline mode
  // They are allowed in lineage mode
  const filteredSubraces = useMemo(() => {
    if (!selectedRaceObject?.subraces) return [];
    
    // Non-CC bloodlines to exclude in bloodline view
    const nonCCBloodlines = ['baalzebul tiefling', 'zariel tiefling'];
    
    if (viewMode === 'bloodline') {
      return selectedRaceObject.subraces.filter(
        subrace => !nonCCBloodlines.includes(subrace.name.toLowerCase())
      );
    }
    
    return selectedRaceObject.subraces;
  }, [selectedRaceObject?.subraces, viewMode]);

  // Carousel state
  const {
    position,
    activeIndex,
    isDragging,
    isSpinning,
    hasDragged,
    handlePrev,
    handleNext,
    handleCardClick,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleWheel
  } = useCarousel({
    totalItems: races.length,
    cardSpacing: typeof window !== 'undefined' ? Math.min(Math.max(window.innerWidth * 0.12, 140), 200) : 160,
    storageKey: 'characterForgePosition',
    disabled: selectionAnimating || isRightClickZooming
  });

  // Responsive card spacing - scales proportionally with screen resolution
  const [cardSpacing, setCardSpacing] = useState(160);
  
  useEffect(() => {
    const updateCardSpacing = () => {
      // 8.3% of viewport width gives ~160px at 1080p, ~213px at 1440p, ~320px at 4K
      const spacing = Math.min(window.innerWidth * 0.083, 320);
      setCardSpacing(spacing);
    };
    
    updateCardSpacing();
    window.addEventListener('resize', updateCardSpacing);
    return () => window.removeEventListener('resize', updateCardSpacing);
  }, []);

  // Subrace selection state
  const {
    selectedSubraceIndex,
    hoveredSubrace,
    isCardCycling,
    cyclingOutCard,
    setHoveredSubrace,
    handleSubraceClick,
    handleSubraceDirectSelect,
    resetSubraceSelection
  } = useSubraceSelection({
    totalSubraces: filteredSubraces.length
  });

  // Combined back handler
  const handleBack = () => {
    handleBackRace();
    resetSubraceSelection();
  };

  // Calculate card style for a given index
  const getCardStyle = (index: number) => {
    return calculateCardStyle({
      index,
      position,
      totalItems: races.length,
      selectedRace,
      selectionAnimating,
      isDragging,
      isSpinning,
      cardSpacing
    });
  };

  const activeRace = races[activeIndex];
  
  // Get the displayed race for background (considering linked race toggle and class selection)
  const backgroundImage = useMemo(() => {
    // If in class selection or fading out from gender selection, use class background
    if (showClassSelection || genderTransitionPhase === 'fadeOut') {
      return '/images/backgrounds/class-bg.png';
    }
    
    if (!activeRace) return '/images/backgrounds/character-forge-bg.png';
    
    const isShowingLinked = linkedRaceToggles[activeIndex];
    if (isShowingLinked && activeRace.linkedRace) {
      const linkedRace = allRaces.find(r => r.name === activeRace.linkedRace);
      if (linkedRace) return getRaceBackgroundImage(linkedRace);
    }
    return getRaceBackgroundImage(activeRace);
  }, [activeRace, activeIndex, linkedRaceToggles, allRaces, showClassSelection, genderTransitionPhase]);

  // Handler for toggling linked race on mobile
  const handleToggleLinkedRace = useCallback((index: number) => {
    setLinkedRaceToggles(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  }, []);

  // Track current mobile carousel index for help bar
  const [mobileRaceIndex, setMobileRaceIndex] = useState(0);
  const currentMobileRace = races[mobileRaceIndex];
  const showingLinkedOnMobile = linkedRaceToggles[mobileRaceIndex] || false;
  const mobileLinkedRace = currentMobileRace?.linkedRace 
    ? allRaces.find(r => r.name === currentMobileRace.linkedRace) 
    : null;
  const displayedMobileRace = showingLinkedOnMobile && mobileLinkedRace ? mobileLinkedRace : currentMobileRace;

  // Show loading state until hydration is complete to prevent hydration mismatch
  if (!hasMounted) {
    return (
      <div 
        style={{ 
          display: 'flex',
          height: '100vh',
          width: '100vw',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0a0a',
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Loading...</p>
      </div>
    );
  }

  // Mobile Layout
  if (isMobile) {
    return (
      <div 
        style={{ 
          display: 'flex', 
          flexDirection: 'column',
          height: '100dvh',
          width: '100vw',
          overflow: 'hidden',
          position: 'fixed',
          top: 0,
          left: 0,
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          touchAction: 'none',
          overscrollBehavior: 'none'
        }}
      >
        {/* Mobile Header */}
        <div 
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '12px 20px',
            textAlign: 'center',
            flexShrink: 0,
            height: '70px',
            boxSizing: 'border-box'
          }}
        >
          <h1 style={{ 
            fontSize: '22px', 
            fontWeight: 'bold', 
            color: '#fff',
            marginBottom: '2px'
          }}>
            Character Forge
          </h1>
          <p style={{ 
            fontSize: '13px', 
            color: 'rgba(255, 255, 255, 0.6)'
          }}>
            Choose your Race
          </p>
        </div>

        {/* Mobile Race Carousel - calc height to fit between header and help bar */}
        <div style={{ 
          height: 'calc(100dvh - 70px - 40px)',
          overflow: 'hidden', 
          position: 'relative'
        }}>
          {loading ? (
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Loading races...</p>
            </div>
          ) : (
            <MobileRaceCarousel
              races={races}
              allRaces={allRaces}
              onSelectRace={handleSelectRace}
              linkedRaceToggles={linkedRaceToggles}
              onToggleLinkedRace={handleToggleLinkedRace}
              onIndexChange={setMobileRaceIndex}
            />
          )}
        </div>

        {/* Mobile Help Bar */}
        <div
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            height: '40px',
            flexShrink: 0,
            boxSizing: 'border-box'
          }}
        >
          {/* Content will go here */}
        </div>
      </div>
    );
  }

  // Desktop Layout
  return (
    <div 
      style={{ 
        display: 'flex', 
        height: '100vh',
        overflow: 'clip',
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        transition: 'background-image 1.2s ease-in-out'
      }}
    >
      <Sidebar />
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
          {loading ? (
            <div className="text-center">
              <p className="text-gray-300">Loading races...</p>
            </div>
          ) : (
            <>
            {/* Page Title */}
            <div 
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                padding: '20px 40px',
                textAlign: 'center',
                width: '100%',
                flexShrink: 0,
                position: 'relative',
                zIndex: 'auto'
              }}
            >
              <h1 style={{ 
                fontSize: '42px', 
                fontWeight: 'bold', 
                color: '#fff',
                marginBottom: '8px'
              }}>
                Character Forge
              </h1>
              <p style={{ 
                fontSize: '18px', 
                color: 'rgba(255, 255, 255, 0.6)'
              }}>
                {showClassSelection ? (
                  'Choose your Class'
                ) : showGenderSelection ? (
                  'Choose your Gender'
                ) : selectionAnimating ? (
                  <>
                    Choose your{' '}
                    <span
                      onClick={() => setViewMode('bloodline')}
                      style={{
                        color: viewMode === 'bloodline' ? '#ff6b35' : 'rgba(255, 255, 255, 0.6)',
                        cursor: 'pointer',
                        textDecoration: viewMode === 'bloodline' ? 'none' : 'underline',
                        fontWeight: viewMode === 'bloodline' ? '600' : '400',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      Bloodline
                    </span>
                    {' '}or{' '}
                    <span
                      onClick={() => setViewMode('lineage')}
                      style={{
                        color: viewMode === 'lineage' ? '#ff6b35' : 'rgba(255, 255, 255, 0.6)',
                        cursor: 'pointer',
                        textDecoration: viewMode === 'lineage' ? 'none' : 'underline',
                        fontWeight: viewMode === 'lineage' ? '600' : '400',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      Lineage
                    </span>
                  </>
                ) : 'Choose your Race'}
              </p>
            </div>

            {/* Card Carousel */}
            <div 
              className="relative" 
              style={{ 
                flex: 1,
                minHeight: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: isDragging ? 'grabbing' : 'grab',
                userSelect: 'none',
                touchAction: 'pan-y',
                overflow: 'visible'
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onWheel={handleWheel}
            >
              {/* Flex container for cards and details panel */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: '100%',
                height: '100%',
                gap: '0'
              }}>
                {/* Left Column - Cards Section */}
                <div style={{ 
                  flex: '1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  height: '100%',
                  overflow: 'visible',
                  minWidth: 0
                }}>
                  {/* Previous Arrow */}
                  <button
                    onClick={handlePrev}
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      left: selectionAnimating ? '-80px' : '10%',
                      zIndex: 200,
                      background: 'rgba(0,0,0,0.6)',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderRadius: '50%',
                      width: '50px',
                      height: '50px',
                      color: '#fff',
                      fontSize: '24px',
                      cursor: 'pointer',
                      display: selectionAnimating ? 'none' : 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    ‹
                  </button>

                  {/* Cards Container */}
                  <div 
                    className="relative"
                    style={{ 
                      width: '100%',
                      height: '100%',
                      overflow: 'visible'
                    }}
                  >
                    {/* Center point for cards */}
                    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}>
                      <div style={{ position: 'relative', width: 0, height: 0, overflow: 'visible' }}>
                      {/* Race Cards - hidden when in class selection */}
                      {!showClassSelection && races.map((race, index) => {
                    // Find linked race from allRaces (includes hidden races)
                    const linkedRace = race.linkedRace 
                      ? allRaces.find(r => r.name === race.linkedRace) 
                      : null;
                    
                    return (
                      <RaceCard
                        key={race.name}
                        race={race}
                        index={index}
                        isActive={index === activeIndex}
                        isSelected={selectedRace === race.name}
                        cardStyle={getCardStyle(index)}
                        onCardClick={(idx) => {
                          if (!hasDragged.current && !isSpinning) {
                            handleCardClick(idx);
                          }
                        }}
                        onSelectRace={handleSelectRace}
                        isSpinning={isSpinning}
                        isDragging={isDragging}
                        selectionAnimating={selectionAnimating}
                        linkedRace={linkedRace}
                        showingLinkedRace={linkedRaceToggles[index] || false}
                        onToggleLinkedRace={() => {
                          setLinkedRaceToggles(prev => ({
                            ...prev,
                            [index]: !prev[index]
                          }));
                        }}
                        onRightClickZoomChange={setIsRightClickZooming}
                      />
                    );
                  })}
                  
                  {/* Sub-race fanned cards - hidden when in class selection, removed after gender transition */}
                  {selectionAnimating && filteredSubraces.length > 0 && !showClassSelection && !showGenderSelection && (
                    <>
                      {filteredSubraces.map((subrace, index) => {
                        if (index === selectedSubraceIndex) return null;
                        
                        return viewMode === 'bloodline' ? (
                          <FannedBloodlineCard
                            key={subrace.name}
                            bloodline={subrace}
                            index={index}
                            selectedBloodlineIndex={selectedSubraceIndex}
                            totalBloodlines={filteredSubraces.length}
                            isHovered={hoveredSubrace === index}
                            isCardCycling={isCardCycling}
                            cyclingOutCard={cyclingOutCard}
                            bloodlineCardsVisible={subraceCardsVisible}
                            exitDirection={subraceExitDirection}
                            parentRace={selectedRaceObject!}
                            onBloodlineClick={handleSubraceClick}
                            onBloodlineDirectSelect={handleSubraceDirectSelect}
                            onMouseEnter={setHoveredSubrace}
                            onMouseLeave={() => setHoveredSubrace(null)}
                            selectedSize={selectedSize}
                          />
                        ) : (
                          <FannedLineageCard
                            key={subrace.name}
                            lineage={subrace}
                            index={index}
                            selectedLineageIndex={selectedSubraceIndex}
                            totalLineages={filteredSubraces.length}
                            isHovered={hoveredSubrace === index}
                            isCardCycling={isCardCycling}
                            cyclingOutCard={cyclingOutCard}
                            lineageCardsVisible={subraceCardsVisible}
                            exitDirection={subraceExitDirection}
                            parentRace={selectedRaceObject!}
                            onLineageClick={handleSubraceClick}
                            onLineageDirectSelect={handleSubraceDirectSelect}
                            onMouseEnter={setHoveredSubrace}
                            onMouseLeave={() => setHoveredSubrace(null)}
                            selectedSize={selectedSize}
                          />
                        );
                      })}
                      
                      {/* Main selected card */}
                      {filteredSubraces[selectedSubraceIndex] && (
                        viewMode === 'bloodline' ? (
                          <SelectedBloodlineCard
                            key={`bloodline-${filteredSubraces[selectedSubraceIndex].name}-${selectedSubraceIndex}`}
                            bloodline={filteredSubraces[selectedSubraceIndex]}
                            parentRace={selectedRaceObject!}
                            cyclingOutCard={cyclingOutCard}
                            selectedBloodlineIndex={selectedSubraceIndex}
                            bloodlineCardsVisible={subraceCardsVisible}
                            isTransitioningOut={isTransitioningToClass}
                            exitDirection={subraceExitDirection}
                            onConfirm={() => {
                              handleConfirmSubrace(filteredSubraces[selectedSubraceIndex]);
                            }}
                            selectedSize={selectedSize}
                          />
                        ) : (
                          <SelectedLineageCard
                            key={`lineage-${filteredSubraces[selectedSubraceIndex].name}-${selectedSubraceIndex}`}
                            lineage={filteredSubraces[selectedSubraceIndex]}
                            parentRace={selectedRaceObject!}
                            cyclingOutCard={cyclingOutCard}
                            selectedLineageIndex={selectedSubraceIndex}
                            lineageCardsVisible={subraceCardsVisible}
                            isTransitioningOut={isTransitioningToClass}
                            exitDirection={subraceExitDirection}
                            onConfirm={() => {
                              handleConfirmSubrace(filteredSubraces[selectedSubraceIndex]);
                            }}
                            selectedSize={selectedSize}
                          />
                        )
                      )}
                    </>
                  )}
                      </div>
                    </div>
                  </div>

                  {/* Next Arrow */}
                  <button
                    onClick={handleNext}
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      right: selectionAnimating ? '-80px' : '10%',
                      zIndex: 200,
                      background: 'rgba(0,0,0,0.6)',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderRadius: '50%',
                      width: '50px',
                      height: '50px',
                      color: '#fff',
                      fontSize: '24px',
                      cursor: 'pointer',
                      display: selectionAnimating ? 'none' : 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    ›
                  </button>
                </div>

                {/* Right Column - Details Panel */}
                {selectionAnimating && filteredSubraces.length > 0 && !showClassSelection && !showGenderSelection && (
                  <div style={{
                    flex: '2',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    height: '100%',
                    overflow: 'hidden',
                    minWidth: 0,
                    padding: '50px 0'
                  }}>
                    <AbilitiesPanel
                      bloodline={filteredSubraces[selectedSubraceIndex]}
                      parentRace={selectedRaceObject!}
                      viewMode={viewMode}
                      showAbilitiesPanel={showInfoPanel && !isTransitioningToClass}
                      selectedSize={selectedSize}
                      onSizeChange={setSelectedSize}
                    />
                  </div>
                )}
              </div>

              {/* Gender Selection */}
              {showGenderSelection && confirmedSubrace && (
                <>
                  {/* Gender Cards Container */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      display: 'flex',
                      gap: genderTransitionPhase === 'idle' || genderTransitionPhase === 'fadeOther' ? 'clamp(40px, 3vw, 80px)' : '0px',
                      opacity: 1,
                      transition: 'gap 0.5s ease-out',
                      zIndex: 100,
                      animation: 'genderCardsFadeIn 0.5s ease-out forwards',
                    }}
                  >
                    {/* Male Card */}
                    <div
                      ref={maleCardRef}
                      onClick={() => genderTransitionPhase === 'idle' && handleSelectGender('male')}
                      onMouseMove={genderTransitionPhase === 'idle' ? handleMaleMouseMove : undefined}
                      onMouseLeave={(e) => {
                        if (genderTransitionPhase !== 'idle') return;
                        setIsMaleHovered(false);
                        e.currentTarget.style.borderColor = 'rgba(100, 149, 237, 0.2)';
                        e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
                        handleMaleMouseLeave();
                      }}
                      onMouseEnter={(e) => {
                        if (genderTransitionPhase !== 'idle') return;
                        setIsMaleHovered(true);
                        e.currentTarget.style.borderColor = '#6495ED';
                        e.currentTarget.style.boxShadow = '0 0 30px rgba(100, 149, 237, 0.4), 0 15px 40px rgba(0,0,0,0.7)';
                      }}
                      style={{
                        position: 'relative',
                        width: 'clamp(364px, 20.31vw, 546px)',
                        height: 'clamp(632px, 35.2vw, 946px)',
                        backgroundColor: 'rgb(20, 20, 25)',
                        borderRadius: 'clamp(10px, 0.625vw, 16px)',
                        border: isMaleHovered ? '3px solid #6495ED' : '2px solid rgba(100, 149, 237, 0.2)',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                        cursor: genderTransitionPhase === 'idle' ? 'pointer' : 'default',
                        display: (genderTransitionPhase === 'centerPulse' || genderTransitionPhase === 'fadeOut') && pendingGender === 'female' ? 'none' : 'block',
                        overflow: 'hidden',
                        transition: genderTransitionPhase === 'idle' ? 'border-color 0.3s ease, box-shadow 0.3s ease' : 'border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease',
                        transform: genderTransitionPhase === 'idle' 
                          ? `perspective(1000px) rotateX(${maleTilt.x}deg) rotateY(${maleTilt.y}deg)`
                          : undefined,
                        transformStyle: 'preserve-3d',
                        // Animation based on phase
                        ...(genderTransitionPhase === 'fadeOther' && pendingGender === 'female' ? {
                          animation: 'genderCardFadeOut 0.5s ease-out forwards',
                          pointerEvents: 'none' as const
                        } : {}),
                        ...(genderTransitionPhase === 'fadeOther' && pendingGender === 'male' ? {
                          animation: 'genderCardSlideToRight 0.5s ease-out forwards'
                        } : {}),
                        ...(genderTransitionPhase === 'centerPulse' && pendingGender === 'male' ? {
                          transform: 'translateX(200px)',
                          animation: 'genderCardSpectralPulse 1.2s ease-in-out infinite'
                        } : {}),
                        ...(genderTransitionPhase === 'fadeOut' && pendingGender === 'male' ? {
                          transform: 'translateX(200px)',
                          animation: 'genderCardFinalFadeOut 0.6s ease-out forwards'
                        } : {})
                      }}
                    >
                      {/* Full Card Image */}
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        overflow: 'hidden',
                      }}>
                        {/* Tilt-based light reflection on image */}
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: `radial-gradient(ellipse at ${50 - (maleTilt.y * 2)}% ${50 - (maleTilt.x * 2)}%, rgba(255, 255, 255, 0.06) 0%, transparent 50%)`,
                          pointerEvents: 'none',
                          zIndex: 3,
                          opacity: isMaleHovered ? 1 : 0,
                          transition: 'opacity 0.4s ease-out',
                        }} />
                        <img 
                          src={`/images/sex/male-${getGenderImageName(confirmedSubrace)}-pfp.png`}
                          alt="Male"
                          draggable={false}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center 20%',
                            pointerEvents: 'none',
                            userSelect: 'none',
                          }}
                        />
                      </div>

                      {/* Top Title Box */}
                      <div style={{
                        position: 'absolute',
                        top: 'clamp(10px, 0.625vw, 16px)',
                        left: 'clamp(10px, 0.625vw, 16px)',
                        right: 'clamp(10px, 0.625vw, 16px)',
                        padding: 'clamp(8px, 0.52vw, 14px) clamp(12px, 0.83vw, 22px)',
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        borderRadius: 'clamp(6px, 0.42vw, 10px)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        zIndex: 3,
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}>
                        {/* Tilt-based light reflection overlay */}
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: isMaleHovered ? `radial-gradient(ellipse at ${50 - (maleTilt.y * 2)}% ${50 - (maleTilt.x * 2)}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)` : 'transparent',
                          opacity: isMaleHovered ? 1 : 0,
                          transition: 'opacity 0.4s ease-out',
                          pointerEvents: 'none',
                        }} />
                        <h3 style={{ 
                          color: '#fff', 
                          fontSize: 'clamp(14px, 0.9375vw, 24px)', 
                          fontWeight: 'bold',
                          textShadow: '0 2px 8px rgba(0,0,0,0.9)',
                          margin: 0,
                          flex: 1,
                          textAlign: 'center',
                        }}>
                          Male {selectedRaceObject?.name || 'Character'}
                        </h3>
                        <span style={{
                          color: '#6495ED',
                          fontSize: 'clamp(16px, 1.1vw, 28px)',
                          fontWeight: 'bold',
                          textShadow: '0 0 8px rgba(100, 149, 237, 0.6)',
                          marginLeft: 'clamp(8px, 0.5vw, 12px)',
                        }}>
                          ♂
                        </span>
                      </div>

                      {/* Languages - Below Title */}
                      {selectedRaceObject?.languages && selectedRaceObject.languages.length > 0 && (
                        <div style={{
                          position: 'absolute',
                          top: 'clamp(50px, 3.02vw, 80px)',
                          left: 'clamp(10px, 0.625vw, 16px)',
                          zIndex: 3,
                          display: 'flex',
                          gap: 'clamp(3px, 0.2vw, 5px)',
                          flexWrap: 'wrap',
                        }}>
                          {selectedRaceObject.languages.map((lang, i) => {
                            const langLower = lang.toLowerCase();
                            let langStyle: { color: string; textShadow?: string; border?: string; boxShadow?: string } = { color: 'rgba(255, 255, 255, 0.9)' };
                            if (langLower === 'common') langStyle = { color: '#ffffff' };
                            else if (langLower === 'elvish') langStyle = { color: '#ffd700' };
                            else if (langLower === 'dwarvish') langStyle = { color: '#ff6b35' };
                            else if (langLower === 'infernal') langStyle = { color: '#dc2626', textShadow: '0 0 8px #dc2626', border: '1px solid #dc2626', boxShadow: '0 0 8px #dc2626, inset 0 0 4px rgba(220, 38, 38, 0.3)' };
                            else if (langLower === 'abyssal') langStyle = { color: '#a855f7', textShadow: '0 0 8px #a855f7', border: '1px solid #a855f7', boxShadow: '0 0 8px #a855f7, inset 0 0 4px rgba(168, 85, 247, 0.3)' };
                            else if (langLower === 'draconic') langStyle = { color: '#dc2626', border: '1px solid #dc2626', boxShadow: '0 0 8px #dc2626' };
                            else if (langLower === 'celestial') langStyle = { color: '#c0c0c0', textShadow: '0 0 8px #c0c0c0', border: '1px solid #c0c0c0', boxShadow: '0 0 8px #c0c0c0, inset 0 0 4px rgba(192, 192, 192, 0.3)' };
                            else if (langLower === 'giant') langStyle = { color: '#ffffff', textShadow: '0 0 8px #ffffff', border: '1px solid #ffffff', boxShadow: '0 0 8px #ffffff, inset 0 0 4px rgba(255, 255, 255, 0.3)' };
                            else if (langLower === 'gnomish') langStyle = { color: '#7dd3fc' };
                            else if (langLower === 'halfling') langStyle = { color: '#c4b5fd' };
                            else if (langLower === 'orc' || langLower === 'orcish') langStyle = { color: '#22c55e' };
                            
                            return (
                              <span
                                key={i}
                                style={{
                                  position: 'relative',
                                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                                  border: langStyle.border || '1px solid rgba(255, 255, 255, 0.2)',
                                  borderRadius: '3px',
                                  padding: 'clamp(1px, 0.1vw, 3px) clamp(4px, 0.3vw, 8px)',
                                  fontSize: 'clamp(7px, 0.42vw, 11px)',
                                  color: langStyle.color,
                                  textShadow: langStyle.textShadow || 'none',
                                  boxShadow: langStyle.boxShadow || 'none',
                                  overflow: 'hidden',
                                }}
                              >
                                {lang}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Bottom Description Box - Male Card */}
                      <div style={{
                        position: 'absolute',
                        bottom: 'clamp(10px, 0.625vw, 16px)',
                        left: 'clamp(10px, 0.625vw, 16px)',
                        right: 'clamp(10px, 0.625vw, 16px)',
                        height: '30%',
                        padding: 'clamp(8px, 0.52vw, 14px)',
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        borderRadius: 'clamp(6px, 0.42vw, 10px)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        zIndex: 3,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        overflow: 'hidden',
                      }}>
                        {/* Tilt-based light reflection overlay */}
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: isMaleHovered ? `radial-gradient(ellipse at ${50 - (maleTilt.y * 2)}% ${50 - (maleTilt.x * 2)}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)` : 'transparent',
                          opacity: isMaleHovered ? 1 : 0,
                          transition: 'opacity 0.4s ease-out',
                          pointerEvents: 'none',
                        }} />
                        {/* Traits */}
                        <div style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 'clamp(3px, 0.2vw, 5px)',
                          justifyContent: 'center',
                          marginBottom: 'clamp(4px, 0.3vw, 8px)',
                          overflow: 'hidden',
                          maxHeight: 'clamp(30px, 1.875vw, 50px)',
                          flexShrink: 0,
                        }}>
                          {[...(selectedRaceObject?.traits || []), ...(confirmedSubrace?.traits || [])].map((trait, i) => (
                            <span 
                              key={i}
                              style={{
                                backgroundColor: 'rgba(255, 107, 53, 0.3)',
                                border: '1px solid rgba(255, 107, 53, 0.5)',
                                borderRadius: '3px',
                                padding: 'clamp(1px, 0.05vw, 2px) clamp(4px, 0.26vw, 7px)',
                                fontSize: 'clamp(7px, 0.42vw, 11px)',
                                color: '#ff6b35',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {trait}
                            </span>
                          ))}
                        </div>
                        
                        {/* Description - inner box */}
                        <div style={{
                          flex: 1,
                          backgroundColor: 'rgba(0, 0, 0, 0.5)',
                          borderRadius: 'clamp(4px, 0.3vw, 8px)',
                          padding: 'clamp(6px, 0.42vw, 12px) clamp(8px, 0.52vw, 14px)',
                          boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          overflow: 'hidden',
                        }}>
                          <p style={{ 
                            color: 'rgba(255, 255, 255, 0.9)', 
                            fontSize: 'clamp(8px, 0.47vw, 12px)',
                            lineHeight: '1.4',
                            textAlign: 'left',
                            margin: 0,
                            display: '-webkit-box',
                            WebkitLineClamp: 4,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}>
                            {confirmedSubrace?.description || `A ${confirmedSubrace?.name || 'character'} of the ${selectedRaceObject?.name || ''} lineage.`}
                          </p>
                        </div>

                        {/* Ability Bonus Row with Size Indicator */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: 'clamp(4px, 0.3vw, 8px)',
                          flexShrink: 0,
                        }}>
                          {/* Size Indicator - Left */}
                          <div style={{
                            display: 'flex',
                            gap: 'clamp(2px, 0.15vw, 4px)',
                            alignItems: 'center',
                          }}>
                            {(() => {
                              const sizeStr = selectedRaceObject?.size?.toLowerCase() || '';
                              const sizes = [
                                { letter: 'S', color: '#ffd700', match: 'small' },
                                { letter: 'M', color: '#ff6b35', match: 'medium' },
                                { letter: 'L', color: '#dc2626', match: 'large' },
                              ];
                              return sizes.filter(s => sizeStr.includes(s.match)).map((size) => (
                                <span key={size.letter} style={{ fontSize: 'clamp(8px, 0.47vw, 12px)', fontWeight: '700', color: size.color, textShadow: `0 0 6px ${size.color}` }}>
                                  {size.letter}
                                </span>
                              ));
                            })()}
                          </div>
                          
                          {/* Ability Bonus - centered */}
                          <p style={{ 
                            color: '#ff6b35', 
                            fontSize: 'clamp(9px, 0.52vw, 14px)',
                            fontWeight: '600',
                            textAlign: 'center',
                            margin: 0,
                            flex: 1,
                          }}>
                            {confirmedSubrace?.abilityBonus?.replace(/,/g, '  ') || ''}
                          </p>
                          
                          {/* Speed Indicator - Right */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'clamp(1px, 0.1vw, 3px)',
                          }}>
                            <span style={{
                              fontSize: 'clamp(8px, 0.47vw, 12px)',
                              fontWeight: '700',
                              color: '#22c55e',
                              textShadow: '0 0 6px #22c55e',
                            }}>
                              {selectedRaceObject?.speed?.replace(/[^0-9]/g, '') || '30'}ft
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Female Card */}
                    <div
                      ref={femaleCardRef}
                      onClick={() => genderTransitionPhase === 'idle' && handleSelectGender('female')}
                      onMouseMove={genderTransitionPhase === 'idle' ? handleFemaleMouseMove : undefined}
                      onMouseLeave={(e) => {
                        if (genderTransitionPhase !== 'idle') return;
                        setIsFemaleHovered(false);
                        e.currentTarget.style.borderColor = 'rgba(255, 105, 180, 0.2)';
                        e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
                        handleFemaleMouseLeave();
                      }}
                      onMouseEnter={(e) => {
                        if (genderTransitionPhase !== 'idle') return;
                        setIsFemaleHovered(true);
                        e.currentTarget.style.borderColor = '#FF69B4';
                        e.currentTarget.style.boxShadow = '0 0 30px rgba(255, 105, 180, 0.4), 0 15px 40px rgba(0,0,0,0.7)';
                      }}
                      style={{
                        position: 'relative',
                        width: 'clamp(364px, 20.31vw, 546px)',
                        height: 'clamp(632px, 35.2vw, 946px)',
                        backgroundColor: 'rgb(20, 20, 25)',
                        borderRadius: 'clamp(10px, 0.625vw, 16px)',
                        border: isFemaleHovered ? '3px solid #FF69B4' : '2px solid rgba(255, 105, 180, 0.2)',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                        cursor: genderTransitionPhase === 'idle' ? 'pointer' : 'default',
                        display: (genderTransitionPhase === 'centerPulse' || genderTransitionPhase === 'fadeOut') && pendingGender === 'male' ? 'none' : 'block',
                        overflow: 'hidden',
                        transition: genderTransitionPhase === 'idle' ? 'border-color 0.3s ease, box-shadow 0.3s ease' : 'border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease',
                        transform: genderTransitionPhase === 'idle' 
                          ? `perspective(1000px) rotateX(${femaleTilt.x}deg) rotateY(${femaleTilt.y}deg)`
                          : undefined,
                        transformStyle: 'preserve-3d',
                        // Animation based on phase
                        ...(genderTransitionPhase === 'fadeOther' && pendingGender === 'male' ? {
                          animation: 'genderCardFadeOut 0.5s ease-out forwards',
                          pointerEvents: 'none' as const
                        } : {}),
                        ...(genderTransitionPhase === 'fadeOther' && pendingGender === 'female' ? {
                          animation: 'genderCardSlideToLeft 0.5s ease-out forwards'
                        } : {}),
                        ...(genderTransitionPhase === 'centerPulse' && pendingGender === 'female' ? {
                          transform: 'translateX(-200px)',
                          animation: 'genderCardSpectralPulse 1.2s ease-in-out infinite'
                        } : {}),
                        ...(genderTransitionPhase === 'fadeOut' && pendingGender === 'female' ? {
                          transform: 'translateX(-200px)',
                          animation: 'genderCardFinalFadeOut 0.6s ease-out forwards'
                        } : {})
                      }}
                    >
                      {/* Full Card Image */}
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        overflow: 'hidden',
                      }}>
                        {/* Tilt-based light reflection on image */}
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: `radial-gradient(ellipse at ${50 - (femaleTilt.y * 2)}% ${50 - (femaleTilt.x * 2)}%, rgba(255, 255, 255, 0.06) 0%, transparent 50%)`,
                          pointerEvents: 'none',
                          zIndex: 3,
                          opacity: isFemaleHovered ? 1 : 0,
                          transition: 'opacity 0.4s ease-out',
                        }} />
                        <img 
                          src={`/images/sex/female-${getGenderImageName(confirmedSubrace)}-pfp.png`}
                          alt="Female"
                          draggable={false}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center 20%',
                            pointerEvents: 'none',
                            userSelect: 'none',
                          }}
                        />
                      </div>

                      {/* Top Title Box */}
                      <div style={{
                        position: 'absolute',
                        top: 'clamp(10px, 0.625vw, 16px)',
                        left: 'clamp(10px, 0.625vw, 16px)',
                        right: 'clamp(10px, 0.625vw, 16px)',
                        padding: 'clamp(8px, 0.52vw, 14px) clamp(12px, 0.83vw, 22px)',
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        borderRadius: 'clamp(6px, 0.42vw, 10px)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        zIndex: 3,
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}>
                        {/* Tilt-based light reflection overlay */}
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: isFemaleHovered ? `radial-gradient(ellipse at ${50 - (femaleTilt.y * 2)}% ${50 - (femaleTilt.x * 2)}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)` : 'transparent',
                          opacity: isFemaleHovered ? 1 : 0,
                          transition: 'opacity 0.4s ease-out',
                          pointerEvents: 'none',
                        }} />
                        <h3 style={{ 
                          color: '#fff', 
                          fontSize: 'clamp(14px, 0.9375vw, 24px)', 
                          fontWeight: 'bold',
                          textShadow: '0 2px 8px rgba(0,0,0,0.9)',
                          margin: 0,
                          flex: 1,
                          textAlign: 'center',
                        }}>
                          Female {selectedRaceObject?.name || 'Character'}
                        </h3>
                        <span style={{
                          color: '#FF69B4',
                          fontSize: 'clamp(16px, 1.1vw, 28px)',
                          fontWeight: 'bold',
                          textShadow: '0 0 8px rgba(255, 105, 180, 0.6)',
                          marginLeft: 'clamp(8px, 0.5vw, 12px)',
                        }}>
                          ♀
                        </span>
                      </div>

                      {/* Languages - Below Title */}
                      {selectedRaceObject?.languages && selectedRaceObject.languages.length > 0 && (
                        <div style={{
                          position: 'absolute',
                          top: 'clamp(50px, 3.02vw, 80px)',
                          left: 'clamp(10px, 0.625vw, 16px)',
                          zIndex: 3,
                          display: 'flex',
                          gap: 'clamp(3px, 0.2vw, 5px)',
                          flexWrap: 'wrap',
                        }}>
                          {selectedRaceObject.languages.map((lang, i) => {
                            const langLower = lang.toLowerCase();
                            let langStyle: { color: string; textShadow?: string; border?: string; boxShadow?: string } = { color: 'rgba(255, 255, 255, 0.9)' };
                            if (langLower === 'common') langStyle = { color: '#ffffff' };
                            else if (langLower === 'elvish') langStyle = { color: '#ffd700' };
                            else if (langLower === 'dwarvish') langStyle = { color: '#ff6b35' };
                            else if (langLower === 'infernal') langStyle = { color: '#dc2626', textShadow: '0 0 8px #dc2626', border: '1px solid #dc2626', boxShadow: '0 0 8px #dc2626, inset 0 0 4px rgba(220, 38, 38, 0.3)' };
                            else if (langLower === 'abyssal') langStyle = { color: '#a855f7', textShadow: '0 0 8px #a855f7', border: '1px solid #a855f7', boxShadow: '0 0 8px #a855f7, inset 0 0 4px rgba(168, 85, 247, 0.3)' };
                            else if (langLower === 'draconic') langStyle = { color: '#dc2626', border: '1px solid #dc2626', boxShadow: '0 0 8px #dc2626' };
                            else if (langLower === 'celestial') langStyle = { color: '#c0c0c0', textShadow: '0 0 8px #c0c0c0', border: '1px solid #c0c0c0', boxShadow: '0 0 8px #c0c0c0, inset 0 0 4px rgba(192, 192, 192, 0.3)' };
                            else if (langLower === 'giant') langStyle = { color: '#ffffff', textShadow: '0 0 8px #ffffff', border: '1px solid #ffffff', boxShadow: '0 0 8px #ffffff, inset 0 0 4px rgba(255, 255, 255, 0.3)' };
                            else if (langLower === 'gnomish') langStyle = { color: '#7dd3fc' };
                            else if (langLower === 'halfling') langStyle = { color: '#c4b5fd' };
                            else if (langLower === 'orc' || langLower === 'orcish') langStyle = { color: '#22c55e' };
                            
                            return (
                              <span
                                key={i}
                                style={{
                                  position: 'relative',
                                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                                  border: langStyle.border || '1px solid rgba(255, 255, 255, 0.2)',
                                  borderRadius: '3px',
                                  padding: 'clamp(1px, 0.1vw, 3px) clamp(4px, 0.3vw, 8px)',
                                  fontSize: 'clamp(7px, 0.42vw, 11px)',
                                  color: langStyle.color,
                                  textShadow: langStyle.textShadow || 'none',
                                  boxShadow: langStyle.boxShadow || 'none',
                                  overflow: 'hidden',
                                }}
                              >
                                {lang}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Bottom Description Box - Female Card */}
                      <div style={{
                        position: 'absolute',
                        bottom: 'clamp(10px, 0.625vw, 16px)',
                        left: 'clamp(10px, 0.625vw, 16px)',
                        right: 'clamp(10px, 0.625vw, 16px)',
                        height: '30%',
                        padding: 'clamp(8px, 0.52vw, 14px)',
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        borderRadius: 'clamp(6px, 0.42vw, 10px)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        zIndex: 3,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        overflow: 'hidden',
                      }}>
                        {/* Tilt-based light reflection overlay */}
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: isFemaleHovered ? `radial-gradient(ellipse at ${50 - (femaleTilt.y * 2)}% ${50 - (femaleTilt.x * 2)}%, rgba(255, 255, 255, 0.15) 0%, transparent 60%)` : 'transparent',
                          opacity: isFemaleHovered ? 1 : 0,
                          transition: 'opacity 0.4s ease-out',
                          pointerEvents: 'none',
                        }} />
                        {/* Traits */}
                        <div style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 'clamp(3px, 0.2vw, 5px)',
                          justifyContent: 'center',
                          marginBottom: 'clamp(4px, 0.3vw, 8px)',
                          overflow: 'hidden',
                          maxHeight: 'clamp(30px, 1.875vw, 50px)',
                          flexShrink: 0,
                        }}>
                          {[...(selectedRaceObject?.traits || []), ...(confirmedSubrace?.traits || [])].map((trait, i) => (
                            <span 
                              key={i}
                              style={{
                                backgroundColor: 'rgba(255, 107, 53, 0.3)',
                                border: '1px solid rgba(255, 107, 53, 0.5)',
                                borderRadius: '3px',
                                padding: 'clamp(1px, 0.05vw, 2px) clamp(4px, 0.26vw, 7px)',
                                fontSize: 'clamp(7px, 0.42vw, 11px)',
                                color: '#ff6b35',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {trait}
                            </span>
                          ))}
                        </div>
                        
                        {/* Description - inner box */}
                        <div style={{
                          flex: 1,
                          backgroundColor: 'rgba(0, 0, 0, 0.5)',
                          borderRadius: 'clamp(4px, 0.3vw, 8px)',
                          padding: 'clamp(6px, 0.42vw, 12px) clamp(8px, 0.52vw, 14px)',
                          boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          overflow: 'hidden',
                        }}>
                          <p style={{ 
                            color: 'rgba(255, 255, 255, 0.9)', 
                            fontSize: 'clamp(8px, 0.47vw, 12px)',
                            lineHeight: '1.4',
                            textAlign: 'left',
                            margin: 0,
                            display: '-webkit-box',
                            WebkitLineClamp: 4,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}>
                            {confirmedSubrace?.description || `A ${confirmedSubrace?.name || 'character'} of the ${selectedRaceObject?.name || ''} lineage.`}
                          </p>
                        </div>

                        {/* Ability Bonus Row with Size Indicator */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: 'clamp(4px, 0.3vw, 8px)',
                          flexShrink: 0,
                        }}>
                          {/* Size Indicator - Left */}
                          <div style={{
                            display: 'flex',
                            gap: 'clamp(2px, 0.15vw, 4px)',
                            alignItems: 'center',
                          }}>
                            {(() => {
                              const sizeStr = selectedRaceObject?.size?.toLowerCase() || '';
                              const sizes = [
                                { letter: 'S', color: '#ffd700', match: 'small' },
                                { letter: 'M', color: '#ff6b35', match: 'medium' },
                                { letter: 'L', color: '#dc2626', match: 'large' },
                              ];
                              return sizes.filter(s => sizeStr.includes(s.match)).map((size) => (
                                <span key={size.letter} style={{ fontSize: 'clamp(8px, 0.47vw, 12px)', fontWeight: '700', color: size.color, textShadow: `0 0 6px ${size.color}` }}>
                                  {size.letter}
                                </span>
                              ));
                            })()}
                          </div>
                          
                          {/* Ability Bonus - centered */}
                          <p style={{ 
                            color: '#ff6b35', 
                            fontSize: 'clamp(9px, 0.52vw, 14px)',
                            fontWeight: '600',
                            textAlign: 'center',
                            margin: 0,
                            flex: 1,
                          }}>
                            {confirmedSubrace?.abilityBonus?.replace(/,/g, '  ') || ''}
                          </p>
                          
                          {/* Speed Indicator - Right */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'clamp(1px, 0.1vw, 3px)',
                          }}>
                            <span style={{
                              fontSize: 'clamp(8px, 0.47vw, 12px)',
                              fontWeight: '700',
                              color: '#22c55e',
                              textShadow: '0 0 6px #22c55e',
                            }}>
                              {selectedRaceObject?.speed?.replace(/[^0-9]/g, '') || '30'}ft
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Class Selection */}
              {showClassSelection && (
                <>
                  {/* Previous Arrow */}
                  <button
                    onClick={handleClassPrev}
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      left: 'clamp(10px, 1vw, 20px)',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 200,
                      background: 'rgba(0,0,0,0.6)',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderRadius: '50%',
                      width: 'clamp(40px, 2.6vw, 60px)',
                      height: 'clamp(40px, 2.6vw, 60px)',
                      color: '#fff',
                      fontSize: 'clamp(18px, 1.25vw, 28px)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    ‹
                  </button>

                  {/* Cards Container */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '0',
                      left: 'clamp(60px, 4vw, 100px)',
                      right: 'clamp(60px, 4vw, 100px)',
                      bottom: '0',
                      overflow: 'hidden',
                      animation: 'classCardsSlideIn 0.6s ease-out forwards',
                      cursor: isClassDragging ? 'grabbing' : 'grab',
                      userSelect: 'none'
                    }}
                    onMouseDown={handleClassMouseDown}
                    onMouseMove={handleClassMouseMove}
                    onMouseUp={handleClassMouseUp}
                    onMouseLeave={handleClassMouseLeave}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'stretch',
                        gap: `${cardGap}px`,
                        height: '100%',
                        padding: '20px 0',
                        transform: `translateX(-${classPosition * totalClassWidth}px)`,
                        transition: isClassDragging ? 'none' : 'transform 0.4s ease-out'
                      }}
                    >
                      {/* Render cards - cycling creates infinite loop illusion */}
                      {[...Array(classes.length * 5)].map((_, i) => {
                        const classIndex = ((i % classes.length) + classes.length) % classes.length;
                        const classInfo = classes[classIndex];
                        
                        return (
                          <div
                            key={`${classInfo.name}-${i}`}
                            onClick={() => {
                              if (!classHasDragged.current) {
                                console.log('Class selected:', classInfo.name);
                              }
                            }}
                            style={{
                              flex: '0 0 auto',
                              width: `${cardWidth}px`,
                              height: '100%',
                              backgroundColor: 'rgba(0, 0, 0, 0.8)',
                              borderRadius: 'clamp(10px, 0.83vw, 20px)',
                              border: '2px solid rgba(255, 255, 255, 0.15)',
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'flex-end',
                              padding: 'clamp(16px, 1.25vw, 32px) clamp(8px, 0.625vw, 16px)',
                              transition: 'border-color 0.3s ease, box-shadow 0.3s ease, background-image 0.3s ease',
                              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${getClassImagePath(classInfo.name, selectedGender, confirmedSubrace)})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center'
                            }}
                            onMouseEnter={(e) => {
                              if (!isClassDragging) {
                                e.currentTarget.style.borderColor = '#ff6b35';
                                e.currentTarget.style.boxShadow = '0 20px 60px rgba(255, 107, 53, 0.5)';
                                e.currentTarget.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0)), url(${getClassImagePath(classInfo.name, selectedGender, confirmedSubrace)})`;
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                              e.currentTarget.style.boxShadow = 'none';
                              e.currentTarget.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${getClassImagePath(classInfo.name, selectedGender, confirmedSubrace)})`;
                            }}
                          >
                            <span style={{
                              color: '#fff',
                              fontSize: 'clamp(14px, 0.9375vw, 22px)',
                              fontWeight: '600',
                              textAlign: 'center',
                              textShadow: '0 2px 4px rgba(0,0,0,0.9)',
                              writingMode: 'horizontal-tb'
                            }}>
                              {classInfo.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Next Arrow */}
                  <button
                    onClick={handleClassNext}
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      right: 'clamp(10px, 1vw, 20px)',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 200,
                      background: 'rgba(0,0,0,0.6)',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderRadius: '50%',
                      width: 'clamp(40px, 2.6vw, 60px)',
                      height: 'clamp(40px, 2.6vw, 60px)',
                      color: '#fff',
                      fontSize: 'clamp(18px, 1.25vw, 28px)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    ›
                  </button>
                </>
              )}
              
              {/* CSS Animation for class cards */}
              <style jsx>{`
                @keyframes fadeSlideUp {
                  from {
                    opacity: 0;
                  }
                  to {
                    opacity: 1;
                  }
                }
                .hide-scrollbar::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
            </div>

            {/* Selected Race Help Panel */}
            {activeRace && !selectionAnimating && (
              <HelpPanel race={activeRace} />
            )}
          </>
        )}
        </div>

        {/* Bottom Info Bar - only show in subrace/gender/class selection modes */}
        {(selectionAnimating || showGenderSelection || showClassSelection) && (
          <HelpPanel
            mode={showClassSelection ? 'class' : showGenderSelection ? 'gender' : 'bloodline'}
            viewMode={viewMode}
            onBack={
              showClassSelection 
                ? handleBackToRaceSelection 
                : showGenderSelection && genderTransitionPhase === 'idle'
                  ? handleBackToGenderSelection
                  : selectionAnimating && !showClassSelection && !showGenderSelection && !isTransitioningToClass
                    ? handleBack
                    : undefined
            }
            backLabel={
              showClassSelection 
                ? 'Back to Gender' 
                : showGenderSelection 
                  ? `Back to ${viewMode === 'lineage' ? 'Lineages' : 'Bloodlines'}`
                  : 'Back to Races'
            }
            showBackButton={
              showClassSelection || 
              (showGenderSelection && genderTransitionPhase === 'idle') ||
              (selectionAnimating && !showClassSelection && !showGenderSelection && !isTransitioningToClass)
            }
            isTransitioning={isTransitioningToClass}
          />
        )}

        {/* Lineage Info Modal - shows when entering lineage mode */}
        <LineageInfoModal
          isOpen={showLineageInfoModal}
          onClose={() => setShowLineageInfoModal(false)}
        />
      </main>
    </div>
  );
}
