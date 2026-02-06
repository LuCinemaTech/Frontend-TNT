"use client";

import React from "react";
import { LightPlacementMode } from "@/types/battleMap";

export interface LightToolProps {
  isActive: boolean;
  onSelect: () => void;
  lightColor: string;
  onLightColorChange: (color: string) => void;
  lightRadius: number;
  onLightRadiusChange: (radius: number) => void;
  lightPlacementMode: LightPlacementMode;
  onLightPlacementModeChange: (mode: LightPlacementMode) => void;
  lightsEnabled: boolean;
  onLightsEnabledChange: (enabled: boolean) => void;
}

// Light color presets
const LIGHT_COLORS = [
  { color: '#FFAA00', name: 'Warm Torch' },
  { color: '#FF6600', name: 'Fire Orange' },
  { color: '#FFDD44', name: 'Bright Yellow' },
  { color: '#88CCFF', name: 'Cool Blue' },
  { color: '#44FF88', name: 'Eerie Green' },
  { color: '#FF44AA', name: 'Arcane Pink' },
  { color: '#AA44FF', name: 'Magic Purple' },
  { color: '#FFFFFF', name: 'Pure White' },
];

// Light radius presets (in cells)
const LIGHT_RADII = [
  { value: 2, name: 'Small (2 cells)' },
  { value: 3, name: 'Medium (3 cells)' },
  { value: 5, name: 'Large (5 cells)' },
  { value: 8, name: 'Bright (8 cells)' },
  { value: 12, name: 'Beacon (12 cells)' },
];

const LightTool: React.FC<LightToolProps> = ({
  isActive,
  onSelect,
  lightColor,
  onLightColorChange,
  lightRadius,
  onLightRadiusChange,
  lightPlacementMode,
  onLightPlacementModeChange,
  lightsEnabled,
  onLightsEnabledChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      {/* Tool Button */}
      <button
        onClick={onSelect}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
          isActive
            ? "bg-yellow-600 text-white shadow-lg shadow-yellow-600/30"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
        }`}
        title="Light Tool - Place torches and light sources"
      >
        <span className="text-lg">🔥</span>
        <span className="text-[11px] font-medium">Lights</span>
      </button>

      {/* Light Options - shown when active */}
      {isActive && (
        <div className="flex flex-col gap-3 p-2 bg-gray-800/60 rounded-lg border border-gray-700/50">
          {/* Global Light Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Scene Lighting</span>
            <button
              onClick={() => onLightsEnabledChange(!lightsEnabled)}
              className={`px-2 py-1 rounded text-[10px] font-medium transition-all ${
                lightsEnabled
                  ? "bg-yellow-600/40 text-yellow-400"
                  : "bg-gray-700/60 text-gray-500"
              }`}
            >
              {lightsEnabled ? "☀️ On" : "🌙 Off"}
            </button>
          </div>

          {/* Placement Mode */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Placement Mode</span>
            <div className="flex gap-1">
              <button
                onClick={() => onLightPlacementModeChange('grid')}
                className={`flex-1 py-1.5 px-2 rounded text-[10px] font-medium transition-all ${
                  lightPlacementMode === 'grid'
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700/60 text-gray-400 hover:text-white"
                }`}
              >
                📐 Grid Snap
              </button>
              <button
                onClick={() => onLightPlacementModeChange('free')}
                className={`flex-1 py-1.5 px-2 rounded text-[10px] font-medium transition-all ${
                  lightPlacementMode === 'free'
                    ? "bg-orange-600 text-white"
                    : "bg-gray-700/60 text-gray-400 hover:text-white"
                }`}
              >
                ✋ Free Place
              </button>
            </div>
          </div>

          {/* Light Color */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Light Color</span>
            <div className="flex flex-wrap gap-1">
              {LIGHT_COLORS.map(({ color, name }) => (
                <button
                  key={color}
                  className={`w-6 h-6 rounded-full transition-all ${
                    lightColor === color
                      ? "ring-2 ring-white ring-offset-1 ring-offset-gray-900 scale-110"
                      : "hover:scale-110"
                  }`}
                  style={{ 
                    backgroundColor: color,
                    boxShadow: `0 0 8px ${color}40`
                  }}
                  onClick={() => onLightColorChange(color)}
                  title={name}
                />
              ))}
            </div>
          </div>

          {/* Light Radius */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Light Radius</span>
            <div className="flex flex-wrap gap-1">
              {LIGHT_RADII.map(({ value, name }) => (
                <button
                  key={value}
                  onClick={() => onLightRadiusChange(value)}
                  className={`px-2 py-1 rounded text-[10px] font-medium transition-all ${
                    lightRadius === value
                      ? "bg-yellow-600/40 text-yellow-400 ring-1 ring-yellow-500"
                      : "bg-gray-700/60 text-gray-400 hover:text-white"
                  }`}
                  title={name}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[9px] text-gray-500 mt-1">
            Click on floor or walls to place torches
          </p>
        </div>
      )}
    </div>
  );
};

export default LightTool;
