"use client";

import React, { useMemo } from "react";
import { PaintedCell, WallEdge, DoorEdge } from "@/types/battleMap";

export interface LandscapeViewerProps {
  paintedCells: PaintedCell[];
  walls: WallEdge[];
  doors: DoorEdge[];
  currentFloor: number;
  gridWidth: number;
  gridHeight: number;
  onSelectCell: (cell: PaintedCell) => void;
  onDeleteCell: (cellIndex: number) => void;
  onSelectWall: (wall: WallEdge) => void;
  onDeleteWall: (col: number, row: number, edge: string) => void;
  onSelectDoor: (door: DoorEdge) => void;
  onDeleteDoor: (col: number, row: number, edge: string) => void;
}

// Color to name mapping
const getColorName = (color: string): string => {
  const colorMap: Record<string, string> = {
    '#4a4a4a': 'Stone Gray',
    '#8B4513': 'Wood Brown',
    '#228B22': 'Grass Green',
    '#C2B280': 'Sand',
    '#87CEEB': 'Water Blue',
    '#2F4F4F': 'Dark Slate',
    '#CD853F': 'Peru',
    '#708090': 'Slate Gray',
  };
  return colorMap[color] || color;
};

const LandscapeViewer: React.FC<LandscapeViewerProps> = ({
  paintedCells,
  walls,
  doors,
  currentFloor,
  gridWidth,
  gridHeight,
  onSelectCell,
  onDeleteCell,
  onSelectWall,
  onDeleteWall,
  onSelectDoor,
  onDeleteDoor,
}) => {
  // Filter items for current floor
  const floorCells = useMemo(() => {
    return paintedCells.filter(c => (c.floor ?? 0) === currentFloor);
  }, [paintedCells, currentFloor]);

  const floorWalls = useMemo(() => {
    return walls.filter(w => (w.floor ?? 0) === currentFloor);
  }, [walls, currentFloor]);

  const floorDoors = useMemo(() => {
    return doors.filter(d => (d.floor ?? 0) === currentFloor);
  }, [doors, currentFloor]);

  // Group cells by color
  const cellsByColor = useMemo(() => {
    const groups: Record<string, PaintedCell[]> = {};
    floorCells.forEach(cell => {
      const color = cell.color || '#4a4a4a';
      if (!groups[color]) {
        groups[color] = [];
      }
      groups[color].push(cell);
    });
    return groups;
  }, [floorCells]);

  // Get grid position from normalized coordinates
  const getGridPosition = (x: number, y: number) => {
    const col = Math.round(x * gridWidth);
    const row = Math.round(y * gridHeight);
    return `(${col}, ${row})`;
  };

  const totalItems = floorCells.length + floorWalls.length + floorDoors.length;

  if (totalItems === 0) {
    return (
      <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-gray-300">Landscape</span>
          <span className="text-[10px] text-gray-500">Floor {currentFloor}</span>
        </div>
        <div className="text-center py-6">
          <span className="text-3xl opacity-30">🏔️</span>
          <p className="text-[10px] text-gray-500 mt-2">No terrain on this floor</p>
          <p className="text-[9px] text-gray-600">Use the Landscape tool to paint and build</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-gray-300">Landscape</span>
        <span className="text-[10px] text-green-400">{totalItems} items</span>
      </div>

      <div className="flex flex-col gap-3 max-h-64 overflow-y-auto">
        {/* Painted Cells Summary */}
        {floorCells.length > 0 && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-[10px]">
              <span>🎨</span>
              <span className="text-blue-400">Painted Tiles</span>
              <span className="text-gray-600">({floorCells.length})</span>
            </div>
            
            <div className="flex flex-col gap-1 ml-4">
              {Object.entries(cellsByColor).map(([color, cells]) => (
                <div
                  key={color}
                  className="flex items-center gap-2 px-2 py-1 rounded bg-gray-700/40 text-[10px]"
                >
                  <div
                    className="w-4 h-4 rounded border border-gray-600"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-gray-300">{getColorName(color)}</span>
                  <span className="text-gray-500 ml-auto">{cells.length}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Walls Summary */}
        {floorWalls.length > 0 && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-[10px]">
              <span>🧱</span>
              <span className="text-amber-400">Walls</span>
              <span className="text-gray-600">({floorWalls.length})</span>
            </div>
            
            <div className="flex flex-col gap-1 ml-4 max-h-32 overflow-y-auto">
              {floorWalls.slice(0, 10).map((wall, index) => (
                <div
                  key={`wall-${wall.col}-${wall.row}-${wall.edge}`}
                  onClick={() => onSelectWall(wall)}
                  className="flex items-center justify-between px-2 py-1 rounded cursor-pointer bg-gray-700/40 hover:bg-gray-700/60 transition-all text-[10px]"
                >
                  <span className="text-gray-400">
                    ({wall.col}, {wall.row}) {wall.edge}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteWall(wall.col, wall.row, wall.edge);
                    }}
                    className="text-red-400/60 hover:text-red-400 transition-colors"
                    title="Delete wall"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {floorWalls.length > 10 && (
                <span className="text-[9px] text-gray-500 px-2">
                  +{floorWalls.length - 10} more walls
                </span>
              )}
            </div>
          </div>
        )}

        {/* Doors Summary */}
        {floorDoors.length > 0 && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-[10px]">
              <span>🚪</span>
              <span className="text-orange-400">Doors</span>
              <span className="text-gray-600">({floorDoors.length})</span>
            </div>
            
            <div className="flex flex-col gap-1 ml-4">
              {floorDoors.map((door) => (
                <div
                  key={`door-${door.col}-${door.row}-${door.edge}`}
                  onClick={() => onSelectDoor(door)}
                  className="flex items-center justify-between px-2 py-1 rounded cursor-pointer bg-gray-700/40 hover:bg-gray-700/60 transition-all text-[10px]"
                >
                  <span className="text-gray-400">
                    ({door.col}, {door.row}) {door.edge}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteDoor(door.col, door.row, door.edge);
                    }}
                    className="text-red-400/60 hover:text-red-400 transition-colors"
                    title="Delete door"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Coverage Stats */}
      <div className="border-t border-gray-700/50 pt-2 text-[9px] text-gray-500">
        Coverage: {((floorCells.length / (gridWidth * gridHeight)) * 100).toFixed(1)}%
      </div>
    </div>
  );
};

export default LandscapeViewer;
