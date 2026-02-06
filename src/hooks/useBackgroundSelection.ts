import { useState, useRef, useCallback, useEffect } from 'react';
import { backgroundsApi, Background as ApiBackground } from '@/utils/api';

export interface BackgroundInfo {
  name: string;
  description: string;
  skillProficiencies: string[];
  toolProficiencies?: string[];
  languages?: number;
  equipment: string;
  feature: string;
  featureDescription: string;
}

// Transform API background to frontend format
function transformBackground(bg: ApiBackground): BackgroundInfo {
  return {
    name: bg.name,
    description: bg.description,
    skillProficiencies: bg.skill_proficiencies,
    toolProficiencies: bg.tool_proficiencies,
    languages: bg.languages,
    equipment: bg.equipment,
    feature: bg.feature,
    featureDescription: bg.feature_description,
  };
}

interface UseBackgroundSelectionProps {
  initialPosition?: number;
  initialSelectedBackground?: string | null;
}

interface UseBackgroundSelectionReturn {
  backgrounds: BackgroundInfo[];
  backgroundPosition: number;
  selectedBackground: string | null;
  isBackgroundDragging: boolean;
  activeBackgroundIndex: number;
  activeBackground: BackgroundInfo | null;
  isLoading: boolean;
  setBackgroundPosition: React.Dispatch<React.SetStateAction<number>>;
  setSelectedBackground: React.Dispatch<React.SetStateAction<string | null>>;
  handleBackgroundDragStart: (e: React.MouseEvent | React.TouchEvent) => void;
  handleBackgroundDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  handleBackgroundDragEnd: () => void;
  handleBackgroundPrev: () => void;
  handleBackgroundNext: () => void;
  resetBackgroundSelection: () => void;
}

export function useBackgroundSelection({
  initialPosition = 0,
  initialSelectedBackground = null,
}: UseBackgroundSelectionProps = {}): UseBackgroundSelectionReturn {
  const [backgrounds, setBackgrounds] = useState<BackgroundInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [backgroundPosition, setBackgroundPosition] = useState(initialPosition);
  const [selectedBackground, setSelectedBackground] = useState<string | null>(initialSelectedBackground);
  const [isBackgroundDragging, setIsBackgroundDragging] = useState(false);
  
  // Track if we've initialized from props to avoid infinite loops
  const hasInitializedRef = useRef(false);
  
  // Apply initial values only once when they first become available (for localStorage restoration)
  useEffect(() => {
    // Only initialize once, and only if values are non-default
    if (!hasInitializedRef.current && (initialPosition !== 0 || initialSelectedBackground !== null)) {
      hasInitializedRef.current = true;
      setBackgroundPosition(initialPosition);
      setSelectedBackground(initialSelectedBackground);
    }
  }, [initialPosition, initialSelectedBackground]);
  
  const backgroundDragStartX = useRef(0);
  const backgroundDragStartPos = useRef(0);
  
  // Load backgrounds from API
  useEffect(() => {
    backgroundsApi.getAll()
      .then(data => {
        setBackgrounds(data.map(transformBackground));
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to load backgrounds:', err);
        setIsLoading(false);
      });
  }, []);
  
  const totalBackgrounds = backgrounds.length;
  
  // Calculate active background index
  const activeBackgroundIndex = totalBackgrounds > 0 
    ? ((Math.round(backgroundPosition) % totalBackgrounds) + totalBackgrounds) % totalBackgrounds 
    : 0;
  const activeBackground = backgrounds[activeBackgroundIndex] || null;
  
  const handleBackgroundDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if ('button' in e && e.button !== 0) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setIsBackgroundDragging(true);
    backgroundDragStartX.current = clientX;
    backgroundDragStartPos.current = backgroundPosition;
  }, [backgroundPosition]);
  
  const handleBackgroundDragMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isBackgroundDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const delta = clientX - backgroundDragStartX.current;
    const spacing = 200;
    const newPosition = backgroundDragStartPos.current - delta / spacing;
    setBackgroundPosition(newPosition);
  }, [isBackgroundDragging]);
  
  const handleBackgroundDragEnd = useCallback(() => {
    if (!isBackgroundDragging) return;
    setIsBackgroundDragging(false);
    // Snap to nearest position
    setBackgroundPosition(prev => Math.round(prev));
  }, [isBackgroundDragging]);
  
  const handleBackgroundPrev = useCallback(() => {
    setBackgroundPosition(prev => prev - 1);
  }, []);
  
  const handleBackgroundNext = useCallback(() => {
    setBackgroundPosition(prev => prev + 1);
  }, []);
  
  const resetBackgroundSelection = useCallback(() => {
    setBackgroundPosition(0);
    setSelectedBackground(null);
  }, []);
  
  return {
    backgrounds,
    backgroundPosition,
    selectedBackground,
    isBackgroundDragging,
    activeBackgroundIndex,
    activeBackground,
    isLoading,
    setBackgroundPosition,
    setSelectedBackground,
    handleBackgroundDragStart,
    handleBackgroundDragMove,
    handleBackgroundDragEnd,
    handleBackgroundPrev,
    handleBackgroundNext,
    resetBackgroundSelection,
  };
}
