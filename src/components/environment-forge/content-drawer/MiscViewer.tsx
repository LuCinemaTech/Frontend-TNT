"use client";

import React from "react";
import { SpawnPoint } from "@/types/battleMap";

export interface MiscViewerProps {
  playerSpawn: SpawnPoint | null;
  gridWidth: number;
  gridHeight: number;
  currentFloor: number;
  isTestMode: boolean;
  onMoveSpawn: () => void;
  onClearSpawn: () => void;
  onEnterTestMode: () => void;
  onExitTestMode: () => void;
  mapName?: string;
  onMapNameChange?: (name: string) => void;
  mapDescription?: string;
  onMapDescriptionChange?: (description: string) => void;
}

const MiscViewer: React.FC<MiscViewerProps> = ({
  playerSpawn,
  gridWidth,
  gridHeight,
  currentFloor,
  isTestMode,
  onMoveSpawn,
  onClearSpawn,
  onEnterTestMode,
  onExitTestMode,
  mapName = "",
  onMapNameChange,
  mapDescription = "",
  onMapDescriptionChange,
}) => {
  // Get spawn position display
  const getSpawnPosition = () => {
    if (!playerSpawn) return null;
    const col = Math.round(playerSpawn.x * gridWidth);
    const row = Math.round(playerSpawn.y * gridHeight);
    return { col, row };
  };

  const spawnPos = getSpawnPosition();

  return (
    <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-gray-300">Map Settings</span>
        {isTestMode && (
          <span className="text-[10px] px-2 py-0.5 rounded bg-green-600/30 text-green-400">
            🎮 Testing
          </span>
        )}
      </div>

      {/* Map Info */}
      {(onMapNameChange || onMapDescriptionChange) && (
        <div className="flex flex-col gap-2">
          <span className="text-[10px] text-gray-500 uppercase tracking-wide">Map Info</span>
          
          {onMapNameChange && (
            <input
              type="text"
              value={mapName}
              onChange={(e) => onMapNameChange(e.target.value)}
              placeholder="Map Name"
              className="w-full px-2 py-1.5 rounded bg-gray-700/60 text-gray-200 text-[10px] placeholder-gray-500 border border-gray-600/50 focus:border-cyan-500/50 focus:outline-none"
            />
          )}
          
          {onMapDescriptionChange && (
            <textarea
              value={mapDescription}
              onChange={(e) => onMapDescriptionChange(e.target.value)}
              placeholder="Map description..."
              rows={2}
              className="w-full px-2 py-1.5 rounded bg-gray-700/60 text-gray-200 text-[10px] placeholder-gray-500 border border-gray-600/50 focus:border-cyan-500/50 focus:outline-none resize-none"
            />
          )}
        </div>
      )}

      {/* Spawn Point */}
      <div className="flex flex-col gap-2 border-t border-gray-700/50 pt-3">
        <span className="text-[10px] text-gray-500 uppercase tracking-wide">Player Spawn</span>
        
        {playerSpawn && spawnPos ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2 py-2 rounded bg-green-600/20 border border-green-600/30">
              <div className="flex items-center gap-2">
                <span className="text-lg">📍</span>
                <div>
                  <div className="text-[11px] text-green-400">
                    Position: ({spawnPos.col}, {spawnPos.row})
                  </div>
                  <div className="text-[9px] text-gray-500">
                    Floor: {currentFloor === 0 ? 'Ground' : currentFloor}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={onMoveSpawn}
                className="flex-1 px-2 py-1.5 rounded bg-gray-700/60 text-gray-400 hover:bg-gray-700 hover:text-white transition-all text-[10px]"
              >
                Move Spawn
              </button>
              <button
                onClick={onClearSpawn}
                className="px-2 py-1.5 rounded bg-red-600/20 text-red-400 hover:bg-red-600/30 transition-all text-[10px]"
              >
                Clear
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 rounded bg-gray-700/30 border border-dashed border-gray-600">
            <span className="text-2xl opacity-40">📍</span>
            <p className="text-[10px] text-gray-500 mt-2">No spawn point set</p>
            <button
              onClick={onMoveSpawn}
              className="mt-2 px-3 py-1.5 rounded bg-green-600/30 text-green-400 hover:bg-green-600/50 transition-all text-[10px]"
            >
              Set Spawn Point
            </button>
          </div>
        )}
      </div>

      {/* Test Mode */}
      <div className="flex flex-col gap-2 border-t border-gray-700/50 pt-3">
        <span className="text-[10px] text-gray-500 uppercase tracking-wide">Test Mode</span>
        
        {isTestMode ? (
          <div className="flex flex-col gap-2">
            <div className="p-2 rounded bg-green-600/20 border border-green-600/30">
              <p className="text-[10px] text-green-400 mb-2">
                🎮 Currently in test mode
              </p>
              <ul className="text-[9px] text-gray-400 space-y-1">
                <li>• WASD to move</li>
                <li>• Hold Shift to run</li>
                <li>• E to interact with doors</li>
                <li>• Press Escape to exit</li>
              </ul>
            </div>
            <button
              onClick={onExitTestMode}
              className="w-full px-3 py-2 rounded bg-red-600/30 text-red-400 hover:bg-red-600/50 transition-all text-[10px] font-medium"
            >
              Exit Test Mode
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-[9px] text-gray-500">
              Test your map by walking around as the player
            </p>
            <button
              onClick={onEnterTestMode}
              disabled={!playerSpawn}
              className={`w-full px-3 py-2 rounded transition-all text-[10px] font-medium ${
                playerSpawn
                  ? "bg-green-600/30 text-green-400 hover:bg-green-600/50"
                  : "bg-gray-700/40 text-gray-500 cursor-not-allowed"
              }`}
            >
              {playerSpawn ? "Enter Test Mode" : "Set Spawn First"}
            </button>
            {!playerSpawn && (
              <p className="text-[9px] text-amber-400">
                ⚠️ Set a spawn point to enable test mode
              </p>
            )}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="border-t border-gray-700/50 pt-2 text-[9px] text-gray-500">
        <div className="flex justify-between">
          <span>Map Size:</span>
          <span>{gridWidth} × {gridHeight} cells</span>
        </div>
        <div className="flex justify-between">
          <span>Current Floor:</span>
          <span>{currentFloor === 0 ? 'Ground' : currentFloor}</span>
        </div>
      </div>
    </div>
  );
};

export default MiscViewer;
