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
  shouldShowLineageInfoModal,
  GenderCard,
  ClassCard,
  CantripCard,
  ClassCarouselSection,
  BackgroundSelection,
  CantripSelectionSection,
  SpellSelectionSection,
  SkillsSelection,
  AbilityPointsSelection,
  ConfirmCharacter,
} from '@/components/character-forge';
import { MobileRaceCarousel } from '@/components/character-forge/mobile';
import {
  useCarousel,
  useRaceSelection,
  useSubraceSelection,
  useRacesData,
  useDeviceType,
  useClassCarousel,
  useCantripSelection,
  useSpellSelection,
  useBackgroundSelection,
  useWindowWidth,
  useCharacterForgeProgress,
  useImagePreloader,
} from '@/hooks';
import { calculateCardStyle } from '@/lib/cardStyles';
import { getRaceBackgroundImage, getRaceLayerImage, getCantripLayerImage, getSpellLayerImage } from '@/lib/imageUtils';
import { getBackgroundBaseImage } from '@/components/general/cards/BackgroundCard';
import { getBloodlineImageName } from '@/lib/bloodlineImageUtils';
import CardStyle from '@/components/ui/CardStyle';
import CrossfadeBackground from '@/components/ui/CrossfadeBackground';
import { SubRace, AbilityScores, AbilityMethod, DEFAULT_ABILITY_SCORES, SpellSelectionPhase } from '@/types/characterForge';
import { parseAbilityBonusString } from '@/utils/characterForgeUtils';
import {
  bloodlineToLineageImageMap,
  bloodlineToClassImageInfo,
  getClassImagePath,
  useClassesData,
  type ClassInfo,
} from '@/services/characterForgeService';
import { getGenderBaseImage } from '@/lib/imageUtils';
import { BackgroundInfo } from '@/hooks/useBackgroundSelection';

export default function CharacterForgePage() {
  const { selectedGame } = useGame();
  const { isMobile, hasMounted } = useDeviceType();
  const { windowWidth } = useWindowWidth();
  
  // Progress persistence hook
  const { progress, isLoaded: progressLoaded, updateProgress, updateMultiple, resetProgress } = useCharacterForgeProgress();
  
  // Responsive scale for drag preview - 20% smaller for 1080p screens
  const is1080p = windowWidth < 2000;
  const dragPreviewScale = is1080p ? 0.42 : 0.53;
  
  // Fetch races data (includes all races, even hidden ones for lookup)
  const { races: allRaces, loading } = useRacesData({ selectedGame });
  
  // Fetch classes data from API
  const { classes, classData, totalClasses, isLoading: classesLoading } = useClassesData();
  
  // Filter out hidden linked races for the carousel display
  const races = useMemo(() => 
    allRaces.filter(race => !race.isLinkedRaceHidden),
    [allRaces]
  );
  
  // Track which card index is showing its linked race variant
  const [linkedRaceToggles, setLinkedRaceToggles] = useState<Record<number, boolean>>({});
  
  // Track if any card is being right-click zoomed (disables carousel)
  const [isRightClickZooming, setIsRightClickZooming] = useState(false);
  
  // Track if class card is being right-click zoomed (disables class carousel)
  const [isClassCardZooming, setIsClassCardZooming] = useState(false);
  
  // Class carousel hook - pass initial values from saved progress
  const {
    classPosition,
    isClassDragging,
    isClassSpinning,
    classConfirmed,
    isGoingBackToClass,
    activeClassIndex,
    classHasDragged,
    setClassPosition,
    setClassConfirmed,
    handleClassPrev,
    handleClassNext,
    handleClassMouseDown,
    handleClassMouseMove,
    handleClassMouseUp,
    handleClassMouseLeave: handleClassCarouselMouseLeave,
    handleClassWheel,
    handleBackToClass,
    onBackToClassComplete,
  } = useClassCarousel({ 
    disabled: isClassCardZooming, 
    totalClasses,
    initialClassPosition: progress.classPosition,
    initialClassConfirmed: progress.classConfirmed,
  });
  
  // Get active class from carousel
  const activeClass = classes[activeClassIndex] || { name: '', description: '' };
  const activeClassData = classData[activeClass.name] || { 
    description: '', hitDie: '', primaryAbility: '', savingThrows: '', 
    cantripsKnown: 0, spellsKnown: 0, subclasses: [] 
  };
  
  // Cantrip selection hook
  const {
    availableCantrips,
    slottedCantrips,
    draggedCantrip,
    dragPosition,
    cantripCardScale,
    cantripDragOffset,
    isCantripDragging,
    cantripViewMode,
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
  } = useCantripSelection({ 
    activeClassName: activeClass?.name,
    initialSlottedCantrips: progress.slottedCantrips,
  });
  
  // Spell selection hook
  const {
    availableSpells,
    slottedSpells,
    spellSelectionPhase,
    spellDragOffset,
    isSpellDragging,
    spellCardsWrapperRef,
    setSlottedSpells,
    setSpellSelectionPhase,
    setSpellDragOffset,
    handleSpellDragStart,
    handleSpellDragMove,
    handleSpellDragEnd,
    resetSpellSelection,
  } = useSpellSelection({
    initialPhase: progress.spellSelectionPhase,
    initialSlottedSpells: progress.slottedSpells,
    activeClassName: activeClass?.name,
  });

  // Phase transition animation state
  const [isPhaseTransitioning, setIsPhaseTransitioning] = useState(false);
  const [phaseTransitionDirection, setPhaseTransitionDirection] = useState<'forward' | 'backward'>('forward');
  const [showCurrentPhase, setShowCurrentPhase] = useState(true);
  const [pendingPhase, setPendingPhase] = useState<SpellSelectionPhase | null>(null);
  const [exitingPhase, setExitingPhase] = useState<SpellSelectionPhase | null>(null);

  // Handle animated phase transition
  const handlePhaseTransition = useCallback((targetPhase: SpellSelectionPhase, direction: 'forward' | 'backward') => {
    setIsPhaseTransitioning(true);
    setPhaseTransitionDirection(direction);
    setExitingPhase(spellSelectionPhase); // Track the current phase as exiting
    setShowCurrentPhase(false);
    setPendingPhase(targetPhase);
    
    // After exit animation, switch phase and show new content
    setTimeout(() => {
      setSpellSelectionPhase(targetPhase);
      setTimeout(() => {
        setShowCurrentPhase(true);
        setIsPhaseTransitioning(false);
        setPendingPhase(null);
        setExitingPhase(null);
      }, 30);
    }, 200);
  }, [setSpellSelectionPhase, spellSelectionPhase]);
  
  // Background selection hook
  const {
    backgrounds,
    backgroundPosition,
    selectedBackground,
    isBackgroundDragging,
    activeBackgroundIndex,
    activeBackground,
    setBackgroundPosition,
    setSelectedBackground,
    handleBackgroundDragStart,
    handleBackgroundDragMove,
    handleBackgroundDragEnd,
    handleBackgroundPrev,
    handleBackgroundNext,
    resetBackgroundSelection,
  } = useBackgroundSelection({
    initialPosition: progress.backgroundPosition,
    initialSelectedBackground: progress.selectedBackground,
  });

  // Skills selection state
  const [selectedSkills, setSelectedSkills] = useState<string[]>(progress.selectedSkills);

  // Character name and age state
  const [characterName, setCharacterName] = useState<string>('');
  const [characterAge, setCharacterAge] = useState<string>('');

  // Apply selectedSkills when progress loads
  useEffect(() => {
    if (progress.selectedSkills.length > 0) {
      setSelectedSkills(progress.selectedSkills);
    }
  }, [progress.selectedSkills]);

  // Ability scores state
  const [abilityMethod, setAbilityMethod] = useState<AbilityMethod | null>(progress.abilityMethod);
  const [abilityScores, setAbilityScores] = useState<AbilityScores>(progress.abilityScores);
  const [rolledScores, setRolledScores] = useState<number[]>(progress.rolledScores);
  const [lineageBonuses, setLineageBonuses] = useState<Partial<AbilityScores>>(progress.lineageBonuses || {});

  // Apply ability scores when progress loads
  useEffect(() => {
    setAbilityMethod(progress.abilityMethod);
    setAbilityScores(progress.abilityScores);
    setRolledScores(progress.rolledScores);
    setLineageBonuses(progress.lineageBonuses || {});
  }, [progress.abilityMethod, progress.abilityScores, progress.rolledScores, progress.lineageBonuses]);

  // State restoration flag to prevent saving during initial render
  const [isRestoring, setIsRestoring] = useState(true);

  // Mark restoration complete after initial render and progress is loaded
  useEffect(() => {
    if (!progressLoaded) return;
    
    // Small delay to let state settle from hook initializations
    const timer = setTimeout(() => {
      setIsRestoring(false);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [progressLoaded]);

  // Gender card tilt effect states
  const maleCardRef = useRef<HTMLDivElement>(null);
  const femaleCardRef = useRef<HTMLDivElement>(null);
  const [maleTilt, setMaleTilt] = useState({ x: 0, y: 0 });
  const [femaleTilt, setFemaleTilt] = useState({ x: 0, y: 0 });
  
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
  
  // Compute initial state for race selection from localStorage (only once)
  const raceSelectionInitialState = useMemo(() => {
    if (!progressLoaded) return undefined;
    
    // Determine which screen to show based on saved section
    const section = progress.currentSection;
    const showGender = section === 'gender';
    const showClass = section === 'class' || section === 'cantrips' || section === 'spells' || section === 'background' || section === 'skills';
    
    return {
      selectedRace: progress.selectedRace,
      confirmedSubrace: progress.confirmedSubrace,
      viewMode: progress.viewMode,
      selectedGender: progress.selectedGender,
      showGenderSelection: showGender,
      showClassSelection: showClass,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressLoaded, progress.currentSection, progress.selectedRace, progress.confirmedSubrace, progress.viewMode, progress.selectedGender]);
  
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
  } = useRaceSelection({ races: allRaces, initialState: raceSelectionInitialState }); // Use allRaces for selection logic

  // Selected size state for races that can choose (2024 rules)
  const [selectedSize, setSelectedSize] = useState<'Small' | 'Medium'>('Medium');

  // Save progress when key state changes (only after restoration is complete)
  useEffect(() => {
    if (isRestoring || !progressLoaded) return;
    
    // Determine current section
    let currentSection: typeof progress.currentSection = 'race';
    if (showClassSelection) {
      if (classConfirmed) {
        currentSection = spellSelectionPhase;
      } else {
        currentSection = 'class';
      }
    } else if (showGenderSelection) {
      currentSection = 'gender';
    } else if (selectionAnimating) {
      currentSection = 'subrace';
    }
    
    updateMultiple({
      selectedRace,
      confirmedSubrace: confirmedSubrace?.name || null,
      viewMode,
      selectedGender,
      selectedSize,
      classPosition,
      classConfirmed,
      spellSelectionPhase,
      slottedCantrips,
      slottedSpells,
      selectedBackground,
      backgroundPosition,
      selectedSkills,
      abilityMethod,
      abilityScores,
      rolledScores,
      lineageBonuses,
      currentSection,
    });
  }, [
    isRestoring,
    progressLoaded,
    selectedRace,
    confirmedSubrace,
    viewMode,
    selectedGender,
    selectedSize,
    classPosition,
    classConfirmed,
    spellSelectionPhase,
    slottedCantrips,
    slottedSpells,
    selectedBackground,
    backgroundPosition,
    selectedSkills,
    abilityMethod,
    abilityScores,
    rolledScores,
    lineageBonuses,
    showClassSelection,
    showGenderSelection,
    selectionAnimating,
    updateMultiple,
    progress.currentSection,
  ]);

  // Lineage info modal state
  const [showLineageInfoModal, setShowLineageInfoModal] = useState(false);

  // Show lineage info modal when entering lineage mode (if not dismissed for this race)
  useEffect(() => {
    if (viewMode === 'lineage' && selectedRaceObject?.name && shouldShowLineageInfoModal(selectedRaceObject.name)) {
      // Small delay so the view transition happens first
      const timer = setTimeout(() => {
        setShowLineageInfoModal(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [viewMode, selectedRaceObject?.name]);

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

  // Compute racial ability bonuses from race/subrace data
  const raceBonuses = useMemo(() => {
    // Get the abilityBonus string - prefer subrace, fallback to race
    const abilityBonusString = confirmedSubrace?.abilityBonus || selectedRaceObject?.abilityBonus;
    return parseAbilityBonusString(abilityBonusString) as Partial<AbilityScores>;
  }, [confirmedSubrace?.abilityBonus, selectedRaceObject?.abilityBonus]);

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

  // Image preloader for carousel - uses global persistent cache
  const { preloadImages, isPreloaded } = useImagePreloader();
  
  // Preload ALL race images on initial page load (global cache prevents re-loading)
  useEffect(() => {
    if (races.length === 0) return;
    
    // Check if first race image is already cached - if so, all race images are cached
    const firstRaceImage = getRaceLayerImage(races[0].name, 0);
    if (isPreloaded(firstRaceImage)) return;
    
    // Collect ALL image URLs for every race
    const urlsToPreload: string[] = [];
    races.forEach(race => {
      const raceName = race.name;
      // Preload all 4 layers (layer0 through layer3)
      for (let layerNum = 0; layerNum <= 3; layerNum++) {
        urlsToPreload.push(getRaceLayerImage(raceName, layerNum));
      }
      // Also preload the background image
      urlsToPreload.push(getRaceBackgroundImage(race));
      
      // If race has a linked race, preload those images too
      if (race.linkedRace) {
        for (let layerNum = 0; layerNum <= 3; layerNum++) {
          urlsToPreload.push(getRaceLayerImage(race.linkedRace, layerNum));
        }
      }
    });
    
    // Preload all images immediately on page load (cache will skip already-loaded images)
    preloadImages(urlsToPreload);
  }, [races, preloadImages, isPreloaded]);

  // Preload ALL class images when class selection becomes active (global cache prevents re-loading)
  useEffect(() => {
    if (!showClassSelection || classes.length === 0) return;
    
    // Check if first class image is already cached - if so, skip preloading
    const firstClassImage = getClassImagePath(classes[0].name, selectedGender, confirmedSubrace);
    if (isPreloaded(firstClassImage)) return;
    
    // Collect ALL image URLs for every class
    const urlsToPreload: string[] = [];
    classes.forEach(classInfo => {
      // Preload class image with current gender and subrace
      urlsToPreload.push(getClassImagePath(classInfo.name, selectedGender, confirmedSubrace));
      
      // Also preload generic class image as fallback
      urlsToPreload.push(`/images/classes/${classInfo.name.toLowerCase()}-pfp.png`);
    });
    
    // Preload all class images immediately (cache will skip already-loaded images)
    preloadImages(urlsToPreload);
  }, [showClassSelection, classes, selectedGender, confirmedSubrace, preloadImages, isPreloaded]);

  // Preload bloodline images when a race is selected
  useEffect(() => {
    if (!selectedRaceObject?.subraces || selectedRaceObject.subraces.length === 0) return;
    
    const urlsToPreload: string[] = [];
    const raceName = selectedRaceObject.name.toLowerCase().replace(/\s+/g, '-');
    
    // Preload all bloodline images for the selected race
    selectedRaceObject.subraces.forEach(subrace => {
      const bloodlineImageName = getBloodlineImageName(subrace);
      // Preload all 4 layers for each bloodline
      for (let layerNum = 0; layerNum <= 3; layerNum++) {
        urlsToPreload.push(`/images/characters/${raceName}/bloodline/${bloodlineImageName}-race-layer${layerNum}-pfp.png`);
      }
    });
    
    preloadImages(urlsToPreload);
  }, [selectedRaceObject, preloadImages]);

  // Preload gender images when entering gender selection
  useEffect(() => {
    if (!showGenderSelection || !confirmedSubrace || !selectedRaceObject) return;
    
    const urlsToPreload = [
      getGenderBaseImage(selectedRaceObject.name, confirmedSubrace.name, 'male'),
      getGenderBaseImage(selectedRaceObject.name, confirmedSubrace.name, 'female'),
    ];
    
    preloadImages(urlsToPreload);
  }, [showGenderSelection, confirmedSubrace, selectedRaceObject, preloadImages]);

  // Preload cantrip images when class is confirmed (cantrip selection is next)
  useEffect(() => {
    if (!classConfirmed || availableCantrips.length === 0) return;
    
    // Check if cantrip images already cached
    const firstCantripImage = getCantripLayerImage(availableCantrips[0].name, 0);
    if (isPreloaded(firstCantripImage)) return;
    
    // Preload all cantrip images
    const urlsToPreload: string[] = [];
    availableCantrips.forEach(cantrip => {
      // Preload all 4 layers for each cantrip
      for (let layerNum = 0; layerNum <= 3; layerNum++) {
        urlsToPreload.push(getCantripLayerImage(cantrip.name, layerNum));
      }
    });
    
    preloadImages(urlsToPreload);
  }, [classConfirmed, availableCantrips, preloadImages, isPreloaded]);

  // Preload spell images when entering spell selection phase
  useEffect(() => {
    if (spellSelectionPhase !== 'spells' || availableSpells.length === 0) return;
    
    // Check if spell images already cached
    const firstSpellImage = getSpellLayerImage(availableSpells[0].name, 0);
    if (isPreloaded(firstSpellImage)) return;
    
    // Preload all spell images
    const urlsToPreload: string[] = [];
    availableSpells.forEach(spell => {
      // Preload all 4 layers for each spell
      for (let layerNum = 0; layerNum <= 3; layerNum++) {
        urlsToPreload.push(getSpellLayerImage(spell.name, layerNum));
      }
    });
    
    preloadImages(urlsToPreload);
  }, [spellSelectionPhase, availableSpells, preloadImages, isPreloaded]);

  // Preload background card images when entering background selection phase
  useEffect(() => {
    if (spellSelectionPhase !== 'background' || backgrounds.length === 0) return;
    
    // Check if background images already cached
    const firstBackgroundImage = getBackgroundBaseImage(backgrounds[0].name);
    if (isPreloaded(firstBackgroundImage)) return;
    
    // Preload all background card images
    const urlsToPreload: string[] = [];
    backgrounds.forEach(bg => {
      urlsToPreload.push(getBackgroundBaseImage(bg.name));
    });
    
    preloadImages(urlsToPreload);
  }, [spellSelectionPhase, backgrounds, preloadImages, isPreloaded]);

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
    
    // If races haven't loaded yet, use the first race background as default (dragonborn)
    // This prevents showing a generic fallback during initial load
    if (!activeRace) {
      // Use a sensible default that matches what will be shown first
      return '/images/backgrounds/dragonborn-bg.png';
    }
    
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

  // Show loading state until hydration and progress loading are complete
  if (!hasMounted || !progressLoaded) {
    return (
      <div 
        style={{ 
          display: 'flex',
          height: '100vh',
          width: '100vw',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0a0a',
          position: 'relative',
        }}
      >
        <CrossfadeBackground src={backgroundImage} transitionDuration={1200} />
        <p style={{ color: 'rgba(255, 255, 255, 0.6)', position: 'relative', zIndex: 1 }}>Loading...</p>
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
          touchAction: 'none',
          overscrollBehavior: 'none'
        }}
      >
        <CrossfadeBackground src={backgroundImage} transitionDuration={1200} />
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
        position: 'relative',
      }}
    >
      <CrossfadeBackground src={backgroundImage} transitionDuration={1200} />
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
                  classConfirmed ? (
                    spellSelectionPhase === 'cantrips' 
                      ? `Choose Cantrips (${slottedCantrips.filter(c => c !== null).length}/${activeClassData?.cantripsKnown || 0})`
                      : spellSelectionPhase === 'spells'
                        ? `Choose Spells (${slottedSpells.filter(s => s !== null).length}/${activeClassData?.spellsKnown || 0})`
                        : spellSelectionPhase === 'background'
                          ? 'Choose your Background'
                          : spellSelectionPhase === 'abilities'
                            ? 'Roll your Ability Score Points'
                            : spellSelectionPhase === 'skills'
                              ? 'Choose your Skills'
                              : 'Confirm your Character'
                  ) : <span style={{ color: '#3b82f6' }}>Choose your Class</span>
                ) : showGenderSelection ? (
                  'Choose your Gender'
                ) : selectionAnimating ? (
                  <>
                    Choose your{' '}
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
                    {' '}or{' '}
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
                    <GenderCard
                      ref={maleCardRef}
                      gender="male"
                      race={selectedRaceObject!}
                      subrace={confirmedSubrace}
                      isHovered={isMaleHovered}
                      tilt={maleTilt}
                      transitionPhase={genderTransitionPhase}
                      pendingGender={pendingGender}
                      viewMode={viewMode}
                      onClick={() => handleSelectGender('male')}
                      onMouseMove={handleMaleMouseMove}
                      onMouseEnter={() => setIsMaleHovered(true)}
                      onMouseLeave={() => {
                        setIsMaleHovered(false);
                        handleMaleMouseLeave();
                      }}
                    />

                    {/* Female Card */}
                    <GenderCard
                      ref={femaleCardRef}
                      gender="female"
                      race={selectedRaceObject!}
                      subrace={confirmedSubrace}
                      isHovered={isFemaleHovered}
                      tilt={femaleTilt}
                      transitionPhase={genderTransitionPhase}
                      pendingGender={pendingGender}
                      viewMode={viewMode}
                      onClick={() => handleSelectGender('female')}
                      onMouseMove={handleFemaleMouseMove}
                      onMouseEnter={() => setIsFemaleHovered(true)}
                      onMouseLeave={() => {
                        setIsFemaleHovered(false);
                        handleFemaleMouseLeave();
                      }}
                    />
                  </div>
                </>
              )}

              {/* Class Selection - Left sidebar carousel with right content area */}
              {showClassSelection && (
                <ClassCarouselSection
                  classPosition={classPosition}
                  isClassDragging={isClassDragging}
                  isClassSpinning={isClassSpinning}
                  classHasDragged={classHasDragged}
                  activeClass={activeClass}
                  activeClassData={activeClassData}
                  classes={classes}
                  totalClasses={totalClasses}
                  confirmedSubrace={confirmedSubrace}
                  parentRace={selectedRaceObject}
                  selectedSize={selectedSize}
                  selectedGender={selectedGender}
                  isMobile={isMobile}
                  classConfirmed={classConfirmed}
                  isGoingBackToClass={isGoingBackToClass}
                  viewMode={viewMode}
                  onClassPrev={handleClassPrev}
                  onClassNext={handleClassNext}
                  onClassMouseDown={handleClassMouseDown}
                  onClassMouseMove={handleClassMouseMove}
                  onClassMouseUp={handleClassMouseUp}
                  onClassMouseLeave={handleClassCarouselMouseLeave}
                  onClassWheel={handleClassWheel}
                  setClassPosition={setClassPosition}
                  setClassConfirmed={setClassConfirmed}
                  setSlottedCantrips={setSlottedCantrips}
                  onRightClickZoomChange={setIsClassCardZooming}
                  onBackToClassComplete={onBackToClassComplete}
                  rightContent={classConfirmed ? (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      {/* CANTRIPS PHASE */}
                      {(spellSelectionPhase === 'cantrips' || exitingPhase === 'cantrips') && (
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
                            transform: exitingPhase === 'cantrips'
                              ? (phaseTransitionDirection === 'forward' ? 'translateX(-100%)' : 'translateX(100%)')
                              : (pendingPhase === 'cantrips' && !showCurrentPhase ? (phaseTransitionDirection === 'forward' ? 'translateX(100%)' : 'translateX(-100%)') : 'translateX(0)'),
                            opacity: exitingPhase === 'cantrips' ? 0 : 1,
                            transition: 'transform 0.2s ease-in, opacity 0.2s ease-in',
                          }}
                        >
                          <CantripSelectionSection
                            cantripsKnown={activeClassData?.cantripsKnown || 0}
                            slottedCantrips={slottedCantrips}
                            availableCantrips={availableCantrips}
                            draggedCantrip={draggedCantrip}
                            cantripViewMode={cantripViewMode}
                            cantripDragOffset={cantripDragOffset}
                            isCantripDragging={isCantripDragging}
                            cantripCardScale={cantripCardScale}
                            cantripCardContainerRef={cantripCardContainerRef}
                            cantripCardContainerEl={cantripCardContainerEl}
                            cantripCardsWrapperRef={cantripCardsWrapperRef}
                            setSlottedCantrips={setSlottedCantrips}
                            setDraggedCantrip={setDraggedCantrip}
                            setDragPosition={setDragPosition}
                            setCantripDragOffset={setCantripDragOffset}
                            setCantripViewMode={setCantripViewMode}
                            handleCantripDragStart={handleCantripDragStart}
                            handleCantripDragMove={handleCantripDragMove}
                            handleCantripDragEnd={handleCantripDragEnd}
                            activeClassName={activeClass.name}
                            onConfirm={() => {
                              const noSpells = (activeClassData?.spellsKnown || 0) === 0;
                              if (noSpells) {
                                handlePhaseTransition('background', 'forward');
                              } else {
                                const spellsKnown = activeClassData?.spellsKnown || 2;
                                setSlottedSpells(Array(spellsKnown).fill(null));
                                handlePhaseTransition('spells', 'forward');
                              }
                            }}
                          />
                        </div>
                      )}

                      {/* SPELLS PHASE */}
                      {(spellSelectionPhase === 'spells' || exitingPhase === 'spells') && (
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
                            transform: exitingPhase === 'spells'
                              ? (phaseTransitionDirection === 'forward' ? 'translateX(-100%)' : 'translateX(100%)')
                              : (pendingPhase === 'spells' && !showCurrentPhase ? (phaseTransitionDirection === 'forward' ? 'translateX(100%)' : 'translateX(-100%)') : 'translateX(0)'),
                            opacity: exitingPhase === 'spells' ? 0 : 1,
                            transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
                          }}
                        >
                          <SpellSelectionSection
                            spellsKnown={activeClassData?.spellsKnown || 2}
                            slottedSpells={slottedSpells}
                            availableSpells={availableSpells}
                            spellDragOffset={spellDragOffset}
                            isSpellDragging={isSpellDragging}
                            spellCardsWrapperRef={spellCardsWrapperRef}
                            setSlottedSpells={setSlottedSpells}
                            setSpellDragOffset={setSpellDragOffset}
                            handleSpellDragStart={handleSpellDragStart}
                            handleSpellDragMove={handleSpellDragMove}
                            handleSpellDragEnd={handleSpellDragEnd}
                            onConfirm={() => handlePhaseTransition('background', 'forward')}
                            activeClassName={activeClass.name}
                          />
                        </div>
                      )}

                      {/* BACKGROUND SELECTION PHASE */}
                      {(spellSelectionPhase === 'background' || exitingPhase === 'background') && (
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
                            transform: exitingPhase === 'background'
                              ? (phaseTransitionDirection === 'forward' ? 'translateX(-100%)' : 'translateX(100%)')
                              : (pendingPhase === 'background' && !showCurrentPhase ? (phaseTransitionDirection === 'forward' ? 'translateX(100%)' : 'translateX(-100%)') : 'translateX(0)'),
                            opacity: exitingPhase === 'background' ? 0 : 1,
                            transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
                          }}
                        >
                          <BackgroundSelection
                            backgrounds={backgrounds}
                            backgroundPosition={backgroundPosition}
                            isBackgroundDragging={isBackgroundDragging}
                            selectedBackground={selectedBackground}
                            onDragStart={handleBackgroundDragStart}
                            onDragMove={handleBackgroundDragMove}
                            onDragEnd={handleBackgroundDragEnd}
                            setBackgroundPosition={setBackgroundPosition}
                            setSelectedBackground={setSelectedBackground}
                            onConfirm={() => handlePhaseTransition('abilities', 'forward')}
                          />
                        </div>
                      )}

                      {/* ABILITY SCORES SELECTION PHASE */}
                      {(spellSelectionPhase === 'abilities' || exitingPhase === 'abilities') && (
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
                            transform: exitingPhase === 'abilities'
                              ? (phaseTransitionDirection === 'forward' ? 'translateX(-100%)' : 'translateX(100%)')
                              : (pendingPhase === 'abilities' && !showCurrentPhase ? (phaseTransitionDirection === 'forward' ? 'translateX(100%)' : 'translateX(-100%)') : 'translateX(0)'),
                            opacity: exitingPhase === 'abilities' ? 0 : 1,
                            transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
                          }}
                        >
                          <AbilityPointsSelection
                            abilityMethod={abilityMethod}
                            abilityScores={abilityScores}
                            rolledScores={rolledScores}
                            raceBonuses={raceBonuses}
                            viewMode={viewMode}
                            lineageBonuses={lineageBonuses}
                            onLineageBonusesChange={setLineageBonuses}
                            onMethodChange={setAbilityMethod}
                            onScoresChange={setAbilityScores}
                            onRolledScoresChange={setRolledScores}
                            onConfirm={() => handlePhaseTransition('skills', 'forward')}
                          />
                        </div>
                      )}

                      {/* SKILLS SELECTION PHASE */}
                      {(spellSelectionPhase === 'skills' || exitingPhase === 'skills') && (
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
                            transform: exitingPhase === 'skills'
                              ? (phaseTransitionDirection === 'forward' ? 'translateX(-100%)' : 'translateX(100%)')
                              : (pendingPhase === 'skills' && !showCurrentPhase ? (phaseTransitionDirection === 'forward' ? 'translateX(100%)' : 'translateX(-100%)') : 'translateX(0)'),
                            opacity: exitingPhase === 'skills' ? 0 : 1,
                            transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
                          }}
                        >
                          <SkillsSelection
                            backgroundSkills={
                              selectedBackground 
                                ? backgrounds.find(b => b.name === selectedBackground)?.skillProficiencies || []
                                : []
                            }
                            raceSkills={[]}
                            subraceSkills={[]}
                            classSkills={[]}
                            skillChoicesAvailable={2}
                            selectedSkills={selectedSkills}
                            onSkillsChange={setSelectedSkills}
                            abilityScores={abilityScores}
                            lineageBonuses={lineageBonuses}
                            onConfirm={() => handlePhaseTransition('confirm', 'forward')}
                          />
                        </div>
                      )}

                      {/* CONFIRM CHARACTER PHASE */}
                      {(spellSelectionPhase === 'confirm' || exitingPhase === 'confirm') && (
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
                            transform: exitingPhase === 'confirm'
                              ? (phaseTransitionDirection === 'forward' ? 'translateX(-100%)' : 'translateX(100%)')
                              : (pendingPhase === 'confirm' && !showCurrentPhase ? (phaseTransitionDirection === 'forward' ? 'translateX(100%)' : 'translateX(-100%)') : 'translateX(0)'),
                            opacity: exitingPhase === 'confirm' ? 0 : 1,
                            transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
                          }}
                        >
                          <ConfirmCharacter
                            characterName={characterName}
                            age={characterAge}
                            race={filteredSubraces[selectedSubraceIndex]
                              ? `${filteredSubraces[selectedSubraceIndex].name} ${selectedRaceObject?.name || ''}`
                              : selectedRaceObject?.name || ''
                            }
                            className={activeClass?.name || ''}
                            background={selectedBackground || ''}
                            size={selectedRaceObject?.size || 'Medium'}
                            onNameChange={setCharacterName}
                            onAgeChange={setCharacterAge}
                            onConfirm={() => {
                              console.log('Character confirmed!');
                              // TODO: Save character and redirect
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ) : undefined}
                />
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
                ? (classConfirmed 
                    ? (spellSelectionPhase === 'confirm'
                        ? () => {
                            // Go back to skills
                            handlePhaseTransition('skills', 'backward');
                          }
                        : spellSelectionPhase === 'skills'
                        ? () => {
                            // Go back to abilities
                            handlePhaseTransition('abilities', 'backward');
                            setSelectedSkills([]);
                          }
                        : spellSelectionPhase === 'abilities'
                          ? () => {
                              // Go back to background
                              handlePhaseTransition('background', 'backward');
                              setAbilityMethod(null);
                              setAbilityScores(DEFAULT_ABILITY_SCORES);
                              setRolledScores([]);
                              setLineageBonuses({});
                            }
                          : spellSelectionPhase === 'background'
                            ? () => {
                                // Go back to spells if class has spells, else to cantrips
                                if ((activeClassData?.spellsKnown || 0) > 0) {
                                  handlePhaseTransition('spells', 'backward');
                                  setSelectedBackground(null);
                                } else if ((activeClassData?.cantripsKnown || 0) > 0) {
                                  handlePhaseTransition('cantrips', 'backward');
                                  setSelectedBackground(null);
                                } else {
                                  // No spells or cantrips, go back to class selection with animation
                                  handleBackToClass();
                                  setSpellSelectionPhase('cantrips');
                                  setSelectedBackground(null);
                                }
                              }
                            : spellSelectionPhase === 'spells'
                              ? () => {
                                  handlePhaseTransition('cantrips', 'backward');
                                  setSlottedSpells([]);
                                  setSpellDragOffset(0);
                                }
                              : () => {
                                  // Go back to class selection with animation
                                  handleBackToClass();
                                  setSlottedCantrips([]);
                                  setCantripDragOffset(0);
                                  setSpellSelectionPhase('cantrips');
                                })
                    : handleBackToRaceSelection)
                : showGenderSelection && genderTransitionPhase === 'idle'
                  ? handleBackToGenderSelection
                  : selectionAnimating && !showClassSelection && !showGenderSelection && !isTransitioningToClass
                    ? handleBack
                    : undefined
            }
            backLabel={
              showClassSelection 
                ? (classConfirmed 
                    ? (spellSelectionPhase === 'confirm'
                        ? 'Back to Skills'
                        : spellSelectionPhase === 'skills'
                        ? 'Back to Abilities'
                        : spellSelectionPhase === 'abilities'
                          ? 'Back to Background'
                          : spellSelectionPhase === 'background' 
                            ? 'Back to Spells' 
                            : spellSelectionPhase === 'spells' 
                              ? 'Back to Cantrips' 
                              : 'Back to Class')
                    : 'Back to Gender')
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
          raceName={selectedRaceObject?.name || 'tiefling'}
        />

        {/* Floating Drag Preview for Cantrip */}
        {draggedCantrip && dragPosition && (() => {
          const cantripData = availableCantrips.find(c => c.id === draggedCantrip);
          if (!cantripData) return null;
          return (
            <div
              style={{
                position: 'fixed',
                left: dragPosition.x,
                top: dragPosition.y,
                transform: `translate(-50%, -50%) scale(${dragPreviewScale})`,
                transformOrigin: 'center center',
                pointerEvents: 'none',
                zIndex: 10000,
                filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.5))',
              }}
            >
              <CantripCard
                name={cantripData.name}
                school={cantripData.school}
                description={cantripData.description}
                castingTime={cantripData.castingTime}
                range={cantripData.range}
                duration={cantripData.duration}
                components={cantripData.components}
                material={cantripData.material}
                element={cantripData.element}
                ritual={cantripData.ritual}
              />
            </div>
          );
        })()}
      </main>
    </div>
  );
}
