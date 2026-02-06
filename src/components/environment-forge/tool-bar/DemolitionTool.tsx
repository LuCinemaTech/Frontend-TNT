"use client";

import React from "react";

export interface DemolitionToolProps {
  isActive: boolean;
  onSelect: () => void;
  onClearAll: () => void;
  onClearWalls: () => void;
  onClearDoors: () => void;
  onClearFloors: () => void;
  onClearLights: () => void;
  onClearObjects: () => void;
}

const DemolitionTool: React.FC<DemolitionToolProps> = ({
  isActive,
  onSelect,
  onClearAll,
  onClearWalls,
  onClearDoors,
  onClearFloors,
  onClearLights,
  onClearObjects,
}) => {
  const [showConfirmAll, setShowConfirmAll] = React.useState(false);

  const handleClearAll = () => {
    if (showConfirmAll) {
      onClearAll();
      setShowConfirmAll(false);
    } else {
      setShowConfirmAll(true);
      // Auto-hide confirmation after 3 seconds
      setTimeout(() => setShowConfirmAll(false), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Tool Button */}
      <button
        onClick={onSelect}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
          isActive
            ? "bg-red-600 text-white shadow-lg shadow-red-600/30"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
        }`}
        title="Demolition Tool - Erase and clear map elements"
      >
        <span className="text-lg">💥</span>
        <span className="text-[11px] font-medium">Demolish</span>
      </button>

      {/* Demolition Options - shown when active */}
      {isActive && (
        <div className="flex flex-col gap-3 p-2 bg-gray-800/60 rounded-lg border border-gray-700/50">
          <span className="text-[10px] text-gray-500 uppercase tracking-wide">Erase Mode</span>
          
          <p className="text-[9px] text-gray-400">
            Click on map elements to erase them individually
          </p>

          <div className="border-t border-gray-700/50 pt-3">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Quick Clear</span>
            
            <div className="grid grid-cols-2 gap-1 mt-2">
              <button
                onClick={onClearFloors}
                className="flex items-center gap-1 px-2 py-1.5 rounded bg-gray-700/60 text-gray-400 hover:bg-red-600/30 hover:text-red-400 transition-all text-[10px]"
                title="Clear all floor tiles"
              >
                <span>🎨</span>
                <span>Floors</span>
              </button>
              
              <button
                onClick={onClearWalls}
                className="flex items-center gap-1 px-2 py-1.5 rounded bg-gray-700/60 text-gray-400 hover:bg-red-600/30 hover:text-red-400 transition-all text-[10px]"
                title="Clear all walls"
              >
                <span>🧱</span>
                <span>Walls</span>
              </button>
              
              <button
                onClick={onClearDoors}
                className="flex items-center gap-1 px-2 py-1.5 rounded bg-gray-700/60 text-gray-400 hover:bg-red-600/30 hover:text-red-400 transition-all text-[10px]"
                title="Clear all doors"
              >
                <span>🚪</span>
                <span>Doors</span>
              </button>
              
              <button
                onClick={onClearLights}
                className="flex items-center gap-1 px-2 py-1.5 rounded bg-gray-700/60 text-gray-400 hover:bg-red-600/30 hover:text-red-400 transition-all text-[10px]"
                title="Clear all lights"
              >
                <span>🔥</span>
                <span>Lights</span>
              </button>
              
              <button
                onClick={onClearObjects}
                className="flex items-center gap-1 px-2 py-1.5 rounded bg-gray-700/60 text-gray-400 hover:bg-red-600/30 hover:text-red-400 transition-all text-[10px]"
                title="Clear all objects"
              >
                <span>🏗️</span>
                <span>Objects</span>
              </button>
            </div>
          </div>

          {/* Clear All with confirmation */}
          <div className="border-t border-gray-700/50 pt-3">
            <button
              onClick={handleClearAll}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded transition-all text-[11px] font-medium ${
                showConfirmAll
                  ? "bg-red-600 text-white animate-pulse"
                  : "bg-red-600/20 text-red-400 hover:bg-red-600/40"
              }`}
            >
              {showConfirmAll ? (
                <>⚠️ Click again to confirm</>
              ) : (
                <>🗑️ Clear Everything</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemolitionTool;
