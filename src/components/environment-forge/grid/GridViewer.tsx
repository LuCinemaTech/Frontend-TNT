"use client";

import React, { useMemo } from "react";
import { PaintedCell, WallEdge, DoorEdge, Light, MapObject, SpawnPoint } from "@/types/battleMap";

export interface GridViewerProps {
  gridWidth: number;
  gridHeight: number;
  cellSize: number;
  feetPerCell: number;
  currentFloor: number;
  paintedCells: PaintedCell[];
  walls: WallEdge[];
  doors: DoorEdge[];
  lights: Light[];
  objects: MapObject[];
  playerSpawn: SpawnPoint | null;
  showGrid: boolean;
  onShowGridChange: (show: boolean) => void;
  showCoordinates: boolean;
  onShowCoordinatesChange: (show: boolean) => void;
}

const GridViewer: React.FC<GridViewerProps> = ({
  gridWidth,
  gridHeight,
  cellSize,
  feetPerCell,
  currentFloor,
  paintedCells,
  walls,
  doors,
  lights,
  objects,
  playerSpawn,
  showGrid,
  onShowGridChange,
  showCoordinates,
  onShowCoordinatesChange,
}) => {
  // Calculate statistics for current floor
  const stats = useMemo(() => {
    const floorCells = paintedCells.filter(c => (c.floor ?? 0) === currentFloor);
    const floorWalls = walls.filter(w => (w.floor ?? 0) === currentFloor);
    const floorDoors = doors.filter(d => (d.floor ?? 0) === currentFloor);
    const floorLights = lights.filter(l => (l.floor ?? 0) === currentFloor);
    const floorObjects = objects.filter(o => (o.floor ?? 0) === currentFloor);

    return {
      totalCells: gridWidth * gridHeight,
      paintedCells: floorCells.length,
      wallCount: floorWalls.length,
      doorCount: floorDoors.length,
      lightCount: floorLights.length,
      objectCount: floorObjects.length,
      coverage: ((floorCells.length / (gridWidth * gridHeight)) * 100).toFixed(1),
    };
  }, [gridWidth, gridHeight, paintedCells, walls, doors, lights, objects, currentFloor]);

  // Get floor label
  const getFloorLabel = (floor: number) => {
    if (floor === 0) return 'Ground Floor';
    if (floor > 0) return `Floor +${floor}`;
    return `Basement ${Math.abs(floor)}`;
  };

  return (
    <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-gray-300">Grid Info</span>
        <span className={`text-[10px] px-2 py-0.5 rounded ${
          currentFloor === 0 ? 'bg-cyan-600/30 text-cyan-400' :
          currentFloor > 0 ? 'bg-green-600/30 text-green-400' : 
          'bg-amber-600/30 text-amber-400'
        }`}>
          {getFloorLabel(currentFloor)}
        </span>
      </div>

      {/* Grid Dimensions */}
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        <div className="flex justify-between">
          <span className="text-gray-500">Size:</span>
          <span className="text-gray-300">{gridWidth} × {gridHeight}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Cell:</span>
          <span className="text-gray-300">{feetPerCell}ft</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Map:</span>
          <span className="text-gray-300">{gridWidth * feetPerCell}ft × {gridHeight * feetPerCell}ft</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Area:</span>
          <span className="text-gray-300">{(gridWidth * gridHeight * feetPerCell * feetPerCell).toLocaleString()} sq ft</span>
        </div>
      </div>

      {/* Floor Statistics */}
      <div className="border-t border-gray-700/50 pt-2">
        <span className="text-[10px] text-gray-500 uppercase tracking-wide">Floor Statistics</span>
        <div className="grid grid-cols-2 gap-2 mt-2 text-[10px]">
          <div className="flex justify-between">
            <span className="text-gray-500">🎨 Painted:</span>
            <span className="text-blue-400">{stats.paintedCells}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Coverage:</span>
            <span className="text-blue-400">{stats.coverage}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">🧱 Walls:</span>
            <span className="text-amber-400">{stats.wallCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">🚪 Doors:</span>
            <span className="text-orange-400">{stats.doorCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">🔥 Lights:</span>
            <span className="text-yellow-400">{stats.lightCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">🏗️ Objects:</span>
            <span className="text-purple-400">{stats.objectCount}</span>
          </div>
        </div>
      </div>

      {/* Spawn Point Status */}
      <div className="border-t border-gray-700/50 pt-2">
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-gray-500">📍 Spawn Point:</span>
          {playerSpawn ? (
            <span className="text-green-400">
              ({(playerSpawn.x * gridWidth).toFixed(0)}, {(playerSpawn.y * gridHeight).toFixed(0)})
            </span>
          ) : (
            <span className="text-gray-600">Not set</span>
          )}
        </div>
      </div>

      {/* Display Options */}
      <div className="border-t border-gray-700/50 pt-2 flex flex-col gap-2">
        <span className="text-[10px] text-gray-500 uppercase tracking-wide">Display Options</span>
        
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showGrid}
            onChange={(e) => onShowGridChange(e.target.checked)}
            className="w-3 h-3 rounded bg-gray-700 border-gray-600 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-gray-900"
          />
          <span className="text-[10px] text-gray-400">Show Grid Lines</span>
        </label>
        
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showCoordinates}
            onChange={(e) => onShowCoordinatesChange(e.target.checked)}
            className="w-3 h-3 rounded bg-gray-700 border-gray-600 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-gray-900"
          />
          <span className="text-[10px] text-gray-400">Show Coordinates</span>
        </label>
      </div>
    </div>
  );
};

export default GridViewer;
