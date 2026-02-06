'use client';

import React, { useState } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import Chest3D from './Chest3D';
import Staircase3D from './Staircase3D';
import SimpleWall3D from './SimpleWall3D';

interface ObjectPlacementPlaneProps {
  gridWidth: number;
  gridHeight: number;
  floorHeight: number;
  onObjectPlace: (x: number, y: number, type: string) => void;
  objectType: string;
  objectColor: string;
  objectRotation: number;
  yOffset?: number;
}

const ObjectPlacementPlane: React.FC<ObjectPlacementPlaneProps> = ({
  gridWidth,
  gridHeight,
  floorHeight,
  onObjectPlace,
  objectType,
  objectColor,
  objectRotation,
  yOffset = 0,
}) => {
  const [hoverPosition, setHoverPosition] = useState<{ x: number; z: number } | null>(null);
  const [hoverCell, setHoverCell] = useState<{ col: number; row: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragWalls, setDragWalls] = useState<{ col: number; row: number }[]>([]);
  const [dragStart, setDragStart] = useState<{ col: number; row: number } | null>(null);
  
  const pointToCell = (point: THREE.Vector3) => {
    const col = Math.floor(point.x + gridWidth / 2);
    const row = Math.floor(point.z + gridHeight / 2);
    return { col, row };
  };
  
  const isValidCell = (col: number, row: number) => {
    return col >= 0 && col < gridWidth && row >= 0 && row < gridHeight;
  };
  
  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    // For walls, detect which edge of a cell the mouse is closest to
    if (objectType === 'wall') {
      const gridX = event.point.x + gridWidth / 2;
      const gridZ = event.point.z + gridHeight / 2;
      
      // Get the cell we're in
      const cellCol = Math.floor(gridX);
      const cellRow = Math.floor(gridZ);
      
      // Get position within the cell (0-1)
      const localX = gridX - cellCol;
      const localZ = gridZ - cellRow;
      
      // Determine which edge is closest based on rotation
      const isVertical = objectRotation === 90 || objectRotation === 270;
      
      let col: number;
      let row: number;
      
      if (isVertical) {
        // For vertical walls, snap to left or right edge
        row = cellRow;
        if (localX < 0.5) {
          col = cellCol; // Left edge
        } else {
          col = cellCol + 1; // Right edge
        }
      } else {
        // For horizontal walls, snap to top or bottom edge
        col = cellCol;
        if (localZ < 0.5) {
          row = cellRow; // Top edge
        } else {
          row = cellRow + 1; // Bottom edge
        }
      }
      
      if (col >= 0 && col <= gridWidth && row >= 0 && row <= gridHeight) {
        setHoverCell({ col, row });
        setHoverPosition({ x: col - gridWidth / 2, z: row - gridHeight / 2 });
        
        // If dragging, generate walls along the line
        if (isDragging && dragStart) {
          const walls: { col: number; row: number }[] = [];
          
          if (isVertical) {
            // Dragging vertical walls - keep col constant, vary row
            const minRow = Math.min(dragStart.row, row);
            const maxRow = Math.max(dragStart.row, row);
            for (let r = minRow; r <= maxRow; r++) {
              walls.push({ col: dragStart.col, row: r });
            }
          } else {
            // Dragging horizontal walls - keep row constant, vary col
            const minCol = Math.min(dragStart.col, col);
            const maxCol = Math.max(dragStart.col, col);
            for (let c = minCol; c <= maxCol; c++) {
              walls.push({ col: c, row: dragStart.row });
            }
          }
          
          setDragWalls(walls);
        }
      } else {
        setHoverPosition(null);
        setHoverCell(null);
      }
    } else {
      // For objects, use cell-based positioning
      const cell = pointToCell(event.point);
      if (isValidCell(cell.col, cell.row)) {
        setHoverCell(cell);
        // Center of the cell in world coordinates
        const worldX = cell.col - gridWidth / 2 + 0.5;
        const worldZ = cell.row - gridHeight / 2 + 0.5;
        setHoverPosition({ x: worldX, z: worldZ });
      } else {
        setHoverPosition(null);
        setHoverCell(null);
      }
    }
  };
  
  const handlePointerLeave = () => {
    setHoverPosition(null);
    setHoverCell(null);
  };
  
  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0) return;
    
    // For walls, start dragging
    if (objectType === 'wall' && hoverCell) {
      event.stopPropagation();
      setIsDragging(true);
      setDragStart(hoverCell);
      setDragWalls([hoverCell]);
    }
  };
  
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    
    // For walls, handle at pointer up instead
    if (objectType === 'wall') return;
    
    if (hoverCell && isValidCell(hoverCell.col, hoverCell.row)) {
      // For objects, center in the cell
      const normalizedX = (hoverCell.col + 0.5) / gridWidth;
      const normalizedY = (hoverCell.row + 0.5) / gridHeight;
      onObjectPlace(normalizedX, normalizedY, objectType);
    }
  };
  
  const handlePointerUp = () => {
    // For walls, place all dragged walls
    if (objectType === 'wall' && isDragging && dragWalls.length > 0) {
      dragWalls.forEach(wall => {
        const normalizedX = wall.col / gridWidth;
        const normalizedY = wall.row / gridHeight;
        onObjectPlace(normalizedX, normalizedY, objectType);
      });
    }
    
    setIsDragging(false);
    setDragWalls([]);
    setDragStart(null);
  };
  
  // Get preview dimensions based on object type
  const getPreviewDimensions = () => {
    switch (objectType) {
      case 'ladder_up':
      case 'ladder_down':
      case 'chest':
        return { width: 1, depth: 1 };
      default:
        return { width: 1, depth: 1 };
    }
  };
  
  // Adjust hover position based on object size to center it properly
  const getAdjustedPosition = () => {
    if (!hoverPosition) return null;
    return hoverPosition;
  };
  
  const adjustedPos = getAdjustedPosition();

  return (
    <group>
      {/* Invisible clickable plane */}
      <mesh
        position={[0, yOffset + 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onClick={handleClick}
      >
        <planeGeometry args={[gridWidth, gridHeight]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      
      {/* Ghost preview for chest */}
      {hoverCell && objectType === 'chest' && (
        <mesh position={[
          hoverCell.col - gridWidth / 2 + 0.5,
          yOffset + 0.275,
          hoverCell.row - gridHeight / 2 + 0.5
        ]}>
          <boxGeometry args={[0.8, 0.55, 0.6]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.4} />
        </mesh>
      )}
      
      {/* Ghost preview for staircase */}
      {hoverCell && objectType === 'staircase' && (
        <mesh position={[
          hoverCell.col - gridWidth / 2 + 0.5,
          yOffset + 1,
          hoverCell.row - gridHeight / 2 + 0.5
        ]}>
          <boxGeometry args={[1.0, 2.0, 1.0]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.4} />
        </mesh>
      )}
      
      {/* Ghost preview for simple wall */}
      {hoverCell && objectType === 'wall' && !isDragging && (() => {
        const isVertical = objectRotation === 90 || objectRotation === 270;
        const thickness = 0.2;
        const wallLength = 1.0;
        const wallHeight = 2.0;
        
        return (
          <mesh position={[
            hoverCell.col - gridWidth / 2 + (isVertical ? 0 : wallLength / 2),
            yOffset + wallHeight / 2,
            hoverCell.row - gridHeight / 2 + (isVertical ? wallLength / 2 : 0)
          ]}>
            <boxGeometry args={[
              isVertical ? thickness : wallLength,
              wallHeight,
              isVertical ? wallLength : thickness
            ]} />
            <meshBasicMaterial color="#3b82f6" transparent opacity={0.4} />
          </mesh>
        );
      })()}
      
      {/* Drag preview for walls */}
      {isDragging && objectType === 'wall' && dragWalls.map((wall, i) => {
        const isVertical = objectRotation === 90 || objectRotation === 270;
        const thickness = 0.2;
        const wallLength = 1.0;
        const wallHeight = 2.0;
        
        return (
          <mesh 
            key={`drag-wall-${i}`}
            position={[
              wall.col - gridWidth / 2 + (isVertical ? 0 : wallLength / 2),
              yOffset + wallHeight / 2,
              wall.row - gridHeight / 2 + (isVertical ? wallLength / 2 : 0)
            ]}
          >
            <boxGeometry args={[
              isVertical ? thickness : wallLength,
              wallHeight,
              isVertical ? wallLength : thickness
            ]} />
            <meshBasicMaterial color="#3b82f6" transparent opacity={0.4} />
          </mesh>
        );
      })}
      
      {/* Simple box preview for other objects */}
      {adjustedPos && objectType !== 'chest' && objectType !== 'staircase' && objectType !== 'wall' && (
        <mesh position={[adjustedPos.x, yOffset + 0.1, adjustedPos.z]}>
          <boxGeometry args={[0.8, 0.2, 0.8]} />
          <meshBasicMaterial color={objectColor} transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
};

export default ObjectPlacementPlane;
