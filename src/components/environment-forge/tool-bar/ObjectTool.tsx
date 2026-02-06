"use client";

import React from "react";

export interface ObjectToolProps {
  isActive: boolean;
  onSelect: () => void;
  objectType: string | null;
  objectRotation: number;
  onObjectTypeChange: (type: string) => void;
  onRotationChange: (rotation: number) => void;
}

// Available object types for placement
export const OBJECT_TYPES = [
  { id: 'chest', name: 'Chest', icon: '📦', description: 'Loot container' },
  { id: 'barrel', name: 'Barrel', icon: '🛢️', description: 'Destructible prop' },
  { id: 'table', name: 'Table', icon: '🪑', description: 'Furniture piece' },
];

const ObjectTool: React.FC<ObjectToolProps> = ({
  isActive,
  onSelect,
  objectType,
  objectRotation,
  onObjectTypeChange,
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
            ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
        }`}
        title="Object Tool - Place 3D objects"
      >
        <span className="text-lg">🏗️</span>
        <span className="text-[11px] font-medium">Objects</span>
      </button>

      {/* Object Type Selector - shown when active */}
      {isActive && (
        <div className="flex flex-col gap-2 p-2 bg-gray-800/60 rounded-lg border border-gray-700/50">
          <span className="text-[10px] text-gray-500 uppercase tracking-wide">Select Object</span>
          
          <div className="grid grid-cols-3 gap-1">
            {OBJECT_TYPES.map((obj) => (
              <button
                key={obj.id}
                onClick={() => onObjectTypeChange(obj.id)}
                className={`flex flex-col items-center gap-1 p-2 rounded transition-all ${
                  objectType === obj.id
                    ? "bg-purple-600/40 text-white ring-1 ring-purple-500"
                    : "bg-gray-700/40 text-gray-400 hover:bg-gray-700 hover:text-white"
                }`}
                title={obj.description}
              >
                <span className="text-lg">{obj.icon}</span>
                <span className="text-[9px]">{obj.name}</span>
              </button>
            ))}
          </div>

          {/* Rotation Controls */}
          {objectType && (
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

export default ObjectTool;
