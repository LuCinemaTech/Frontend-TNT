// Battle Map Types and Interfaces

export type GridType = "none" | "squares";

export type LightPlacementMode = "grid" | "free";

export interface Light {
  x: number; // Normalized pixel position (0-1 range)
  y: number;
  radius: number;
  color: string;
  floor?: number; // Floor level (-2 to 2, default 0)
  wallAttachment?: {  // Optional wall attachment info for wall-mounted torches
    edge: EdgeDirection;
    position: number; // 0-1 position along the wall edge
    height: number; // 0-1 height on the wall
  };
}

// Player spawn point
export interface SpawnPoint {
  x: number; // Normalized position (0-1 range)
  y: number;
}

// Wall edge direction for square grids
export type EdgeDirection = "top" | "right" | "bottom" | "left";

// Store wall edges by cell position and direction
export interface WallEdge {
  col: number;
  row: number;
  edge: EdgeDirection;
  texture?: string | null;
  color: string;
  floor?: number; // Floor level (-2 to 2, default 0)
}

// Store door edges by cell position and direction
export interface DoorEdge {
  col: number;
  row: number;
  edge: EdgeDirection;
  texture?: string | null;
  color: string;
  floor?: number; // Floor level (-2 to 2, default 0)
  size?: 'normal' | 'large'; // Door size (default: normal)
}

// Store painted cells by normalized position (persists across grid type changes)
export interface PaintedCell {
  x: number; // Normalized position (0-1 range)
  y: number;
  color: string;
  texture?: string | null;
  light?: number; // 0-1, light emission value
  shapeType?: GridType; // The grid type when this cell was painted (for shape preservation)
  floor?: number; // Floor level (-2 to 2, default 0)
}

// Map object that overlays on tiles (ladders, traps, etc.)
export interface MapObject {
  id: string; // Unique identifier
  type: string; // Object type (ladder_up, ladder_down, trap, light, door, spawn, etc.)
  x: number; // Normalized position (0-1 range)
  y: number;
  texture?: string | null;
  color?: string;
  rotation?: number; // Rotation in degrees
  light?: { radius: number; color: string }; // For light type
  door?: DoorEdge; // For door type
  floor?: number; // Floor level (-2 to 2, default 0)
}

// Exported map data structure for saving/loading
export interface MapData {
  version: number;
  gridWidth: number;
  gridHeight: number;
  gridType: GridType;
  feetPerCell: number;
  paintedCells: PaintedCell[];
  walls: WallEdge[];
  doors: DoorEdge[];
  lights: Light[];
  objects: MapObject[];
  playerSpawn?: SpawnPoint | null;
  backgroundMap?: string | null;
}

// Ref handle for parent to call save and control test mode
export interface BattleMapHandle {
  save: () => void;
  clear: () => void;
  toggleTestMode: () => void;
  isTestMode: () => boolean;
  isRunning: () => boolean;
  showCoordinates: () => boolean;
  setShowCoordinates: (show: boolean) => void;
  rescaleGrid: (oldSize: number, newSize: number) => void;
}

export interface BattleMapProps {
  gridWidth: number;
  gridHeight: number;
  feetPerCell?: number;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
  gridType?: GridType;
  onGridTypeChange?: (type: GridType) => void;
  paintColor?: string;
  paintTexture?: string | null;
  paintLight?: number; // 0-1, light emission from painted terrain (e.g., lava)
  objectType?: string | null; // Type of object to place (ladder_up, etc.)
  objectTexture?: string | null; // Texture for the object
  objectRotation?: number; // Rotation angle in degrees for placed objects
  lightsEnabled?: boolean;
  onLightsEnabledChange?: (enabled: boolean) => void;
  useLOD?: boolean; // Enable Level of Detail optimization for better performance
  showCollisions?: boolean; // Show collision wireframes for debugging
  toolMode?: "paint" | "light" | "wall" | "door" | "spawn" | "object" | "select" | "erase";
  lightRadius?: number;
  lightColor?: string;
  lightPlacementMode?: LightPlacementMode;
  onLightPlacementModeChange?: (mode: LightPlacementMode) => void;
  doorSize?: 'normal' | 'large'; // Size of doors to place
  backgroundMap?: string | null;
  onSave?: (data: MapData) => void; // Callback when save is requested
  initialData?: MapData | null; // Initial map data to load
  onTestModeChange?: (isTestMode: boolean) => void; // Callback when test mode changes
  onRunningChange?: (isRunning: boolean) => void; // Callback when running state changes
}

export interface CellCoordinates {
  column: number;
  row: number;
}

export interface CellDimensions {
  width: number;
  height: number;
  horizontalSpacing: number;
  verticalSpacing: number;
}

export interface EdgeLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface WallShadow {
  offsetX: number;
  offsetY: number;
  shadowLength: number;
  opacity: number;
}

export interface ColorPaletteItem {
  color: string;
  name: string;
}

// Default color palette
export const DEFAULT_COLOR_PALETTE: ColorPaletteItem[] = [
  { color: "#4a90d9", name: "Water" },
  { color: "#2d5a27", name: "Forest" },
  { color: "#8b7355", name: "Mountain" },
  { color: "#f4e4bc", name: "Desert" },
  { color: "#ffffff", name: "Snow" },
  { color: "#4a4a4a", name: "Stone" },
  { color: "#8b0000", name: "Lava" },
  { color: "#9932cc", name: "Magic" },
];

// Constants
export const MAP_SIZE = 2000;
export const WALL_THICKNESS = 20;
export const DOOR_THICKNESS = 40;
export const DEPTH_HEIGHT = 25;
export const WALL_HEIGHT_MULTIPLIER = 2; // Wall height = cellSize * this value
