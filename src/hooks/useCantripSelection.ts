import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { SPELLS as SRD_SPELLS } from '@/data/spells_srd';
import { spellsApi, Cantrip as ApiCantrip } from '@/utils/api';

// Cantrip data from cantrips.json includes class lists
interface CantripJsonEntry {
  name: string;
  school: string;
  castingTime: string;
  range: string;
  duration: string;
  description: string;
  classes: string[];
}

export interface CantripData {
  id: string;
  name: string;
  school: string;
  castingTime: string;
  range: string;
  duration: string;
  components: string;
  material?: string;
  element?: string;
  ritual: boolean;
  description: string;
}

interface UseCantripSelectionProps {
  activeClassName?: string;
  initialSlottedCantrips?: (string | null)[];
}

interface UseCantripSelectionReturn {
  cantripsData: ApiCantrip[] | null;
  availableCantrips: CantripData[];
  slottedCantrips: (string | null)[];
  draggedCantrip: string | null;
  dragPosition: { x: number; y: number } | null;
  cantripCardScale: number;
  cantripDragOffset: number;
  isCantripDragging: boolean;
  cantripViewMode: 'grid' | 'table';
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
}

// Classes that have cantrips in D&D 5e
const CANTRIP_CLASSES = ['bard', 'cleric', 'druid', 'sorcerer', 'warlock', 'wizard'];

export function useCantripSelection({ 
  activeClassName = '',
  initialSlottedCantrips = [],
}: UseCantripSelectionProps = {}): UseCantripSelectionReturn {
  // Cantrips data loaded from API
  const [cantripsData, setCantripsData] = useState<ApiCantrip[] | null>(null);
  // Cantrips JSON data with class lists
  const [cantripsJson, setCantripsJson] = useState<Record<string, CantripJsonEntry> | null>(null);
  
  // Cantrip selection state
  const [slottedCantrips, setSlottedCantrips] = useState<(string | null)[]>(initialSlottedCantrips);
  const [draggedCantrip, setDraggedCantrip] = useState<string | null>(null);
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null);
  
  // Cantrip panel state
  const [cantripCardContainerEl, setCantripCardContainerEl] = useState<HTMLDivElement | null>(null);
  const [cantripCardScale, setCantripCardScale] = useState(0.35);
  const [cantripDragOffset, setCantripDragOffset] = useState(0);
  const [isCantripDragging, setIsCantripDragging] = useState(false);
  const [cantripViewMode, setCantripViewMode] = useState<'grid' | 'table'>('grid');
  
  // Refs
  const cantripDragStartX = useRef(0);
  const cantripDragStartOffset = useRef(0);
  const cantripLastDragX = useRef(0);
  const cantripVelocityRef = useRef(0);
  const cantripAnimationRef = useRef<number | null>(null);
  const cantripCardsWrapperRef = useRef<HTMLDivElement | null>(null);
  
  // Cantrip card container ref callback
  const cantripCardContainerRef = useCallback((node: HTMLDivElement | null) => {
    setCantripCardContainerEl(node);
  }, []);
  
  // Load cantrips.json for class filtering
  useEffect(() => {
    fetch('/data/cantrips.json')
      .then(res => res.json())
      .then(data => setCantripsJson(data))
      .catch(() => setCantripsJson(null));
  }, []);
  
  // Keep API attempt for other needs
  useEffect(() => {
    const params = activeClassName ? { class_name: activeClassName.toLowerCase() } : undefined;
    spellsApi.getCantrips(params)
      .then(data => setCantripsData(data))
      .catch(() => setCantripsData(null));
  }, [activeClassName]);
  
  // Calculate cantrip card scale based on container height
  useEffect(() => {
    if (!cantripCardContainerEl) return;
    
    const calculateScale = () => {
      const containerHeight = cantripCardContainerEl.clientHeight;
      if (containerHeight === 0) return;
      
      const vwHeight = window.innerWidth * 0.27;
      const cardNaturalHeight = Math.min(vwHeight, 1040);
      const scale = (containerHeight * 0.95) / cardNaturalHeight;
      setCantripCardScale(Math.max(0.2, Math.min(scale, 1)));
    };
    
    calculateScale();
    window.addEventListener('resize', calculateScale);
    const resizeObserver = new ResizeObserver(calculateScale);
    resizeObserver.observe(cantripCardContainerEl);
    
    return () => {
      window.removeEventListener('resize', calculateScale);
      resizeObserver.disconnect();
    };
  }, [cantripCardContainerEl]);
  
  // Build available cantrips filtered by class
  const availableCantrips = useMemo(() => {
    const classNameLower = activeClassName.toLowerCase();
    
    // If class doesn't have cantrips, return empty array
    if (activeClassName && !CANTRIP_CLASSES.includes(classNameLower)) {
      return [];
    }
    
    // Get all cantrips from SRD
    const allCantrips = SRD_SPELLS
      .filter(s => String(s.level).toLowerCase() === 'cantrip')
      .map((s, i) => ({
        id: `cantrip-${i}`,
        name: s.name,
        school: s.school,
        castingTime: s.casting_time || '',
        range: s.range || '',
        duration: s.duration || '',
        components: s.components || 'V, S',
        material: s.material || undefined,
        element: (s as any).element || undefined,
        ritual: false,
        description: s.description || '',
      }));
    
    // If no class selected or no cantrips.json loaded, return all cantrips
    if (!activeClassName || !cantripsJson) {
      return allCantrips;
    }
    
    // Filter cantrips by class using cantrips.json
    return allCantrips.filter(cantrip => {
      // Find this cantrip in the JSON by matching name
      const cantripSlug = cantrip.name.toLowerCase().replace(/\s+/g, '-');
      const cantripEntry = cantripsJson[cantripSlug];
      
      // If found in JSON, check if the class has access
      if (cantripEntry && cantripEntry.classes) {
        return cantripEntry.classes.includes(classNameLower);
      }
      
      // If not found in JSON, include it for backwards compatibility
      return true;
    });
  }, [activeClassName, cantripsJson]);
  
  // Cantrip drag handlers
  const handleCantripDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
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
  
  const handleCantripDragMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isCantripDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const delta = clientX - cantripDragStartX.current;
    cantripVelocityRef.current = clientX - cantripLastDragX.current;
    cantripLastDragX.current = clientX;
    const containerWidth = cantripCardContainerEl?.clientWidth || 800;
    const wrapperWidth = cantripCardsWrapperRef.current?.scrollWidth || containerWidth;
    const extraBuffer = 400;
    const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
    const newOffset = Math.max(maxOffset, Math.min(0, cantripDragStartOffset.current + delta));
    setCantripDragOffset(newOffset);
  }, [isCantripDragging, cantripCardContainerEl]);
  
  const handleCantripDragEnd = useCallback(() => {
    if (!isCantripDragging) return;
    setIsCantripDragging(false);
    
    const momentum = cantripVelocityRef.current * 8;
    let currentOffset = cantripDragOffset;
    let currentVelocity = momentum;
    
    const containerWidth = cantripCardContainerEl?.clientWidth || 800;
    const wrapperWidth = cantripCardsWrapperRef.current?.scrollWidth || containerWidth;
    const extraBuffer = 400;
    const maxOffset = wrapperWidth > containerWidth ? containerWidth - wrapperWidth - extraBuffer : 0;
    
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
  }, [isCantripDragging, cantripDragOffset, cantripCardContainerEl]);
  
  return {
    cantripsData,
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
  };
}
