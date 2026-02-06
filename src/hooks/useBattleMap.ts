// Battle Map Hooks

import { useState, useEffect, useCallback, useRef, RefObject } from "react";
import {
  GridType,
  CellDimensions,
  WallEdge,
  DoorEdge,
  MapData,
  PaintedCell,
  Light,
  MapObject,
  SpawnPoint,
  EdgeDirection,
} from "@/types/battleMap";
import { getCellCenter, getDoorKey, getWallCollisionBox, getDoorCollisionBox } from "@/utils/battleMapUtils";

/**
 * Hook to handle map data initialization from initial data
 */
export const useMapDataInitialization = (
  initialData: MapData | null,
  setPaintedCells: (cells: PaintedCell[]) => void,
  setWalls: (walls: WallEdge[]) => void,
  setDoors: (doors: DoorEdge[]) => void,
  setLights: (lights: Light[]) => void,
  setObjects: (objects: MapObject[]) => void,
  setPlayerSpawn: (spawn: SpawnPoint | null) => void
) => {
  const hasLoadedInitialData = useRef(false);

  useEffect(() => {
    if (initialData && !hasLoadedInitialData.current) {
      console.log("Loading saved map data:", initialData);
      hasLoadedInitialData.current = true;
      if (initialData.paintedCells?.length > 0) {
        setPaintedCells(initialData.paintedCells);
      }
      if (initialData.walls?.length > 0) {
        setWalls(initialData.walls);
      }
      if (initialData.doors?.length > 0) {
        setDoors(initialData.doors);
      }
      if (initialData.lights?.length > 0) {
        setLights(initialData.lights);
      }
      if (initialData.objects?.length > 0) {
        setObjects(initialData.objects);
      }
      if (initialData.playerSpawn) {
        setPlayerSpawn(initialData.playerSpawn);
      }
    }
  }, [initialData, setPaintedCells, setWalls, setDoors, setLights, setObjects, setPlayerSpawn]);
};

/**
 * Hook to handle keyboard controls for rotation
 */
export const useRotationControls = (
  gridType: GridType,
  setPreviewRotation: React.Dispatch<React.SetStateAction<number>>
) => {
  useEffect(() => {
    const handleRotation = (e: KeyboardEvent) => {
      if (e.key === "[" || e.key === "]") {
        e.preventDefault();
        const direction = e.key === "]" ? 1 : -1;

        setPreviewRotation((prev) => {
          let step: number;
          if (gridType === "squares") {
            step = 90; // Square rotation
          } else {
            step = 15; // Smooth rotation for no grid
          }

          let newRotation = prev + step * direction;
          // Normalize to 0-360 range
          if (newRotation < 0) newRotation += 360;
          if (newRotation >= 360) newRotation -= 360;
          return newRotation;
        });
      }
    };
    window.addEventListener("keydown", handleRotation);
    return () => window.removeEventListener("keydown", handleRotation);
  }, [gridType, setPreviewRotation]);
};

/**
 * Hook to handle Ctrl+S save shortcut
 */
export const useSaveShortcut = (handleSave: () => void) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave]);
};

/**
 * Hook to handle test mode changes notification
 */
export const useTestModeNotification = (
  isTestMode: boolean,
  onTestModeChange?: (isTestMode: boolean) => void
) => {
  useEffect(() => {
    onTestModeChange?.(isTestMode);
  }, [isTestMode, onTestModeChange]);
};

/**
 * Hook to handle running state changes notification
 */
export const useRunningStateNotification = (
  isRunning: boolean,
  onRunningChange?: (isRunning: boolean) => void
) => {
  useEffect(() => {
    onRunningChange?.(isRunning);
  }, [isRunning, onRunningChange]);
};

/**
 * Hook for smooth camera panning animation in edit mode
 */
export const useEditModePanning = (
  isTestMode: boolean,
  keysPressedRef: RefObject<Set<string> | null>,
  panRef: RefObject<{ x: number; y: number } | null>,
  zoomRef: RefObject<number | null>,
  svgRef: RefObject<SVGSVGElement | null>,
  setPan: (pan: { x: number; y: number }) => void
) => {
  const editPanAnimationRef = useRef<number | null>(null);

  useEffect(() => {
    if (isTestMode) {
      if (editPanAnimationRef.current) {
        cancelAnimationFrame(editPanAnimationRef.current);
        editPanAnimationRef.current = null;
      }
      return;
    }

    const panSpeed = 8; // Pixels per frame at 60fps

    const animateEditPan = () => {
      const keys = keysPressedRef.current;

      if (keys && keys.size > 0 && panRef.current && zoomRef.current !== undefined) {
        let dx = 0;
        let dy = 0;

        if (keys.has("w")) dy += 1;
        if (keys.has("s")) dy -= 1;
        if (keys.has("a")) dx += 1;
        if (keys.has("d")) dx -= 1;

        // Normalize diagonal movement
        const magnitude = Math.sqrt(dx * dx + dy * dy);
        if (magnitude > 0) {
          dx = (dx / magnitude) * panSpeed;
          dy = (dy / magnitude) * panSpeed;

          const newPan = {
            x: panRef.current.x + dx,
            y: panRef.current.y + dy,
          };
          (panRef as React.MutableRefObject<{ x: number; y: number }>).current = newPan;

          // Update DOM directly for smooth panning
          if (svgRef.current) {
            svgRef.current.style.transform = `translate(${newPan.x}px, ${newPan.y}px) scale(${zoomRef.current})`;
          }
        }
      }

      editPanAnimationRef.current = requestAnimationFrame(animateEditPan);
    };

    editPanAnimationRef.current = requestAnimationFrame(animateEditPan);

    return () => {
      if (editPanAnimationRef.current) {
        cancelAnimationFrame(editPanAnimationRef.current);
        editPanAnimationRef.current = null;
      }
      // Sync pan state with ref when stopping
      if (panRef.current) {
        setPan(panRef.current);
      }
    };
  }, [isTestMode, keysPressedRef, panRef, zoomRef, svgRef, setPan]);
};

/**
 * Player facing direction type
 */
export type PlayerDirection = 'front' | 'back' | 'left-side' | 'right-side';

/**
 * Hook for test mode player movement animation
 */
export const useTestModeMovement = (
  isTestMode: boolean,
  cellSize: number,
  gridWidth: number,
  gridHeight: number,
  wallHeight: number,
  dims: CellDimensions,
  keysPressedRef: RefObject<Set<string> | null>,
  isRunningRef: RefObject<boolean | null>,
  playerPosRef: RefObject<{ x: number; y: number } | null>,
  playerTokenRef: RefObject<SVGGElement | null>,
  containerRef: RefObject<HTMLDivElement | null>,
  svgRef: RefObject<SVGSVGElement | null>,
  wallsRef: RefObject<WallEdge[] | null>,
  doorsRef: RefObject<DoorEdge[] | null>,
  openDoorsRef: RefObject<Set<string> | null>,
  objectsRef: RefObject<MapObject[] | null>,
  paintedCellsRef: RefObject<PaintedCell[] | null>,
  gridType: GridType,
  playerDirectionRef: RefObject<PlayerDirection>,
  setPlayerMoving: (moving: boolean) => void,
  setPlayerDirection: (direction: PlayerDirection) => void,
  walkingLegRef: RefObject<'left' | 'right'>,
  setWalkingLeg: (leg: 'left' | 'right') => void,
  playerFacingAngleRef: RefObject<number>,
  setPlayerFacingAngle: (angle: number) => void,
  playerElevationRef: RefObject<number>,
  setPlayerElevation: (elevation: number) => void,
  cameraAngleRef?: RefObject<number>
) => {
  const animationFrameRef = useRef<number | null>(null);
  const walkFrameCounterRef = useRef(0);
  const fallingVelocityRef = useRef(0); // Velocity for gravity-based falling
  const isFallingRef = useRef(false); // Track if player is currently falling

  useEffect(() => {
    if (!isTestMode) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    // Speed based on squares per second: walk = 1 sq/s, run = 2 sq/s
    const walkSpeed = cellSize / 60;
    const runSpeed = (cellSize * 2) / 60;
    const playerRadius = cellSize * 0.15;
    const wallThickness = cellSize * 0.2; // Match the 3D wall thickness (0.2 units)
    
    // Walking animation frame rate (switch legs every N frames)
    const walkFrameRate = 10; // Switch legs every 10 frames (~6 times per second at 60fps)
    const runFrameRate = 6;   // Faster leg switching when running

    // Map boundaries
    const minX = cellSize / 2;
    const minY = cellSize / 2;
    const maxX = gridWidth * dims.horizontalSpacing - cellSize / 2;
    const maxY = gridHeight * dims.verticalSpacing - cellSize / 2;

    const getCellCenterLocal = (col: number, row: number) => {
      return getCellCenter(col, row, gridType, dims, cellSize);
    };
    
    // Convert player pixel position to 3D world coordinates for collision checking
    const pixelToWorld = (px: number, py: number): { x: number; z: number } => {
      // Player position is in pixels, need to convert to world coordinates
      // World coordinates: center is at (gridWidth/2, gridHeight/2) in grid units
      const worldX = (px / cellSize) - (gridWidth / 2);
      const worldZ = (py / cellSize) - (gridHeight / 2);
      return { x: worldX, z: worldZ };
    };
    
    // Check if circle (player) intersects with box (collision box)
    const circleBoxCollision = (
      circleX: number,
      circleZ: number,
      circleRadius: number,
      boxX: number,
      boxZ: number,
      boxWidth: number,
      boxDepth: number
    ): boolean => {
      const halfWidth = boxWidth / 2;
      const halfDepth = boxDepth / 2;
      
      const closestX = Math.max(boxX - halfWidth, Math.min(circleX, boxX + halfWidth));
      const closestZ = Math.max(boxZ - halfDepth, Math.min(circleZ, boxZ + halfDepth));
      
      const distanceX = circleX - closestX;
      const distanceZ = circleZ - closestZ;
      const distanceSquared = distanceX * distanceX + distanceZ * distanceZ;
      
      return distanceSquared < circleRadius * circleRadius;
    };

    // Check collision with a wall segment using shared collision box
    const checkWallCollision = (px: number, py: number, wall: WallEdge): boolean => {
      const { x: worldX, z: worldZ } = pixelToWorld(px, py);
      const worldRadius = playerRadius / cellSize; // Convert radius to world units
      
      const box = getWallCollisionBox(wall, gridWidth, gridHeight);
      return circleBoxCollision(worldX, worldZ, worldRadius, box.x, box.z, box.width, box.depth);
    };

    // Check collision with a door using shared collision box
    const checkDoorCollision = (px: number, py: number, door: DoorEdge): boolean => {
      const { x: worldX, z: worldZ } = pixelToWorld(px, py);
      const worldRadius = playerRadius / cellSize; // Convert radius to world units
      
      const box = getDoorCollisionBox(door, gridWidth, gridHeight, wallHeight);
      return circleBoxCollision(worldX, worldZ, worldRadius, box.x, box.z, box.width, box.depth);
    };

    // Check collision with chests
    const checkChestCollision = (px: number, py: number): boolean => {
      const currentObjects = objectsRef.current || [];
      const chests = currentObjects.filter((obj) => obj.type === 'chest');

      for (const chest of chests) {
        // Chest position: chest.x and chest.y are normalized (0-1)
        // Convert to grid cell coordinates
        const chestCenterCol = chest.x * gridWidth;
        const chestCenterRow = chest.y * gridHeight;
        
        // Convert grid cell coordinates to pixel coordinates (same system as player position)
        const chestPixelX = chestCenterCol * dims.horizontalSpacing;
        const chestPixelY = chestCenterRow * dims.verticalSpacing;

        // Chest dimensions in pixels (scaled to match cellSize)
        const chestWidth = cellSize * 0.8;
        const chestDepth = cellSize * 0.6;
        const halfWidth = chestWidth / 2;
        const halfDepth = chestDepth / 2;

        // Bounding box of the chest
        const chestMinX = chestPixelX - halfWidth;
        const chestMaxX = chestPixelX + halfWidth;
        const chestMinY = chestPixelY - halfDepth;
        const chestMaxY = chestPixelY + halfDepth;

        // Circle-rectangle collision detection
        const closestX = Math.max(chestMinX, Math.min(px, chestMaxX));
        const closestY = Math.max(chestMinY, Math.min(py, chestMaxY));
        const distanceX = px - closestX;
        const distanceY = py - closestY;
        const distanceSquared = distanceX * distanceX + distanceY * distanceY;

        if (distanceSquared < playerRadius * playerRadius) {
          return true;
        }
      }

      return false;
    };

    // Check if position is blocked
    const isBlocked = (px: number, py: number): boolean => {
      const currentWalls = wallsRef.current || [];
      const currentDoors = doorsRef.current || [];
      const currentOpenDoors = openDoorsRef.current || new Set();

      // Check chest collision
      if (checkChestCollision(px, py)) {
        return true;
      }

      for (const wall of currentWalls) {
        const doorAtWall = currentDoors.find(
          (d) => d.col === wall.col && d.row === wall.row && d.edge === wall.edge
        );
        if (doorAtWall) {
          const doorKey = `${doorAtWall.col}-${doorAtWall.row}-${doorAtWall.edge}`;
          if (currentOpenDoors.has(doorKey)) continue;
          continue;
        }

        if (checkWallCollision(px, py, wall)) {
          return true;
        }
      }

      for (const door of currentDoors) {
        const doorKey = getDoorKey(door.col, door.row, door.edge);
        if (currentOpenDoors.has(doorKey)) continue;

        if (checkDoorCollision(px, py, door)) {
          return true;
        }
      }

      return false;
    };

    const animate = () => {
      const keys = keysPressedRef.current;
      const speed = isRunningRef.current ? runSpeed : walkSpeed;
      const frameRate = isRunningRef.current ? runFrameRate : walkFrameRate;

      if (keys && keys.size > 0 && playerPosRef.current) {
        const prev = playerPosRef.current;
        let dx = 0;
        let dy = 0;

        // Get input direction
        let inputX = 0;
        let inputY = 0;
        if (keys.has("w")) inputY -= 1; // Forward
        if (keys.has("s")) inputY += 1; // Backward
        if (keys.has("a")) inputX -= 1; // Left
        if (keys.has("d")) inputX += 1; // Right
        
        // Transform input based on camera angle for camera-relative movement
        // Invert the camera angle since we want forward to match camera view direction
        const cameraAngle = -(cameraAngleRef?.current ?? Math.PI);
        const cos = Math.cos(cameraAngle);
        const sin = Math.sin(cameraAngle);
        
        // Apply rotation: rotate input vector by camera angle
        // This transforms WASD input into world-space movement relative to camera direction
        dx = inputX * cos - inputY * sin;
        dy = inputX * sin + inputY * cos;

        // Update player direction based on input
        if (dx !== 0 || dy !== 0) {
          setPlayerMoving(true);
          
          // Alternate walking legs
          walkFrameCounterRef.current++;
          if (walkFrameCounterRef.current >= frameRate) {
            walkFrameCounterRef.current = 0;
            const newLeg = walkingLegRef.current === 'left' ? 'right' : 'left';
            (walkingLegRef as React.MutableRefObject<'left' | 'right'>).current = newLeg;
            setWalkingLeg(newLeg);
          }
          
          // Calculate facing angle from movement direction
          // In 3D: W = forward (negative Z), S = backward (positive Z)
          // A = left (negative X), D = right (positive X)
          // atan2(dx, dy) gives us angle where character faces movement direction
          const facingAngle = Math.atan2(dx, dy);
          if (playerFacingAngleRef.current !== facingAngle) {
            (playerFacingAngleRef as React.MutableRefObject<number>).current = facingAngle;
            setPlayerFacingAngle(facingAngle);
          }
          
          // Prioritize side movement for direction facing (side takes precedence for diagonals)
          let newDirection: PlayerDirection;
          if (dx !== 0) {
            // If there's any horizontal movement, use side animation
            newDirection = dx < 0 ? 'left-side' : 'right-side';
          } else {
            // Only use front/back when purely vertical
            newDirection = dy < 0 ? 'back' : 'front';
          }
          
          if (playerDirectionRef.current !== newDirection) {
            (playerDirectionRef as React.MutableRefObject<PlayerDirection>).current = newDirection;
            setPlayerDirection(newDirection);
          }
        } else {
          setPlayerMoving(false);
          walkFrameCounterRef.current = 0;
        }

        const magnitude = Math.sqrt(dx * dx + dy * dy);
        if (magnitude > 0) {
          dx = (dx / magnitude) * speed;
          dy = (dy / magnitude) * speed;
        }

        let newX = prev.x + dx;
        let newY = prev.y + dy;

        newX = Math.max(minX, Math.min(maxX, newX));
        newY = Math.max(minY, Math.min(maxY, newY));

        if (!isBlocked(newX, newY)) {
          (playerPosRef as React.MutableRefObject<{ x: number; y: number }>).current = { x: newX, y: newY };
        } else {
          const slideX = prev.x + dx;
          const slideY = prev.y + dy;

          if (dx !== 0 && !isBlocked(Math.max(minX, Math.min(maxX, slideX)), prev.y)) {
            (playerPosRef as React.MutableRefObject<{ x: number; y: number }>).current = {
              x: Math.max(minX, Math.min(maxX, slideX)),
              y: prev.y,
            };
          } else if (dy !== 0 && !isBlocked(prev.x, Math.max(minY, Math.min(maxY, slideY)))) {
            (playerPosRef as React.MutableRefObject<{ x: number; y: number }>).current = {
              x: prev.x,
              y: Math.max(minY, Math.min(maxY, slideY)),
            };
          }
        }

        if (playerTokenRef.current) {
          playerTokenRef.current.setAttribute(
            "transform",
            `translate(${playerPosRef.current.x}, ${playerPosRef.current.y})`
          );
        }

        // Calculate player elevation based on floor tiles with gravity animation
        const floorHeight = 2.05; // wallHeight + floor tile thickness
        const gravity = 9.8; // Gravity acceleration (units per second squared)
        const terminalVelocity = 8; // Maximum falling speed
        const deltaTime = 1 / 60; // Frame time at 60fps
        
        // Current elevation from ref
        let currentElevation = playerElevationRef.current;
        
        // Player position is in pixel coordinates
        const playerPixelX = playerPosRef.current.x;
        const playerPixelY = playerPosRef.current.y;
        
        // Convert to grid cell coordinates
        const playerCol = Math.floor(playerPixelX / cellSize);
        const playerRow = Math.floor(playerPixelY / cellSize);
        
        // Convert to normalized coordinates (0-1)
        const mapWidth = gridWidth * cellSize;
        const mapHeight = gridHeight * cellSize;
        const playerNormX = playerPixelX / mapWidth;
        const playerNormY = playerPixelY / mapHeight;
        const currentPaintedCells = paintedCellsRef?.current || [];
        
        // Check what floor we're currently elevated at
        const currentFloorNum = Math.round(currentElevation / floorHeight);
        
        // Find the highest floor tile beneath the player's position
        let targetFloor = -999; // Start with very low number
        let foundAnyFloor = false;
        
        // Check all painted cells to find the highest one beneath player
        for (const cell of currentPaintedCells) {
          const cellFloor = cell.floor ?? 0;
          // Check if cell is at player's horizontal position
          const cellCol = Math.floor(cell.x * gridWidth);
          const cellRow = Math.floor(cell.y * gridHeight);
          
          if (cellCol === playerCol && cellRow === playerRow) {
            // Found a tile at player's position
            if (cellFloor <= currentFloorNum && cellFloor > targetFloor) {
              // This floor is below or at current elevation and is the highest so far
              targetFloor = cellFloor;
              foundAnyFloor = true;
            }
          }
        }
        
        // Determine target elevation
        let targetElevation;
        if (foundAnyFloor) {
          targetElevation = targetFloor * floorHeight;
        } else {
          // No floor found - fall to the void
          targetElevation = -2 * floorHeight - 5;
        }
        
        // Apply gravity-based falling animation
        if (currentElevation > targetElevation + 0.01) {
          // Player is above target - apply gravity
          if (!isFallingRef.current) {
            // Start falling
            isFallingRef.current = true;
            fallingVelocityRef.current = 0;
          }
          
          // Apply gravity acceleration
          fallingVelocityRef.current += gravity * deltaTime;
          // Clamp to terminal velocity
          fallingVelocityRef.current = Math.min(fallingVelocityRef.current, terminalVelocity);
          
          // Update elevation based on velocity
          currentElevation -= fallingVelocityRef.current * deltaTime;
          
          // Don't fall below target
          if (currentElevation < targetElevation) {
            currentElevation = targetElevation;
            isFallingRef.current = false;
            fallingVelocityRef.current = 0;
          }
        } else if (currentElevation < targetElevation - 0.01) {
          // Player is below target (shouldn't happen, but handle it)
          currentElevation = targetElevation;
          isFallingRef.current = false;
          fallingVelocityRef.current = 0;
        } else {
          // Player is at target elevation
          currentElevation = targetElevation;
          isFallingRef.current = false;
          fallingVelocityRef.current = 0;
        }
        
        // Update elevation if changed
        if (Math.abs(playerElevationRef.current - currentElevation) > 0.001) {
          (playerElevationRef as React.MutableRefObject<number>).current = currentElevation;
          setPlayerElevation(currentElevation);
        }

        const container = containerRef.current;
        if (container && svgRef.current) {
          const containerWidth = container.clientWidth;
          const containerHeight = container.clientHeight;
          const currentZoom = svgRef.current.style.transform.match(/scale\(([\d.]+)\)/)?.[1] || "1";
          const zoomValue = parseFloat(currentZoom);
          const newPanX = containerWidth / 2 - playerPosRef.current.x * zoomValue;
          const newPanY = containerHeight / 2 - playerPosRef.current.y * zoomValue;
          svgRef.current.style.transform = `translate(${newPanX}px, ${newPanY}px) scale(${zoomValue})`;
        }
      } else {
        // No keys pressed - player is standing
        setPlayerMoving(false);
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [
    isTestMode,
    cellSize,
    gridWidth,
    gridHeight,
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
    cameraAngleRef,
  ]);
};

/**
 * Hook for keyboard input (WASD, Shift, Delete, Escape, E for doors)
 */
export const useKeyboardInput = (
  isTestMode: boolean,
  keysPressedRef: RefObject<Set<string> | null>,
  isRunningRef: RefObject<boolean | null>,
  setIsRunning: (running: boolean) => void,
  setIsTestMode: (testMode: boolean) => void,
  selectedCell: unknown,
  selectedWall: unknown,
  selectedDoor: unknown,
  setSelectedCell: (cell: null) => void,
  setSelectedWall: (wall: null) => void,
  setSelectedDoor: (door: null) => void,
  zoom: number,
  savedPanRef: RefObject<{ x: number; y: number } | null>,
  setPan: (pan: { x: number; y: number }) => void,
  svgRef: RefObject<SVGSVGElement | null>,
  doorsRef: RefObject<DoorEdge[] | null>,
  objectsRef: RefObject<MapObject[] | null>,
  playerPosRef: RefObject<{ x: number; y: number } | null>,
  cellSize: number,
  gridType: GridType,
  dims: CellDimensions,
  gridWidth: number,
  gridHeight: number,
  setOpenDoors: React.Dispatch<React.SetStateAction<Set<string>>>,
  setOpenChests: React.Dispatch<React.SetStateAction<Set<string>>>
) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Track shift for running
      if (e.key === "Shift") {
        (isRunningRef as React.MutableRefObject<boolean>).current = true;
        setIsRunning(true);
      }

      // WASD movement
      if (isTestMode) {
        const key = e.key.toLowerCase();
        if (key === "w" || key === "a" || key === "s" || key === "d") {
          e.preventDefault();
          keysPressedRef.current?.add(key);
          return;
        }

        // E key to interact with nearby doors
        if (key === "e" && playerPosRef.current && doorsRef.current) {
          e.preventDefault();
          const playerPos = playerPosRef.current;
          const baseInteractRadius = cellSize * 0.8;

          let nearestDoor: DoorEdge | null = null;
          let nearestDistance = Infinity;

          for (const door of doorsRef.current) {
            // Get the 2D cell center coordinates
            const { x: cellCenterX, y: cellCenterY } = getCellCenter(door.col, door.row, gridType, dims, cellSize);
            
            // Check if door is large (spans 2 cells)
            const isLarge = door.size === 'large';
            const interactRadius = baseInteractRadius;

            let doorPanelX: number, doorPanelY: number;
            
            // For large doors, the panel is centered in the middle of the 2 cells it spans
            // Add half a cell offset to get to the center between the 2 cells
            if (isLarge) {
              switch (door.edge) {
                case "top":
                case "bottom":
                  // Horizontal large door: panel centered half a cell to the right
                  doorPanelX = cellCenterX + (cellSize / 2);
                  doorPanelY = cellCenterY;
                  break;
                case "left":
                case "right":
                  // Vertical large door: panel centered half a cell down
                  doorPanelX = cellCenterX;
                  doorPanelY = cellCenterY + (cellSize / 2);
                  break;
              }
            } else {
              // Normal door: panel is at cell center
              doorPanelX = cellCenterX;
              doorPanelY = cellCenterY;
            }

            const dx = playerPos.x - doorPanelX;
            const dy = playerPos.y - doorPanelY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < interactRadius && distance < nearestDistance) {
              nearestDoor = door;
              nearestDistance = distance;
            }
          }

          if (nearestDoor) {
            const doorKey = getDoorKey(nearestDoor.col, nearestDoor.row, nearestDoor.edge);
            setOpenDoors((prev) => {
              const newSet = new Set(prev);
              if (newSet.has(doorKey)) {
                newSet.delete(doorKey);
              } else {
                newSet.add(doorKey);
              }
              return newSet;
            });
          }
          return;
        }

        // E key to interact with nearby chests
        if (key === "e" && playerPosRef.current && objectsRef.current) {
          e.preventDefault();
          const playerPos = playerPosRef.current;
          const interactRadius = cellSize * 0.8;

          let nearestChest: MapObject | null = null;
          let nearestDistance = Infinity;

          // Find nearest chest within interaction radius
          for (const obj of objectsRef.current) {
            if (obj.type !== 'chest') continue;

            // Convert normalized coordinates to world position
            const chestWorldX = (obj.x - 0.5) * gridWidth;
            const chestWorldZ = (obj.y - 0.5) * gridHeight;

            const dx = playerPos.x - chestWorldX;
            const dy = playerPos.y - chestWorldZ;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < interactRadius && distance < nearestDistance) {
              nearestChest = obj;
              nearestDistance = distance;
            }
          }

          if (nearestChest) {
            setOpenChests((prev) => {
              const newSet = new Set(prev);
              if (newSet.has(nearestChest!.id)) {
                newSet.delete(nearestChest!.id);
              } else {
                newSet.add(nearestChest!.id);
              }
              return newSet;
            });
          }
          return;
        }
      } else {
        // Edit mode - WASD to pan camera
        const key = e.key.toLowerCase();
        if (key === "w" || key === "a" || key === "s" || key === "d") {
          e.preventDefault();
          keysPressedRef.current?.add(key);
          return;
        }
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedCell || selectedWall || selectedDoor) {
          e.preventDefault();
          setSelectedCell(null);
          setSelectedWall(null);
          setSelectedDoor(null);
        }
      }

      if (e.key === "Escape") {
        setSelectedCell(null);
        setSelectedWall(null);
        setSelectedDoor(null);
        if (isTestMode) {
          setIsTestMode(false);
          keysPressedRef.current?.clear();
          if (savedPanRef.current) {
            setPan(savedPanRef.current);
            if (svgRef.current) {
              svgRef.current.style.transform = `translate(${savedPanRef.current.x}px, ${savedPanRef.current.y}px) scale(${zoom})`;
            }
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") {
        (isRunningRef as React.MutableRefObject<boolean>).current = false;
        setIsRunning(false);
      }

      const key = e.key.toLowerCase();
      if (key === "w" || key === "a" || key === "s" || key === "d") {
        keysPressedRef.current?.delete(key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [
    isTestMode,
    selectedCell,
    selectedWall,
    selectedDoor,
    zoom,
    keysPressedRef,
    isRunningRef,
    setIsRunning,
    setIsTestMode,
    setSelectedCell,
    setSelectedWall,
    setSelectedDoor,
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
    setOpenChests,
  ]);
};

/**
 * Hook for mouse up event to stop wall drawing
 */
export const useMouseUpHandler = (setIsDrawingWall: (drawing: boolean) => void) => {
  const handleMouseUp = useCallback(() => {
    setIsDrawingWall(false);
  }, [setIsDrawingWall]);

  useEffect(() => {
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseUp]);
};

/**
 * Hook for handling cell clicks in the battle map editor
 */
export const useCellClickHandler = (
  toolMode: string,
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number,
  gridWidth: number,
  gridHeight: number,
  currentFloor: number,
  selectedObject: MapObject | null,
  selectedCell: PaintedCell | null,
  previewRotation: number,
  objects: MapObject[],
  lights: Light[],
  doors: DoorEdge[],
  paintedCells: PaintedCell[],
  playerSpawn: SpawnPoint | null,
  objectType: string | null | undefined,
  objectTexture: string | null | undefined,
  currentColor: string,
  currentTexture: string | null,
  currentLight: number | undefined,
  lightRadius: number,
  lightColor: string,
  setPaintedCells: React.Dispatch<React.SetStateAction<PaintedCell[]>>,
  setWalls: React.Dispatch<React.SetStateAction<WallEdge[]>>,
  setDoors: React.Dispatch<React.SetStateAction<DoorEdge[]>>,
  setLights: React.Dispatch<React.SetStateAction<Light[]>>,
  setObjects: React.Dispatch<React.SetStateAction<MapObject[]>>,
  setPlayerSpawn: React.Dispatch<React.SetStateAction<SpawnPoint | null>>,
  setSelectedCell: React.Dispatch<React.SetStateAction<PaintedCell | null>>,
  setSelectedObject: React.Dispatch<React.SetStateAction<MapObject | null>>,
  setPreviewRotation: React.Dispatch<React.SetStateAction<number>>
) => {
  const { cellToNormalized } = require("@/utils/battleMapUtils");

  return useCallback(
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
            rotation: previewRotation,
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
          setPaintedCells((prev) => prev.map((cell, i) => i === existingIndex ? newTile : cell));
        } else {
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
      setPaintedCells,
      setDoors,
      setLights,
      setObjects,
      setPlayerSpawn,
      setSelectedCell,
      setSelectedObject,
      setPreviewRotation,
    ]
  );
};

/**
 * Hook for handling wall clicks in the battle map editor
 */
export const useWallClickHandler = (
  gridType: GridType,
  selectedWall: WallEdge | null,
  currentTexture: string | null,
  currentColor: string,
  currentFloor: number,
  toolMode: string,
  setWalls: React.Dispatch<React.SetStateAction<WallEdge[]>>,
  setDoors: React.Dispatch<React.SetStateAction<DoorEdge[]>>,
  setSelectedWall: React.Dispatch<React.SetStateAction<WallEdge | null>>
) => {
  return useCallback(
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
          if (!forceAdd) {
            // Click on existing wall removes it (toggle off)
            return prev.filter((_, i) => i !== existingIndex);
          } else {
            // Force add overwrites with current texture
            const filtered = prev.filter((_, i) => i !== existingIndex);
            return [...filtered, { col, row, edge, texture: currentTexture, color: currentColor, floor: currentFloor }];
          }
        } else {
          return [...prev, { col, row, edge, texture: currentTexture, color: currentColor, floor: currentFloor }];
        }
      });
    },
    [gridType, selectedWall, currentTexture, currentColor, currentFloor, toolMode, setWalls, setDoors, setSelectedWall]
  );
};

/**
 * Hook for handling door clicks in the battle map editor
 */
export const useDoorClickHandler = (
  gridType: GridType,
  selectedDoor: DoorEdge | null,
  doors: DoorEdge[],
  walls: WallEdge[],
  currentTexture: string | null,
  currentColor: string,
  currentFloor: number,
  setWalls: React.Dispatch<React.SetStateAction<WallEdge[]>>,
  setDoors: React.Dispatch<React.SetStateAction<DoorEdge[]>>,
  setSelectedDoor: React.Dispatch<React.SetStateAction<DoorEdge | null>>
) => {
  return useCallback(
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

        setDoors((prev) => [...prev, { col, row, edge, texture: selectedDoor.texture, color: selectedDoor.color, floor: currentFloor }]);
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
        setDoors((prev) => [...prev, { col, row, edge, texture: currentTexture, color: currentColor, floor: currentFloor }]);
      }
    },
    [gridType, selectedDoor, doors, walls, currentTexture, currentColor, currentFloor, setWalls, setDoors, setSelectedDoor]
  );
};

/**
 * Hook for handling light clicks in the battle map editor
 */
export const useLightClickHandler = (
  gridType: GridType,
  dims: CellDimensions,
  cellSize: number,
  gridWidth: number,
  gridHeight: number,
  lights: Light[],
  lightRadius: number,
  lightColor: string,
  currentFloor: number,
  setLights: React.Dispatch<React.SetStateAction<Light[]>>
) => {
  const { cellToNormalized } = require("@/utils/battleMapUtils");

  return useCallback(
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
    [gridType, dims, cellSize, gridWidth, gridHeight, lights, lightRadius, lightColor, currentFloor, setLights]
  );
};

/**
 * Hook for handling free light placement in 3D view
 */
export const useLightPlaceHandler = (
  lights: Light[],
  lightRadius: number,
  lightColor: string,
  currentFloor: number,
  setLights: React.Dispatch<React.SetStateAction<Light[]>>
) => {
  return useCallback(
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
    [lights, lightRadius, lightColor, currentFloor, setLights]
  );
};

/**
 * Hook for handling object placement in 3D view
 */
export const useObjectPlaceHandler = (
  objects: MapObject[],
  objectTexture: string | null | undefined,
  currentColor: string,
  previewRotation: number,
  currentFloor: number,
  setObjects: React.Dispatch<React.SetStateAction<MapObject[]>>
) => {
  return useCallback(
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
          rotation: previewRotation,
          floor: currentFloor,
        };
        setObjects((prev) => [...prev, newObject]);
      }
    },
    [objects, objectTexture, currentColor, previewRotation, currentFloor, setObjects]
  );
};

/**
 * Hook for handling zoom with mouse wheel
 */
export const useZoomHandler = (
  containerRef: RefObject<HTMLDivElement | null>,
  panRef: RefObject<{ x: number; y: number } | null>,
  svgRef: RefObject<SVGSVGElement | null>,
  zoom: number,
  setPan: (pan: { x: number; y: number }) => void,
  onZoomChange?: (zoom: number) => void
) => {
  return useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();

      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const currentPan = panRef.current || { x: 0, y: 0 };
      const mapX = (mouseX - currentPan.x) / zoom;
      const mapY = (mouseY - currentPan.y) / zoom;

      const zoomFactor = e.deltaY > 0 ? -0.1 : 0.1;
      const newZoom = Math.min(Math.max(zoom + zoomFactor, 0.2), 3);

      const newPanX = mouseX - mapX * newZoom;
      const newPanY = mouseY - mapY * newZoom;

      if (panRef.current) {
        (panRef as React.MutableRefObject<{ x: number; y: number }>).current = { x: newPanX, y: newPanY };
      }
      setPan({ x: newPanX, y: newPanY });

      if (svgRef.current) {
        svgRef.current.style.transform = `translate(${newPanX}px, ${newPanY}px) scale(${newZoom})`;
      }

      onZoomChange?.(newZoom);
    },
    [zoom, onZoomChange, containerRef, panRef, svgRef, setPan]
  );
};
