'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { WallEdge, PaintedCell, Light, MapObject, SpawnPoint, DoorEdge, EdgeDirection, LightPlacementMode } from '@/types/battleMap';

// Import all 3D components from assets
import {
  PerformanceMonitor,
  StatsOverlay,
  MergedWall3D,
  mergeWalls,
  Door3D,
  getDoorKey,
  FloorTile3D,
  Staircase3D,
  Player3D,
  Light3D,
  CameraController,
  ClickablePlane,
  WallPlacementGrid,
  LightPlacementPlane,
  ObjectPlacementPlane,
  PerformanceStats,
  MergedWallSegment,
} from './assets';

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
  paintedCells: PaintedCell[];
  lights: Light[];
  objects: MapObject[];
  playerSpawn: SpawnPoint | null;
  playerPosition: { x: number; y: number } | null;
  playerPositionRef?: React.RefObject<{ x: number; y: number } | null>;
  isTestMode: boolean;
  onDoorInteract?: (doorKey: string) => void;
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
  paintedCells,
  lights,
  objects,
  playerSpawn,
  playerPosition,
  playerPositionRef,
  isTestMode,
  onDoorInteract,
  onDoorClick,
  onCellClick,
  onWallClick,
  onLightClick,
  onLightPlace,
  onObjectPlace,
  objectType,
  objectColor = '#8B7355',
  objectRotation = 0,
  toolMode = 'paint',
  wallColor = '#8B4513',
  doorColor = '#8B4513',
  lightsEnabled = true,
  lightColor = '#ffaa00',
  lightPlacementMode = 'grid',
}) => {
  const wallHeight = 2;
  const floorHeight = wallHeight;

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

  // Filter items by current floor
  const visibleWalls = walls.filter(w => (w.floor ?? 0) <= currentFloor);
  const visibleDoors = doors.filter(d => (d.floor ?? 0) <= currentFloor);
  const visibleObjects = objects.filter(o => (o.floor ?? 0) <= currentFloor);
  const visibleLights = lights.filter(l => (l.floor ?? 0) === currentFloor);
  
  const visiblePaintedCells = paintedCells.filter(cell => {
    const cellFloor = cell.floor ?? 0;
    if (cellFloor > currentFloor) return false;
    if (cellFloor === currentFloor) return true;
    
    const tolerance = 0.01;
    const hasBlockingTile = paintedCells.some(other => {
      const otherFloor = other.floor ?? 0;
      if (otherFloor <= cellFloor || otherFloor > currentFloor) return false;
      const dx = Math.abs(other.x - cell.x);
      const dy = Math.abs(other.y - cell.y);
      return dx < tolerance && dy < tolerance;
    });
    return !hasBlockingTile;
  });
  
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
    const doorPositions = new Set(
      visibleDoors.map(d => `${d.col}-${d.row}-${d.edge}-${d.floor ?? 0}`)
    );
    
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
      <Canvas shadows style={{ width: '100%', height: '100%' }} gl={{ antialias: true }}>
        <PerformanceMonitor onStats={handleStatsUpdate} />
        
        <PerspectiveCamera makeDefault position={[0, 15, 15]} fov={50} near={0.1} far={1000} />
        
        <CameraController
          playerPosition={playerPosition}
          playerPositionRef={playerPositionRef}
          cellSize={cellSize}
          gridWidth={gridWidth}
          gridHeight={gridHeight}
          isTestMode={isTestMode}
        />

        <ambientLight intensity={lightsEnabled ? 0.3 : 0.05} />
        
        {lightsEnabled && (
          <directionalLight
            position={[10, 20, 10]}
            intensity={0.8}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={50}
            shadow-camera-left={-20}
            shadow-camera-right={20}
            shadow-camera-top={20}
            shadow-camera-bottom={-20}
          />
        )}

        {currentFloor === -2 && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorYOffset - 0.02, 0]} receiveShadow>
            <planeGeometry args={[gridWidth, gridHeight]} />
            <meshStandardMaterial color="#1a1a2e" />
          </mesh>
        )}

        <gridHelper
          args={[gridWidth, gridWidth, currentFloor > -2 ? '#33334466' : '#333344', currentFloor > -2 ? '#22223366' : '#222233']}
          position={[0, floorYOffset, 0]}
        />

        {visiblePaintedCells.map((cell, i) => (
          <FloorTile3D
            key={`floor-${i}`}
            cell={cell}
            cellSize={cellSize}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            yOffset={(cell.floor ?? 0) * floorHeight}
          />
        ))}

        {wallSegments.map((item, i) => (
          <MergedWall3D
            key={`wall-segment-${i}`}
            segment={item.segment}
            allWalls={item.sameFloorWalls}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            wallHeight={wallHeight}
            yOffset={item.floor * floorHeight}
            clipY={item.floor < currentFloor ? floorYOffset - 0.1 : undefined}
          />
        ))}

        {visibleDoors.map((door, i) => {
          const doorKey = getDoorKey(door.col, door.row, door.edge);
          return (
            <Door3D
              key={`door-${doorKey}-${i}`}
              door={door}
              isOpen={openDoors.has(doorKey)}
              gridWidth={gridWidth}
              gridHeight={gridHeight}
              wallHeight={wallHeight}
              yOffset={(door.floor ?? 0) * floorHeight}
              onInteract={isTestMode && onDoorInteract ? () => onDoorInteract(doorKey) : undefined}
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
          />
        ))}

        {visibleObjects.filter(obj => obj.type === 'staircase').map((obj, i) => (
          <Staircase3D
            key={`staircase-${i}`}
            staircase={{
              col: Math.floor(obj.x * gridWidth),
              row: Math.floor(obj.y * gridHeight),
              direction: 'north',
              color: obj.color ?? '#8B7355',
            }}
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            wallHeight={floorHeight}
          />
        ))}

        {playerSpawn && !isTestMode && (
          <mesh
            position={[(playerSpawn.x * gridWidth) - (gridWidth / 2), floorYOffset + 0.05, (playerSpawn.y * gridHeight) - (gridHeight / 2)]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[0.3, 32]} />
            <meshBasicMaterial color="#22c55e" transparent opacity={0.8} />
          </mesh>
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
          />
        )}

        {onCellClick && !isTestMode && (toolMode === 'paint' || toolMode === 'erase') && (
          <ClickablePlane gridWidth={gridWidth} gridHeight={gridHeight} onCellClick={onCellClick} yOffset={floorYOffset} />
        )}

        {onWallClick && !isTestMode && (toolMode === 'wall' || toolMode === 'erase') && (
          <WallPlacementGrid
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            onWallClick={onWallClick}
            wallColor={toolMode === 'erase' ? '#ef4444' : wallColor}
            yOffset={floorYOffset}
          />
        )}

        {onDoorClick && !isTestMode && toolMode === 'door' && (
          <WallPlacementGrid
            gridWidth={gridWidth}
            gridHeight={gridHeight}
            onWallClick={(col, row, edge) => onDoorClick(col, row, edge)}
            wallColor={doorColor}
            yOffset={floorYOffset}
          />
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
      </Canvas>
    </div>
  );
};

export default BattleMap3D;
