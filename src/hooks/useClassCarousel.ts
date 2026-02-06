import { useState, useCallback, useRef, useEffect } from 'react';

interface UseClassCarouselProps {
  disabled?: boolean;
  totalClasses?: number;
  initialClassPosition?: number;
  initialClassConfirmed?: boolean;
}

interface UseClassCarouselReturn {
  classPosition: number;
  isClassDragging: boolean;
  isClassSpinning: boolean;
  classConfirmed: boolean;
  isGoingBackToClass: boolean;
  activeClassIndex: number;
  classHasDragged: React.MutableRefObject<boolean>;
  setClassPosition: React.Dispatch<React.SetStateAction<number>>;
  setClassConfirmed: React.Dispatch<React.SetStateAction<boolean>>;
  handleClassPrev: () => void;
  handleClassNext: () => void;
  handleClassMouseDown: (e: React.MouseEvent) => void;
  handleClassMouseMove: (e: React.MouseEvent) => void;
  handleClassMouseUp: () => void;
  handleClassMouseLeave: () => void;
  handleClassWheel: (deltaY: number) => void;
  handleBackToClass: () => void;
  onBackToClassComplete: () => void;
}

// Default to 12 classes (standard D&D 5e)
const DEFAULT_TOTAL_CLASSES = 12;

export function useClassCarousel({ 
  disabled = false, 
  totalClasses = DEFAULT_TOTAL_CLASSES,
  initialClassPosition = 0,
  initialClassConfirmed = false,
}: UseClassCarouselProps = {}): UseClassCarouselReturn {
  const [classPosition, setClassPosition] = useState(initialClassPosition);
  const [isClassDragging, setIsClassDragging] = useState(false);
  const [isClassSpinning, setIsClassSpinning] = useState(false);
  const [classConfirmed, setClassConfirmed] = useState(initialClassConfirmed);
  const [isGoingBackToClass, setIsGoingBackToClass] = useState(false);

  const classLastX = useRef(0);
  const classLastTime = useRef(0);
  const classVelocityRef = useRef(0);
  const classAnimationRef = useRef<number | null>(null);
  const classHasDragged = useRef(false);
  const classStartX = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const targetRef = useRef<number | null>(null); // Track animation target

  // Get active class from carousel position
  const activeClassIndex = totalClasses > 0 
    ? ((Math.round(classPosition) % totalClasses) + totalClasses) % totalClasses 
    : 0;

  // Reset position to keep it in a reasonable range for infinite cycling
  const normalizeClassPosition = useCallback((pos: number) => {
    if (totalClasses === 0) return 0;
    if (pos < 0) {
      return pos + totalClasses;
    } else if (pos >= totalClasses * 4) {
      return pos - totalClasses;
    }
    return pos;
  }, [totalClasses]);

  // Animate to target position smoothly
  const animateClassToPosition = useCallback((targetPos: number) => {
    // Set target
    targetRef.current = targetPos;
    
    // Cancel any existing animation
    if (classAnimationRef.current) {
      cancelAnimationFrame(classAnimationRef.current);
      classAnimationRef.current = null;
    }
    
    const animate = () => {
      const target = targetRef.current;
      if (target === null) {
        setIsClassSpinning(false);
        return;
      }
      
      setClassPosition(prev => {
        const diff = target - prev;
        
        if (Math.abs(diff) < 0.01) {
          // Reached target - clean up
          targetRef.current = null;
          classAnimationRef.current = null;
          setIsClassSpinning(false);
          return normalizeClassPosition(target);
        }
        
        // Schedule next frame
        classAnimationRef.current = requestAnimationFrame(animate);
        return prev + diff * 0.15;
      });
    };
    
    classAnimationRef.current = requestAnimationFrame(animate);
  }, [normalizeClassPosition]);

  // Snap to nearest card
  const snapToNearest = useCallback(() => {
    setIsClassSpinning(true);
    setClassPosition(prev => {
      const target = Math.round(prev);
      targetRef.current = target;
      requestAnimationFrame(() => animateClassToPosition(target));
      return prev;
    });
  }, [animateClassToPosition]);

  // Handle wheel scroll - moves one full card per scroll
  const handleClassWheel = useCallback((deltaY: number) => {
    if (disabled || totalClasses === 0) return;
    
    // Cancel any existing animation first
    if (classAnimationRef.current) {
      cancelAnimationFrame(classAnimationRef.current);
      classAnimationRef.current = null;
    }
    
    // Get base: use current target if animating, otherwise use current position rounded
    const baseTarget = targetRef.current !== null 
      ? targetRef.current 
      : Math.round(classPosition);
    
    const newTarget = deltaY > 0 ? baseTarget + 1 : baseTarget - 1;
    
    setIsClassSpinning(true);
    animateClassToPosition(newTarget);
  }, [disabled, totalClasses, classPosition, animateClassToPosition]);

  // Spin with momentum
  const startClassSpin = useCallback((initialVelocity: number) => {
    setIsClassSpinning(true);
    let vel = initialVelocity;
    let currentPos = 0;
    
    const spin = () => {
      vel *= 0.97;
      setClassPosition(prev => {
        let newPos = prev + vel * 0.008;
        if (newPos < 0) newPos += totalClasses;
        if (newPos >= totalClasses * 4) newPos -= totalClasses;
        currentPos = newPos;
        return newPos;
      });
      
      if (Math.abs(vel) < 0.8) {
        const target = Math.round(currentPos);
        requestAnimationFrame(() => {
          animateClassToPosition(target);
        });
        return;
      }
      
      classAnimationRef.current = requestAnimationFrame(spin);
    };
    
    classAnimationRef.current = requestAnimationFrame(spin);
  }, [animateClassToPosition]);

  const handleClassPrev = useCallback(() => {
    if (isClassSpinning || disabled || totalClasses === 0) return;
    setClassPosition(prev => prev - 1);
  }, [isClassSpinning, disabled, totalClasses]);

  const handleClassNext = useCallback(() => {
    if (isClassSpinning || disabled || totalClasses === 0) return;
    setClassPosition(prev => prev + 1);
  }, [isClassSpinning, disabled, totalClasses]);

  const handleClassMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled || totalClasses === 0) return;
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
  }, [disabled, totalClasses]);

  const handleClassMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isClassDragging || disabled || totalClasses === 0) return;
    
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
  }, [isClassDragging, disabled, totalClasses]);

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

  // Handle back to class selection with animation
  const handleBackToClass = useCallback(() => {
    setIsGoingBackToClass(true);
  }, []);

  // Called when back animation completes
  const onBackToClassComplete = useCallback(() => {
    setIsGoingBackToClass(false);
  }, []);

  return {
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
    handleClassMouseLeave,
    handleClassWheel,
    handleBackToClass,
    onBackToClassComplete,
  };
}
