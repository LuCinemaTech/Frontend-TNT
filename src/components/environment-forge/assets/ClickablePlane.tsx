'use client';

import React, { useState, useEffect } from 'react';
import { useThree, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ClickablePlaneProps, SelectionPreviewProps } from './types';

// Selection preview component
export const SelectionPreview: React.FC<SelectionPreviewProps> = ({ 
  startCell, 
  endCell, 
  gridWidth, 
  gridHeight, 
  yOffset = 0 
}) => {
  const minCol = Math.min(startCell.col, endCell.col);
  const maxCol = Math.max(startCell.col, endCell.col);
  const minRow = Math.min(startCell.row, endCell.row);
  const maxRow = Math.max(startCell.row, endCell.row);
  
  const width = maxCol - minCol + 1;
  const depth = maxRow - minRow + 1;
  
  // Calculate center position in world coords
  const centerX = minCol + width / 2 - gridWidth / 2;
  const centerZ = minRow + depth / 2 - gridHeight / 2;
  
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[centerX, yOffset + 0.06, centerZ]}
    >
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial color="#4a90d9" transparent opacity={0.4} depthTest={false} />
    </mesh>
  );
};

const ClickablePlane: React.FC<ClickablePlaneProps> = ({ 
  gridWidth, 
  gridHeight, 
  onCellClick, 
  yOffset = 0 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [startCell, setStartCell] = useState<{ col: number; row: number } | null>(null);
  const [currentCell, setCurrentCell] = useState<{ col: number; row: number } | null>(null);
  const { gl } = useThree();
  
  const pointToCell = (point: THREE.Vector3) => {
    const col = Math.floor(point.x + gridWidth / 2);
    const row = Math.floor(point.z + gridHeight / 2);
    return { col, row };
  };
  
  const isValidCell = (col: number, row: number) => {
    return col >= 0 && col < gridWidth && row >= 0 && row < gridHeight;
  };
  
  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    // Only respond to left mouse button
    if (event.button !== 0) return;
    
    event.stopPropagation();
    const cell = pointToCell(event.point);
    if (isValidCell(cell.col, cell.row)) {
      setIsDragging(true);
      setStartCell(cell);
      setCurrentCell(cell);
      // Capture pointer for drag outside canvas
      (event.target as HTMLElement)?.setPointerCapture?.(event.pointerId);
    }
  };
  
  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (isDragging && startCell) {
      event.stopPropagation();
      const cell = pointToCell(event.point);
      // Clamp to grid bounds
      const clampedCol = Math.max(0, Math.min(gridWidth - 1, cell.col));
      const clampedRow = Math.max(0, Math.min(gridHeight - 1, cell.row));
      setCurrentCell({ col: clampedCol, row: clampedRow });
    }
  };
  
  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    if (isDragging && startCell && currentCell) {
      event.stopPropagation();
      
      // Paint all cells in the selection rectangle
      const minCol = Math.min(startCell.col, currentCell.col);
      const maxCol = Math.max(startCell.col, currentCell.col);
      const minRow = Math.min(startCell.row, currentCell.row);
      const maxRow = Math.max(startCell.row, currentCell.row);
      
      for (let col = minCol; col <= maxCol; col++) {
        for (let row = minRow; row <= maxRow; row++) {
          onCellClick(col, row);
        }
      }
      
      // Release pointer capture
      (event.target as HTMLElement)?.releasePointerCapture?.(event.pointerId);
    }
    
    setIsDragging(false);
    setStartCell(null);
    setCurrentCell(null);
  };
  
  // Handle pointer leaving the canvas
  useEffect(() => {
    const canvas = gl.domElement;
    
    const handlePointerLeave = () => {
      if (isDragging) {
        // Keep the selection active, don't cancel
      }
    };
    
    canvas.addEventListener('pointerleave', handlePointerLeave);
    return () => canvas.removeEventListener('pointerleave', handlePointerLeave);
  }, [gl, isDragging]);

  return (
    <>
      {/* Selection preview */}
      {isDragging && startCell && currentCell && (
        <SelectionPreview
          startCell={startCell}
          endCell={currentCell}
          gridWidth={gridWidth}
          gridHeight={gridHeight}
          yOffset={yOffset}
        />
      )}
      
      {/* Invisible clickable plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, yOffset + 0.01, 0]}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <planeGeometry args={[gridWidth, gridHeight]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
};

export default ClickablePlane;
