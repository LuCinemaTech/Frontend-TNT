// Shared types for 3D asset components
import { WallEdge, PaintedCell, Light, DoorEdge, EdgeDirection, MAP_SIZE } from '@/types/battleMap';

// Re-export MAP_SIZE for consumers
export { MAP_SIZE };

// Performance stats interface
export interface PerformanceStats {
  fps: number;
  drawCalls: number;
  triangles: number;
  jsHeapUsed: number;
  jsHeapTotal: number;
  gpuMemory: number;
}

// Merged wall segment - multiple connected walls combined into one mesh
export interface MergedWallSegment {
  startCol: number;
  startRow: number;
  length: number;
  isVertical: boolean;
  edge: EdgeDirection;
  texture?: string | null;
  color?: string;
  floor: number;
}

// Common 3D component props
export interface BaseGrid3DProps {
  gridWidth: number;
  gridHeight: number;
  yOffset?: number;
}

export interface Wall3DProps extends BaseGrid3DProps {
  wall: WallEdge;
  allWalls: WallEdge[];
  cellSize: number;
  wallHeight: number;
  wallThickness: number;
  clipY?: number;
}

export interface MergedWall3DProps extends BaseGrid3DProps {
  segment: MergedWallSegment;
  allWalls: WallEdge[];
  wallHeight: number;
  clipY?: number;
  isEraseMode?: boolean;
  isDraggingErase?: boolean;
  eraseTarget?: 'wall' | 'tile' | 'door' | 'light' | 'object' | 'spawn' | null;
  selectedWallKeys?: Set<string>;
  onEraseWall?: (col: number, row: number, edge: EdgeDirection) => void;
  onSelectWall?: (col: number, row: number, edge: EdgeDirection) => void;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
  onEraseDragStart?: () => void;
  onEraseDragEnd?: () => void;
  onWallHover?: (col: number, row: number, edge: EdgeDirection) => void;
  onWallHoverEnd?: () => void;
  onWallClick?: (col: number, row: number, edge: EdgeDirection) => void;
}

export interface Door3DProps extends BaseGrid3DProps {
  door: DoorEdge;
  isOpen: boolean;
  wallHeight: number;
  wallTexture?: string | null;
  wallColor?: string;
  onInteract?: () => void;
  isEraseMode?: boolean;
  showCollisions?: boolean;
  onErase?: () => void;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
}

export interface FloorTile3DProps extends BaseGrid3DProps {
  cell: PaintedCell;
  cellSize: number;
  isEraseMode?: boolean;
  isDraggingErase?: boolean;
  eraseTarget?: 'wall' | 'tile' | 'door' | 'light' | 'object' | 'spawn' | null;
  isSelected?: boolean;
  onErase?: (cellIndex: number) => void;
  onSelect?: (cellIndex: number, col: number, row: number) => void;
  cellIndex?: number;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
  onEraseDragStart?: () => void;
  onEraseDragEnd?: () => void;
}

export interface Chest3DProps extends BaseGrid3DProps {
  chest: {
    id: string;
    type: string;
    x: number; // Normalized position (0-1 range)
    y: number;
    color?: string;
    rotation?: number; // Rotation in degrees
    floor?: number;
  };
  wallHeight: number;
  isOpen?: boolean;
  onInteract?: () => void;
  isEraseMode?: boolean;
  onErase?: () => void;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
}

export interface Player3DProps {
  player: {
    col: number;
    row: number;
    floor?: number;
    color?: string;
    name?: string;
  };
  gridWidth: number;
  gridHeight: number;
  wallHeight: number;
  isMoving?: boolean;
  isRunning?: boolean; // Whether the player is running (shift held)
  facingAngle?: number; // Rotation angle in radians (0 = facing camera/south, PI = facing north)
  elevation?: number; // Y elevation from stairs or other height changes
  worldPosition?: { x: number; y: number } | null; // Continuous position for smooth movement
  worldPositionRef?: React.RefObject<{ x: number; y: number } | null>; // Ref for real-time position updates
  cellSize?: number;
  skinColor?: string; // Custom skin color for the character
  hornType?: 'none' | 'curved' | 'ram' | 'straight' | 'twisted'; // Horn style for Tieflings
  hornColor?: string; // Custom horn color
  hairType?: 'none' | 'short' | 'long' | 'mohawk' | 'bald' | 'ponytail'; // Hair style
  hairColor?: string; // Custom hair color
}

export interface Torch3DProps extends BaseGrid3DProps {
  light: Light;
  cellSize: number;
  walls: WallEdge[];
  isEraseMode?: boolean;
  onErase?: () => void;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
}

export interface CameraControllerProps extends BaseGrid3DProps {
  playerPosition: { x: number; y: number } | null;
  playerPositionRef?: React.RefObject<{ x: number; y: number } | null>;
  cellSize: number;
  isTestMode: boolean;
  cameraAngleRef?: React.RefObject<number>;
}

export interface ClickablePlaneProps extends BaseGrid3DProps {
  onCellClick: (col: number, row: number) => void;
}

export interface SelectionPreviewProps extends BaseGrid3DProps {
  startCell: { col: number; row: number };
  endCell: { col: number; row: number };
}

export interface WallPlacementGridProps extends BaseGrid3DProps {
  onWallClick: (col: number, row: number, edge: EdgeDirection, forceAdd?: boolean) => void;
  wallColor: string;
}

export interface WallPreviewProps extends BaseGrid3DProps {
  col: number;
  row: number;
  edge: EdgeDirection;
  color: string;
}
