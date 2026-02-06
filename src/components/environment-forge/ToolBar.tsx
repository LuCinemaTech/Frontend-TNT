"use client";

import React from "react";
import { ColorPaletteItem, DEFAULT_COLOR_PALETTE } from "@/types/battleMap";

interface ToolBarProps {
  currentColor: string;
  onColorChange: (color: string) => void;
  onResetView: () => void;
  colorPalette?: ColorPaletteItem[];
}

const ToolBar: React.FC<ToolBarProps> = ({
  currentColor,
  onColorChange,
  onResetView,
  colorPalette = DEFAULT_COLOR_PALETTE,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-gray-700/50">
      {/* Terrain Colors */}
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Paint</span>
        <div className="flex gap-1">
          {colorPalette.map(({ color, name }) => (
            <button
              key={color}
              className={`w-5 h-5 rounded transition-all ${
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

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          className="px-2 py-1 text-[11px] bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded transition-colors"
          onClick={onResetView}
        >
          Reset View
        </button>
      </div>
    </div>
  );
};

export default ToolBar;
