"use client";

import React from "react";

export interface ArchitectureToolProps {
  isActive: boolean;
  onSelect: () => void;
  architectureType: string | null;
  objectRotation: number;
  onArchitectureTypeChange: (type: string) => void;
  onRotationChange: (rotation: number) => void;
}

// Available architecture types for placement
export const ARCHITECTURE_TYPES = [
  { id: 'wall', name: 'Wall', icon: '⬜', description: 'Simple grey wall panel' },
  { id: 'staircase', name: 'Staircase', icon: '🪜', description: 'Connects between floors' },
];

const ArchitectureTool: React.FC<ArchitectureToolProps> = ({
  isActive,
  onSelect,
  architectureType,
  objectRotation,
  onArchitectureTypeChange,
  onRotationChange,
}) => {
  const handleRotateLeft = () => {
    onRotationChange((objectRotation - 90 + 360) % 360);
  };

  const handleRotateRight = () => {
    onRotationChange((objectRotation + 90) % 360);
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Tool Button */}
      <button
        onClick={onSelect}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
          isActive
            ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
        }`}
        title="Architecture Tool - Place structural elements"
      >
        <span className="text-lg">🏛️</span>
        <span className="text-[11px] font-medium">Architecture</span>
      </button>

      {/* Architecture Type Selector - shown when active */}
      {isActive && (
        <div className="flex flex-col gap-2 p-2 bg-gray-800/60 rounded-lg border border-gray-700/50">
          <span className="text-[10px] text-gray-500 uppercase tracking-wide">Select Structure</span>
          
          <div className="grid grid-cols-3 gap-1">
            {ARCHITECTURE_TYPES.map((arch) => (
              <button
                key={arch.id}
                onClick={() => onArchitectureTypeChange(arch.id)}
                className={`flex flex-col items-center gap-1 p-2 rounded transition-all ${
                  architectureType === arch.id
                    ? "bg-blue-600/40 text-white ring-1 ring-blue-500"
                    : "bg-gray-700/40 text-gray-400 hover:bg-gray-700 hover:text-white"
                }`}
                title={arch.description}
              >
                <span className="text-lg">{arch.icon}</span>
                <span className="text-[9px]">{arch.name}</span>
              </button>
            ))}
          </div>

          {/* Rotation Controls */}
          {architectureType && (
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-700/50">
              <span className="text-[10px] text-gray-500">Rotation</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRotateLeft}
                  className="p-1 rounded bg-gray-700/60 text-gray-400 hover:bg-gray-600 hover:text-white transition-all"
                  title="Rotate Left (Q)"
                >
                  ↺
                </button>
                <span className="text-[10px] text-gray-400 min-w-[40px] text-center">
                  {objectRotation}°
                </span>
                <button
                  onClick={handleRotateRight}
                  className="p-1 rounded bg-gray-700/60 text-gray-400 hover:bg-gray-600 hover:text-white transition-all"
                  title="Rotate Right (E)"
                >
                  ↻
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ArchitectureTool;
