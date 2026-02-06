"use client";

import React from "react";
import { ColorPaletteItem, DEFAULT_COLOR_PALETTE } from "@/types/battleMap";

export interface LandscapeToolProps {
  isActive: boolean;
  onSelect: () => void;
  currentColor: string;
  onColorChange: (color: string) => void;
  colorPalette?: ColorPaletteItem[];
  wallColor: string;
  onWallColorChange: (color: string) => void;
  doorColor: string;
  onDoorColorChange: (color: string) => void;
  landscapeMode: "paint" | "wall" | "door";
  onLandscapeModeChange: (mode: "paint" | "wall" | "door") => void;
}

// Wall/Door color presets
const STRUCTURE_COLORS = [
  { color: '#8B4513', name: 'Wood Brown' },
  { color: '#5C4033', name: 'Dark Wood' },
  { color: '#D2691E', name: 'Chocolate' },
  { color: '#708090', name: 'Stone Gray' },
  { color: '#4A4A4A', name: 'Dark Stone' },
  { color: '#A0522D', name: 'Sienna' },
];

const LandscapeTool: React.FC<LandscapeToolProps> = ({
  isActive,
  onSelect,
  currentColor,
  onColorChange,
  colorPalette = DEFAULT_COLOR_PALETTE,
  wallColor,
  onWallColorChange,
  doorColor,
  onDoorColorChange,
  landscapeMode,
  onLandscapeModeChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      {/* Tool Button */}
      <button
        onClick={onSelect}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
          isActive
            ? "bg-green-600 text-white shadow-lg shadow-green-600/30"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
        }`}
        title="Landscape Tool - Paint terrain, place walls and doors"
      >
        <span className="text-lg">🏔️</span>
        <span className="text-[11px] font-medium">Landscape</span>
      </button>

      {/* Mode Selector and Options - shown when active */}
      {isActive && (
        <div className="flex flex-col gap-3 p-2 bg-gray-800/60 rounded-lg border border-gray-700/50">
          {/* Mode Tabs */}
          <div className="flex gap-1">
            <button
              onClick={() => onLandscapeModeChange("paint")}
              className={`flex-1 py-1.5 px-2 rounded text-[10px] font-medium transition-all ${
                landscapeMode === "paint"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700/60 text-gray-400 hover:text-white"
              }`}
            >
              🎨 Paint
            </button>
            <button
              onClick={() => onLandscapeModeChange("wall")}
              className={`flex-1 py-1.5 px-2 rounded text-[10px] font-medium transition-all ${
                landscapeMode === "wall"
                  ? "bg-amber-600 text-white"
                  : "bg-gray-700/60 text-gray-400 hover:text-white"
              }`}
            >
              🧱 Walls
            </button>
            <button
              onClick={() => onLandscapeModeChange("door")}
              className={`flex-1 py-1.5 px-2 rounded text-[10px] font-medium transition-all ${
                landscapeMode === "door"
                  ? "bg-orange-600 text-white"
                  : "bg-gray-700/60 text-gray-400 hover:text-white"
              }`}
            >
              🚪 Doors
            </button>
          </div>

          {/* Paint Mode Colors */}
          {landscapeMode === "paint" && (
            <div className="flex flex-col gap-2">
              <span className="text-[10px] text-gray-500 uppercase tracking-wide">Terrain Colors</span>
              <div className="flex flex-wrap gap-1">
                {colorPalette.map(({ color, name }) => (
                  <button
                    key={color}
                    className={`w-6 h-6 rounded transition-all ${
                      currentColor === color
                        ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-gray-900 scale-110"
                        : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => onColorChange(color)}
                    title={name}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Wall Mode Colors */}
          {landscapeMode === "wall" && (
            <div className="flex flex-col gap-2">
              <span className="text-[10px] text-gray-500 uppercase tracking-wide">Wall Material</span>
              <div className="flex flex-wrap gap-1">
                {STRUCTURE_COLORS.map(({ color, name }) => (
                  <button
                    key={color}
                    className={`w-6 h-6 rounded transition-all ${
                      wallColor === color
                        ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-gray-900 scale-110"
                        : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => onWallColorChange(color)}
                    title={name}
                  />
                ))}
              </div>
              <p className="text-[9px] text-gray-500 mt-1">
                Click & drag edges to place walls
              </p>
            </div>
          )}

          {/* Door Mode Colors */}
          {landscapeMode === "door" && (
            <div className="flex flex-col gap-2">
              <span className="text-[10px] text-gray-500 uppercase tracking-wide">Door Material</span>
              <div className="flex flex-wrap gap-1">
                {STRUCTURE_COLORS.map(({ color, name }) => (
                  <button
                    key={color}
                    className={`w-6 h-6 rounded transition-all ${
                      doorColor === color
                        ? "ring-2 ring-orange-400 ring-offset-1 ring-offset-gray-900 scale-110"
                        : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => onDoorColorChange(color)}
                    title={name}
                  />
                ))}
              </div>
              <p className="text-[9px] text-gray-500 mt-1">
                Click wall edges to add doors
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LandscapeTool;
