"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import BattleMap, { MapData, BattleMapHandle } from "@/components/environment-forge/BattleMapEditor";

export type GridType = "none" | "squares";

type MapType = "city" | "town" | "wilderness" | "cave" | "dungeon" | "building";

interface ToolCategory {
  id: string;
  name: string;
  icon: string;
  items: ToolItem[];
}

interface ToolItem {
  id: string;
  name: string;
  color: string;
  texture?: string | null;
  icon?: string;
  light?: number; // 0-1, where 1 is full light emission
  isWall?: boolean; // If true, paints on cell edges instead of cell interior
  isDoor?: boolean; // If true, paints as door on cell edges (thinner, overlays walls)
  doorSize?: 'normal' | 'large'; // Size of the door (default: normal)
  isObject?: boolean; // If true, places as 3D object
  objectType?: string; // Type of object to place (staircase, ladder, etc.)
}

// Sidebar tool icons for quick access
interface SidebarTool {
  id: string;
  name: string;
  icon: string;
  categoryId: string;
}

// Helper to generate storage key for maps
const getMapStorageKey = (name: string) => `battlemap_${name.toLowerCase().replace(/\s+/g, "_")}`;

export default function EnvironmentForgePage() {
  const searchParams = useSearchParams();
  const mapNameParam = searchParams.get("mapName");
  const mapTypeParam = searchParams.get("mapType") as MapType | null;

  // Map ref for calling save from header
  const mapRef = useRef<BattleMapHandle>(null);

  // Map info
  const [mapName, setMapName] = useState(mapNameParam || "Untitled Map");
  const [mapType, setMapType] = useState<MapType>(mapTypeParam || "dungeon");
  const [savedMapData, setSavedMapData] = useState<MapData | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Grid settings - will be overridden by loaded map data
  const [gridScale, setGridScale] = useState(20);
  const [feetPerCell, setFeetPerCell] = useState(5);
  const [zoom, setZoom] = useState(1);
  const [gridType, setGridType] = useState<GridType>("squares");

  // Tool state
  const [selectedCategory, setSelectedCategory] = useState<string>("architecture");
  const [selectedTool, setSelectedTool] = useState<string>("wall");
  const [lightsEnabled, setLightsEnabled] = useState(true);
  const [lightRadius, setLightRadius] = useState(3);
  const [backgroundMap, setBackgroundMap] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [drawerHeight, setDrawerHeight] = useState(200);
  const [isResizing, setIsResizing] = useState(false);
  
  // UI state for header controls (synced from map ref)
  const [isTestMode, setIsTestMode] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [showCoordinates, setShowCoordinates] = useState(false);
  const [showCollisions, setShowCollisions] = useState(false);
  const [lightPlacementMode, setLightPlacementMode] = useState<'grid' | 'free'>('grid');
  const [objectRotation, setObjectRotation] = useState(0);
  const [useLOD, setUseLOD] = useState(false); // LOD optimization toggle

  // Load persisted state from localStorage on mount
  useEffect(() => {
    const savedCategory = localStorage.getItem('envforge-selectedCategory');
    const savedTool = localStorage.getItem('envforge-selectedTool');
    const savedHeight = localStorage.getItem('envforge-drawerHeight');
    
    if (savedCategory) setSelectedCategory(savedCategory);
    if (savedTool) setSelectedTool(savedTool);
    if (savedHeight) setDrawerHeight(parseInt(savedHeight, 10));
  }, []);

  // Persist drawer height to localStorage
  useEffect(() => {
    localStorage.setItem('envforge-drawerHeight', drawerHeight.toString());
  }, [drawerHeight]);

  // Persist selected category and tool to localStorage
  useEffect(() => {
    localStorage.setItem('envforge-selectedCategory', selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    localStorage.setItem('envforge-selectedTool', selectedTool);
  }, [selectedTool]);

  // Handle drawer resize
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newHeight = window.innerHeight - e.clientY;
      setDrawerHeight(Math.max(100, Math.min(600, newHeight))); // Min 100px, max 600px
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // Keyboard event handler for rotation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Handle rotation if in architecture or object mode
      if (selectedCategory === "architecture" || selectedTool === "staircase" || selectedTool === "wall" || selectedTool === "ladder_up" || selectedTool === "ladder_down") {
        if (e.key === "[" || e.key === "BracketLeft") {
          e.preventDefault();
          setObjectRotation((prev) => {
            const newRotation = (prev - 90 + 360) % 360;
            console.log("Rotating left:", newRotation);
            return newRotation;
          });
        } else if (e.key === "]" || e.key === "BracketRight") {
          e.preventDefault();
          setObjectRotation((prev) => {
            const newRotation = (prev + 90) % 360;
            console.log("Rotating right:", newRotation);
            return newRotation;
          });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTool, selectedCategory]);

  // Load saved map on mount
  useEffect(() => {
    const storageKey = getMapStorageKey(mapName);
    console.log("Checking localStorage for:", storageKey);
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const mapData: MapData = JSON.parse(saved);
        console.log("Found saved map data:", mapData);
        // Update settings from saved map
        if (mapData.gridWidth) setGridScale(mapData.gridWidth);
        if (mapData.gridType) setGridType(mapData.gridType as GridType);
        if (mapData.feetPerCell) setFeetPerCell(mapData.feetPerCell);
        if (mapData.backgroundMap) setBackgroundMap(mapData.backgroundMap);
        // Set the map data after updating settings
        setSavedMapData(mapData);
      } catch (e) {
        console.error("Failed to load saved map:", e);
      }
    } else {
      console.log("No saved map found for:", storageKey);
    }
  }, [mapName]);

  // Handle save
  const handleSave = useCallback((data: MapData) => {
    const storageKey = getMapStorageKey(mapName);
    console.log("Saving to localStorage:", storageKey, data);
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setSaveStatus("Saved!");
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (e) {
      console.error("Failed to save map:", e);
      setSaveStatus("Save failed!");
      setTimeout(() => setSaveStatus(null), 3000);
    }
  }, [mapName]);

  // Tool categories with items
  const toolCategories: ToolCategory[] = [
    {
      id: "architecture",
      name: "Architecture",
      icon: "🏛️",
      items: [
        { id: "wall", name: "Wall", color: "#9CA3AF", icon: "🧱", isWall: true },
        { id: "dirt_wall", name: "Dirt Wall", color: "#8B6914", texture: "/images/Builder/objects/dirt-wall.png", isWall: true },
        { id: "iron_wall", name: "Iron Wall", color: "#4A4A4A", texture: "/images/Builder/objects/iron-wall.png", isWall: true },
        { id: "old_brick_wall", name: "Old Brick Wall", color: "#8B4513", texture: "/images/Builder/objects/old-brick-wall.png", isWall: true },
        { id: "rock_wall", name: "Rock Wall", color: "#5A5A5A", texture: "/images/Builder/objects/rock-wall.png", isWall: true },
        { id: "stone_wall", name: "Stone Wall", color: "#696969", texture: "/images/Builder/objects/stone-wall.png", isWall: true },
        { id: "door_wood", name: "Wood Door", color: "#8B4513", icon: "🚪", isDoor: true },
        { id: "door_wood_large", name: "Large Wood Door", color: "#8B4513", icon: "🚪", isDoor: true, doorSize: 'large' },
        { id: "door_iron", name: "Iron Door", color: "#4A4A4A", icon: "🚪", isDoor: true },
        { id: "door_iron_large", name: "Large Iron Door", color: "#4A4A4A", icon: "🚪", isDoor: true, doorSize: 'large' },
        { id: "staircase", name: "Staircase", color: "#8B7355", icon: "🪜", isObject: true, objectType: "staircase" },
      ],
    },
    {
      id: "objects",
      name: "Objects",
      icon: "🧱",
      items: [
        { id: "chest", name: "Chest", color: "#8B4513", icon: "📦", isObject: true, objectType: "chest" },
      ],
    },
    {
      id: "landscape",
      name: "Landscape",
      icon: "🏔️",
      items: [
        { id: "ancient_stone", name: "Ancient Stone", color: "#4A4A4A", texture: "/images/Builder/tiles/ancient-stone-tile.png" },
        { id: "grass", name: "Grass", color: "#228B22", texture: "/images/Builder/tiles/grass-tile.png" },
        { id: "dirt", name: "Dirt", color: "#8B4513", texture: "/images/Builder/tiles/dirt-tile.png" },
        { id: "sand", name: "Sand", color: "#C2B280", texture: "/images/Builder/tiles/sand-tile.png" },
        { id: "mud", name: "Mud", color: "#5C4033", texture: "/images/Builder/tiles/mud-tile.png" },
        { id: "ice", name: "Ice", color: "#ADD8E6", texture: "/images/Builder/tiles/ice-tile.png" },
        { id: "lava", name: "Lava", color: "#FF4500", texture: "/images/Builder/tiles/lava-tile.png", light: 1 },
        { id: "lava_ground", name: "Lava Ground", color: "#8B0000", texture: "/images/Builder/tiles/lava-ground-tile.png", light: 0.5 },
        { id: "stone_brick", name: "Stone Brick", color: "#696969", texture: "/images/Builder/tiles/stone-brick-tile.png" },
      ],
    },
    {
      id: "lights",
      name: "Lights",
      icon: "🔥",
      items: [
        { id: "torch", name: "Torch", color: "#FFAA00", icon: "🔥" },
      ],
    },
    {
      id: "demolition",
      name: "Demolition",
      icon: "🔨",
      items: [
        { id: "erase", name: "Erase", color: "#ef4444", icon: "🗑️" },
      ],
    },
    {
      id: "misc",
      name: "Misc",
      icon: "⚙️",
      items: [
        { id: "select", name: "Select", color: "#ffffff", icon: "👆" },
        { id: "player_spawn", name: "Player Spawn", color: "#22c55e", icon: "🎮" },
      ],
    },
  ];

  // Sidebar tools - simplified icons for the left bar
  const sidebarTools: SidebarTool[] = [
    { id: "architecture", name: "Architecture", icon: "🏛️", categoryId: "architecture" },
    { id: "objects", name: "Objects", icon: "🧱", categoryId: "objects" },
    { id: "landscape", name: "Landscape", icon: "🏔️", categoryId: "landscape" },
    { id: "lights", name: "Lights", icon: "🔥", categoryId: "lights" },
    { id: "demolition", name: "Demolition", icon: "🔨", categoryId: "demolition" },
    { id: "misc", name: "Misc", icon: "⚙️", categoryId: "misc" },
  ];

  const mapTypes: { value: MapType; label: string; icon: string }[] = [
    { value: "dungeon", label: "Dungeon", icon: "⚔️" },
    { value: "cave", label: "Cave", icon: "🕳️" },
    { value: "wilderness", label: "Wilderness", icon: "🌲" },
    { value: "city", label: "City", icon: "🏰" },
    { value: "town", label: "Town", icon: "🏘️" },
    { value: "building", label: "Building", icon: "🏛️" },
  ];

  const gridTypes: { type: GridType; label: string; icon: string }[] = [
    { type: "none", label: "None", icon: "○" },
    { type: "squares", label: "Square", icon: "▢" },
  ];

  const currentCategory = toolCategories.find(c => c.id === selectedCategory);
  const currentTool = currentCategory?.items.find(i => i.id === selectedTool);
  const isLightMode = selectedCategory === "lights";
  const isWallMode = currentTool?.isWall ?? false;
  const isDoorMode = currentTool?.isDoor ?? false;
  const isSpawnMode = selectedTool === "player_spawn";
  const isObjectMode = selectedTool === "ladder_up" || selectedTool === "staircase" || currentTool?.isObject;
  const isSelectorMode = selectedTool === "select";
  const isDemolitionMode = selectedCategory === "demolition";

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        backgroundImage: "url(/images/backgrounds/home-bg.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <Sidebar />

      {/* Main Content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", height: "100%" }}>
        {/* Top Bar - Map Info & Actions */}
        <div
          style={{
            backgroundColor: "rgba(15, 15, 20, 0.95)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            padding: "10px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexShrink: 0,
          }}
        >
          {/* Left - Map Name & Type */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1 }}>
            {/* Map Name */}
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <label style={{ fontSize: "9px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "1px" }}>
                Map Name
              </label>
              <input
                type="text"
                value={mapName}
                onChange={(e) => setMapName(e.target.value)}
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "6px",
                  padding: "6px 10px",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: "500",
                  width: "180px",
                  outline: "none",
                  transition: "all 0.2s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(245, 158, 11, 0.5)";
                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                }}
              />
            </div>

            {/* Map Type */}
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <label style={{ fontSize: "9px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "1px" }}>
                Type
              </label>
              <select
                value={mapType}
                onChange={(e) => setMapType(e.target.value as MapType)}
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "6px",
                  padding: "6px 10px",
                  color: "white",
                  fontSize: "13px",
                  cursor: "pointer",
                  outline: "none",
                  minWidth: "120px",
                }}
              >
                {mapTypes.map((type) => (
                  <option key={type.value} value={type.value} style={{ background: "#1a1a2e" }}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Grid Type */}
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <label style={{ fontSize: "9px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "1px" }}>
                Grid
              </label>
              <div style={{ display: "flex", gap: "3px" }}>
                {gridTypes.map((gt) => (
                  <button
                    key={gt.type}
                    onClick={() => setGridType(gt.type)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "5px",
                      border: "1px solid",
                      borderColor: gridType === gt.type ? "rgba(245, 158, 11, 0.6)" : "rgba(255,255,255,0.1)",
                      background: gridType === gt.type ? "rgba(245, 158, 11, 0.2)" : "rgba(255,255,255,0.05)",
                      color: gridType === gt.type ? "#f59e0b" : "rgba(255,255,255,0.7)",
                      fontSize: "12px",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    title={gt.label}
                  >
                    {gt.icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div style={{ width: "1px", height: "32px", background: "rgba(255,255,255,0.1)" }} />

            {/* Test Mode Button */}
            <button
              onClick={() => {
                mapRef.current?.toggleTestMode();
                setIsTestMode(!isTestMode);
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor: isTestMode ? "rgba(34, 197, 94, 0.6)" : "rgba(147, 112, 219, 0.3)",
                background: isTestMode ? "rgba(34, 197, 94, 0.3)" : "rgba(147, 112, 219, 0.15)",
                color: isTestMode ? "#22c55e" : "#9370db",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "all 0.2s",
              }}
              title={isTestMode ? "Exit test mode (Esc)" : "Enter test mode - walk around map with WASD"}
            >
              {isTestMode ? (isRunning ? "🏃 Running..." : "🚶 Walking...") : "🎮 Test"}
            </button>

            {/* Coordinates Toggle */}
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.1)",
                background: showCoordinates ? "rgba(245, 158, 11, 0.15)" : "rgba(255,255,255,0.05)",
                color: showCoordinates ? "#f59e0b" : "rgba(255,255,255,0.6)",
                fontSize: "12px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <input
                type="checkbox"
                checked={showCoordinates}
                onChange={(e) => {
                  setShowCoordinates(e.target.checked);
                  mapRef.current?.setShowCoordinates(e.target.checked);
                }}
                style={{ width: "12px", height: "12px", accentColor: "#f59e0b" }}
              />
              Coords
            </label>

            {/* Lights Toggle */}
            <button
              onClick={() => setLightsEnabled(!lightsEnabled)}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor: lightsEnabled ? "rgba(245, 158, 11, 0.4)" : "rgba(255,255,255,0.1)",
                background: lightsEnabled ? "rgba(245, 158, 11, 0.2)" : "rgba(255,255,255,0.05)",
                color: lightsEnabled ? "#f59e0b" : "rgba(255,255,255,0.5)",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                transition: "all 0.2s",
              }}
              title={lightsEnabled ? "Turn lights off" : "Turn lights on"}
            >
              {lightsEnabled ? "💡" : "🌑"} {lightsEnabled ? "On" : "Off"}
            </button>

            {/* LOD Toggle */}
            <button
              onClick={() => setUseLOD(!useLOD)}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor: useLOD ? "rgba(34, 211, 238, 0.4)" : "rgba(255,255,255,0.1)",
                background: useLOD ? "rgba(34, 211, 238, 0.2)" : "rgba(255,255,255,0.05)",
                color: useLOD ? "#22d3ee" : "rgba(255,255,255,0.5)",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                transition: "all 0.2s",
              }}
              title={useLOD ? "LOD optimization enabled" : "LOD optimization disabled"}
            >
              🎯 {useLOD ? "LOD" : "Full"}
            </button>

            {/* Collision Wireframes Toggle */}
            <button
              onClick={() => setShowCollisions(!showCollisions)}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor: showCollisions ? "rgba(234, 179, 8, 0.6)" : "rgba(255,255,255,0.1)",
                background: showCollisions ? "rgba(234, 179, 8, 0.3)" : "rgba(255,255,255,0.05)",
                color: showCollisions ? "#eab308" : "rgba(255,255,255,0.5)",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                transition: "all 0.2s",
              }}
              title={showCollisions ? "Hide collision wireframes" : "Show collision wireframes"}
            >
              📦 {showCollisions ? "Collisions" : "No Wire"}
            </button>

            {/* Clear Button */}
            <button
              onClick={() => {
                if (confirm("Clear all painted cells, walls, doors, lights, and spawn points?")) {
                  mapRef.current?.clear();
                }
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                background: "rgba(239, 68, 68, 0.15)",
                color: "#ef4444",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(239, 68, 68, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(239, 68, 68, 0.15)";
              }}
              title="Clear all map content"
            >
              🗑️ Clear
            </button>

            {/* Divider */}
            <div style={{ width: "1px", height: "32px", background: "rgba(255,255,255,0.1)" }} />

            {/* Scale Slider - adjusts feet per cell */}
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <label style={{ fontSize: "9px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "1px" }}>
                Scale
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <input
                  type="range"
                  min="0.1"
                  max="5"
                  step="0.1"
                  value={feetPerCell}
                  onChange={(e) => setFeetPerCell(parseFloat(e.target.value))}
                  style={{
                    width: "80px",
                    height: "4px",
                    accentColor: "#22d3ee",
                    cursor: "pointer",
                  }}
                  title={`${feetPerCell}ft per cell`}
                />
                <span style={{ fontSize: "11px", color: "#22d3ee", fontWeight: "500", minWidth: "45px" }}>
                  {feetPerCell}ft/sq
                </span>
              </div>
            </div>

            {/* Divider */}
            <div style={{ width: "1px", height: "32px", background: "rgba(255,255,255,0.1)" }} />

            {/* Light Placement Mode - ALWAYS visible */}
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <label style={{ fontSize: "9px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "1px" }}>
                Torch Mode
              </label>
              <div style={{ display: "flex", gap: "2px" }}>
                <button
                  onClick={() => setLightPlacementMode('grid')}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "4px",
                    border: "1px solid",
                    borderColor: lightPlacementMode === 'grid' ? "rgba(59, 130, 246, 0.6)" : "rgba(255,255,255,0.1)",
                    background: lightPlacementMode === 'grid' ? "rgba(59, 130, 246, 0.3)" : "rgba(255,255,255,0.05)",
                    color: lightPlacementMode === 'grid' ? "#60a5fa" : "rgba(255,255,255,0.5)",
                    fontSize: "11px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  title="Snap torch to grid cell centers"
                >
                  📐 Grid
                </button>
                <button
                  onClick={() => setLightPlacementMode('free')}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "4px",
                    border: "1px solid",
                    borderColor: lightPlacementMode === 'free' ? "rgba(249, 115, 22, 0.6)" : "rgba(255,255,255,0.1)",
                    background: lightPlacementMode === 'free' ? "rgba(249, 115, 22, 0.3)" : "rgba(255,255,255,0.05)",
                    color: lightPlacementMode === 'free' ? "#fb923c" : "rgba(255,255,255,0.5)",
                    fontSize: "11px",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  title="Place torch anywhere on walls"
                >
                  ✋ Free
                </button>
              </div>
            </div>
          </div>

          {/* Right - Actions */}
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(255,255,255,0.05)",
                color: "rgba(255,255,255,0.8)",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
              }}
            >
              📂 Load
            </button>
            <button
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid rgba(34, 197, 94, 0.3)",
                background: saveStatus ? "rgba(34, 197, 94, 0.4)" : "rgba(34, 197, 94, 0.15)",
                color: "#22c55e",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(34, 197, 94, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = saveStatus ? "rgba(34, 197, 94, 0.4)" : "rgba(34, 197, 94, 0.15)";
              }}
              onClick={() => mapRef.current?.save()}
              title="Save map (Ctrl+S)"
            >
              {saveStatus || "💾 Save"}
            </button>
            <button
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid rgba(147, 112, 219, 0.3)",
                background: "rgba(147, 112, 219, 0.15)",
                color: "#9370db",
                fontSize: "12px",
                fontWeight: "500",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(147, 112, 219, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(147, 112, 219, 0.15)";
              }}
            >
              📥 Import
            </button>
          </div>
        </div>

        {/* Main Area - Icon Sidebar + Canvas + Bottom Drawer */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0 }}>
          <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
            {/* Left Icon Sidebar - Minimal Tool Icons */}
            <aside
              style={{
                width: "60px",
                minWidth: "60px",
                backgroundColor: "rgba(15, 15, 20, 0.95)",
                backdropFilter: "blur(20px)",
                borderRight: "1px solid rgba(255, 255, 255, 0.08)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                paddingTop: "12px",
                gap: "4px",
              }}
            >
              {sidebarTools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => {
                    setSelectedCategory(tool.categoryId);
                    // Select first item in category
                    const category = toolCategories.find(c => c.id === tool.categoryId);
                    if (category && category.items.length > 0) {
                      setSelectedTool(category.items[0].id);
                    }
                    setIsDrawerOpen(true);
                  }}
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "10px",
                    border: "2px solid",
                    borderColor: selectedCategory === tool.categoryId ? "rgba(245, 158, 11, 0.6)" : "transparent",
                    background: selectedCategory === tool.categoryId
                      ? "linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(245, 158, 11, 0.1))"
                      : "rgba(255,255,255,0.03)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "2px",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCategory !== tool.categoryId) {
                      e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCategory !== tool.categoryId) {
                      e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                    }
                  }}
                  title={tool.name}
                >
                  <span style={{ fontSize: "20px" }}>{tool.icon}</span>
                  <span
                    style={{
                      fontSize: "7px",
                      fontWeight: "500",
                      color: selectedCategory === tool.categoryId ? "#f59e0b" : "rgba(255,255,255,0.5)",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {tool.name.slice(0, 6)}
                  </span>
                </button>
              ))}

              {/* Spacer */}
              <div style={{ flex: 1 }} />

              {/* Grid Scale Display */}
              <div
                style={{
                  padding: "6px",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  textAlign: "center",
                  marginTop: "auto",
                }}
              >
                <span style={{ fontSize: "8px", color: "rgba(255,255,255,0.4)" }}>
                  {gridScale}×{gridScale}
                </span>
              </div>
            </aside>

            {/* Canvas Area */}
            <div
              style={{
                flex: 1,
                backgroundColor: "rgba(10, 10, 15, 0.9)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <BattleMap
                ref={mapRef}
                gridWidth={gridScale}
                gridHeight={gridScale}
                feetPerCell={feetPerCell}
                zoom={zoom}
                onZoomChange={setZoom}
                gridType={gridType}
                onGridTypeChange={setGridType}
                paintColor={currentTool?.color ?? "#228B22"}
                paintTexture={currentTool?.texture ?? null}
                paintLight={currentTool?.light}
                objectType={isObjectMode ? selectedTool : null}
                objectTexture={isObjectMode ? (currentTool?.texture ?? null) : null}
                objectRotation={objectRotation}
                lightsEnabled={lightsEnabled}
                onLightsEnabledChange={setLightsEnabled}
                useLOD={useLOD}
                showCollisions={showCollisions}
                toolMode={isSelectorMode ? "select" : isDemolitionMode ? "erase" : isObjectMode ? "object" : isSpawnMode ? "spawn" : isLightMode ? "light" : isDoorMode ? "door" : isWallMode ? "wall" : "paint"}
                lightRadius={lightRadius}
                lightColor={currentTool?.color ?? "#FFAA00"}
                lightPlacementMode={lightPlacementMode}
                onLightPlacementModeChange={setLightPlacementMode}
                doorSize={currentTool?.doorSize}
                backgroundMap={backgroundMap}
                onSave={handleSave}
                initialData={savedMapData}
                onTestModeChange={setIsTestMode}
                onRunningChange={setIsRunning}
              />
            </div>
          </div>

          {/* Bottom Content Drawer */}
          <div
            style={{
              height: isDrawerOpen ? `${drawerHeight}px` : "36px",
              minHeight: "36px",
              backgroundColor: "rgba(15, 15, 20, 0.98)",
              backdropFilter: "blur(20px)",
              borderTop: "1px solid rgba(255, 255, 255, 0.1)",
              transition: isResizing ? "none" : "all 0.3s ease",
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            {/* Resize Handle */}
            {isDrawerOpen && (
              <div
                onMouseDown={() => setIsResizing(true)}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "6px",
                  cursor: "ns-resize",
                  zIndex: 10,
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(245, 158, 11, 0.2)";
                }}
                onMouseLeave={(e) => {
                  if (!isResizing) {
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              />
            )}

            {/* Drawer Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 16px",
                borderBottom: isDrawerOpen ? "1px solid rgba(255, 255, 255, 0.08)" : "none",
                cursor: "pointer",
              }}
              onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "16px" }}>{currentCategory?.icon}</span>
                <span style={{ fontSize: "13px", fontWeight: "600", color: "#f59e0b" }}>
                  {currentCategory?.name}
                </span>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>
                  • {currentTool?.name}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {/* Light Settings (when lights category selected) */}
                {isLightMode && isDrawerOpen && (
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)" }}>Radius:</span>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={lightRadius}
                        onChange={(e) => setLightRadius(Number(e.target.value))}
                        onClick={(e) => e.stopPropagation()}
                        style={{ width: "60px", accentColor: "#f59e0b", height: "4px" }}
                      />
                      <span style={{ fontSize: "10px", color: "#f59e0b", fontWeight: "600" }}>{lightRadius}</span>
                    </div>
                  </div>
                )}

                {/* Grid Scale Slider */}
                {isDrawerOpen && (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)" }}>Grid:</span>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={gridScale}
                      onChange={(e) => {
                        const newScale = Number(e.target.value);
                        if (mapRef.current && newScale !== gridScale) {
                          mapRef.current.rescaleGrid(gridScale, newScale);
                        }
                        setGridScale(newScale);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      style={{ width: "80px", accentColor: "#f59e0b", height: "4px" }}
                    />
                    <span style={{ fontSize: "10px", color: "#f59e0b", fontWeight: "600" }}>{gridScale}×{gridScale}</span>
                  </div>
                )}

                <button
                  style={{
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.5)",
                    cursor: "pointer",
                    fontSize: "12px",
                    transform: isDrawerOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.3s",
                  }}
                >
                  ▲
                </button>
              </div>
            </div>

            {/* Drawer Content - Tool Items */}
            {isDrawerOpen && (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  padding: "8px 16px",
                  gap: "8px",
                  overflowX: "hidden",
                  overflowY: "auto",
                }}
              >
                {/* Render items grouped by type */}
                {(() => {
                  const walls = currentCategory?.items.filter(item => item.isWall) || [];
                  const basicWall = walls.find(item => item.id === "wall");
                  const texturedWalls = walls.filter(item => item.id !== "wall");
                  const doors = currentCategory?.items.filter(item => item.isDoor) || [];
                  const stairs = currentCategory?.items.filter(item => item.objectType === "staircase") || [];
                  const others = currentCategory?.items.filter(item => !item.isWall && !item.isDoor && item.objectType !== "staircase") || [];
                  
                  return (
                    <>
                      {walls.length > 0 && (
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", width: "100%", alignItems: "center" }}>
                          {/* Basic Wall */}
                          {basicWall && (
                            <button
                              key={basicWall.id}
                              onClick={() => setSelectedTool(basicWall.id)}
                              style={{
                                minWidth: "70px",
                                height: "80px",
                                padding: "8px",
                                borderRadius: "10px",
                                border: "2px solid",
                                borderColor: selectedTool === basicWall.id ? "rgba(245, 158, 11, 0.7)" : "rgba(255,255,255,0.1)",
                                background: selectedTool === basicWall.id
                                  ? "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.08))"
                                  : "rgba(255,255,255,0.03)",
                                cursor: "pointer",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                transition: "all 0.15s",
                                flexShrink: 0,
                              }}
                              onMouseEnter={(e) => {
                                if (selectedTool !== basicWall.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (selectedTool !== basicWall.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                                }
                              }}
                            >
                              {basicWall.icon ? (
                                <span style={{ fontSize: "28px" }}>{basicWall.icon}</span>
                              ) : (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundColor: basicWall.color,
                                    border: selectedTool === basicWall.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              )}
                              <span
                                style={{
                                  fontSize: "9px",
                                  fontWeight: "500",
                                  color: selectedTool === basicWall.id ? "#f59e0b" : "rgba(255,255,255,0.6)",
                                  textAlign: "center",
                                  lineHeight: "1.2",
                                  maxWidth: "60px",
                                }}
                              >
                                {basicWall.name}
                              </span>
                            </button>
                          )}
                          
                          {/* 10px Gap */}
                          {basicWall && texturedWalls.length > 0 && (
                            <div style={{ width: "10px" }} />
                          )}
                          
                          {/* Textured Walls */}
                          {texturedWalls.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setSelectedTool(item.id)}
                              style={{
                                minWidth: "70px",
                                height: "80px",
                                padding: "8px",
                                borderRadius: "10px",
                                border: "2px solid",
                                borderColor: selectedTool === item.id ? "rgba(245, 158, 11, 0.7)" : "rgba(255,255,255,0.1)",
                                background: selectedTool === item.id
                                  ? "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.08))"
                                  : "rgba(255,255,255,0.03)",
                                cursor: "pointer",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                transition: "all 0.15s",
                                flexShrink: 0,
                              }}
                              onMouseEnter={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                                }
                              }}
                            >
                              {item.texture ? (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundImage: `url(${item.texture})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              ) : item.icon ? (
                                <span style={{ fontSize: "28px" }}>{item.icon}</span>
                              ) : (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundColor: item.color,
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              )}
                              <span
                                style={{
                                  fontSize: "9px",
                                  fontWeight: "500",
                                  color: selectedTool === item.id ? "#f59e0b" : "rgba(255,255,255,0.6)",
                                  textAlign: "center",
                                  lineHeight: "1.2",
                                  maxWidth: "60px",
                                }}
                              >
                                {item.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {doors.length > 0 && (
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", width: "100%" }}>
                          {doors.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setSelectedTool(item.id)}
                              style={{
                                minWidth: "70px",
                                height: "80px",
                                padding: "8px",
                                borderRadius: "10px",
                                border: "2px solid",
                                borderColor: selectedTool === item.id ? "rgba(245, 158, 11, 0.7)" : "rgba(255,255,255,0.1)",
                                background: selectedTool === item.id
                                  ? "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.08))"
                                  : "rgba(255,255,255,0.03)",
                                cursor: "pointer",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                transition: "all 0.15s",
                                flexShrink: 0,
                              }}
                              onMouseEnter={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                                }
                              }}
                            >
                              {item.texture ? (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundImage: `url(${item.texture})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              ) : item.icon ? (
                                <span style={{ fontSize: "28px" }}>{item.icon}</span>
                              ) : (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundColor: item.color,
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              )}
                              <span
                                style={{
                                  fontSize: "9px",
                                  fontWeight: "500",
                                  color: selectedTool === item.id ? "#f59e0b" : "rgba(255,255,255,0.6)",
                                  textAlign: "center",
                                  lineHeight: "1.2",
                                  maxWidth: "60px",
                                }}
                              >
                                {item.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {stairs.length > 0 && (
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", width: "100%" }}>
                          {stairs.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setSelectedTool(item.id)}
                              style={{
                                minWidth: "70px",
                                height: "80px",
                                padding: "8px",
                                borderRadius: "10px",
                                border: "2px solid",
                                borderColor: selectedTool === item.id ? "rgba(245, 158, 11, 0.7)" : "rgba(255,255,255,0.1)",
                                background: selectedTool === item.id
                                  ? "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.08))"
                                  : "rgba(255,255,255,0.03)",
                                cursor: "pointer",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                transition: "all 0.15s",
                                flexShrink: 0,
                              }}
                              onMouseEnter={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                                }
                              }}
                            >
                              {item.texture ? (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundImage: `url(${item.texture})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              ) : item.icon ? (
                                <span style={{ fontSize: "28px" }}>{item.icon}</span>
                              ) : (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundColor: item.color,
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              )}
                              <span
                                style={{
                                  fontSize: "9px",
                                  fontWeight: "500",
                                  color: selectedTool === item.id ? "#f59e0b" : "rgba(255,255,255,0.6)",
                                  textAlign: "center",
                                  lineHeight: "1.2",
                                  maxWidth: "60px",
                                }}
                              >
                                {item.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {others.length > 0 && (
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", width: "100%" }}>
                          {others.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setSelectedTool(item.id)}
                              style={{
                                minWidth: "70px",
                                height: "80px",
                                padding: "8px",
                                borderRadius: "10px",
                                border: "2px solid",
                                borderColor: selectedTool === item.id ? "rgba(245, 158, 11, 0.7)" : "rgba(255,255,255,0.1)",
                                background: selectedTool === item.id
                                  ? "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.08))"
                                  : "rgba(255,255,255,0.03)",
                                cursor: "pointer",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                transition: "all 0.15s",
                                flexShrink: 0,
                              }}
                              onMouseEnter={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (selectedTool !== item.id) {
                                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                                }
                              }}
                            >
                              {item.texture ? (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundImage: `url(${item.texture})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              ) : item.icon ? (
                                <span style={{ fontSize: "28px" }}>{item.icon}</span>
                              ) : (
                                <div
                                  style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "6px",
                                    backgroundColor: item.color,
                                    border: selectedTool === item.id ? "2px solid #f59e0b" : "1px solid rgba(255,255,255,0.15)",
                                  }}
                                />
                              )}
                              <span
                                style={{
                                  fontSize: "9px",
                                  fontWeight: "500",
                                  color: selectedTool === item.id ? "#f59e0b" : "rgba(255,255,255,0.6)",
                                  textAlign: "center",
                                  lineHeight: "1.2",
                                  maxWidth: "60px",
                                }}
                              >
                                {item.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
