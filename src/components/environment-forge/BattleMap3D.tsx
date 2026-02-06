'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { WallEdge, PaintedCell, Light, MapObject, SpawnPoint, DoorEdge, EdgeDirection, LightPlacementMode } from '@/types/battleMap';
import { getWallCollisionBox, getDoorCollisionBox } from '@/utils/battleMapUtils';

// Import all 3D components from assets
import {
  PerformanceMonitor,
  StatsOverlay,
  MergedWall3D,
  LODWall3D,
  mergeWalls,
  Door3D,
  getDoorKey,
  FloorTile3D,
  LODFloorTile3D,
  InstancedFloorTiles,
  Chest3D,
  Staircase3D,
  SimpleWall3D,
  Player3D,
  Light3D,
  LightingEffects,
  CameraController,
  ClickablePlane,
  WallPlacementGrid,
  WallPreview,
  LightPlacementPlane,
  ObjectPlacementPlane,
  PerformanceStats,
  MergedWallSegment,
} from './assets';

// Spawn point component with erase mode support
const SpawnPoint3D: React.FC<{
  position: [number, number, number];
  isEraseMode?: boolean;
  onErase?: () => void;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
}> = ({ position, isEraseMode = false, onErase, onEraseHoverStart, onEraseHoverEnd }) => {
  const [hovered, setHovered] = useState(false);
  
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.3, 32]} />
        <meshBasicMaterial color={hovered && isEraseMode ? "#ef4444" : "#22c55e"} transparent opacity={0.8} />
      </mesh>
      {isEraseMode && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          onPointerOver={() => {
            setHovered(true);
            onEraseHoverStart?.();
          }}
          onPointerOut={() => {
            setHovered(false);
            onEraseHoverEnd?.();
          }}
          onClick={(e) => {
            if (e.button !== 0) return;
            e.stopPropagation();
            if (onErase) onErase();
          }}
        >
          <circleGeometry args={[0.4, 32]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
    </group>
  );
};

interface BattleMap3DProps {
  gridWidth: number;
  gridHeight: number;
  cellSize: number;
  feetPerCell?: number;
  currentFloor?: number;
  onFloorChange?: (floor: number) => void;
  walls: WallEdge[];
  doors: DoorEdge[];
  openDoors?: Set<string>;
  openChests?: Set<string>;
  paintedCells: PaintedCell[];
  lights: Light[];
  objects: MapObject[];
  playerSpawn: SpawnPoint | null;
  playerPosition: { x: number; y: number } | null;
  playerPositionRef?: React.RefObject<{ x: number; y: number } | null>;
  playerMoving?: boolean;
  playerRunning?: boolean;
  playerFacingAngle?: number;
  playerElevation?: number;
  isTestMode: boolean;
  onDoorInteract?: (doorKey: string) => void;
  onChestInteract?: (chestId: string) => void;
  onDoorClick?: (col: number, row: number, edge: EdgeDirection) => void;
  onCellClick?: (col: number, row: number) => void;
  onWallClick?: (col: number, row: number, edge: EdgeDirection, forceAdd?: boolean) => void;
  onLightClick?: (col: number, row: number) => void;
  onLightPlace?: (light: Omit<Light, 'radius' | 'color'>) => void;
  onObjectPlace?: (x: number, y: number, type: string) => void;
  onEraseCell?: (cellIndex: number) => void;
  onEraseWall?: (col: number, row: number, edge: EdgeDirection) => void;
  onEraseDoor?: (col: number, row: number, edge: EdgeDirection) => void;
  onEraseLight?: (lightIndex: number) => void;
  onEraseObject?: (objectId: string) => void;
  onEraseSpawn?: () => void;
  objectType?: string | null;
  objectColor?: string;
  objectRotation?: number;
  toolMode?: string;
  wallColor?: string;
  doorColor?: string;
  lightsEnabled?: boolean;
  lightColor?: string;
  lightPlacementMode?: LightPlacementMode;
  useLOD?: boolean; // Enable Level of Detail optimization for better performance
  showCollisions?: boolean; // Show collision wireframes for debugging
  cameraAngleRef?: React.RefObject<number>;
}

const BattleMap3D: React.FC<BattleMap3DProps> = ({
  gridWidth,
  gridHeight,
  cellSize,
  feetPerCell = 5,
  currentFloor = 0,
  onFloorChange,
  walls,
  doors,
  openDoors = new Set<string>(),
  openChests = new Set<string>(),
  paintedCells,
  lights,
  objects,
  playerSpawn,
  playerPosition,
  playerPositionRef,
  playerMoving = false,
  playerRunning = false,
  playerFacingAngle = 0,
  playerElevation = 0,
  isTestMode,
  onDoorInteract,
  onChestInteract,
  onDoorClick,
  onCellClick,
  onWallClick,
  onLightClick,
  onLightPlace,
  onObjectPlace,
  onEraseCell,
  onEraseWall,
  onEraseDoor,
  onEraseLight,
  onEraseObject,
  onEraseSpawn,
  objectType,
  objectColor = '#8B7355',
  objectRotation = 0,
  toolMode = 'paint',
  wallColor = '#8B4513',
  doorColor = '#8B4513',
  lightsEnabled = true,
  lightColor = '#ffaa00',
  lightPlacementMode = 'grid',
  useLOD = false,
  showCollisions = false,
  cameraAngleRef: externalCameraAngleRef,
}) => {
  const wallHeight = 2.05; // Slightly taller than floor height to ensure no gaps between floors
  const floorHeight = 2;
  
  // Camera angle ref for camera-relative player movement
  // Use external ref if provided, otherwise create local ref
  const localCameraAngleRef = useRef<number>(Math.PI);
  const cameraAngleRef = externalCameraAngleRef || localCameraAngleRef;
  
  // Track which type of object is currently being targeted for erase
  // Only one type can be highlighted/erased at a time
  type EraseTargetType = 'wall' | 'tile' | 'door' | 'light' | 'object' | 'spawn' | null;
  const [eraseTarget, setEraseTarget] = useState<EraseTargetType>(null);
  const [isDraggingErase, setIsDraggingErase] = useState(false);
  
  // Track items selected for deletion during drag
  const [selectedTileIndices, setSelectedTileIndices] = useState<Set<number>>(new Set());
  const [selectedWallKeys, setSelectedWallKeys] = useState<Set<string>>(new Set());
  
  // Track drag start cell for rectangular selection
  const [dragStartCell, setDragStartCell] = useState<{ col: number; row: number } | null>(null);
  
  // Track drag start wall for rectangular wall selection
  const [dragStartWall, setDragStartWall] = useState<{ col: number; row: number } | null>(null);
  
  // Track wall hover for door/wall placement preview
  const [hoveredWallEdge, setHoveredWallEdge] = useState<{ col: number; row: number; edge: EdgeDirection } | null>(null);

  // Handle keyboard input for floor changes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'PageUp' && onFloorChange) {
        e.preventDefault();
        onFloorChange(Math.min(2, currentFloor + 1));
      } else if (e.key === 'PageDown' && onFloorChange) {
        e.preventDefault();
        onFloorChange(Math.max(-2, currentFloor - 1));
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentFloor, onFloorChange]);

  // Global mouse up to end drag erase and delete selected items
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingErase) {
        // Delete all selected tiles
        if (selectedTileIndices.size > 0 && onEraseCell) {
          // Delete in reverse order to maintain correct indices
          const sortedIndices = Array.from(selectedTileIndices).sort((a, b) => b - a);
          sortedIndices.forEach(index => onEraseCell(index));
        }
        
        // Delete all selected walls
        if (selectedWallKeys.size > 0 && onEraseWall) {
          selectedWallKeys.forEach(key => {
            const [col, row, edge] = key.split('-');
            onEraseWall(parseInt(col), parseInt(row), edge as EdgeDirection);
          });
        }
        
        // Reset state
        setSelectedTileIndices(new Set());
        setSelectedWallKeys(new Set());
        setIsDraggingErase(false);
        setEraseTarget(null);
        setDragStartCell(null);
        setDragStartWall(null);
      }
    };
    
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [isDraggingErase, selectedTileIndices, selectedWallKeys, onEraseCell, onEraseWall]);

  // Show all floors (no filtering)
  const visibleWalls = walls;
  const visibleDoors = doors;
  const visibleObjects = objects;
  const visibleLights = lights;
  const visiblePaintedCells = paintedCells;
  
  const currentFloorWalls = walls.filter(w => (w.floor ?? 0) === currentFloor);
  const floorYOffset = currentFloor * floorHeight;

  // Performance stats state
  const [perfStats, setPerfStats] = useState<PerformanceStats>({
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    jsHeapUsed: 0,
    jsHeapTotal: 0,
    gpuMemory: 0
  });

  const handleStatsUpdate = useCallback((stats: PerformanceStats) => {
    setPerfStats(stats);
  }, []);

  // Merge walls for rendering
  const wallSegments = (() => {
    const doorPositions = new Set<string>();
    
    // Add door positions - for large doors, add both cells they span
    visibleDoors.forEach(d => {
      const floor = d.floor ?? 0;
      const isLarge = d.size === 'large';
      
      // Add the primary door position
      doorPositions.add(`${d.col}-${d.row}-${d.edge}-${floor}`);
      
      // For large doors, also block the adjacent cell
      if (isLarge) {
        if (d.edge === 'left' || d.edge === 'right') {
          // Vertical door - spans 2 rows
          doorPositions.add(`${d.col}-${d.row + 1}-${d.edge}-${floor}`);
        } else {
          // Horizontal door - spans 2 columns
          doorPositions.add(`${d.col + 1}-${d.row}-${d.edge}-${floor}`);
        }
      }
    });
    
    const wallsWithoutDoors = visibleWalls.filter(w => 
      !doorPositions.has(`${w.col}-${w.row}-${w.edge}-${w.floor ?? 0}`)
    );
    
    const wallsByFloor = new Map<number, WallEdge[]>();
    wallsWithoutDoors.forEach(wall => {
      const floor = wall.floor ?? 0;
      if (!wallsByFloor.has(floor)) wallsByFloor.set(floor, []);
      wallsByFloor.get(floor)!.push(wall);
    });
    
    const allSegments: { segment: MergedWallSegment; floor: number; sameFloorWalls: WallEdge[] }[] = [];
    wallsByFloor.forEach((floorWalls, floor) => {
      const segments = mergeWalls(floorWalls);
      segments.forEach(segment => {
        allSegments.push({ segment, floor, sameFloorWalls: floorWalls });
      });
    });
    
    return allSegments;
  })();

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <StatsOverlay stats={perfStats} />
      <Canvas 
        style={{ width: '100%', height: '100%' }} 
        gl={{ 
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
        }}
        shadows="soft"
        dpr={[1, 2]}
        performance={{ min: 0.5 }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.autoUpdate = true;
          gl.shadowMap.type = THREE.VSMShadowMap;
        }}
      >
        <PerformanceMonitor onStats={handleStatsUpdate} />
        
        <PerspectiveCamera makeDefault position={[0, 15, 15]} fov={50} near={0.1} far={1000} />
        
        <CameraController
          playerPosition={playerPosition}
          playerPositionRef={playerPositionRef}
          cellSize={cellSize}
          gridWidth={gridWidth}
          gridHeight={gridHeight}
          isTestMode={isTestMode}
          cameraAngleRef={cameraAngleRef}
        />

        <ambientLight intensity={lightsEnabled ? 0.1 : 0.05} />
        
        {/* Ground plane to receive shadows - positioned below the lowest floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2 * floorHeight - 0.5, 0]} receiveShadow>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color="#000000" roughness={1.0} />
        </mesh>
        
        {lightsEnabled && (
          <directionalLight
            position={[5, 15, 5]}
            intensity={0.3}
            castShadow
            shadow-mapSize-width={4096}
            shadow-mapSize-height={4096}
            shadow-camera-near={0.1}
            shadow-camera-far={50}
            shadow-camera-left={-25}
            shadow-camera-right={25}
            shadow-camera-top={25}
            shadow-camera-bottom={-25}
            shadow-bias={-0.0001}
            shadow-normalBias={0.05}
          />
        )}

        {currentFloor === -2 && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorYOffset - 0.02, 0]} receiveShadow>
            <planeGeometry args={[gridWidth, gridHeight]} />
            <meshStandardMaterial color="#1a1a2e" />
          </mesh>
        )}

        <gridHelper
          args={[gridWidth, gridWidth, currentFloor > -2 ? '#333344' : '#333344', currentFloor > -2 ? '#222233' : '#222233']}
          position={[0, floorYOffset + 0.1, 0]}
        />

        {/* Use instanced rendering for non-erase mode - dramatically reduces draw calls */}
        {toolMode !== 'erase' && (
          <InstancedFloorTiles
            tiles={visiblePaintedCells}
            cellSize={cellSize}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            floorHeight={floorHeight}
          />
        )}

        {/* Individual tiles only for erase mode to enable interaction */}
        {toolMode === 'erase' && visiblePaintedCells.map((cell, i) => {
          const cellIndex = paintedCells.indexOf(cell);
          const FloorComponent = useLOD ? LODFloorTile3D : FloorTile3D;
          return (
            <FloorComponent
              key={`floor-${i}`}
              cell={cell}
              cellSize={cellSize}
              gridWidth={gridWidth}
              gridHeight={gridHeight}
              yOffset={(cell.floor ?? 0) * floorHeight}
              isEraseMode={toolMode === 'erase'}
              isDraggingErase={isDraggingErase}
              eraseTarget={eraseTarget}
              isSelected={selectedTileIndices.has(cellIndex)}
              onErase={onEraseCell}
              onSelect={(idx, cellCol, cellRow) => {
                // On first selection, set the drag start
                if (!dragStartCell) {
                  setDragStartCell({ col: cellCol, row: cellRow });
                  setSelectedTileIndices(new Set([idx]));
                } else {
                  // Calculate rectangular bounds between start and current cell
                  const minCol = Math.min(dragStartCell.col, cellCol);
                  const maxCol = Math.max(dragStartCell.col, cellCol);
                  const minRow = Math.min(dragStartCell.row, cellRow);
                  const maxRow = Math.max(dragStartCell.row, cellRow);
                  
                  // Select all tiles within the rectangle
                  const newSelection = new Set<number>();
                  paintedCells.forEach((cell, index) => {
                    if ((cell.floor ?? 0) !== currentFloor) return;
                    const col = Math.floor(cell.x * gridWidth);
                    const row = Math.floor(cell.y * gridHeight);
                    if (col >= minCol && col <= maxCol && row >= minRow && row <= maxRow) {
                      newSelection.add(index);
                    }
                  });
                  setSelectedTileIndices(newSelection);
                }
              }}
              cellIndex={cellIndex}
              onEraseHoverStart={() => setEraseTarget('tile')}
              onEraseHoverEnd={() => { if (!isDraggingErase) setEraseTarget(null); }}
              onEraseDragStart={() => setIsDraggingErase(true)}
              onEraseDragEnd={() => {}}
            />
          );
        })}

        {wallSegments.map((item, i) => {
          const WallComponent = useLOD ? LODWall3D : MergedWall3D;
          return (
            <WallComponent
              key={`wall-segment-${i}`}
              segment={item.segment}
              allWalls={walls}
              gridWidth={gridWidth}
              gridHeight={gridHeight}
              wallHeight={wallHeight}
              yOffset={item.floor * floorHeight}
              clipY={item.floor < currentFloor ? floorYOffset - 0.1 : undefined}
              isEraseMode={toolMode === 'erase'}
              isDraggingErase={isDraggingErase}
              eraseTarget={eraseTarget}
              selectedWallKeys={selectedWallKeys}
              onEraseWall={onEraseWall}
              onSelectWall={(col, row, edge) => {
                // On first wall selection, set the drag start
                if (!dragStartWall) {
                  setDragStartWall({ col, row });
                  setSelectedWallKeys(new Set([`${col}-${row}-${edge}`]));
                } else {
                  // Calculate rectangular bounds between start wall and current wall
                  const minCol = Math.min(dragStartWall.col, col);
                  const maxCol = Math.max(dragStartWall.col, col);
                  const minRow = Math.min(dragStartWall.row, row);
                  const maxRow = Math.max(dragStartWall.row, row);
                  
                  // Select all walls within the rectangle
                  const newSelection = new Set<string>();
                  walls.forEach(wall => {
                    if ((wall.floor ?? 0) !== currentFloor) return;
                    if (wall.col >= minCol && wall.col <= maxCol && wall.row >= minRow && wall.row <= maxRow) {
                      newSelection.add(`${wall.col}-${wall.row}-${wall.edge}`);
                    }
                  });
                  setSelectedWallKeys(newSelection);
                }
              }}
              onEraseHoverStart={() => setEraseTarget('wall')}
              onEraseHoverEnd={() => { if (!isDraggingErase) setEraseTarget(null); }}
              onEraseDragStart={() => setIsDraggingErase(true)}
              onEraseDragEnd={() => {}}
              onWallHover={(col, row, edge) => {
                if (toolMode === 'wall' || toolMode === 'door') {
                  setHoveredWallEdge({ col, row, edge });
                }
              }}
              onWallHoverEnd={() => setHoveredWallEdge(null)}
              onWallClick={(col, row, edge) => {
                if (toolMode === 'wall' && onWallClick) {
                  onWallClick(col, row, edge);
                } else if (toolMode === 'door' && onDoorClick) {
                  onDoorClick(col, row, edge);
                }
              }}
            />
          );
        })}

        {visibleDoors.map((door, i) => {
          const doorKey = getDoorKey(door.col, door.row, door.edge);
          // Find the wall at this door's position to get its texture
          const matchingWall = walls.find(w => 
            w.col === door.col && 
            w.row === door.row && 
            w.edge === door.edge && 
            (w.floor ?? 0) === (door.floor ?? 0)
          );
          return (
            <Door3D
              key={`door-${doorKey}-${i}`}
              door={door}
              isOpen={openDoors.has(doorKey)}
              gridWidth={gridWidth}
              gridHeight={gridHeight}
              wallHeight={wallHeight}
              yOffset={(door.floor ?? 0) * floorHeight}
              wallTexture={matchingWall?.texture}
              wallColor={matchingWall?.color}
              onInteract={isTestMode && onDoorInteract ? () => onDoorInteract(doorKey) : undefined}
              isEraseMode={toolMode === 'erase'}
              showCollisions={showCollisions}
              onErase={onEraseDoor ? () => onEraseDoor(door.col, door.row, door.edge) : undefined}
              onEraseHoverStart={() => setEraseTarget('door')}
              onEraseHoverEnd={() => { if (!isDraggingErase) setEraseTarget(null); }}
            />
          );
        })}

        {visibleLights.map((light, i) => (
          <Light3D
            key={`light-${i}`}
            light={light}
            cellSize={cellSize}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            walls={visibleWalls.filter(w => (w.floor ?? 0) === (light.floor ?? 0))}
            yOffset={(light.floor ?? 0) * floorHeight}
            isEraseMode={toolMode === 'erase'}
            onErase={onEraseLight ? () => onEraseLight(i) : undefined}
            onEraseHoverStart={() => setEraseTarget('light')}
            onEraseHoverEnd={() => { if (!isDraggingErase) setEraseTarget(null); }}
          />
        ))}

        {visibleObjects.filter(obj => obj.type === 'chest').map((obj) => (
          <Chest3D
            key={`chest-${obj.id}`}
            chest={obj}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            wallHeight={floorHeight}
            yOffset={(obj.floor ?? 0) * floorHeight}
            isOpen={openChests.has(obj.id)}
            onInteract={isTestMode && onChestInteract ? () => onChestInteract(obj.id) : undefined}
            isEraseMode={toolMode === 'erase'}
            onErase={onEraseObject ? () => onEraseObject(obj.id) : undefined}
            onEraseHoverStart={() => setEraseTarget('object')}
            onEraseHoverEnd={() => { if (!isDraggingErase) setEraseTarget(null); }}
          />
        ))}

        {visibleObjects.filter(obj => obj.type === 'staircase').map((obj) => {
          // Map rotation to direction (0°=north, 90°=east, 180°=south, 270°=west)
          const rotationDegrees = obj.rotation || 0;
          let direction: 'north' | 'south' | 'east' | 'west' = 'north';
          if (rotationDegrees >= 45 && rotationDegrees < 135) direction = 'east';
          else if (rotationDegrees >= 135 && rotationDegrees < 225) direction = 'south';
          else if (rotationDegrees >= 225 && rotationDegrees < 315) direction = 'west';
          
          // Convert normalized coordinates to grid position
          const col = Math.round(obj.x * gridWidth);
          const row = Math.round(obj.y * gridHeight);
          
          return (
            <Staircase3D
              key={`staircase-${obj.id}`}
              col={col}
              row={row}
              gridWidth={gridWidth}
              gridHeight={gridHeight}
              direction={direction}
              type="straight"
              yOffset={(obj.floor ?? 0) * floorHeight}
              color={obj.color}
              isEraseMode={toolMode === 'erase'}
              onPointerOver={() => setEraseTarget('object')}
              onPointerOut={() => { if (!isDraggingErase) setEraseTarget(null); }}
              onPointerDown={(e: any) => {
                if (e.button === 0 && toolMode === 'erase') {
                  e.stopPropagation();
                  onEraseObject?.(obj.id);
                }
              }}
            />
          );
        })}

        {playerSpawn && !isTestMode && (
          <SpawnPoint3D
            // raise spawn marker slightly to avoid z-fighting / intersection with floor
            position={[(playerSpawn.x * gridWidth) - (gridWidth / 2), floorYOffset + 0.2, (playerSpawn.y * gridHeight) - (gridHeight / 2)]}
            isEraseMode={toolMode === 'erase'}
            onErase={onEraseSpawn}
            onEraseHoverStart={() => setEraseTarget('spawn')}
            onEraseHoverEnd={() => { if (!isDraggingErase) setEraseTarget(null); }}
          />
        )}

        {isTestMode && playerPosition && (
          <Player3D
            player={{
              col: Math.floor(playerPosition.x / cellSize),
              row: Math.floor(playerPosition.y / cellSize),
              color: '#4A90D9',
            }}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            wallHeight={wallHeight}
            isMoving={playerMoving}
            isRunning={playerRunning}
            facingAngle={playerFacingAngle}
            elevation={playerElevation}
            worldPosition={playerPosition}
            worldPositionRef={playerPositionRef}
            cellSize={cellSize}
          />
        )}

        {/* Collision Wireframes removed - causing incorrect visualization */}
        {showCollisions && (
          <group>
            {/* Collision visualization intentionally disabled until properly implemented */}
          </group>
        )}

        {onCellClick && !isTestMode && (toolMode === 'paint' || toolMode === 'spawn') && (
          <ClickablePlane gridWidth={gridWidth} gridHeight={gridHeight} onCellClick={onCellClick} yOffset={floorYOffset} />
        )}

        {onWallClick && !isTestMode && toolMode === 'wall' && (
          <>
            {/* Only show WallPlacementGrid when not hovering over existing walls */}
            {!hoveredWallEdge && (
              <WallPlacementGrid
                gridWidth={gridWidth}
                gridHeight={gridHeight}
                onWallClick={onWallClick}
                wallColor={wallColor}
                yOffset={floorYOffset}
              />
            )}
            {/* Show preview when hovering over existing walls */}
            {hoveredWallEdge && (
              <WallPreview
                col={hoveredWallEdge.col}
                row={hoveredWallEdge.row}
                edge={hoveredWallEdge.edge}
                gridWidth={gridWidth}
                gridHeight={gridHeight}
                color="#3b82f6"
                yOffset={floorYOffset}
              />
            )}
          </>
        )}

        {onDoorClick && !isTestMode && toolMode === 'door' && (
          <>
            {/* Only show WallPlacementGrid when not hovering over existing walls */}
            {!hoveredWallEdge && (
              <WallPlacementGrid
                gridWidth={gridWidth}
                gridHeight={gridHeight}
                onWallClick={(col, row, edge) => onDoorClick(col, row, edge)}
                wallColor={doorColor}
                yOffset={floorYOffset}
              />
            )}
            {/* Show preview when hovering over existing walls */}
            {hoveredWallEdge && (
              <WallPreview
                col={hoveredWallEdge.col}
                row={hoveredWallEdge.row}
                edge={hoveredWallEdge.edge}
                gridWidth={gridWidth}
                gridHeight={gridHeight}
                color="#3b82f6"
                yOffset={floorYOffset}
              />
            )}
          </>
        )}

        {onLightClick && !isTestMode && toolMode === 'light' && (
          <LightPlacementPlane
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            feetPerCell={feetPerCell}
            onLightClick={onLightClick}
            onLightPlace={onLightPlace}
            lightColor={lightColor}
            walls={currentFloorWalls}
            placementMode={lightPlacementMode}
            yOffset={floorYOffset}
          />
        )}

        {onObjectPlace && objectType && !isTestMode && toolMode === 'object' && (
          <ObjectPlacementPlane
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            floorHeight={floorHeight}
            onObjectPlace={onObjectPlace}
            objectType={objectType}
            objectColor={objectColor}
            objectRotation={objectRotation}
            yOffset={floorYOffset}
          />
        )}
        
        {/* Lumen-inspired postprocessing effects - DISABLED for better performance */}
        {/* Use lightsEnabled && false to completely disable post-processing */}
        <LightingEffects 
          enabled={false}
          quality="low"
          bloom={false}
          bloomIntensity={0.4}
          ao={false}
          aoIntensity={1.0}
        />
      </Canvas>
    </div>
  );
};

export default BattleMap3D;
