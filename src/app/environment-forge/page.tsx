"use client";

import React, { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import BattleMap from "@/components/environment-forge/HexagonMap";

export type GridType = "none" | "squares" | "hexagons" | "octagons";

export default function EnvironmentForgePage() {
  const [gridScale, setGridScale] = useState(50); // Controls number of cells (20-100)
  const [feetPerCell, setFeetPerCell] = useState(5);
  const [zoom, setZoom] = useState(1);
  const [gridType, setGridType] = useState<GridType>("hexagons");
  const [selectedTerrain, setSelectedTerrain] = useState<string>("grass");
  const [lightsEnabled, setLightsEnabled] = useState(true);
  const [toolMode, setToolMode] = useState<"paint" | "light">("paint");
  const [lightRadius, setLightRadius] = useState(3);
  const [lightColor, setLightColor] = useState("#FFAA00");
  const [backgroundMap, setBackgroundMap] = useState<string | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);

  // Available dungeon maps
  const dungeonMaps = [
    { id: "dungeon01", name: "Dungeon 01", src: "/images/dungeons/dungeon01.png" },
  ];

  // Landscape terrain types
  const terrainTypes = [
    { id: "dirt", name: "Dirt", color: "#8B4513" },
    { id: "grass", name: "Grass", color: "#228B22" },
    { id: "rock", name: "Rock", color: "#696969" },
    { id: "ice", name: "Ice", color: "#ADD8E6" },
    { id: "mud", name: "Mud", color: "#5C4033" },
    { id: "water", name: "Water", color: "#1E90FF" },
    { id: "brick", name: "Brick", color: "#B22222" },
    { id: "stone", name: "Stone", color: "#808080" },
  ];

  const gridTypes: { type: GridType; label: string; icon: string }[] = [
    { type: "none", label: "None", icon: "○" },
    { type: "squares", label: "Square", icon: "▢" },
    { type: "hexagons", label: "Hex", icon: "⬡" },
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundImage: "url(/images/backgrounds/home-bg.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <Sidebar />
      
      {/* Main Content Area */}
      <main style={{ flex: 1, overflow: "hidden" }}>
        <div className="py-8 px-4">
          {/* Page Title - matching character-forge style */}
          <div 
            className="text-center mb-6"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.8)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              padding: "20px 40px",
              marginTop: "20px",
              display: "inline-block",
              width: "100%",
            }}
          >
            <h1 style={{ 
              fontSize: "42px", 
              fontWeight: "bold", 
              color: "#fff",
              marginBottom: "8px",
            }}>
              Environment Forge
            </h1>
            <p style={{ 
              fontSize: "18px", 
              color: "rgba(255, 255, 255, 0.6)",
            }}>
              Create battle maps for your campaigns
            </p>
          </div>

          {/* Content Area - 1/3 Toolbar + 2/3 Grid */}
          <div style={{ display: "flex", gap: "24px", height: "calc(100vh - 220px)", marginTop: "24px" }}>
            {/* Toolbar - 1/3 width */}
            <aside
              className="flex flex-col gap-4 p-4 overflow-y-auto"
              style={{ 
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                width: "33.333%",
              }}
            >
              {/* Background Map */}
              <div>
                <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Background Map
                </h3>
                
                {backgroundMap ? (
                  <div className="space-y-2">
                    <div 
                      className="relative w-full h-20 rounded overflow-hidden border border-gray-700"
                      style={{
                        backgroundImage: `url(${backgroundMap})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    >
                      <button
                        onClick={() => setBackgroundMap(null)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-600 hover:bg-red-500 text-white rounded-full text-xs flex items-center justify-center"
                        title="Remove background"
                      >
                        ✕
                      </button>
                    </div>
                    <button
                      onClick={() => setShowMapPicker(!showMapPicker)}
                      className="w-full py-1.5 text-[10px] bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded transition-colors"
                    >
                      Change Map
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowMapPicker(!showMapPicker)}
                    className="w-full py-3 text-xs bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded transition-colors border border-dashed border-gray-600 hover:border-gray-500"
                  >
                    🗺️ Add Battle Map
                  </button>
                )}

                {/* Map Picker Dropdown */}
                {showMapPicker && (
                  <div className="mt-2 p-2 bg-gray-900 rounded border border-gray-700 space-y-2">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">Dungeons</p>
                    <div className="grid grid-cols-2 gap-2">
                      {dungeonMaps.map((map) => (
                        <button
                          key={map.id}
                          onClick={() => {
                            setBackgroundMap(map.src);
                            setShowMapPicker(false);
                          }}
                          className="relative group rounded overflow-hidden border border-gray-700 hover:border-amber-500 transition-colors"
                        >
                          <img
                            src={map.src}
                            alt={map.name}
                            className="w-full h-16 object-cover"
                          />
                          <div className="absolute inset-0 bg-black/50 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                            <span className="text-[9px] text-white font-medium">{map.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setShowMapPicker(false)}
                      className="w-full py-1 text-[10px] text-gray-500 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="h-px bg-gray-700/50" />

              {/* Grid Settings */}
              <div>
                <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Grid
                </h3>
                
                {/* Grid Scale - controls number of cells */}
                <div className="mb-2">
                  <label className="flex justify-between text-[11px] text-gray-500 mb-1">
                    <span>Grid Scale</span>
                    <span className="text-gray-300">{gridScale}×{gridScale}</span>
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={gridScale}
                    onChange={(e) => setGridScale(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[9px] text-gray-600 mt-0.5">
                    <span>Fewer (Bigger)</span>
                    <span>More (Smaller)</span>
                  </div>
                </div>

                {/* Scale */}
                <div>
                  <label className="block text-[11px] text-gray-500 mb-1">Scale</label>
                  <select
                    value={feetPerCell}
                    onChange={(e) => setFeetPerCell(Number(e.target.value))}
                    className="w-full bg-gray-800/80 text-gray-300 px-2 py-1.5 rounded border border-gray-700 focus:border-amber-500 focus:outline-none text-xs"
                  >
                    <option value={5}>5 ft</option>
                    <option value={10}>10 ft</option>
                    <option value={15}>15 ft</option>
                    <option value={20}>20 ft</option>
                    <option value={30}>30 ft</option>
                  </select>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-gray-700/50" />

              {/* Tool Mode */}
              <div>
                <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Tool
                </h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => setToolMode("paint")}
                    className={`flex-1 py-2 px-3 text-xs rounded transition-all flex items-center justify-center gap-2 ${
                      toolMode === "paint"
                        ? "bg-amber-600 text-white"
                        : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
                    }`}
                  >
                    <span>🖌️</span>
                    <span>Paint</span>
                  </button>
                  <button
                    onClick={() => setToolMode("light")}
                    className={`flex-1 py-2 px-3 text-xs rounded transition-all flex items-center justify-center gap-2 ${
                      toolMode === "light"
                        ? "bg-amber-600 text-white"
                        : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
                    }`}
                  >
                    <span>💡</span>
                    <span>Light</span>
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-gray-700/50" />

              {/* Landscape - only show when paint mode */}
              {toolMode === "paint" && (
                <>
                  <div>
                    <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Landscape
                    </h3>
                    <div className="grid grid-cols-4 gap-1">
                      {terrainTypes.map((terrain) => (
                        <button
                          key={terrain.id}
                          onClick={() => setSelectedTerrain(terrain.id)}
                          title={terrain.name}
                          className={`p-2 rounded transition-all flex flex-col items-center gap-1 ${
                            selectedTerrain === terrain.id
                              ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-gray-900"
                              : "hover:bg-gray-700"
                          }`}
                        >
                          <div
                            className="w-6 h-6 rounded"
                            style={{ backgroundColor: terrain.color }}
                          />
                          <span className="text-[9px] text-gray-400">{terrain.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-px bg-gray-700/50" />
                </>
              )}

              {/* Light Settings - only show when light mode */}
              {toolMode === "light" && (
                <>
                  <div>
                    <h3 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Light Settings
                    </h3>

                    {/* Light Radius */}
                    <div className="mb-3">
                      <label className="flex justify-between text-[11px] text-gray-500 mb-1">
                        <span>Radius</span>
                        <span className="text-gray-300">{lightRadius} cells</span>
                      </label>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={lightRadius}
                        onChange={(e) => setLightRadius(Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                    </div>

                    {/* Light Color */}
                    <div>
                      <label className="block text-[11px] text-gray-500 mb-2">Color</label>
                      <div className="flex gap-1">
                        {[
                          { color: "#FFAA00", name: "Torch" },
                          { color: "#FFFFFF", name: "White" },
                          { color: "#87CEEB", name: "Blue" },
                          { color: "#90EE90", name: "Green" },
                          { color: "#FFB6C1", name: "Pink" },
                          { color: "#DDA0DD", name: "Purple" },
                        ].map((light) => (
                          <button
                            key={light.color}
                            onClick={() => setLightColor(light.color)}
                            title={light.name}
                            className={`w-7 h-7 rounded-full transition-all ${
                              lightColor === light.color
                                ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-gray-900 scale-110"
                                : "hover:scale-110"
                            }`}
                            style={{ 
                              backgroundColor: light.color,
                              boxShadow: `0 0 10px ${light.color}`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="h-px bg-gray-700/50" />
                </>
              )}

              {/* Stats */}
              <div className="text-[11px] text-gray-500 space-y-1">
                <div className="flex justify-between">
                  <span>Grid</span>
                  <span className="text-gray-400">{gridScale}×{gridScale}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cells</span>
                  <span className="text-gray-400">{(gridScale * gridScale).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Area</span>
                  <span className="text-gray-400">{gridScale * feetPerCell}×{gridScale * feetPerCell} ft</span>
                </div>
              </div>
            </aside>

            {/* Grid Container - 2/3 width */}
            <div 
              className="flex flex-col rounded-xl overflow-hidden"
              style={{ 
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                width: "66.666%",
                minHeight: "500px",
              }}
            >
              <BattleMap
                gridWidth={gridScale}
                gridHeight={gridScale}
                feetPerCell={feetPerCell}
                zoom={zoom}
                onZoomChange={setZoom}
                gridType={gridType}
                onGridTypeChange={setGridType}
                paintColor={terrainTypes.find(t => t.id === selectedTerrain)?.color}
                lightsEnabled={lightsEnabled}
                onLightsEnabledChange={setLightsEnabled}
                toolMode={toolMode}
                lightRadius={lightRadius}
                lightColor={lightColor}
                backgroundMap={backgroundMap}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
