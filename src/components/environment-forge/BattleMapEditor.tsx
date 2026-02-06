"use client";

import React, { useState, useRef, useEffect, useCallback, useImperativeHandle, forwardRef } from "react";
import {
  GridType,
  BattleMapHandle,
  BattleMapProps,
  MapData,
  PaintedCell,
  WallEdge,
  DoorEdge,
  Light,
  MapObject,
  SpawnPoint,
  CellCoordinates,
  LightPlacementMode,
  EdgeDirection,
  MAP_SIZE,
} from "@/types/battleMap";
// Re-export types for consumers of this module
export type { BattleMapHandle, MapData } from "@/types/battleMap";
import {
  getCellDimensions,
  getCellCenter,
  cellToNormalized,
  findPaintedCellAt,
  rescaleCoordinateItems,
  rescaleNormalizedItems,
  rescaleSpawnPoint,
} from "@/utils/battleMapUtils";
import {
  useMapDataInitialization,
  useRotationControls,
  useSaveShortcut,
  useTestModeNotification,
  useRunningStateNotification,
  useEditModePanning,
  useTestModeMovement,
  useKeyboardInput,
  useMouseUpHandler,
  useWallClickHandler,
  useDoorClickHandler,
  useLightClickHandler,
  useLightPlaceHandler,
  useObjectPlaceHandler,
  PlayerDirection,
} from "@/hooks/useBattleMap";
import { BATTLE_MAP_COLOR_PALETTE } from "@/lib/battleMapConstants";
import { HeaderToolbar } from "./header";
import BattleMap3D from "./BattleMap3D";

const BattleMap = forwardRef<BattleMapHandle, BattleMapProps>(
  (
    {
      gridWidth,
      gridHeight,
      feetPerCell = 5,
      zoom = 1,
      onZoomChange,
      gridType = "squares",
      onGridTypeChange,
      paintColor,
      paintTexture,
      paintLight,
      objectType,
      objectTexture,
      objectRotation = 0,
      lightsEnabled = true,
      onLightsEnabledChange,
      useLOD = false,
      showCollisions = false,
      toolMode = "paint",
      lightRadius = 3,
      lightColor = "#FFAA00",
      lightPlacementMode = 'grid',
      onLightPlacementModeChange,
      doorSize,
      backgroundMap = null,
      onSave,
      initialData = null,
      onTestModeChange,
      onRunningChange,
    },
    ref
  ) => {
    // Refs
    const containerRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const playerTokenRef = useRef<SVGGElement>(null);
    const savedPanRef = useRef({ x: 0, y: 0 });
    const panRef = useRef({ x: 0, y: 0 });
    const zoomRef = useRef(1);
    const wallsRef = useRef<WallEdge[]>([]);
    const doorsRef = useRef<DoorEdge[]>([]);
    const openDoorsRef = useRef<Set<string>>(new Set());
    const objectsRef = useRef<MapObject[]>([]);
    const paintedCellsRef = useRef<PaintedCell[]>([]);
    const keysPressedRef = useRef<Set<string>>(new Set());
    const isRunningRef = useRef(false);
    const playerPosRef = useRef({ x: 0, y: 0 });
    const playerDirectionRef = useRef<PlayerDirection>('front');
    const walkingLegRef = useRef<'left' | 'right'>('left');
    const playerFacingAngleRef = useRef<number>(0);
    const playerElevationRef = useRef<number>(0);
    const cameraAngleRef = useRef<number>(Math.PI); // Camera rotation angle for camera-relative movement

    // State
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [playerMoving, setPlayerMoving] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [playerDirection, setPlayerDirection] = useState<PlayerDirection>('front');
    const [walkingLeg, setWalkingLeg] = useState<'left' | 'right'>('left');
    const [playerFacingAngle, setPlayerFacingAngle] = useState(0);
    const [playerElevation, setPlayerElevation] = useState(0);
    const [paintedCells, setPaintedCells] = useState<PaintedCell[]>([]);
    const [walls, setWalls] = useState<WallEdge[]>([]);
    const [doors, setDoors] = useState<DoorEdge[]>([]);
    const [lights, setLights] = useState<Light[]>([]);
    const [objects, setObjects] = useState<MapObject[]>([]);
    const [playerSpawn, setPlayerSpawn] = useState<SpawnPoint | null>(null);
    const [currentColor, setCurrentColor] = useState(paintColor || "#4a90d9");
    const [currentTexture, setCurrentTexture] = useState<string | null>(paintTexture || null);
    const [currentLight, setCurrentLight] = useState<number | undefined>(paintLight);
    const [hoveredEdge, setHoveredEdge] = useState<{ col: number; row: number; edge: EdgeDirection } | null>(null);
    const [isDrawingWall, setIsDrawingWall] = useState(false);
    const [selectedCell, setSelectedCell] = useState<PaintedCell | null>(null);
    const [selectedWall, setSelectedWall] = useState<WallEdge | null>(null);
    const [selectedDoor, setSelectedDoor] = useState<DoorEdge | null>(null);
    const [selectedObject, setSelectedObject] = useState<MapObject | null>(null);
    const [previewRotation, setPreviewRotation] = useState(0);
    const [mouseGridPos, setMouseGridPos] = useState<{ x: number; y: number } | null>(null);
    const [isTestMode, setIsTestMode] = useState(false);
    const [openDoors, setOpenDoors] = useState<Set<string>>(new Set());
    const [openChests, setOpenChests] = useState<Set<string>>(new Set());
    const [showCoordinates, setShowCoordinates] = useState(false);
    const [hoveredCell, setHoveredCell] = useState<CellCoordinates | null>(null);
    const [currentFloor, setCurrentFloor] = useState(0); // Floor level: -2 to 2, 0 is ground

    // Keep refs in sync with state
    wallsRef.current = walls;
    doorsRef.current = doors;
    openDoorsRef.current = openDoors;
    objectsRef.current = objects;
    paintedCellsRef.current = paintedCells;
    zoomRef.current = zoom;

    // Calculate cell size and dimensions
    const cellSize = MAP_SIZE / Math.max(gridWidth, gridHeight);
    const dims = getCellDimensions(gridType, cellSize);
    const mapWidth = gridWidth * dims.horizontalSpacing + dims.width / 2;
    const mapHeight = gridHeight * dims.verticalSpacing + dims.height / 2;
    const wallHeight = 2.05; // Standard wall/floor height

    // Update color/texture when props change
    useEffect(() => {
      if (paintColor) {
        setCurrentColor(paintColor);
      }
      setCurrentTexture(paintTexture || null);
      setCurrentLight(paintLight);
    }, [paintColor, paintTexture, paintLight]);

    // Initialize player elevation when entering test mode based on spawn point floor
    useEffect(() => {
      if (isTestMode && playerSpawn) {
        const spawnFloor = playerSpawn.floor ?? 0;
        const floorHeight = 2.05;
        const initialElevation = spawnFloor * floorHeight;
        
        // Set both the ref and state
        playerElevationRef.current = initialElevation;
        setPlayerElevation(initialElevation);
        setCurrentFloor(spawnFloor);
      }
    }, [isTestMode]); // Only run when entering test mode

    // Auto-update current floor based on player elevation in test mode
    useEffect(() => {
      if (isTestMode) {
        const floorHeight = 2.05;
        const calculatedFloor = Math.round(playerElevation / floorHeight);
        const clampedFloor = Math.max(-2, Math.min(2, calculatedFloor));
        if (clampedFloor !== currentFloor) {
          setCurrentFloor(clampedFloor);
        }
      }
    }, [isTestMode, playerElevation, currentFloor]);

    // Only sync panRef from state when NOT using WASD
    const wasdActive =
      keysPressedRef.current.has("w") ||
      keysPressedRef.current.has("a") ||
      keysPressedRef.current.has("s") ||
      keysPressedRef.current.has("d");
    if (!wasdActive) {
      panRef.current = pan;
    }

    // Initialize hooks
    useMapDataInitialization(
      initialData,
      setPaintedCells,
      setWalls,
      setDoors,
      setLights,
      setObjects,
      setPlayerSpawn
    );

    useRotationControls(gridType, setPreviewRotation);
    useTestModeNotification(isTestMode, onTestModeChange);
    useRunningStateNotification(isRunning, onRunningChange);
    useMouseUpHandler(setIsDrawingWall);

    // Handle save
    const handleSave = useCallback(() => {
      if (onSave) {
        const mapData: MapData = {
          version: 1,
          gridWidth,
          gridHeight,
          gridType: gridType || "squares",
          feetPerCell,
          paintedCells,
          walls,
          doors,
          lights,
          objects,
          playerSpawn,
          backgroundMap,
        };
        console.log("Saving map data:", mapData);
        onSave(mapData);
      }
    }, [onSave, gridWidth, gridHeight, gridType, feetPerCell, paintedCells, walls, doors, lights, objects, playerSpawn, backgroundMap]);

    useSaveShortcut(handleSave);

    useEditModePanning(isTestMode, keysPressedRef, panRef, zoomRef, svgRef, setPan);

    useTestModeMovement(
      isTestMode,
      cellSize,
      gridWidth,
      gridHeight,
      wallHeight,
      dims,
      keysPressedRef,
      isRunningRef,
      playerPosRef,
      playerTokenRef,
      containerRef,
      svgRef,
      wallsRef,
      doorsRef,
      openDoorsRef,
      objectsRef,
      paintedCellsRef,
      gridType,
      playerDirectionRef,
      setPlayerMoving,
      setPlayerDirection,
      walkingLegRef,
      setWalkingLeg,
      playerFacingAngleRef,
      setPlayerFacingAngle,
      playerElevationRef,
      setPlayerElevation,
      cameraAngleRef
    );

    useKeyboardInput(
      isTestMode,
      keysPressedRef,
      isRunningRef,
      setIsRunning,
      setIsTestMode,
      selectedCell,
      selectedWall,
      selectedDoor,
      setSelectedCell,
      setSelectedWall,
      setSelectedDoor,
      zoom,
      savedPanRef,
      setPan,
      svgRef,
      doorsRef,
      objectsRef,
      playerPosRef,
      cellSize,
      gridType,
      dims,
      gridWidth,
      gridHeight,
      setOpenDoors,
      setOpenChests
    );

    // Expose ref handle
    useImperativeHandle(
      ref,
      () => ({
        save: handleSave,
        clear: () => {
          setPaintedCells([]);
          setWalls([]);
          setDoors([]);
          setLights([]);
          setObjects([]);
          setPlayerSpawn(null);
        },
        rescaleGrid: (oldSize: number, newSize: number) => {
          // Use utility functions for rescaling
          setWalls(prev => rescaleCoordinateItems(prev, oldSize, newSize));
          setDoors(prev => rescaleCoordinateItems(prev, oldSize, newSize));
          setPaintedCells(prev => rescaleNormalizedItems(prev, oldSize, newSize));
          setLights(prev => rescaleNormalizedItems(prev, oldSize, newSize));
          setObjects(prev => rescaleNormalizedItems(prev, oldSize, newSize));
          setPlayerSpawn(prev => rescaleSpawnPoint(prev, oldSize, newSize));
        },
        toggleTestMode: () => {
          if (!isTestMode) {
            let startX: number, startY: number;
            if (playerSpawn) {
              startX = playerSpawn.x * mapWidth;
              startY = playerSpawn.y * mapHeight;
            } else {
              const centerCol = Math.floor(gridWidth / 2);
              const centerRow = Math.floor(gridHeight / 2);
              const center = getCellCenter(centerCol, centerRow, gridType, dims, cellSize);
              startX = center.x;
              startY = center.y;
            }
            playerPosRef.current = { x: startX, y: startY };
            if (playerTokenRef.current) {
              playerTokenRef.current.setAttribute("transform", `translate(${startX}, ${startY})`);
            }
            savedPanRef.current = { ...pan };
            const container = containerRef.current;
            if (container && svgRef.current) {
              const containerWidth = container.clientWidth;
              const containerHeight = container.clientHeight;
              const newPanX = containerWidth / 2 - startX * zoom;
              const newPanY = containerHeight / 2 - startY * zoom;
              setPan({ x: newPanX, y: newPanY });
              panRef.current = { x: newPanX, y: newPanY };
              svgRef.current.style.transform = `translate(${newPanX}px, ${newPanY}px) scale(${zoom})`;
            }
            keysPressedRef.current.clear();
            isRunningRef.current = false;
            setIsRunning(false);
          } else {
            setPan(savedPanRef.current);
            panRef.current = savedPanRef.current;
            if (svgRef.current) {
              svgRef.current.style.transform = `translate(${savedPanRef.current.x}px, ${savedPanRef.current.y}px) scale(${zoom})`;
            }
            keysPressedRef.current.clear();
          }
          setIsTestMode(!isTestMode);
        },
        isTestMode: () => isTestMode,
        isRunning: () => isRunning,
        showCoordinates: () => showCoordinates,
        setShowCoordinates: (show: boolean) => setShowCoordinates(show),
      }),
      [handleSave, isTestMode, isRunning, showCoordinates, playerSpawn, pan, zoom, gridWidth, gridHeight, mapWidth, mapHeight, gridType, dims, cellSize]
    );

    // Cell click handler
    const handleCellClick = useCallback(
      (col: number, row: number) => {
        if (toolMode === "wall") return;

        const normalized = cellToNormalized(col, row, gridType, dims, cellSize);
        const tolerance = 0.5 / Math.max(gridWidth, gridHeight);

        // Handle selected object placement
        if (selectedObject) {
          if (selectedObject.type === "light" && selectedObject.light) {
            setLights((prev) => [
              ...prev,
              { x: normalized.x, y: normalized.y, radius: selectedObject.light!.radius, color: selectedObject.light!.color },
            ]);
            setSelectedObject(null);
            return;
          }

          if (selectedObject.type === "door" && selectedObject.door) {
            const newDoor = { ...selectedObject.door, col, row };
            setDoors((prev) => [...prev, newDoor]);
            setSelectedObject(null);
            return;
          }

          if (selectedObject.type === "spawn") {
            setPlayerSpawn({ x: normalized.x, y: normalized.y });
            setSelectedObject(null);
            return;
          }

          const existingIndex = objects.findIndex((o) => {
            const dx = Math.abs(o.x - normalized.x);
            const dy = Math.abs(o.y - normalized.y);
            return dx < tolerance && dy < tolerance;
          });

          if (existingIndex >= 0) {
            setObjects((prev) => prev.filter((_, i) => i !== existingIndex));
          }

          const placedObject: MapObject = {
            ...selectedObject,
            id: `${selectedObject.type}-${Date.now()}`,
            x: normalized.x,
            y: normalized.y,
            rotation: previewRotation,
          };
          setObjects((prev) => [...prev, placedObject]);
          setSelectedObject(null);
          return;
        }

        // Handle selected cell placement
        if (selectedCell) {
          const existingIndex = paintedCells.findIndex((c) => {
            const dx = Math.abs(c.x - normalized.x);
            const dy = Math.abs(c.y - normalized.y);
            return dx < tolerance && dy < tolerance && (c.floor ?? 0) === currentFloor;
          });

          if (existingIndex >= 0) {
            setPaintedCells((prev) => prev.filter((_, i) => i !== existingIndex));
          }

          setPaintedCells((prev) => [
            ...prev,
            {
              x: normalized.x,
              y: normalized.y,
              color: selectedCell.color,
              texture: selectedCell.texture,
              light: selectedCell.light,
              shapeType: selectedCell.shapeType || gridType,
              floor: currentFloor,
            },
          ]);
          setSelectedCell(null);
          return;
        }

        // Select mode
        if (toolMode === "select") {
          const existingObject = objects.find((o) => {
            const dx = Math.abs(o.x - normalized.x);
            const dy = Math.abs(o.y - normalized.y);
            return dx < tolerance && dy < tolerance;
          });

          if (existingObject) {
            setObjects((prev) => prev.filter((o) => o.id !== existingObject.id));
            setSelectedObject(existingObject);
            setPreviewRotation(existingObject.rotation || 0);
            return;
          }

          const existingLight = lights.find((l) => {
            const dx = Math.abs(l.x - normalized.x);
            const dy = Math.abs(l.y - normalized.y);
            return dx < tolerance && dy < tolerance;
          });

          if (existingLight) {
            setLights((prev) => prev.filter((l) => l !== existingLight));
            setSelectedObject({
              id: `light-${Date.now()}`,
              type: "light",
              x: existingLight.x,
              y: existingLight.y,
              color: existingLight.color,
              light: { radius: existingLight.radius, color: existingLight.color },
            });
            return;
          }

          const edgeDirections: EdgeDirection[] = ["top", "right", "bottom", "left"];
          for (const edge of edgeDirections) {
            const existingDoor = doors.find((d) => d.col === col && d.row === row && d.edge === edge);
            if (existingDoor) {
              setDoors((prev) => prev.filter((d) => d !== existingDoor));
              setSelectedObject({
                id: `door-${Date.now()}`,
                type: "door",
                x: normalized.x,
                y: normalized.y,
                door: existingDoor,
              });
              return;
            }
          }

          if (playerSpawn) {
            const dx = Math.abs(playerSpawn.x - normalized.x);
            const dy = Math.abs(playerSpawn.y - normalized.y);
            if (dx < tolerance && dy < tolerance) {
              const spawnPos = { ...playerSpawn };
              setPlayerSpawn(null);
              setSelectedObject({
                id: `spawn-${Date.now()}`,
                type: "spawn",
                x: spawnPos.x,
                y: spawnPos.y,
              });
              return;
            }
          }

          return;
        }

        // Spawn mode
        if (toolMode === "spawn") {
          setPlayerSpawn({ x: normalized.x, y: normalized.y });
          return;
        }

        // Erase mode - delete anything at this location
        if (toolMode === "erase") {
          // Remove painted cell
          const existingCellIndex = paintedCells.findIndex((c) => {
            const dx = Math.abs(c.x - normalized.x);
            const dy = Math.abs(c.y - normalized.y);
            return dx < tolerance && dy < tolerance && (c.floor ?? 0) === currentFloor;
          });
          if (existingCellIndex >= 0) {
            setPaintedCells((prev) => prev.filter((_, i) => i !== existingCellIndex));
            return;
          }

          // Remove object
          const existingObjectIndex = objects.findIndex((o) => {
            const dx = Math.abs(o.x - normalized.x);
            const dy = Math.abs(o.y - normalized.y);
            return dx < tolerance && dy < tolerance && (o.floor ?? 0) === currentFloor;
          });
          if (existingObjectIndex >= 0) {
            setObjects((prev) => prev.filter((_, i) => i !== existingObjectIndex));
            return;
          }

          // Remove light
          const existingLightIndex = lights.findIndex((l) => {
            const dx = Math.abs(l.x - normalized.x);
            const dy = Math.abs(l.y - normalized.y);
            return dx < tolerance && dy < tolerance && (l.floor ?? 0) === currentFloor;
          });
          if (existingLightIndex >= 0) {
            setLights((prev) => prev.filter((_, i) => i !== existingLightIndex));
            return;
          }

          // Remove spawn point
          if (playerSpawn) {
            const dx = Math.abs(playerSpawn.x - normalized.x);
            const dy = Math.abs(playerSpawn.y - normalized.y);
            if (dx < tolerance && dy < tolerance) {
              setPlayerSpawn(null);
              return;
            }
          }

          return;
        }

        // Object mode
        if (toolMode === "object" && objectType) {
          const existingIndex = objects.findIndex((o) => {
            const dx = Math.abs(o.x - normalized.x);
            const dy = Math.abs(o.y - normalized.y);
            return dx < tolerance && dy < tolerance;
          });

          if (existingIndex >= 0) {
            setObjects((prev) => prev.filter((_, i) => i !== existingIndex));
          } else {
            const newObject: MapObject = {
              id: `${objectType}-${Date.now()}`,
              type: objectType,
              x: normalized.x,
              y: normalized.y,
              texture: objectTexture,
              color: currentColor,
              rotation: objectRotation,
              floor: currentFloor,
            };
            setObjects((prev) => [...prev, newObject]);
          }
          return;
        }

        // Light mode
        if (toolMode === "light") {
          const existingLightIndex = lights.findIndex((l) => {
            const dx = Math.abs(l.x - normalized.x);
            const dy = Math.abs(l.y - normalized.y);
            return dx < tolerance && dy < tolerance && (l.floor ?? 0) === currentFloor;
          });

          if (existingLightIndex >= 0) {
            setLights((prev) => prev.filter((_, i) => i !== existingLightIndex));
          } else {
            setLights((prev) => [...prev, { x: normalized.x, y: normalized.y, radius: lightRadius, color: lightColor, floor: currentFloor }]);
          }
        } else {
          // Paint mode - replace existing tile or add new one
          const existingIndex = paintedCells.findIndex((c) => {
            const dx = Math.abs(c.x - normalized.x);
            const dy = Math.abs(c.y - normalized.y);
            return dx < tolerance && dy < tolerance && (c.floor ?? 0) === currentFloor;
          });

          const newTile = { x: normalized.x, y: normalized.y, color: currentColor, texture: currentTexture, light: currentLight, shapeType: gridType, floor: currentFloor };

          if (existingIndex >= 0) {
            // Replace existing tile with new one
            setPaintedCells((prev) => prev.map((cell, i) => i === existingIndex ? newTile : cell));
          } else {
            // Add new tile
            setPaintedCells((prev) => [...prev, newTile]);
          }
        }
      },
      [
        toolMode,
        gridType,
        dims,
        cellSize,
        gridWidth,
        gridHeight,
        selectedObject,
        selectedCell,
        previewRotation,
        objects,
        lights,
        doors,
        playerSpawn,
        objectType,
        objectTexture,
        currentColor,
        currentTexture,
        currentLight,
        lightRadius,
        lightColor,
        paintedCells,
        currentFloor,
      ]
    );

    // Cell right click handler
    const handleCellRightClick = useCallback(
      (e: React.MouseEvent, col: number, row: number) => {
        e.preventDefault();

        if (selectedObject) {
          setSelectedObject(null);
          return;
        }

        if (selectedCell) {
          setSelectedCell(null);
          return;
        }

        const normalized = cellToNormalized(col, row, gridType, dims, cellSize);
        const tolerance = 0.5 / Math.max(gridWidth, gridHeight);

        const existingObject = objects.find((o) => {
          const dx = Math.abs(o.x - normalized.x);
          const dy = Math.abs(o.y - normalized.y);
          return dx < tolerance && dy < tolerance;
        });

        if (existingObject) {
          setObjects((prev) => prev.filter((o) => o.id !== existingObject.id));
          setSelectedObject(existingObject);
          setPreviewRotation(existingObject.rotation || 0);
          return;
        }

        const existingCell = findPaintedCellAt(col, row, paintedCells, gridType, dims, cellSize, gridWidth, gridHeight);
        if (existingCell) {
          setPaintedCells((prev) =>
            prev.filter((c) => {
              const dx = Math.abs(c.x - existingCell.x);
              const dy = Math.abs(c.y - existingCell.y);
              return dx >= tolerance || dy >= tolerance;
            })
          );
          setSelectedCell(existingCell);
          setSelectedWall(null);
          setSelectedObject(null);
        } else {
          setSelectedCell(null);
          setSelectedObject(null);
        }
      },
      [selectedObject, selectedCell, gridType, dims, cellSize, gridWidth, gridHeight, objects, paintedCells]
    );

    // Wall click handler
    const handleWallClick = useCallback(
      (col: number, row: number, edge: EdgeDirection, forceAdd: boolean = false) => {
        if (gridType !== "squares") return;

        // Erase mode - only remove walls, never add
        if (toolMode === "erase") {
          setWalls((prev) => {
            const existingIndex = prev.findIndex((w) => w.col === col && w.row === row && w.edge === edge && (w.floor ?? 0) === currentFloor);
            if (existingIndex >= 0) {
              return prev.filter((_, i) => i !== existingIndex);
            }
            return prev;
          });
          // Also remove any doors at this location
          setDoors((prev) => {
            const existingIndex = prev.findIndex((d) => d.col === col && d.row === row && d.edge === edge && (d.floor ?? 0) === currentFloor);
            if (existingIndex >= 0) {
              return prev.filter((_, i) => i !== existingIndex);
            }
            return prev;
          });
          return;
        }

        if (selectedWall) {
          // Always overwrite - remove existing and add new
          setWalls((prev) => {
            const filtered = prev.filter((w) => !(w.col === col && w.row === row && w.edge === edge && (w.floor ?? 0) === currentFloor));
            return [...filtered, { col, row, edge, texture: selectedWall.texture, color: selectedWall.color, floor: currentFloor }];
          });
          setSelectedWall(null);
          return;
        }

        // Use functional setState to ensure we're working with the latest state
        setWalls((prev) => {
          const existingIndex = prev.findIndex((w) => w.col === col && w.row === row && w.edge === edge && (w.floor ?? 0) === currentFloor);
          
          if (existingIndex >= 0) {
            const existingWall = prev[existingIndex];
            // Check if clicking same wall type (same texture and color)
            const isSameWallType = existingWall.texture === currentTexture && existingWall.color === currentColor;
            
            if (!forceAdd && isSameWallType) {
              // Click on existing wall of same type removes it (toggle off)
              return prev.filter((_, i) => i !== existingIndex);
            } else {
              // Different wall type or force add - replace with new wall
              const filtered = prev.filter((_, i) => i !== existingIndex);
              return [...filtered, { col, row, edge, texture: currentTexture, color: currentColor, floor: currentFloor }];
            }
          } else {
            return [...prev, { col, row, edge, texture: currentTexture, color: currentColor, floor: currentFloor }];
          }
        });
      },
      [gridType, selectedWall, currentTexture, currentColor, currentFloor, toolMode]
    );

    // Light click handler for 3D view
    const handleLightClick = useCallback(
      (col: number, row: number) => {
        const normalized = cellToNormalized(col, row, gridType, dims, cellSize);
        const tolerance = 0.5 / Math.max(gridWidth, gridHeight);

        const existingLightIndex = lights.findIndex((l) => {
          const dx = Math.abs(l.x - normalized.x);
          const dy = Math.abs(l.y - normalized.y);
          return dx < tolerance && dy < tolerance && (l.floor ?? 0) === currentFloor;
        });

        if (existingLightIndex >= 0) {
          setLights((prev) => prev.filter((_, i) => i !== existingLightIndex));
        } else {
          setLights((prev) => [...prev, { x: normalized.x, y: normalized.y, radius: lightRadius, color: lightColor, floor: currentFloor }]);
        }
      },
      [gridType, dims, cellSize, gridWidth, gridHeight, lights, lightRadius, lightColor, currentFloor]
    );

    // Light place handler for free placement mode in 3D view
    const handleLightPlace = useCallback(
      (lightData: Omit<Light, 'radius' | 'color'>) => {
        const tolerance = 0.02; // Smaller tolerance for free placement

        // Check if there's already a light very close (for removal)
        const existingLightIndex = lights.findIndex((l) => {
          const dx = Math.abs(l.x - lightData.x);
          const dy = Math.abs(l.y - lightData.y);
          return dx < tolerance && dy < tolerance && (l.floor ?? 0) === currentFloor;
        });

        if (existingLightIndex >= 0) {
          setLights((prev) => prev.filter((_, i) => i !== existingLightIndex));
        } else {
          setLights((prev) => [...prev, { 
            x: lightData.x, 
            y: lightData.y, 
            radius: lightRadius, 
            color: lightColor,
            wallAttachment: lightData.wallAttachment,
            floor: currentFloor
          }]);
        }
      },
      [lights, lightRadius, lightColor, currentFloor]
    );

    // Object place handler for 3D view
    const handleObjectPlace = useCallback(
      (x: number, y: number, type: string) => {
        const tolerance = 0.02;

        // Check if there's already an object close by (for removal)
        const existingIndex = objects.findIndex((o) => {
          const dx = Math.abs(o.x - x);
          const dy = Math.abs(o.y - y);
          return dx < tolerance && dy < tolerance && (o.floor ?? 0) === currentFloor;
        });

        if (existingIndex >= 0) {
          setObjects((prev) => prev.filter((_, i) => i !== existingIndex));
        } else {
          const newObject: MapObject = {
            id: `${type}-${Date.now()}`,
            type: type,
            x: x,
            y: y,
            texture: objectTexture,
            color: currentColor,
            rotation: objectRotation,
            floor: currentFloor,
          };
          setObjects((prev) => [...prev, newObject]);
        }
      },
      [objects, objectTexture, currentColor, objectRotation, currentFloor]
    );

    // Direct erase handlers for 3D components
    const handleEraseCell = useCallback((cellIndex: number) => {
      setPaintedCells((prev) => prev.filter((_, i) => i !== cellIndex));
    }, []);

    const handleEraseWall = useCallback((col: number, row: number, edge: EdgeDirection) => {
      setWalls((prev) => prev.filter(w => 
        !(w.col === col && w.row === row && w.edge === edge && (w.floor ?? 0) === currentFloor)
      ));
    }, [currentFloor]);

    const handleEraseDoor = useCallback((col: number, row: number, edge: EdgeDirection) => {
      setDoors((prev) => prev.filter(d => 
        !(d.col === col && d.row === row && d.edge === edge && (d.floor ?? 0) === currentFloor)
      ));
      // Also remove the wall behind the door
      setWalls((prev) => prev.filter(w => 
        !(w.col === col && w.row === row && w.edge === edge && (w.floor ?? 0) === currentFloor)
      ));
    }, [currentFloor]);

    const handleEraseLight = useCallback((lightIndex: number) => {
      setLights((prev) => prev.filter((_, i) => i !== lightIndex));
    }, []);

    const handleEraseObject = useCallback((objectId: string) => {
      setObjects((prev) => prev.filter(o => o.id !== objectId));
    }, []);

    const handleEraseSpawn = useCallback(() => {
      setPlayerSpawn(null);
    }, []);

    // Wall right click handler
    const handleWallRightClick = useCallback(
      (e: React.MouseEvent, col: number, row: number, edge: EdgeDirection) => {
        e.preventDefault();
        e.stopPropagation();

        const existingWall = walls.find((w) => w.col === col && w.row === row && w.edge === edge);
        if (existingWall) {
          setWalls((prev) => prev.filter((w) => !(w.col === col && w.row === row && w.edge === edge)));
          setSelectedWall(existingWall);
          setSelectedCell(null);
        } else {
          setSelectedWall(null);
        }
      },
      [walls]
    );

    // Wall drag enter handler
    const handleWallDragEnter = useCallback(
      (col: number, row: number, edge: EdgeDirection) => {
        setHoveredEdge({ col, row, edge });
        if (isDrawingWall) {
          handleWallClick(col, row, edge, true);
        }
      },
      [isDrawingWall, handleWallClick]
    );

    // Door click handler - also creates a wall at the position if one doesn't exist
    const handleDoorClick = useCallback(
      (col: number, row: number, edge: EdgeDirection) => {
        if (gridType !== "squares") return;

        // Check if there's already a wall at this position
        const hasWall = walls.some(w => 
          w.col === col && w.row === row && w.edge === edge && (w.floor ?? 0) === currentFloor
        );

        if (selectedDoor) {
          const existingIndex = doors.findIndex((d) => 
            d.col === col && d.row === row && d.edge === edge && (d.floor ?? 0) === currentFloor
          );

          if (existingIndex >= 0) {
            setDoors((prev) => prev.filter((_, i) => i !== existingIndex));
          }

          // Create wall if it doesn't exist
          if (!hasWall) {
            setWalls((prev) => [...prev, { col, row, edge, color: currentColor, floor: currentFloor }]);
          }

          setDoors((prev) => [...prev, { col, row, edge, texture: selectedDoor.texture, color: selectedDoor.color, floor: currentFloor, size: doorSize }]);
          setSelectedDoor(null);
          return;
        }

        const existingIndex = doors.findIndex((d) => 
          d.col === col && d.row === row && d.edge === edge && (d.floor ?? 0) === currentFloor
        );

        if (existingIndex >= 0) {
          // Removing a door - also remove the associated wall
          setDoors((prev) => prev.filter((_, i) => i !== existingIndex));
          // Optionally remove the wall too when removing the door
          setWalls((prev) => prev.filter(w => 
            !(w.col === col && w.row === row && w.edge === edge && (w.floor ?? 0) === currentFloor)
          ));
        } else {
          // Create wall if it doesn't exist
          if (!hasWall) {
            setWalls((prev) => [...prev, { col, row, edge, color: currentColor, floor: currentFloor }]);
          }
          setDoors((prev) => [...prev, { col, row, edge, texture: currentTexture, color: currentColor, floor: currentFloor, size: doorSize }]);
        }
      },
      [gridType, selectedDoor, doors, walls, currentTexture, currentColor, currentFloor, doorSize]
    );

    // Door right click handler
    const handleDoorRightClick = useCallback(
      (e: React.MouseEvent, col: number, row: number, edge: EdgeDirection) => {
        e.preventDefault();
        e.stopPropagation();

        const existingDoor = doors.find((d) => d.col === col && d.row === row && d.edge === edge);
        if (existingDoor) {
          setDoors((prev) => prev.filter((d) => !(d.col === col && d.row === row && d.edge === edge)));
          setSelectedDoor(existingDoor);
          setSelectedCell(null);
          setSelectedWall(null);
        } else {
          setSelectedDoor(null);
        }
      },
      [doors]
    );

    // Object click handler
    const handleObjectClick = useCallback(
      (e: React.MouseEvent, obj: MapObject) => {
        e.stopPropagation();
        if (toolMode === "select") {
          setObjects((prev) => prev.filter((o) => o.id !== obj.id));
          setSelectedObject(obj);
          setPreviewRotation(obj.rotation || 0);
        }
      },
      [toolMode]
    );

    // Zoom handler
    const handleWheel = useCallback(
      (e: React.WheelEvent) => {
        e.preventDefault();

        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const currentPan = panRef.current;
        const mapX = (mouseX - currentPan.x) / zoom;
        const mapY = (mouseY - currentPan.y) / zoom;

        const zoomFactor = e.deltaY > 0 ? -0.1 : 0.1;
        const newZoom = Math.min(Math.max(zoom + zoomFactor, 0.2), 3);

        const newPanX = mouseX - mapX * newZoom;
        const newPanY = mouseY - mapY * newZoom;

        panRef.current = { x: newPanX, y: newPanY };
        setPan({ x: newPanX, y: newPanY });

        if (svgRef.current) {
          svgRef.current.style.transform = `translate(${newPanX}px, ${newPanY}px) scale(${newZoom})`;
        }

        onZoomChange?.(newZoom);
      },
      [zoom, onZoomChange]
    );

    // Reset view
    const resetView = useCallback(() => {
      onZoomChange?.(1);
      setPan({ x: 0, y: 0 });
    }, [onZoomChange]);

    return (
      <div
        className="flex flex-col rounded-xl overflow-hidden flex-1 h-full"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {/* Toolbar */}
        <div className="flex items-center gap-2">
          {/* Simple color palette and reset - inline toolbar */}
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="flex gap-1">
              {BATTLE_MAP_COLOR_PALETTE.map((color) => (
                <button
                  key={color}
                  className={`w-5 h-5 rounded transition-all ${
                    currentColor === color ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-gray-900 scale-110' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setCurrentColor(color)}
                />
              ))}
            </div>
            <button
              className="px-2 py-1 text-[11px] bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white rounded transition-colors"
              onClick={resetView}
            >
              Reset View
            </button>
          </div>
        </div>

        {/* 3D Map */}
        <div className="flex-1">
          <BattleMap3D
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            cellSize={cellSize}
            feetPerCell={feetPerCell}
            walls={walls}
            doors={doors}
            openDoors={openDoors}
            openChests={openChests}
            paintedCells={paintedCells}
            lights={lights}
            objects={objects}
            playerSpawn={playerSpawn}
            playerPosition={playerPosRef.current}
            playerPositionRef={playerPosRef}
            playerMoving={playerMoving}
            playerRunning={isRunning}
            playerFacingAngle={playerFacingAngle}
            playerElevation={playerElevation}
            isTestMode={isTestMode}
            cameraAngleRef={cameraAngleRef}
            onDoorInteract={(doorKey) => {
              setOpenDoors(prev => {
                const newSet = new Set(prev);
                if (newSet.has(doorKey)) {
                  newSet.delete(doorKey);
                } else {
                  newSet.add(doorKey);
                }
                return newSet;
              });
            }}
            onChestInteract={(chestId) => {
              setOpenChests(prev => {
                const newSet = new Set(prev);
                if (newSet.has(chestId)) {
                  newSet.delete(chestId);
                } else {
                  newSet.add(chestId);
                }
                return newSet;
              });
            }}
            onDoorClick={handleDoorClick}
            onCellClick={handleCellClick}
            onWallClick={handleWallClick}
            onLightClick={handleLightClick}
            onLightPlace={handleLightPlace}
            onObjectPlace={handleObjectPlace}
            onEraseCell={handleEraseCell}
            onEraseWall={handleEraseWall}
            onEraseDoor={handleEraseDoor}
            onEraseLight={handleEraseLight}
            onEraseObject={handleEraseObject}
            onEraseSpawn={handleEraseSpawn}
            objectType={objectType}
            objectColor={currentColor}
            objectRotation={objectRotation}
            toolMode={toolMode}
            wallColor={currentColor}
            doorColor={currentColor}
            lightsEnabled={lightsEnabled}
            lightColor={lightColor}
            lightPlacementMode={lightPlacementMode}
            useLOD={useLOD}
            showCollisions={showCollisions}
            currentFloor={currentFloor}
            onFloorChange={setCurrentFloor}
          />
        </div>

        {/* Status */}
        <HeaderToolbar
          isTestMode={isTestMode}
          isRunning={isRunning}
          toolMode={toolMode}
          hoveredEdge={hoveredEdge}
          hoveredCell={hoveredCell}
          gridType={gridType}
          feetPerCell={feetPerCell}
          selectedCell={selectedCell}
          selectedWall={selectedWall}
          selectedDoor={selectedDoor}
          paintedCells={paintedCells}
          walls={walls}
          doors={doors}
          gridWidth={gridWidth}
          gridHeight={gridHeight}
          lights={lights}
          lightPlacementMode={lightPlacementMode}
          onLightPlacementModeChange={onLightPlacementModeChange}
          currentFloor={currentFloor}
        />
      </div>
    );
  }
);

BattleMap.displayName = "BattleMap";

export default BattleMap;
