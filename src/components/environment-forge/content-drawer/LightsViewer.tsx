"use client";

import React, { useMemo } from "react";
import { Light } from "@/types/battleMap";

export interface LightsViewerProps {
  lights: Light[];
  currentFloor: number;
  gridWidth: number;
  gridHeight: number;
  onSelectLight: (light: Light, index: number) => void;
  onDeleteLight: (index: number) => void;
  selectedLightIndex: number | null;
  lightsEnabled: boolean;
  onLightsEnabledChange: (enabled: boolean) => void;
}

// Light color display names
const getLightColorName = (color: string): string => {
  const colorMap: Record<string, string> = {
    '#FFAA00': 'Warm Torch',
    '#FF6600': 'Fire Orange',
    '#FFDD44': 'Bright Yellow',
    '#88CCFF': 'Cool Blue',
    '#44FF88': 'Eerie Green',
    '#FF44AA': 'Arcane Pink',
    '#AA44FF': 'Magic Purple',
    '#FFFFFF': 'Pure White',
  };
  return colorMap[color] || 'Custom';
};

const LightsViewer: React.FC<LightsViewerProps> = ({
  lights,
  currentFloor,
  gridWidth,
  gridHeight,
  onSelectLight,
  onDeleteLight,
  selectedLightIndex,
  lightsEnabled,
  onLightsEnabledChange,
}) => {
  // Filter lights for current floor
  const floorLights = useMemo(() => {
    return lights
      .map((light, index) => ({ light, index }))
      .filter(({ light }) => (light.floor ?? 0) === currentFloor);
  }, [lights, currentFloor]);

  // Group lights by color
  const lightsByColor = useMemo(() => {
    const groups: Record<string, { light: Light; index: number }[]> = {};
    floorLights.forEach(item => {
      const color = item.light.color || '#FFAA00';
      if (!groups[color]) {
        groups[color] = [];
      }
      groups[color].push(item);
    });
    return groups;
  }, [floorLights]);

  // Get grid position from normalized coordinates
  const getGridPosition = (x: number, y: number) => {
    const col = Math.round(x * gridWidth);
    const row = Math.round(y * gridHeight);
    return `(${col}, ${row})`;
  };

  // Calculate total light coverage
  const totalLightCoverage = useMemo(() => {
    if (floorLights.length === 0) return 0;
    const avgRadius = floorLights.reduce((sum, { light }) => sum + (light.radius || 3), 0) / floorLights.length;
    // Rough estimation of coverage
    const coveredArea = floorLights.length * Math.PI * avgRadius * avgRadius;
    const totalArea = gridWidth * gridHeight;
    return Math.min(100, (coveredArea / totalArea) * 100);
  }, [floorLights, gridWidth, gridHeight]);

  return (
    <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-gray-300">Lights</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-yellow-400">{floorLights.length} sources</span>
          <button
            onClick={() => onLightsEnabledChange(!lightsEnabled)}
            className={`px-2 py-0.5 rounded text-[9px] font-medium transition-all ${
              lightsEnabled
                ? "bg-yellow-600/30 text-yellow-400"
                : "bg-gray-700/60 text-gray-500"
            }`}
          >
            {lightsEnabled ? "☀️" : "🌙"}
          </button>
        </div>
      </div>

      {floorLights.length === 0 ? (
        <div className="text-center py-6">
          <span className="text-3xl opacity-30">🔥</span>
          <p className="text-[10px] text-gray-500 mt-2">No lights on this floor</p>
          <p className="text-[9px] text-gray-600">Use the Lights tool to place torches</p>
        </div>
      ) : (
        <>
          {/* Light Coverage Indicator */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-500">Estimated Coverage</span>
              <span className="text-yellow-400">{totalLightCoverage.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-yellow-500/60 transition-all duration-300"
                style={{ width: `${totalLightCoverage}%` }}
              />
            </div>
          </div>

          {/* Lights by Color */}
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            {Object.entries(lightsByColor).map(([color, colorLights]) => (
              <div key={color} className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-[10px]">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ 
                      backgroundColor: color,
                      boxShadow: `0 0 6px ${color}60`
                    }}
                  />
                  <span className="text-gray-300">{getLightColorName(color)}</span>
                  <span className="text-gray-600">({colorLights.length})</span>
                </div>
                
                <div className="flex flex-col gap-1 ml-5">
                  {colorLights.map(({ light, index }) => (
                    <div
                      key={index}
                      onClick={() => onSelectLight(light, index)}
                      className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer transition-all text-[10px] ${
                        selectedLightIndex === index
                          ? "bg-yellow-600/30 ring-1 ring-yellow-500"
                          : "bg-gray-700/40 hover:bg-gray-700/60"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">{getGridPosition(light.x, light.y)}</span>
                        <span className="text-gray-600">r:{light.radius || 3}</span>
                        {light.wallAttachment && (
                          <span className="text-gray-500 text-[9px]">🧱</span>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteLight(index);
                        }}
                        className="text-red-400/60 hover:text-red-400 transition-colors"
                        title="Delete light"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Light Stats */}
          <div className="border-t border-gray-700/50 pt-2 grid grid-cols-2 gap-2 text-[9px]">
            <div className="flex justify-between">
              <span className="text-gray-500">Total:</span>
              <span className="text-gray-400">{floorLights.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">On Walls:</span>
              <span className="text-gray-400">
                {floorLights.filter(({ light }) => light.wallAttachment).length}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LightsViewer;
