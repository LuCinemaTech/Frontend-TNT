"use client";

import React, { useMemo } from "react";
import { MapObject } from "@/types/battleMap";

export interface ObjectViewerProps {
  objects: MapObject[];
  currentFloor: number;
  gridWidth: number;
  gridHeight: number;
  onSelectObject: (object: MapObject) => void;
  onDeleteObject: (objectId: string) => void;
  selectedObjectId: string | null;
}

// Object type display info
const OBJECT_INFO: Record<string, { icon: string; name: string; color: string }> = {
  staircase: { icon: '🪜', name: 'Staircase', color: 'text-amber-400' },
  ladder_up: { icon: '🔼', name: 'Ladder Up', color: 'text-green-400' },
  ladder_down: { icon: '🔽', name: 'Ladder Down', color: 'text-red-400' },
  chest: { icon: '📦', name: 'Chest', color: 'text-yellow-400' },
  barrel: { icon: '🛢️', name: 'Barrel', color: 'text-orange-400' },
  table: { icon: '🪑', name: 'Table', color: 'text-purple-400' },
};

const ObjectViewer: React.FC<ObjectViewerProps> = ({
  objects,
  currentFloor,
  gridWidth,
  gridHeight,
  onSelectObject,
  onDeleteObject,
  selectedObjectId,
}) => {
  // Filter and group objects by type
  const floorObjects = useMemo(() => {
    return objects.filter(obj => (obj.floor ?? 0) === currentFloor);
  }, [objects, currentFloor]);

  const groupedObjects = useMemo(() => {
    const groups: Record<string, MapObject[]> = {};
    floorObjects.forEach(obj => {
      if (!groups[obj.type]) {
        groups[obj.type] = [];
      }
      groups[obj.type].push(obj);
    });
    return groups;
  }, [floorObjects]);

  // Get grid position from normalized coordinates
  const getGridPosition = (x: number, y: number) => {
    const col = Math.round(x * gridWidth);
    const row = Math.round(y * gridHeight);
    return `(${col}, ${row})`;
  };

  // Get rotation display
  const getRotationLabel = (rotation?: number) => {
    if (!rotation) return '';
    return `${rotation}°`;
  };

  if (floorObjects.length === 0) {
    return (
      <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-gray-300">Objects</span>
          <span className="text-[10px] text-gray-500">Floor {currentFloor}</span>
        </div>
        <div className="text-center py-6">
          <span className="text-3xl opacity-30">🏗️</span>
          <p className="text-[10px] text-gray-500 mt-2">No objects on this floor</p>
          <p className="text-[9px] text-gray-600">Use the Objects tool to place items</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-gray-300">Objects</span>
        <span className="text-[10px] text-purple-400">{floorObjects.length} items</span>
      </div>

      {/* Grouped Object Lists */}
      <div className="flex flex-col gap-3 max-h-64 overflow-y-auto">
        {Object.entries(groupedObjects).map(([type, typeObjects]) => {
          const info = OBJECT_INFO[type] || { icon: '❓', name: type, color: 'text-gray-400' };
          
          return (
            <div key={type} className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-[10px]">
                <span>{info.icon}</span>
                <span className={info.color}>{info.name}</span>
                <span className="text-gray-600">({typeObjects.length})</span>
              </div>
              
              <div className="flex flex-col gap-1 ml-4">
                {typeObjects.map((obj) => (
                  <div
                    key={obj.id}
                    onClick={() => onSelectObject(obj)}
                    className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer transition-all text-[10px] ${
                      selectedObjectId === obj.id
                        ? "bg-purple-600/30 ring-1 ring-purple-500"
                        : "bg-gray-700/40 hover:bg-gray-700/60"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">{getGridPosition(obj.x, obj.y)}</span>
                      {obj.rotation && (
                        <span className="text-gray-500">{getRotationLabel(obj.rotation)}</span>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteObject(obj.id);
                      }}
                      className="text-red-400/60 hover:text-red-400 transition-colors"
                      title="Delete object"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="border-t border-gray-700/50 pt-2 text-[9px] text-gray-500">
        Click an object to select it in the viewport
      </div>
    </div>
  );
};

export default ObjectViewer;
