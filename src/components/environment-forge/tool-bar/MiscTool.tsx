"use client";

import React from "react";

export interface MiscToolProps {
  isActive: boolean;
  onSelect: () => void;
  onSetSpawn: () => void;
  onTestMode: () => void;
  isTestMode: boolean;
  hasSpawn: boolean;
  currentFloor: number;
  onFloorChange: (floor: number) => void;
  onResetView: () => void;
  onSave: () => void;
  onLoad?: () => void;
}

const MiscTool: React.FC<MiscToolProps> = ({
  isActive,
  onSelect,
  onSetSpawn,
  onTestMode,
  isTestMode,
  hasSpawn,
  currentFloor,
  onFloorChange,
  onResetView,
  onSave,
  onLoad,
}) => {
  // Get floor label
  const getFloorLabel = (floor: number) => {
    if (floor === 0) return 'Ground';
    if (floor > 0) return `Floor +${floor}`;
    return `Floor ${floor}`;
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Tool Button */}
      <button
        onClick={onSelect}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
          isActive
            ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/30"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
        }`}
        title="Miscellaneous Tools - Spawn, test mode, floors"
      >
        <span className="text-lg">⚙️</span>
        <span className="text-[11px] font-medium">Misc</span>
      </button>

      {/* Misc Options - shown when active */}
      {isActive && (
        <div className="flex flex-col gap-3 p-2 bg-gray-800/60 rounded-lg border border-gray-700/50">
          {/* Spawn Point */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Player Spawn</span>
            <button
              onClick={onSetSpawn}
              className={`flex items-center gap-2 px-3 py-2 rounded transition-all text-[10px] font-medium ${
                hasSpawn
                  ? "bg-green-600/30 text-green-400 hover:bg-green-600/50"
                  : "bg-gray-700/60 text-gray-400 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <span>📍</span>
              <span>{hasSpawn ? "Move Spawn Point" : "Set Spawn Point"}</span>
            </button>
            <p className="text-[9px] text-gray-500">
              Click on map to place spawn
            </p>
          </div>

          {/* Floor Navigation */}
          <div className="flex flex-col gap-1.5 border-t border-gray-700/50 pt-3">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Floor Level</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onFloorChange(Math.max(-2, currentFloor - 1))}
                disabled={currentFloor <= -2}
                className="px-2 py-1 rounded bg-gray-700/60 text-gray-400 hover:bg-gray-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                ▼
              </button>
              <span className={`flex-1 text-center py-1 px-2 rounded text-[11px] font-medium ${
                currentFloor === 0 ? 'bg-cyan-600/30 text-cyan-400' :
                currentFloor > 0 ? 'bg-green-600/30 text-green-400' : 
                'bg-amber-600/30 text-amber-400'
              }`}>
                {getFloorLabel(currentFloor)}
              </span>
              <button
                onClick={() => onFloorChange(Math.min(2, currentFloor + 1))}
                disabled={currentFloor >= 2}
                className="px-2 py-1 rounded bg-gray-700/60 text-gray-400 hover:bg-gray-600 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                ▲
              </button>
            </div>
            <p className="text-[9px] text-gray-500">
              Use PgUp/PgDn for quick navigation
            </p>
          </div>

          {/* Test Mode */}
          <div className="flex flex-col gap-1.5 border-t border-gray-700/50 pt-3">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Test Mode</span>
            <button
              onClick={onTestMode}
              disabled={!hasSpawn}
              className={`flex items-center gap-2 px-3 py-2 rounded transition-all text-[10px] font-medium ${
                isTestMode
                  ? "bg-green-600 text-white"
                  : hasSpawn
                    ? "bg-green-600/30 text-green-400 hover:bg-green-600/50"
                    : "bg-gray-700/40 text-gray-500 cursor-not-allowed"
              }`}
            >
              <span>🎮</span>
              <span>{isTestMode ? "Exit Test Mode" : "Enter Test Mode"}</span>
            </button>
            {!hasSpawn && (
              <p className="text-[9px] text-amber-400">
                Set a spawn point first
              </p>
            )}
          </div>

          {/* View Controls */}
          <div className="flex flex-col gap-1.5 border-t border-gray-700/50 pt-3">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">View</span>
            <button
              onClick={onResetView}
              className="flex items-center gap-2 px-3 py-2 rounded bg-gray-700/60 text-gray-400 hover:bg-gray-700 hover:text-white transition-all text-[10px] font-medium"
            >
              <span>🔄</span>
              <span>Reset Camera</span>
            </button>
          </div>

          {/* Save/Load */}
          <div className="flex gap-2 border-t border-gray-700/50 pt-3">
            <button
              onClick={onSave}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded bg-blue-600/30 text-blue-400 hover:bg-blue-600/50 transition-all text-[10px] font-medium"
            >
              <span>💾</span>
              <span>Save</span>
            </button>
            {onLoad && (
              <button
                onClick={onLoad}
                className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded bg-gray-700/60 text-gray-400 hover:bg-gray-700 hover:text-white transition-all text-[10px] font-medium"
              >
                <span>📂</span>
                <span>Load</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MiscTool;
