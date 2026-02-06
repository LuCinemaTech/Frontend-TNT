'use client';

import React, { useState, useRef } from 'react';
import { useThree, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { WallPlacementGridProps, WallPreviewProps } from './types';
import { EdgeDirection } from '@/types/battleMap';

// Wall preview component
export const WallPreview: React.FC<WallPreviewProps> = ({ 
  col, 
  row, 
  edge, 
  gridWidth, 
  gridHeight, 
  color, 
  yOffset = 0 
}) => {
  const isVertical = edge === 'left' || edge === 'right';
  
  let cellX = col;
  let cellZ = row;
  if (edge === 'right') cellX += 1;
  if (edge === 'bottom') cellZ += 1;
  
  const worldX = cellX - (gridWidth / 2);
  const worldZ = cellZ - (gridHeight / 2);
  
  const thickness = 0.2; // Match wall thickness exactly
  const height = 2.0; // Match wall height exactly
  const length = 1.0;
  
  const posX = isVertical ? worldX : worldX + 0.5;
  const posY = yOffset + height / 2;
  const posZ = isVertical ? worldZ + 0.5 : worldZ;
  
  return (
    <mesh position={[posX, posY, posZ]}>
      <boxGeometry args={[
        isVertical ? thickness : length,
        height,
        isVertical ? length : thickness
      ]} />
      <meshBasicMaterial 
        color={color} 
        transparent 
        opacity={0.5} 
        depthWrite={false}
        polygonOffset={true}
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
      />
    </mesh>
  );
};

const WallPlacementGrid: React.FC<WallPlacementGridProps> = ({ 
  gridWidth, 
  gridHeight, 
  onWallClick, 
  wallColor, 
  yOffset = 0 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredEdge, setHoveredEdge] = useState<{ col: number; row: number; edge: EdgeDirection } | null>(null);
  const [placedWalls, setPlacedWalls] = useState<{ col: number; row: number; edge: EdgeDirection }[]>([]);
  const [dragLine, setDragLine] = useState<{ isVertical: boolean; linePos: number } | null>(null);
  const [startWall, setStartWall] = useState<{ col: number; row: number; edge: EdgeDirection } | null>(null);
  const planeRef = useRef<THREE.Mesh>(null);
  
  // Get the line position for a wall edge (which grid line it's on)
  const getWallLine = (col: number, row: number, edge: EdgeDirection): { isVertical: boolean; linePos: number } => {
    const isVertical = edge === 'left' || edge === 'right';
    if (isVertical) {
      // Vertical walls are on vertical grid lines (X position)
      const linePos = edge === 'left' ? col : col + 1;
      return { isVertical: true, linePos };
    } else {
      // Horizontal walls are on horizontal grid lines (Z position)
      const linePos = edge === 'top' ? row : row + 1;
      return { isVertical: false, linePos };
    }
  };
  
  // Get the position along the line for a wall (used for filling gaps)
  const getWallPositionOnLine = (col: number, row: number, edge: EdgeDirection): number => {
    const isVertical = edge === 'left' || edge === 'right';
    // For vertical walls (left/right), position is the row
    // For horizontal walls (top/bottom), position is the col
    return isVertical ? row : col;
  };
  
  const detectEdge = (point: THREE.Vector3): { col: number; row: number; edge: EdgeDirection } | null => {
    // Convert world coords to grid coords
    const gridX = point.x + gridWidth / 2;
    const gridZ = point.z + gridHeight / 2;
    
    // Find the nearest grid line (walls are placed ON grid lines, not in cells)
    const nearestGridLineX = Math.round(gridX);
    const nearestGridLineZ = Math.round(gridZ);
    
    const distToLineX = Math.abs(gridX - nearestGridLineX);
    const distToLineZ = Math.abs(gridZ - nearestGridLineZ);
    
    const threshold = 0.35; // Detection threshold
    
    // Check which grid line is closest and within threshold
    if (distToLineX < threshold && distToLineX < distToLineZ) {
      // Hovering near a vertical grid line
      if (nearestGridLineX > 0 && nearestGridLineX < gridWidth) {
        // Vertical line between cells - use 'right' edge of left cell
        return { col: nearestGridLineX - 1, row: Math.floor(gridZ), edge: 'right' };
      } else if (nearestGridLineX === 0) {
        return { col: 0, row: Math.floor(gridZ), edge: 'left' };
      } else if (nearestGridLineX === gridWidth) {
        return { col: gridWidth - 1, row: Math.floor(gridZ), edge: 'right' };
      }
    } else if (distToLineZ < threshold) {
      // Hovering near a horizontal grid line
      if (nearestGridLineZ > 0 && nearestGridLineZ < gridHeight) {
        // Horizontal line between cells - use 'bottom' edge of top cell
        return { col: Math.floor(gridX), row: nearestGridLineZ - 1, edge: 'bottom' };
      } else if (nearestGridLineZ === 0) {
        return { col: Math.floor(gridX), row: 0, edge: 'top' };
      } else if (nearestGridLineZ === gridHeight) {
        return { col: Math.floor(gridX), row: gridHeight - 1, edge: 'bottom' };
      }
    }
    
    return null;
  };
  
  // Get the position along a line from a world point (for continuous wall dragging)
  const getPositionAlongLine = (point: THREE.Vector3, line: { isVertical: boolean; linePos: number }): number => {
    const gridX = point.x + gridWidth / 2;
    const gridZ = point.z + gridHeight / 2;
    
    // For vertical lines, return the row (Z position)
    // For horizontal lines, return the col (X position)
    if (line.isVertical) {
      return Math.floor(gridZ);
    } else {
      return Math.floor(gridX);
    }
  };
  
  // Generate walls from start to a position along the line
  const generateWallsToPosition = (
    start: { col: number; row: number; edge: EdgeDirection },
    endPos: number,
    line: { isVertical: boolean; linePos: number }
  ): { col: number; row: number; edge: EdgeDirection }[] => {
    const walls: { col: number; row: number; edge: EdgeDirection }[] = [];
    
    const startPos = getWallPositionOnLine(start.col, start.row, start.edge);
    
    const minPos = Math.min(startPos, endPos);
    const maxPos = Math.max(startPos, endPos);
    
    for (let pos = minPos; pos <= maxPos; pos++) {
      if (line.isVertical) {
        // Vertical line - walls vary by row
        const col = line.linePos;
        const row = pos;
        if (row >= 0 && row < gridHeight && col >= 0 && col <= gridWidth) {
          if (col < gridWidth) {
            walls.push({ col, row, edge: 'left' });
          } else if (col > 0) {
            walls.push({ col: col - 1, row, edge: 'right' });
          }
        }
      } else {
        // Horizontal line - walls vary by col
        const col = pos;
        const row = line.linePos;
        if (col >= 0 && col < gridWidth && row >= 0 && row <= gridHeight) {
          if (row < gridHeight) {
            walls.push({ col, row, edge: 'top' });
          } else if (row > 0) {
            walls.push({ col, row: row - 1, edge: 'bottom' });
          }
        }
      }
    }
    
    return walls;
  };
  
  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    const edgeInfo = detectEdge(event.point);
    setHoveredEdge(edgeInfo);
    
    if (isDragging && dragLine && startWall) {
      // Get position along the line from mouse position (doesn't need to be on an edge)
      const currentPos = getPositionAlongLine(event.point, dragLine);
      // Generate all walls between start and current position (no gaps)
      const walls = generateWallsToPosition(startWall, currentPos, dragLine);
      setPlacedWalls(walls);
    }
  };
  
  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    // Only respond to left mouse button
    if (event.button !== 0) return;
    
    event.stopPropagation();
    const edgeInfo = detectEdge(event.point);
    if (edgeInfo) {
      setIsDragging(true);
      setStartWall(edgeInfo);
      setPlacedWalls([edgeInfo]);
      // Set the drag line based on initial wall
      setDragLine(getWallLine(edgeInfo.col, edgeInfo.row, edgeInfo.edge));
    }
  };
  
  const handlePointerUp = () => {
    if (isDragging && placedWalls.length > 0) {
      // Place all walls
      placedWalls.forEach(wall => {
        onWallClick(wall.col, wall.row, wall.edge, true);
      });
    }
    setIsDragging(false);
    setPlacedWalls([]);
    setDragLine(null);
    setStartWall(null);
  };
  
  return (
    <>
      {/* Hover preview */}
      {hoveredEdge && !isDragging && (
        <WallPreview
          col={hoveredEdge.col}
          row={hoveredEdge.row}
          edge={hoveredEdge.edge}
          gridWidth={gridWidth}
          gridHeight={gridHeight}
          color="#3b82f6"
          yOffset={yOffset}
        />
      )}
      
      {/* Drag preview - show all walls being placed */}
      {isDragging && placedWalls.map((wall, i) => (
        <WallPreview
          key={`preview-${i}`}
          col={wall.col}
          row={wall.row}
          edge={wall.edge}
          gridWidth={gridWidth}
          gridHeight={gridHeight}
          color={wallColor}
          yOffset={yOffset}
        />
      ))}
      
      {/* Invisible clickable plane for wall detection */}
      <mesh
        ref={planeRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, yOffset + 0.05, 0]}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => setHoveredEdge(null)}
      >
        <planeGeometry args={[gridWidth, gridHeight]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
};

export default WallPlacementGrid;
