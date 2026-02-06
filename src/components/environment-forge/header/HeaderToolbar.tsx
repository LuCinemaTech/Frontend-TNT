"use client";

import React from "react";
import { EdgeDirection, DoorEdge, PaintedCell, WallEdge, LightPlacementMode } from "@/types/battleMap";
import { hasDoor, hasWall } from "@/utils/battleMapUtils";

interface HeaderToolbarProps {
  isTestMode: boolean;
  isRunning: boolean;
  toolMode: "paint" | "light" | "wall" | "door" | "spawn" | "object" | "select" | "erase";
  hoveredEdge: { col: number; row: number; edge: EdgeDirection } | null;
  hoveredCell: { column: number; row: number } | null;
  gridType: string;
  feetPerCell: number;
  selectedCell: PaintedCell | null;
  selectedWall: WallEdge | null;
  selectedDoor: DoorEdge | null;
  paintedCells: PaintedCell[];
  walls: WallEdge[];
  doors: DoorEdge[];
  gridWidth: number;
  gridHeight: number;
  lights: { x: number; y: number }[];
  lightPlacementMode?: LightPlacementMode;
  onLightPlacementModeChange?: (mode: LightPlacementMode) => void;
  currentFloor?: number;
}

// Visual scale bar component
const ScaleBar: React.FC<{ feetPerCell: number }> = ({ feetPerCell }) => {
  // Show a 10ft scale bar
  const scaleFeet = 10;
  const cellsForScale = scaleFeet / feetPerCell;
  const barWidth = cellsForScale * 16; // 16px per cell for visual representation
  
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex flex-col items-center">
        <div 
          className="h-1.5 bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-sm"
          style={{ width: `${barWidth}px` }}
        />
        <div className="flex justify-between w-full mt-0.5">
          <div className="w-px h-1.5 bg-cyan-400" />
          <div className="w-px h-1.5 bg-cyan-400" />
        </div>
      </div>
      <span className="text-cyan-400 text-[9px] font-medium">{scaleFeet}ft</span>
    </div>
  );
};

// Format floor display helper
const getFloorLabel = (floor: number) => {
  if (floor === 0) return 'Ground';
  if (floor > 0) return `+${floor}`;
  return `${floor}`;
};

const HeaderToolbar: React.FC<HeaderToolbarProps> = ({
  isTestMode,
  isRunning,
  toolMode,
  hoveredEdge,
  hoveredCell,
  gridType,
  feetPerCell,
  selectedCell,
  selectedWall,
  selectedDoor,
  paintedCells,
  walls,
  doors,
  gridWidth,
  gridHeight,
  lights,
  lightPlacementMode = 'grid',
  onLightPlacementModeChange,
  currentFloor = 0,
}) => {
  const hasSelection = selectedCell || selectedWall || selectedDoor;
  const totalMapFeet = Math.max(gridWidth, gridHeight) * feetPerCell;

  return (
    <div className="flex items-center justify-between px-4 py-2 text-[11px] border-t border-gray-700/50">
      <div className="text-gray-500 flex items-center gap-4">
        {isTestMode ? (
          <span className="text-green-400">
            🎮 Test Mode · WASD to {isRunning ? "run" : "walk"} · Hold Shift to run · Escape to exit
          </span>
        ) : hasSelection ? (
          <span className="text-amber-400">
            {selectedCell ? "🎨 Cell" : selectedWall ? "🧱 Wall" : "🚪 Door"} picked up · Left-click to place · Backspace/Delete to discard · Escape to cancel
          </span>
        ) : toolMode === "light" ? (
          <span className="text-yellow-400 flex items-center gap-2">
            🔥 Light Mode · Click to place torch
          </span>
        ) : toolMode === "door" && hoveredEdge ? (
          <span className="text-gray-400">
            Edge ({hoveredEdge.col}, {hoveredEdge.row}) {hoveredEdge.edge} · Left-click to {hasDoor(hoveredEdge.col, hoveredEdge.row, hoveredEdge.edge, doors) ? "remove" : "place"} door · Right-click to pick up
          </span>
        ) : toolMode === "wall" && hoveredEdge ? (
          <span className="text-gray-400">
            Edge ({hoveredEdge.col}, {hoveredEdge.row}) {hoveredEdge.edge} · Left-click to {hasWall(hoveredEdge.col, hoveredEdge.row, hoveredEdge.edge, walls) ? "remove" : "place"} · Right-click to pick up
          </span>
        ) : hoveredCell && gridType !== "none" ? (
          <span className="text-gray-400">
            ({hoveredCell.column}, {hoveredCell.row}) · {hoveredCell.column * feetPerCell}ft, {hoveredCell.row * feetPerCell}ft · Right-click to pick up
          </span>
        ) : toolMode === "door" ? (
          <span>Click edges to place doors (overlays walls) · Right-click to pick up</span>
        ) : toolMode === "wall" ? (
          <span>Click edges to place walls · Right-click to pick up</span>
        ) : (
          <span>Drag to pan · Click to paint · Right-click to pick up · Scroll to zoom</span>
        )}
      </div>
      
      <div className="text-gray-500 flex gap-3 items-center">
        {/* Light Placement Mode Toggle - Always visible when in light mode */}
        {toolMode === "light" && onLightPlacementModeChange && (
          <>
            <div className="flex items-center gap-1 bg-gray-800/60 rounded-md px-2 py-1">
              <button
                onClick={() => onLightPlacementModeChange('grid')}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                  lightPlacementMode === 'grid' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                📐 Grid
              </button>
              <button
                onClick={() => onLightPlacementModeChange('free')}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                  lightPlacementMode === 'free' 
                    ? 'bg-orange-600 text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                ✋ Free
              </button>
            </div>
            <span className="text-gray-600">|</span>
          </>
        )}
        
        {/* Visual Scale Bar */}
        <ScaleBar feetPerCell={feetPerCell} />
        
        {/* Floor Indicator */}
        <div className="flex items-center gap-1 bg-gray-800/60 rounded-md px-2 py-1">
          <span className="text-gray-400 text-[10px]">🏢</span>
          <span className={`text-[10px] font-medium ${
            currentFloor === 0 ? 'text-cyan-400' : 
            currentFloor > 0 ? 'text-green-400' : 'text-amber-400'
          }`}>
            {getFloorLabel(currentFloor)}
          </span>
          <span className="text-gray-500 text-[9px]">PgUp/Dn</span>
        </div>
        
        {/* Grid Scale Text */}
        <span className="text-cyan-400/80 font-medium text-[10px]">
          {gridWidth}×{gridHeight} · {totalMapFeet}ft
        </span>
        
        <span className="text-gray-600">|</span>
        
        {hasSelection && (
          <span className="text-amber-400">📦 Holding item</span>
        )}
        {paintedCells.length > 0 && (
          <span>{paintedCells.length} painted</span>
        )}
        {walls.length > 0 && (
          <span>{walls.length} walls</span>
        )}
        {doors.length > 0 && (
          <span>{doors.length} doors</span>
        )}
        {lights.length > 0 && (
          <span className="text-yellow-400">🔥 {lights.length} lights</span>
        )}
      </div>
    </div>
  );
};

export default HeaderToolbar;
