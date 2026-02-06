// Battle Map Utility Functions

import {
  GridType,
  CellDimensions,
  EdgeDirection,
  EdgeLine,
  WallEdge,
  DoorEdge,
  Light,
  PaintedCell,
  WallShadow,
  SpawnPoint,
  MAP_SIZE,
} from "@/types/battleMap";

/**
 * Calculate cell dimensions based on grid type
 */
export const getCellDimensions = (gridType: GridType, cellSize: number): CellDimensions => {
  // Both squares and none use the same dimensions
  return {
    width: cellSize,
    height: cellSize,
    horizontalSpacing: cellSize,
    verticalSpacing: cellSize,
  };
};

/**
 * Get cell center position based on grid type
 */
export const getCellCenter = (
  col: number,
  row: number,
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number
): { x: number; y: number } => {
  // Both squares and none use the same positioning
  return {
    x: col * dims.horizontalSpacing + dims.width / 2,
    y: row * dims.verticalSpacing + dims.height / 2,
  };
};

/**
 * Generate cell path based on grid type (always square)
 */
export const getCellPath = (
  centerX: number,
  centerY: number,
  cellSize: number,
  gridType: GridType,
  scale: number = 1,
  overrideType?: GridType
): string => {
  // Always use square cells
  const half = (cellSize / 2) * scale;
  return `${centerX - half},${centerY - half} ${centerX + half},${centerY - half} ${centerX + half},${centerY + half} ${centerX - half},${centerY + half}`;
};

/**
 * Convert cell coordinates to normalized position (0-1 range)
 */
export const cellToNormalized = (
  col: number,
  row: number,
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number
): { x: number; y: number } => {
  const { x, y } = getCellCenter(col, row, gridType, dims, cellSize);
  return {
    x: x / MAP_SIZE,
    y: y / MAP_SIZE,
  };
};

/**
 * Get edge line coordinates for a square cell
 */
export const getEdgeLine = (
  col: number,
  row: number,
  edge: EdgeDirection,
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number
): EdgeLine => {
  const { x, y } = getCellCenter(col, row, gridType, dims, cellSize);
  const half = cellSize / 2;

  switch (edge) {
    case "top":
      return { x1: x - half, y1: y - half, x2: x + half, y2: y - half };
    case "right":
      return { x1: x + half, y1: y - half, x2: x + half, y2: y + half };
    case "bottom":
      return { x1: x - half, y1: y + half, x2: x + half, y2: y + half };
    case "left":
      return { x1: x - half, y1: y - half, x2: x - half, y2: y + half };
  }
};

/**
 * Check if two line segments intersect
 */
export const lineSegmentsIntersect = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  x4: number,
  y4: number
): boolean => {
  const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
  if (Math.abs(denom) < 0.0001) return false; // Lines are parallel

  const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
  const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;

  // Check if intersection is within both line segments
  return ua > 0.001 && ua < 0.999 && ub > 0.001 && ub < 0.999;
};

/**
 * Helper to create door key for tracking open state
 */
export const getDoorKey = (col: number, row: number, edge: EdgeDirection): string => {
  return `${col}-${row}-${edge}`;
};

/**
 * Check if light can reach a point (not blocked by walls, passes through open doors)
 */
export const canLightReach = (
  lightX: number,
  lightY: number,
  targetX: number,
  targetY: number,
  mapWidth: number,
  mapHeight: number,
  walls: WallEdge[],
  doors: DoorEdge[],
  openDoors: Set<string>,
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number
): boolean => {
  // Convert normalized coordinates to pixel coordinates
  const lx = lightX * mapWidth;
  const ly = lightY * mapHeight;
  const tx = targetX * mapWidth;
  const ty = targetY * mapHeight;

  // Check each wall for intersection
  for (const wall of walls) {
    const line = getEdgeLine(wall.col, wall.row, wall.edge, gridType, dims, cellSize);

    // Check if there's an open door at this wall position
    const doorAtPosition = doors.find(
      (d) => d.col === wall.col && d.row === wall.row && d.edge === wall.edge
    );

    // If there's an open door, light passes through
    if (doorAtPosition) {
      const doorKey = getDoorKey(doorAtPosition.col, doorAtPosition.row, doorAtPosition.edge);
      if (openDoors.has(doorKey)) {
        continue; // Door is open, light passes through
      }
    }

    // Check if the light ray intersects this wall
    if (lineSegmentsIntersect(lx, ly, tx, ty, line.x1, line.y1, line.x2, line.y2)) {
      return false; // Wall blocks the light
    }
  }

  // Also check closed doors without walls
  for (const door of doors) {
    const doorKey = getDoorKey(door.col, door.row, door.edge);
    if (!openDoors.has(doorKey)) {
      // Door is closed, check if it blocks light
      const line = getEdgeLine(door.col, door.row, door.edge, gridType, dims, cellSize);
      if (lineSegmentsIntersect(lx, ly, tx, ty, line.x1, line.y1, line.x2, line.y2)) {
        return false; // Closed door blocks light
      }
    }
  }

  return true; // No obstruction
};

/**
 * Calculate wall shadow based on light sources
 */
export const calculateWallShadow = (
  wallX: number,
  wallY: number,
  wallWidth: number,
  wallHeight: number,
  isVertical: boolean,
  lights: Light[],
  mapWidth: number,
  mapHeight: number,
  cellSize: number,
  gridWidth: number,
  gridHeight: number
): WallShadow | null => {
  if (lights.length === 0) return null;

  // Find the closest/strongest light source
  let closestLight: Light | null = null;
  let closestDistance = Infinity;

  // Wall center in normalized coordinates
  const wallCenterNormX = wallX / mapWidth;
  const wallCenterNormY = wallY / mapHeight;

  for (const light of lights) {
    const dx = wallCenterNormX - light.x;
    const dy = wallCenterNormY - light.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const normalizedRadius = light.radius / Math.max(gridWidth, gridHeight);

    // Only consider lights within their radius * 2 (shadows extend further)
    if (distance < normalizedRadius * 2 && distance < closestDistance) {
      closestDistance = distance;
      closestLight = light;
    }
  }

  if (!closestLight) return null;

  // Convert light position to pixel coordinates
  const lightPixelX = closestLight.x * mapWidth;
  const lightPixelY = closestLight.y * mapHeight;

  // Direction from light to wall
  const dirX = wallX - lightPixelX;
  const dirY = wallY - lightPixelY;
  const distance = Math.sqrt(dirX * dirX + dirY * dirY);

  if (distance === 0) return null;

  // Normalize direction
  const normDirX = dirX / distance;
  const normDirY = dirY / distance;

  // Shadow length based on distance (closer = longer shadow, further = shorter)
  const maxShadowLength = cellSize * 2;
  const normalizedRadius = (closestLight.radius / Math.max(gridWidth, gridHeight)) * mapWidth;
  const shadowLength = Math.max(20, maxShadowLength * (1 - distance / (normalizedRadius * 2)));

  // Shadow opacity based on distance (closer = darker)
  const opacity = Math.max(0.1, Math.min(0.6, 0.6 * (1 - distance / (normalizedRadius * 2))));

  return {
    offsetX: normDirX * shadowLength,
    offsetY: normDirY * shadowLength,
    shadowLength,
    opacity,
  };
};

/**
 * Get neighboring cell positions (always 4 neighbors for square grid)
 */
export const getNeighbors = (col: number, row: number, gridType: GridType): { col: number; row: number }[] => {
  // Square grid neighbors (4-directional)
  return [
    { col: col - 1, row }, // left
    { col: col + 1, row }, // right
    { col, row: row - 1 }, // top
    { col, row: row + 1 }, // bottom
  ];
};

/**
 * Get unique textures for pattern definitions (includes cell, wall, and door textures)
 */
export const getUniqueTextures = (
  paintedCells: PaintedCell[],
  walls: WallEdge[],
  doors: DoorEdge[]
): string[] => {
  const cellTextures = paintedCells.filter((c) => c.texture).map((c) => c.texture as string);
  const wallTextures = walls.filter((w) => w.texture).map((w) => w.texture as string);
  const doorTextures = doors.filter((d) => d.texture).map((d) => d.texture as string);
  return [...new Set([...cellTextures, ...wallTextures, ...doorTextures])];
};

/**
 * Find painted cell at position (with tolerance for grid type changes)
 */
export const findPaintedCellAt = (
  col: number,
  row: number,
  paintedCells: PaintedCell[],
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number,
  gridWidth: number,
  gridHeight: number
): PaintedCell | undefined => {
  const normalized = cellToNormalized(col, row, gridType, dims, cellSize);
  const tolerance = 0.5 / Math.max(gridWidth, gridHeight); // Scale tolerance with grid size

  return paintedCells.find((cell) => {
    const dx = Math.abs(cell.x - normalized.x);
    const dy = Math.abs(cell.y - normalized.y);
    return dx < tolerance && dy < tolerance;
  });
};

/**
 * Check if cell has a light on it
 */
export const hasLightAtCell = (
  col: number,
  row: number,
  lights: Light[],
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number,
  gridWidth: number,
  gridHeight: number
): Light | undefined => {
  const normalized = cellToNormalized(col, row, gridType, dims, cellSize);
  const tolerance = 0.5 / Math.max(gridWidth, gridHeight);

  return lights.find((l) => {
    const dx = Math.abs(l.x - normalized.x);
    const dy = Math.abs(l.y - normalized.y);
    return dx < tolerance && dy < tolerance;
  });
};

/**
 * Check if wall exists at edge
 */
export const hasWall = (col: number, row: number, edge: EdgeDirection, walls: WallEdge[]): WallEdge | undefined => {
  return walls.find((w) => w.col === col && w.row === row && w.edge === edge);
};

/**
 * Check if door exists at edge
 */
export const hasDoor = (col: number, row: number, edge: EdgeDirection, doors: DoorEdge[]): DoorEdge | undefined => {
  return doors.find((d) => d.col === col && d.row === row && d.edge === edge);
};

/**
 * Sanitize texture path for use as SVG pattern ID
 */
export const sanitizeTextureId = (texture: string): string => {
  return texture.replace(/[^a-zA-Z0-9]/g, "-");
};

/**
 * Rescale walls and doors when grid size changes (coordinate-based items)
 * Grid expands/contracts from CENTER - equal space added/removed from all sides
 */
export const rescaleCoordinateItems = <T extends { col: number; row: number }>(
  items: T[],
  oldSize: number,
  newSize: number
): T[] => {
  const cellOffset = Math.round((newSize - oldSize) / 2);
  
  return items
    .map(item => ({
      ...item,
      col: item.col + cellOffset,
      row: item.row + cellOffset,
    }))
    .filter(item => 
      item.col >= 0 && item.col < newSize && 
      item.row >= 0 && item.row < newSize
    );
};

/**
 * Rescale normalized position items when grid size changes
 * Keeps center (0.5, 0.5) at center: newNorm = (oldNorm - 0.5) * oldSize / newSize + 0.5
 */
export const rescaleNormalizedItems = <T extends { x: number; y: number }>(
  items: T[],
  oldSize: number,
  newSize: number
): T[] => {
  const scale = oldSize / newSize;
  
  return items
    .map(item => ({
      ...item,
      x: (item.x - 0.5) * scale + 0.5,
      y: (item.y - 0.5) * scale + 0.5,
    }))
    .filter(item => 
      item.x >= 0 && item.x <= 1 && 
      item.y >= 0 && item.y <= 1
    );
};

/**
 * Rescale a spawn point when grid size changes
 */
export const rescaleSpawnPoint = (
  spawn: SpawnPoint | null,
  oldSize: number,
  newSize: number
): SpawnPoint | null => {
  if (!spawn) return null;
  
  const scale = oldSize / newSize;
  const newX = (spawn.x - 0.5) * scale + 0.5;
  const newY = (spawn.y - 0.5) * scale + 0.5;
  
  if (newX >= 0 && newX <= 1 && newY >= 0 && newY <= 1) {
    return { ...spawn, x: newX, y: newY };
  }
  
  return null;
};

/**
 * Find item at normalized position with tolerance
 */
export const findItemAtPosition = <T extends { x: number; y: number }>(
  items: T[],
  x: number,
  y: number,
  tolerance: number,
  floorFilter?: { floor: number; getFloor: (item: T) => number }
): { item: T; index: number } | null => {
  const index = items.findIndex((item) => {
    const dx = Math.abs(item.x - x);
    const dy = Math.abs(item.y - y);
    const positionMatch = dx < tolerance && dy < tolerance;
    
    if (floorFilter) {
      return positionMatch && floorFilter.getFloor(item) === floorFilter.floor;
    }
    return positionMatch;
  });

  if (index >= 0) {
    return { item: items[index], index };
  }
  return null;
};

/**
 * Calculate tolerance based on grid dimensions
 */
export const calculateGridTolerance = (gridWidth: number, gridHeight: number): number => {
  return 0.5 / Math.max(gridWidth, gridHeight);
};

/**
 * Get collision box for a wall in 3D world coordinates
 */
export const getWallCollisionBox = (
  wall: WallEdge,
  gridWidth: number,
  gridHeight: number
): { x: number; y: number; z: number; width: number; height: number; depth: number } => {
  const wallThickness = 0.2; // Match 3D wall thickness
  const wallHeight = 2.0;
  const half = 0.5;
  
  const col = wall.col;
  const row = wall.row;
  const basePosX = col - gridWidth / 2 + half;
  const basePosZ = row - gridHeight / 2 + half;
  
  let x: number, z: number, width: number, depth: number;
  
  if (wall.edge === 'top') {
    x = basePosX;
    z = basePosZ - half;
    width = 1.0;
    depth = wallThickness;
  } else if (wall.edge === 'bottom') {
    x = basePosX;
    z = basePosZ + half;
    width = 1.0;
    depth = wallThickness;
  } else if (wall.edge === 'left') {
    x = basePosX - half;
    z = basePosZ;
    width = wallThickness;
    depth = 1.0;
  } else { // right
    x = basePosX + half;
    z = basePosZ;
    width = wallThickness;
    depth = 1.0;
  }
  
  return { x, y: 1, z, width, height: wallHeight, depth };
};

/**
 * Get collision box for a door in 3D world coordinates
 */
export const getDoorCollisionBox = (
  door: DoorEdge,
  gridWidth: number,
  gridHeight: number,
  wallHeight: number
): { x: number; y: number; z: number; width: number; height: number; depth: number } => {
  const isLarge = door.size === 'large';
  const isVertical = door.edge === 'left' || door.edge === 'right';
  
  const doorWidth = isLarge ? 1.9 : 0.7;
  const doorHeight = isLarge ? wallHeight * 0.95 : wallHeight * 0.85;
  const doorThickness = isLarge ? 0.12 : 0.08;
  
  let cellX = door.col;
  let cellZ = door.row;
  if (door.edge === 'right') cellX += 1;
  if (door.edge === 'bottom') cellZ += 1;
  
  const worldX = cellX - (gridWidth / 2);
  const worldZ = cellZ - (gridHeight / 2);
  
  let posX: number, posZ: number;
  
  if (isLarge) {
    if (isVertical) {
      posX = worldX;
      posZ = worldZ + 1;
    } else {
      posX = worldX + 1;
      posZ = worldZ;
    }
  } else {
    posX = isVertical ? worldX : worldX + 0.5;
    posZ = isVertical ? worldZ + 0.5 : worldZ;
  }
  
  return {
    x: posX,
    y: doorHeight / 2,
    z: posZ,
    width: isVertical ? doorThickness : doorWidth,
    height: doorHeight,
    depth: isVertical ? doorWidth : doorThickness
  };
};

