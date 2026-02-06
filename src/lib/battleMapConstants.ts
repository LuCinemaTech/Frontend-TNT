// Battle Map Constants and Configuration

/**
 * Default color palette for the battle map editor
 */
export const BATTLE_MAP_COLOR_PALETTE = [
  '#228B22', // Forest Green
  '#8B4513', // Saddle Brown
  '#808080', // Gray
  '#4169E1', // Royal Blue
  '#FFD700', // Gold
  '#DC143C', // Crimson
] as const;

/**
 * Default values for battle map configuration
 */
export const BATTLE_MAP_DEFAULTS = {
  /** Default paint color */
  paintColor: '#4a90d9',
  /** Default wall color */
  wallColor: '#8B4513',
  /** Default door color */
  doorColor: '#8B4513',
  /** Default object color */
  objectColor: '#8B7355',
  /** Default light color */
  lightColor: '#FFAA00',
  /** Default light radius in cells */
  lightRadius: 3,
  /** Default feet per cell for measurements */
  feetPerCell: 5,
  /** Default zoom level */
  zoom: 1,
  /** Minimum zoom level */
  minZoom: 0.2,
  /** Maximum zoom level */
  maxZoom: 3,
  /** Zoom factor per scroll */
  zoomFactor: 0.1,
} as const;

/**
 * 3D rendering constants
 */
export const BATTLE_MAP_3D = {
  /** Wall height multiplier relative to cell size */
  wallHeight: 2,
  /** Floor height (same as wall height for stacking) */
  floorHeight: 2,
  /** Minimum floor level */
  minFloor: -2,
  /** Maximum floor level */
  maxFloor: 2,
} as const;

/**
 * Editor tolerance values for position matching
 */
export const BATTLE_MAP_TOLERANCE = {
  /** Tolerance for free placement mode (smaller, more precise) */
  freePlacement: 0.02,
  /** Base grid tolerance multiplier - divided by grid size */
  gridToleranceBase: 0.5,
} as const;

/**
 * Calculate grid-based tolerance from grid dimensions
 */
export const getGridTolerance = (gridWidth: number, gridHeight: number): number => {
  return BATTLE_MAP_TOLERANCE.gridToleranceBase / Math.max(gridWidth, gridHeight);
};

/**
 * Editor speed constants
 */
export const BATTLE_MAP_SPEEDS = {
  /** Pan speed in edit mode (pixels per frame) */
  panSpeed: 8,
  /** Walk animation frame rate (frames per leg switch) */
  walkFrameRate: 10,
  /** Run animation frame rate (faster leg switching) */
  runFrameRate: 6,
  /** Wall collision thickness */
  wallThickness: 40,
  /** Door collision thickness */
  doorThickness: 40,
  /** Player collision radius multiplier (relative to cell size) */
  playerRadiusMultiplier: 0.15,
  /** Door interaction radius multiplier (relative to cell size) */
  doorInteractRadiusMultiplier: 0.8,
} as const;
