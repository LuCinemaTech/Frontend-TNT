import { useState, useRef, useMemo, useCallback } from 'react';
import { SPELLS as SRD_SPELLS } from '@/data/spells_srd';
import { SpellSelectionPhase } from '@/types/characterForge';
import { CLASS_SPELL_LISTS, SPELLCASTING_CLASSES } from '@/data/classSpellLists';

export interface SpellData {
  id: string;
  name: string;
  school: string;
  castingTime: string;
  range: string;
  duration: string;
  description: string;
  element?: string;
  damage?: string;
  level: string;
}

interface UseSpellSelectionProps {
  initialPhase?: SpellSelectionPhase;
  initialSlottedSpells?: (string | null)[];
  activeClassName?: string;
}

interface UseSpellSelectionReturn {
  availableSpells: SpellData[];
  cantripSpells: SpellData[];
  slottedSpells: (string | null)[];
  spellSelectionPhase: SpellSelectionPhase;
  spellDragOffset: number;
  isSpellDragging: boolean;
  spellCardsWrapperRef: React.RefObject<HTMLDivElement | null>;
  setSlottedSpells: React.Dispatch<React.SetStateAction<(string | null)[]>>;
  setSpellSelectionPhase: React.Dispatch<React.SetStateAction<SpellSelectionPhase>>;
  setSpellDragOffset: React.Dispatch<React.SetStateAction<number>>;
  handleSpellDragStart: (e: React.MouseEvent | React.TouchEvent) => void;
  handleSpellDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  handleSpellDragEnd: () => void;
  resetSpellSelection: () => void;
}

export function useSpellSelection({
  initialPhase = 'cantrips',
  initialSlottedSpells = [],
  activeClassName,
}: UseSpellSelectionProps = {}): UseSpellSelectionReturn {
  // Spell selection state
  const [spellSelectionPhase, setSpellSelectionPhase] = useState<SpellSelectionPhase>(initialPhase);
  const [slottedSpells, setSlottedSpells] = useState<(string | null)[]>(initialSlottedSpells);
  const [spellDragOffset, setSpellDragOffset] = useState(0);
  const [isSpellDragging, setIsSpellDragging] = useState(false);
  
  // Refs
  const spellDragStartX = useRef(0);
  const spellDragStartOffset = useRef(0);
  const spellCardsWrapperRef = useRef<HTMLDivElement | null>(null);
  
  // Convert leveled spells to array format for spell selection (exclude cantrips)
  // Build availableSpells from the SRD-generated `SPELLS` so the card UI has a single source.
  // Filter by class spell list if activeClassName is provided
  // Only show 1st level spells for character creation
  const availableSpells = useMemo(() => {
    // Get the class spell list (lowercase)
    const classLower = activeClassName?.toLowerCase() || '';
    const classSpellList = CLASS_SPELL_LISTS[classLower] || [];
    
    // Check if this class has spellcasting
    const hasSpellcasting = SPELLCASTING_CLASSES.includes(classLower);
    
    return SRD_SPELLS
      .filter(s => s.level === '1st Level' || s.level === '1')
      .filter(s => {
        // If no class specified or class has no spellcasting, return empty
        if (!activeClassName || !hasSpellcasting) return false;
        
        // Check if spell name (lowercase) is in class spell list
        const spellNameLower = s.name.toLowerCase();
        return classSpellList.includes(spellNameLower);
      })
      .map((s, index) => ({
        id: `spell-${index}`,
        name: s.name,
        school: s.school,
        castingTime: s.casting_time || s.castingTime || '',
        range: s.range || s.spell_range || '',
        duration: s.duration || '',
        description: s.description || '',
        level: s.level || '',
        element: (s as any).element || undefined,
        damage: (s as any).damage || undefined,
      }));
  }, [activeClassName]);

  // Note: Spell image preloading has been moved to page.tsx where it only runs
  // when showClassSelection is true, preventing unnecessary image loads during race selection.

  // Also expose cantrips from the SRD for the cantrips phase
  const cantripSpells = useMemo(() => {
    return SRD_SPELLS
      .filter(s => String(s.level).toLowerCase() === 'cantrip')
      .map((s, index) => ({
        id: `cantrip-${index}`,
        name: s.name,
        school: s.school,
        castingTime: s.casting_time || '',
        range: s.range || '',
        duration: s.duration || '',
        description: s.description || '',
        level: s.level || 'Cantrip',
        element: (s as any).element || undefined,
        damage: (s as any).damage || undefined,
      }));
  }, []);
  
  // Spell drag handlers
  const handleSpellDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if ('button' in e && e.button !== 0) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setIsSpellDragging(true);
    spellDragStartX.current = clientX;
    spellDragStartOffset.current = spellDragOffset;
  }, [spellDragOffset]);
  
  const handleSpellDragMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isSpellDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const delta = clientX - spellDragStartX.current;
    const newOffset = spellDragStartOffset.current + delta;
    setSpellDragOffset(newOffset);
  }, [isSpellDragging]);
  
  const handleSpellDragEnd = useCallback(() => {
    if (!isSpellDragging) return;
    setIsSpellDragging(false);
  }, [isSpellDragging]);
  
  const resetSpellSelection = useCallback(() => {
    setSlottedSpells([]);
    setSpellDragOffset(0);
    setSpellSelectionPhase('cantrips');
  }, []);
  
  return {
    availableSpells,
    cantripSpells,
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
  };
}
