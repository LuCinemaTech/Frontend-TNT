export { useCarousel } from './useCarousel';
export { useRaceSelection } from './useRaceSelection';
export { useSubraceSelection } from './useSubraceSelection';
export { useRacesData } from './useRacesData';
export { useWindowWidth } from './useWindowWidth';
export { useTiltEffect } from './useTiltEffect';
export { useDeviceType, useIsMobile } from './useDeviceType';
export type { DeviceType } from './useDeviceType';
export {
  useMapDataInitialization,
  useRotationControls,
  useSaveShortcut,
  useTestModeNotification,
  useRunningStateNotification,
  useEditModePanning,
  useTestModeMovement,
  useKeyboardInput,
  useMouseUpHandler,
  useCellClickHandler,
  useWallClickHandler,
  useDoorClickHandler,
  useLightClickHandler,
  useLightPlaceHandler,
  useObjectPlaceHandler,
  useZoomHandler,
} from './useBattleMap';
export type { PlayerDirection } from './useBattleMap';

// Character Forge hooks
export { useClassCarousel } from './useClassCarousel';
export { useCantripSelection } from './useCantripSelection';
export type { CantripData } from './useCantripSelection';
export { useSpellSelection } from './useSpellSelection';
export type { SpellData } from './useSpellSelection';
export { useBackgroundSelection } from './useBackgroundSelection';
export { useCharacterForgeProgress } from './useCharacterForgeProgress';
export type { CharacterForgeProgress } from './useCharacterForgeProgress';

// Image preloading hooks
export { useImagePreloader, useCarouselImagePreloader } from './useImagePreloader';

// Dice hooks
export { useDiceRoll } from './useDiceRoll';

// Game Data hooks (API-backed)
export { 
  useGameData, 
  useRaces, 
  useClasses, 
  useBackgrounds, 
  useCantrips, 
  useSpells 
} from './useGameData';

