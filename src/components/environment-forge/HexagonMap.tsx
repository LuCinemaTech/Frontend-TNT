"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";

type GridType = "none" | "squares" | "hexagons" | "octagons";

interface Light {
  column: number;
  row: number;
  radius: number;
  color: string;
}

interface BattleMapProps {
  gridWidth: number;
  gridHeight: number;
  feetPerCell?: number;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
  gridType?: GridType;
  onGridTypeChange?: (type: GridType) => void;
  paintColor?: string;
  lightsEnabled?: boolean;
  onLightsEnabledChange?: (enabled: boolean) => void;
  toolMode?: "paint" | "light";
  lightRadius?: number;
  lightColor?: string;
  backgroundMap?: string | null;
}

interface CellCoordinates {
  column: number;
  row: number;
}

interface SelectedCell extends CellCoordinates {
  color: string;
}

const BattleMap: React.FC<BattleMapProps> = ({
  gridWidth,
  gridHeight,
  feetPerCell = 5,
  zoom = 1,
  onZoomChange,
  gridType = "hexagons",
  onGridTypeChange,
  paintColor,
  lightsEnabled = true,
  onLightsEnabledChange,
  toolMode = "paint",
  lightRadius = 3,
  lightColor = "#FFAA00",
  backgroundMap = null,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedCells, setSelectedCells] = useState<SelectedCell[]>([]);
  const [lights, setLights] = useState<Light[]>([]);
  const [currentColor, setCurrentColor] = useState(paintColor || "#4a90d9");

  // Fixed map size in pixels - cells scale to fit
  const MAP_SIZE = 2000;
  // Calculate cell size based on number of cells to fit in fixed map
  const cellSize = MAP_SIZE / Math.max(gridWidth, gridHeight);

  // Update current color when paintColor prop changes
  useEffect(() => {
    if (paintColor) {
      setCurrentColor(paintColor);
    }
  }, [paintColor]);
  const [showCoordinates, setShowCoordinates] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<CellCoordinates | null>(null);

  // Calculate dimensions based on grid type
  const getCellDimensions = () => {
    switch (gridType) {
      case "squares":
        return {
          width: cellSize,
          height: cellSize,
          horizontalSpacing: cellSize,
          verticalSpacing: cellSize,
        };
      case "hexagons":
        const hexWidth = cellSize * Math.sqrt(3);
        const hexHeight = cellSize * 2;
        return {
          width: hexWidth,
          height: hexHeight,
          horizontalSpacing: hexWidth,
          verticalSpacing: hexHeight * 0.75,
        };
      case "octagons":
        const octSize = cellSize * 1.2;
        const smallSquare = octSize * 0.414;
        return {
          width: octSize,
          height: octSize,
          horizontalSpacing: octSize + smallSquare,
          verticalSpacing: octSize + smallSquare,
        };
      default:
        return {
          width: cellSize,
          height: cellSize,
          horizontalSpacing: cellSize,
          verticalSpacing: cellSize,
        };
    }
  };

  const dims = getCellDimensions();
  const mapWidth = gridWidth * dims.horizontalSpacing + dims.width / 2;
  const mapHeight = gridHeight * dims.verticalSpacing + dims.height / 2;

  // Generate cell path based on grid type
  const getCellPath = (centerX: number, centerY: number): string => {
    switch (gridType) {
      case "squares": {
        const half = cellSize / 2;
        return `${centerX - half},${centerY - half} ${centerX + half},${centerY - half} ${centerX + half},${centerY + half} ${centerX - half},${centerY + half}`;
      }
      case "hexagons": {
        const points: string[] = [];
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i - Math.PI / 6;
          const x = centerX + cellSize * Math.cos(angle);
          const y = centerY + cellSize * Math.sin(angle);
          points.push(`${x},${y}`);
        }
        return points.join(" ");
      }
      case "octagons": {
        const size = cellSize * 0.6;
        const small = size * 0.414;
        const points = [
          `${centerX - small},${centerY - size}`,
          `${centerX + small},${centerY - size}`,
          `${centerX + size},${centerY - small}`,
          `${centerX + size},${centerY + small}`,
          `${centerX + small},${centerY + size}`,
          `${centerX - small},${centerY + size}`,
          `${centerX - size},${centerY + small}`,
          `${centerX - size},${centerY - small}`,
        ];
        return points.join(" ");
      }
      default:
        return "";
    }
  };

  // Get cell center position
  const getCellCenter = (col: number, row: number) => {
    switch (gridType) {
      case "squares":
        return {
          x: col * dims.horizontalSpacing + dims.width / 2,
          y: row * dims.verticalSpacing + dims.height / 2,
        };
      case "hexagons":
        return {
          x: col * dims.horizontalSpacing + (row % 2 === 1 ? dims.horizontalSpacing / 2 : 0) + dims.width / 2,
          y: row * dims.verticalSpacing + dims.height / 2,
        };
      case "octagons":
        return {
          x: col * dims.horizontalSpacing + dims.width / 2,
          y: row * dims.verticalSpacing + dims.height / 2,
        };
      default:
        return { x: col * cellSize + cellSize / 2, y: row * cellSize + cellSize / 2 };
    }
  };

  // Handle cell click
  const handleCellClick = (col: number, row: number) => {
    if (gridType === "none") return;
    
    if (toolMode === "light") {
      // Light placement mode
      const existingLightIndex = lights.findIndex(
        (l) => l.column === col && l.row === row
      );

      if (existingLightIndex >= 0) {
        setLights((prev) => prev.filter((_, i) => i !== existingLightIndex));
      } else {
        setLights((prev) => [...prev, { column: col, row: row, radius: lightRadius, color: lightColor }]);
      }
    } else {
      // Paint mode
      const existingIndex = selectedCells.findIndex(
        (c) => c.column === col && c.row === row
      );

      if (existingIndex >= 0) {
        setSelectedCells((prev) => prev.filter((_, i) => i !== existingIndex));
      } else {
        setSelectedCells((prev) => [...prev, { column: col, row: row, color: currentColor }]);
      }
    }
  };

  // Check if a cell is illuminated by any light
  const getCellIllumination = (col: number, row: number): number => {
    if (lightsEnabled) return 1; // Full visibility when lights are on
    
    let maxIllumination = 0;
    for (const light of lights) {
      const distance = Math.sqrt(
        Math.pow(col - light.column, 2) + Math.pow(row - light.row, 2)
      );
      if (distance <= light.radius) {
        const illumination = 1 - (distance / light.radius) * 0.7;
        maxIllumination = Math.max(maxIllumination, illumination);
      }
    }
    return maxIllumination;
  };

  // Check if cell has a light on it
  const hasLight = (col: number, row: number): Light | undefined => {
    return lights.find((l) => l.column === col && l.row === row);
  };

  // Get cell color
  const getCellColor = (col: number, row: number): string | null => {
    const selected = selectedCells.find((c) => c.column === col && c.row === row);
    return selected ? selected.color : null;
  };

  // Mouse handlers for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    // Left click, middle click, or Alt+click all enable panning
    if (e.button === 0 || e.button === 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      e.preventDefault();
    }
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging) {
        setPan({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        });
      }
    },
    [isDragging, dragStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  // Zoom handler - zooms toward mouse position
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    
    const container = containerRef.current;
    if (!container) return;
    
    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Calculate position in map coordinates before zoom
    const mapX = (mouseX - pan.x) / zoom;
    const mapY = (mouseY - pan.y) / zoom;
    
    // Calculate new zoom
    const zoomFactor = e.deltaY > 0 ? -0.1 : 0.1;
    const newZoom = Math.min(Math.max(zoom + zoomFactor, 0.2), 3);
    
    // Calculate new pan to keep mouse position fixed
    const newPanX = mouseX - mapX * newZoom;
    const newPanY = mouseY - mapY * newZoom;
    
    setPan({ x: newPanX, y: newPanY });
    onZoomChange?.(newZoom);
  };

  // Clear all selected cells
  const clearSelection = () => {
    setSelectedCells([]);
  };

  // Reset view
  const resetView = () => {
    onZoomChange?.(1);
    setPan({ x: 0, y: 0 });
  };

  // Color palette
  const colorPalette = [
    { color: "#4a90d9", name: "Water" },
    { color: "#2d5a27", name: "Forest" },
    { color: "#8b7355", name: "Mountain" },
    { color: "#f4e4bc", name: "Desert" },
    { color: "#ffffff", name: "Snow" },
    { color: "#4a4a4a", name: "Stone" },
    { color: "#8b0000", name: "Lava" },
    { color: "#9932cc", name: "Magic" },
  ];

  // Generate grid cells
  const cells: React.JSX.Element[] = [];
  if (gridType !== "none") {
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        const { x, y } = getCellCenter(col, row);
        const cellColor = getCellColor(col, row);
        const isHovered = hoveredCell?.column === col && hoveredCell?.row === row;
        const illumination = getCellIllumination(col, row);
        const cellLight = hasLight(col, row);

        // Calculate darkness overlay
        const darknessOpacity = lightsEnabled ? 0 : (1 - illumination) * 0.95;

        cells.push(
          <g
            key={`${col}-${row}`}
            onClick={() => handleCellClick(col, row)}
            onMouseEnter={() => setHoveredCell({ column: col, row: row })}
            onMouseLeave={() => setHoveredCell(null)}
            style={{ cursor: "pointer" }}
          >
            {/* Cell fill */}
            <polygon
              points={getCellPath(x, y)}
              fill={cellColor || (isHovered ? "rgba(255, 255, 255, 0.1)" : "transparent")}
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth={isHovered ? 2 : 1}
              className="transition-all duration-100"
            />
            {/* Darkness overlay when lights are off */}
            {!lightsEnabled && (
              <polygon
                points={getCellPath(x, y)}
                fill={`rgba(0, 0, 0, ${darknessOpacity})`}
                stroke="none"
                pointerEvents="none"
              />
            )}
            {/* Light indicator */}
            {cellLight && (
              <>
                <circle
                  cx={x}
                  cy={y}
                  r={cellSize * 0.3}
                  fill={cellLight.color}
                  opacity={0.9}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={cellSize * 0.15}
                  fill="#ffffff"
                  opacity={0.8}
                />
              </>
            )}
            {showCoordinates && (
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="rgba(255, 255, 255, 0.5)"
                fontSize={cellSize * 0.3}
                fontFamily="monospace"
              >
                {col},{row}
              </text>
            )}
          </g>
        );
      }
    }
  }

  return (
    <div 
      className="flex flex-col rounded-xl overflow-hidden flex-1 h-full"
      style={{ 
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      {/* Toolbar */}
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
                onClick={() => setCurrentColor(color)}
                title={name}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Grid Type Dropdown */}
          <select
            value={gridType}
            onChange={(e) => onGridTypeChange?.(e.target.value as GridType)}
            className="bg-gray-800/80 text-gray-300 px-2 py-1 rounded border border-gray-700 focus:border-amber-500 focus:outline-none text-[11px]"
          >
            <option value="none">No Grid</option>
            <option value="squares">Squares</option>
            <option value="hexagons">Hexagons</option>
          </select>

          <div className="w-px h-4 bg-gray-700" />

          {/* Light Switch */}
          <button
            onClick={() => onLightsEnabledChange?.(!lightsEnabled)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded transition-all ${
              lightsEnabled 
                ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30" 
                : "bg-gray-800/80 text-gray-500 hover:bg-gray-700"
            }`}
            title={lightsEnabled ? "Turn lights off" : "Turn lights on"}
          >
            <span>{lightsEnabled ? "💡" : "🌑"}</span>
            <span className="text-[11px]">{lightsEnabled ? "On" : "Off"}</span>
          </button>

          <div className="w-px h-4 bg-gray-700" />

          <label className="flex items-center gap-1.5 text-gray-500 text-[11px] cursor-pointer hover:text-white transition-colors">
            <input
              type="checkbox"
              checked={showCoordinates}
              onChange={(e) => setShowCoordinates(e.target.checked)}
              className="w-3 h-3 rounded accent-amber-500"
            />
            Coords
          </label>
          
          <button
            className="px-2 py-1 text-[11px] bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded transition-colors"
            onClick={resetView}
          >
            Reset
          </button>

          <button
            className="px-2 py-1 text-[11px] bg-red-900/40 hover:bg-red-800 text-red-400 hover:text-white rounded transition-colors"
            onClick={clearSelection}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Map */}
      <div
        ref={containerRef}
        className="overflow-hidden cursor-grab active:cursor-grabbing flex-1 no-scrollbar"
        onMouseDown={handleMouseDown}
        onWheel={handleWheel}
        style={{ 
          touchAction: "none",
          backgroundColor: "rgba(10, 12, 20, 0.95)",
          minHeight: "400px",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        <svg
          width={MAP_SIZE + 20}
          height={MAP_SIZE + 20}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
          }}
        >
          {/* Background */}
          <rect
            x={0}
            y={0}
            width={MAP_SIZE + 20}
            height={MAP_SIZE + 20}
            fill="rgba(15, 18, 28, 1)"
          />
          {/* Background Map Image - always fills the full map area */}
          {backgroundMap && (
            <image
              href={backgroundMap}
              x={10}
              y={10}
              width={MAP_SIZE}
              height={MAP_SIZE}
              preserveAspectRatio="xMidYMid meet"
            />
          )}
          <g transform="translate(10, 10)">
            {cells}
          </g>
        </svg>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between px-4 py-2 text-[11px] border-t border-gray-700/50">
        <div className="text-gray-500">
          {hoveredCell && gridType !== "none" ? (
            <span className="text-gray-400">
              ({hoveredCell.column}, {hoveredCell.row}) · {hoveredCell.column * feetPerCell}ft, {hoveredCell.row * feetPerCell}ft
            </span>
          ) : (
            <span>Drag to pan · Click cell to paint · Scroll to zoom</span>
          )}
        </div>
        <div className="text-gray-500">
          {selectedCells.length > 0 && (
            <span>{selectedCells.length} painted</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default BattleMap;
