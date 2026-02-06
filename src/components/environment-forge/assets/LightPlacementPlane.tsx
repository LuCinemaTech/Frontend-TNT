'use client';

import React, { useState, useMemo } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Light, WallEdge, EdgeDirection, LightPlacementMode } from '@/types/battleMap';

// Merged wall segment interface
interface MergedWallSegment {
  startCol: number;
  startRow: number;
  length: number;
  isVertical: boolean;
  edge: EdgeDirection;
  texture?: string;
  color?: string;
  floor: number;
}

// Merge connected walls into segments (same logic as Wall3D)
function mergeWallsForClickable(walls: WallEdge[]): MergedWallSegment[] {
  const segments: MergedWallSegment[] = [];
  const processed = new Set<string>();
  
  for (const wall of walls) {
    const key = `${wall.col}-${wall.row}-${wall.edge}-${wall.floor ?? 0}`;
    if (processed.has(key)) continue;
    
    const floor = wall.floor ?? 0;
    const isVertical = wall.edge === 'left' || wall.edge === 'right';
    
    if (isVertical) {
      const lineCol = wall.edge === 'right' ? wall.col + 1 : wall.col;
      let startRow = wall.row;
      let endRow = wall.row;
      
      let checkRow = wall.row - 1;
      while (checkRow >= 0) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.col === wall.col && 
          w.row === checkRow && 
          (w.floor ?? 0) === floor
        );
        if (neighbor) {
          startRow = checkRow;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkRow--;
        } else break;
      }
      
      checkRow = wall.row + 1;
      while (true) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.col === wall.col && 
          w.row === checkRow && 
          (w.floor ?? 0) === floor
        );
        if (neighbor) {
          endRow = checkRow;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkRow++;
        } else break;
      }
      
      processed.add(key);
      segments.push({
        startCol: lineCol,
        startRow: startRow,
        length: endRow - startRow + 1,
        isVertical: true,
        edge: wall.edge,
        floor
      });
    } else {
      const lineRow = wall.edge === 'bottom' ? wall.row + 1 : wall.row;
      let startCol = wall.col;
      let endCol = wall.col;
      
      let checkCol = wall.col - 1;
      while (checkCol >= 0) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.row === wall.row && 
          w.col === checkCol && 
          (w.floor ?? 0) === floor
        );
        if (neighbor) {
          startCol = checkCol;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkCol--;
        } else break;
      }
      
      checkCol = wall.col + 1;
      while (true) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.row === wall.row && 
          w.col === checkCol && 
          (w.floor ?? 0) === floor
        );
        if (neighbor) {
          endCol = checkCol;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkCol++;
        } else break;
      }
      
      processed.add(key);
      segments.push({
        startCol: startCol,
        startRow: lineRow,
        length: endCol - startCol + 1,
        isVertical: false,
        edge: wall.edge,
        floor
      });
    }
  }
  
  return segments;
}

// Light placement plane props
interface LightPlacementPlaneProps {
  gridWidth: number;
  gridHeight: number;
  feetPerCell: number;
  onLightClick: (col: number, row: number) => void;
  onLightPlace?: (light: Omit<Light, 'radius' | 'color'>) => void;
  lightColor?: string;
  walls: WallEdge[];
  placementMode?: LightPlacementMode;
  yOffset?: number;
}

// Merged clickable wall surface props
interface MergedClickableWallSurfaceProps {
  segment: MergedWallSegment;
  gridWidth: number;
  gridHeight: number;
  feetPerCell: number;
  onLightClick: (col: number, row: number) => void;
  onLightPlace?: (light: Omit<Light, 'radius' | 'color'>) => void;
  lightColor?: string;
  placementMode?: LightPlacementMode;
  yOffset?: number;
  onWallHoverChange?: (isHovering: boolean) => void;
}

// Merged clickable wall surface for placing torches on walls (single mesh for entire segment)
const MergedClickableWallSurface: React.FC<MergedClickableWallSurfaceProps> = ({ 
  segment, 
  gridWidth, 
  gridHeight, 
  feetPerCell, 
  onLightClick, 
  onLightPlace, 
  lightColor = '#ffaa00', 
  placementMode = 'grid', 
  yOffset = 0,
  onWallHoverChange
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [hoverPoint, setHoverPoint] = useState<{ x: number; y: number; z: number } | null>(null);
  
  const isVertical = segment.isVertical;
  const wallHeight = 2;
  const wallLength = segment.length;
  
  // Grid snap interval
  const gridSnapInterval = feetPerCell / 50;
  
  // Calculate merged segment world position
  const worldStartX = segment.startCol - (gridWidth / 2);
  const worldStartZ = segment.startRow - (gridHeight / 2);
  
  // Center position of merged segment
  const wallCenterX = isVertical ? worldStartX : worldStartX + wallLength / 2;
  const wallCenterZ = isVertical ? worldStartZ + wallLength / 2 : worldStartZ;
  
  // Offset for clickable surface
  const offset = 0.15;
  let surfaceX = wallCenterX;
  let surfaceZ = wallCenterZ;
  
  if (segment.edge === 'left') surfaceX += offset;
  if (segment.edge === 'right') surfaceX -= offset;
  if (segment.edge === 'top') surfaceZ += offset;
  if (segment.edge === 'bottom') surfaceZ -= offset;
  
  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoverPoint({ x: e.point.x, y: e.point.y, z: e.point.z });
  };
  
  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    
    if (!hoverPoint || !onLightPlace) {
      // Determine which wall cell was clicked within the segment
      const clickCol = isVertical 
        ? (segment.edge === 'right' ? segment.startCol - 1 : segment.startCol)
        : Math.floor(hoverPoint.x + gridWidth / 2);
      const clickRow = isVertical
        ? Math.floor(hoverPoint.z + gridHeight / 2)
        : (segment.edge === 'bottom' ? segment.startRow - 1 : segment.startRow);
      onLightClick(clickCol, clickRow);
      return;
    }
    
    let positionAlongWall = 0;
    let heightOnWall = 0;
    
    if (isVertical) {
      positionAlongWall = hoverPoint.z - worldStartZ;
    } else {
      positionAlongWall = hoverPoint.x - worldStartX;
    }
    heightOnWall = hoverPoint.y / wallHeight;
    
    if (placementMode === 'grid') {
      positionAlongWall = Math.round(positionAlongWall / gridSnapInterval) * gridSnapInterval;
      heightOnWall = Math.round(heightOnWall / gridSnapInterval) * gridSnapInterval;
    }
    
    positionAlongWall = Math.max(0, Math.min(wallLength, positionAlongWall));
    heightOnWall = Math.max(0.1, Math.min(0.9, heightOnWall));
    
    const normalizedX = (hoverPoint.x + gridWidth / 2) / gridWidth;
    const normalizedY = (hoverPoint.z + gridHeight / 2) / gridHeight;
    
    onLightPlace({
      x: normalizedX,
      y: normalizedY,
      wallAttachment: {
        edge: segment.edge,
        position: positionAlongWall / wallLength, // Normalize to 0-1 for this specific wall
        height: heightOnWall,
      }
    });
  };

  const getGhostTorchTransform = () => {
    if (!hoverPoint) return null;
    
    let torchX: number;
    let torchY: number;
    let torchZ: number;
    
    let posAlongWall = isVertical ? (hoverPoint.z - worldStartZ) : (hoverPoint.x - worldStartX);
    let heightOnWall = hoverPoint.y;
    
    if (placementMode === 'grid') {
      posAlongWall = Math.round(posAlongWall / gridSnapInterval) * gridSnapInterval;
      heightOnWall = Math.round(heightOnWall / gridSnapInterval) * gridSnapInterval;
    }
    
    posAlongWall = Math.max(0, Math.min(wallLength, posAlongWall));
    heightOnWall = Math.max(0.3, Math.min(wallHeight - 0.3, heightOnWall));
    
    if (isVertical) {
      torchX = wallCenterX;
      torchY = yOffset + heightOnWall;
      torchZ = worldStartZ + posAlongWall;
    } else {
      torchX = worldStartX + posAlongWall;
      torchY = yOffset + heightOnWall;
      torchZ = wallCenterZ;
    }
    
    if (segment.edge === 'left') torchX += offset;
    if (segment.edge === 'right') torchX -= offset;
    if (segment.edge === 'top') torchZ += offset;
    if (segment.edge === 'bottom') torchZ -= offset;
    
    return { x: torchX, y: torchY, z: torchZ };
  };

  const ghostTransform = getGhostTorchTransform();

  return (
    <group>
      <mesh
        position={[surfaceX, yOffset + wallHeight / 2, surfaceZ]}
        rotation={isVertical ? [0, Math.PI / 2, 0] : [0, 0, 0]}
        onPointerEnter={() => {
          setIsHovered(true);
          onWallHoverChange?.(true);
        }}
        onPointerLeave={() => { 
          setIsHovered(false); 
          setHoverPoint(null);
          onWallHoverChange?.(false);
        }}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
      >
        <planeGeometry args={[wallLength, wallHeight]} />
        <meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      
      {isHovered && ghostTransform && (
        <group position={[ghostTransform.x, ghostTransform.y, ghostTransform.z]}>
          <mesh rotation={[
            segment.edge === 'top' ? Math.PI / 4 : segment.edge === 'bottom' ? -Math.PI / 4 : 0,
            0,
            segment.edge === 'left' ? -Math.PI / 4 : segment.edge === 'right' ? Math.PI / 4 : 0
          ]}>
            <cylinderGeometry args={[0.04, 0.06, 0.4, 8]} />
            <meshBasicMaterial color="#4a3728" transparent opacity={0.7} />
          </mesh>
          <mesh 
            position={[
              segment.edge === 'left' ? 0.12 : segment.edge === 'right' ? -0.12 : 0,
              0.18,
              segment.edge === 'top' ? 0.12 : segment.edge === 'bottom' ? -0.12 : 0
            ]}
            rotation={[
              segment.edge === 'top' ? Math.PI / 4 : segment.edge === 'bottom' ? -Math.PI / 4 : 0,
              0,
              segment.edge === 'left' ? -Math.PI / 4 : segment.edge === 'right' ? Math.PI / 4 : 0
            ]}
          >
            <cylinderGeometry args={[0.07, 0.05, 0.12, 8]} />
            <meshBasicMaterial color="#2a1f18" transparent opacity={0.7} />
          </mesh>
          <mesh position={[
            segment.edge === 'left' ? 0.18 : segment.edge === 'right' ? -0.18 : 0,
            0.32,
            segment.edge === 'top' ? 0.18 : segment.edge === 'bottom' ? -0.18 : 0
          ]}>
            <coneGeometry args={[0.1, 0.25, 8]} />
            <meshBasicMaterial color={lightColor} transparent opacity={0.7} />
          </mesh>
          <mesh position={[
            segment.edge === 'left' ? 0.18 : segment.edge === 'right' ? -0.18 : 0,
            0.32,
            segment.edge === 'top' ? 0.18 : segment.edge === 'bottom' ? -0.18 : 0
          ]}>
            <coneGeometry args={[0.05, 0.15, 6]} />
            <meshBasicMaterial color="#ffff00" transparent opacity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};

const LightPlacementPlane: React.FC<LightPlacementPlaneProps> = ({ 
  gridWidth, 
  gridHeight, 
  feetPerCell, 
  onLightClick, 
  onLightPlace, 
  lightColor = '#ffaa00', 
  walls, 
  placementMode = 'grid', 
  yOffset = 0 
}) => {
  const [hoverCell, setHoverCell] = useState<{ col: number; row: number } | null>(null);
  const [isHoveringWall, setIsHoveringWall] = useState(false);
  
  // Merge walls into segments for optimized rendering (like Nanite)
  const mergedWallSegments = useMemo(() => mergeWallsForClickable(walls), [walls]);
  
  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    // Don't handle floor hover if we're hovering a wall
    if (isHoveringWall) return;
    
    e.stopPropagation();
    const point = e.point;
    
    const col = Math.floor(point.x + gridWidth / 2);
    const row = Math.floor(point.z + gridHeight / 2);
    
    if (col >= 0 && col < gridWidth && row >= 0 && row < gridHeight) {
      setHoverCell({ col, row });
    } else {
      setHoverCell(null);
    }
  };
  
  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    
    e.stopPropagation();
    const point = e.point;
    
    const col = Math.floor(point.x + gridWidth / 2);
    const row = Math.floor(point.z + gridHeight / 2);
    
    if (col >= 0 && col < gridWidth && row >= 0 && row < gridHeight) {
      onLightClick(col, row);
    }
  };
  
  const handlePointerLeave = () => {
    setHoverCell(null);
  };

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, yOffset + 0.01, 0]}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
      >
        <planeGeometry args={[gridWidth, gridHeight]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      
      {hoverCell && !isHoveringWall && (
        <group position={[
          hoverCell.col - gridWidth / 2 + 0.5,
          yOffset + 0.5,
          hoverCell.row - gridHeight / 2 + 0.5
        ]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.4, 8]} />
            <meshBasicMaterial color="#4a3728" transparent opacity={0.6} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <coneGeometry args={[0.08, 0.2, 8]} />
            <meshBasicMaterial color={lightColor} transparent opacity={0.6} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.48, 0]}>
            <planeGeometry args={[0.9, 0.9]} />
            <meshBasicMaterial color={lightColor} transparent opacity={0.3} />
          </mesh>
        </group>
      )}
      
      {/* Render merged wall segments as single objects (Nanite-style optimization) */}
      {mergedWallSegments.map((segment, i) => (
        <MergedClickableWallSurface
          key={`merged-wall-${i}`}
          segment={segment}
          gridWidth={gridWidth}
          gridHeight={gridHeight}
          feetPerCell={feetPerCell}
          onLightClick={onLightClick}
          onLightPlace={onLightPlace}
          lightColor={lightColor}
          placementMode={placementMode}
          yOffset={yOffset}
          onWallHoverChange={setIsHoveringWall}
        />
      ))}
    </group>
  );
};

export { MergedClickableWallSurface };
export default LightPlacementPlane;
