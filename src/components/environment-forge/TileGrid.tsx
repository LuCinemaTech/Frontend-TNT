"use client";

import React, { RefObject } from "react";
import {
  GridType,
  CellDimensions,
  PaintedCell,
  WallEdge,
  DoorEdge,
  Light,
  MapObject,
  SpawnPoint,
  EdgeDirection,
  CellCoordinates,
  MAP_SIZE,
  WALL_THICKNESS,
  DEPTH_HEIGHT,
  WALL_HEIGHT_MULTIPLIER,
} from "@/types/battleMap";
import {
  getCellPath,
  getCellCenter,
  getEdgeLine,
  getUniqueTextures,
  hasLightAtCell,
  calculateWallShadow,
  getDoorKey,
  sanitizeTextureId,
  hasWall as hasWallUtil,
  hasDoor as hasDoorUtil,
} from "@/utils/battleMapUtils";

interface TileGridProps {
  gridWidth: number;
  gridHeight: number;
  gridType: GridType;
  cellSize: number;
  dims: CellDimensions;
  mapWidth: number;
  mapHeight: number;
  pan: { x: number; y: number };
  zoom: number;
  svgRef: RefObject<SVGSVGElement | null>;
  backgroundMap: string | null;
  paintedCells: PaintedCell[];
  walls: WallEdge[];
  doors: DoorEdge[];
  lights: Light[];
  objects: MapObject[];
  playerSpawn: SpawnPoint | null;
  openDoors: Set<string>;
  lightsEnabled: boolean;
  showCoordinates: boolean;
  hoveredCell: CellCoordinates | null;
  hoveredEdge: { col: number; row: number; edge: EdgeDirection } | null;
  isTestMode: boolean;
  isRunning: boolean;
  toolMode: "paint" | "light" | "wall" | "door" | "spawn" | "object" | "select";
  currentColor: string;
  currentTexture: string | null;
  objectTexture: string | null;
  previewRotation: number;
  mouseGridPos: { x: number; y: number } | null;
  selectedCell: PaintedCell | null;
  selectedWall: WallEdge | null;
  selectedDoor: DoorEdge | null;
  selectedObject: MapObject | null;
  isDrawingWall: boolean;
  playerPosRef: RefObject<{ x: number; y: number } | null>;
  playerTokenRef: RefObject<SVGGElement | null>;
  playerDirection: 'front' | 'back' | 'left-side' | 'right-side';
  playerMoving: boolean;
  walkingLeg: 'left' | 'right';
  onCellClick: (col: number, row: number) => void;
  onCellRightClick: (e: React.MouseEvent, col: number, row: number) => void;
  onCellHover: (col: number, row: number, center: { x: number; y: number }) => void;
  onCellLeave: () => void;
  onWallClick: (col: number, row: number, edge: EdgeDirection, forceAdd: boolean) => void;
  onWallRightClick: (e: React.MouseEvent, col: number, row: number, edge: EdgeDirection) => void;
  onWallDragEnter: (col: number, row: number, edge: EdgeDirection) => void;
  onWallDragLeave: () => void;
  onWallMouseDown: (drawing: boolean) => void;
  onWallMouseUp: () => void;
  onDoorClick: (col: number, row: number, edge: EdgeDirection) => void;
  onDoorRightClick: (e: React.MouseEvent, col: number, row: number, edge: EdgeDirection) => void;
  onObjectClick: (e: React.MouseEvent, obj: MapObject) => void;
}

const TileGrid: React.FC<TileGridProps> = ({
  gridWidth,
  gridHeight,
  gridType,
  cellSize,
  dims,
  mapWidth,
  mapHeight,
  pan,
  zoom,
  svgRef,
  backgroundMap,
  paintedCells,
  walls,
  doors,
  lights,
  objects,
  playerSpawn,
  openDoors,
  lightsEnabled,
  showCoordinates,
  hoveredCell,
  hoveredEdge,
  isTestMode,
  isRunning,
  toolMode,
  currentColor,
  currentTexture,
  objectTexture,
  previewRotation,
  mouseGridPos,
  selectedCell,
  selectedWall,
  selectedDoor,
  selectedObject,
  isDrawingWall,
  playerPosRef,
  playerTokenRef,
  playerDirection,
  playerMoving,
  walkingLeg,
  onCellClick,
  onCellRightClick,
  onCellHover,
  onCellLeave,
  onWallClick,
  onWallRightClick,
  onWallDragEnter,
  onWallDragLeave,
  onWallMouseDown,
  onWallMouseUp,
  onDoorClick,
  onDoorRightClick,
  onObjectClick,
}) => {
  const uniqueTextures = getUniqueTextures(paintedCells, walls, doors);
  const hasSelection = selectedCell || selectedWall || selectedObject;

  // Helper to get cell path with current settings
  const getCellPathLocal = (centerX: number, centerY: number, scale?: number, overrideType?: GridType) => {
    return getCellPath(centerX, centerY, cellSize, gridType, scale, overrideType);
  };

  // Helper to get cell center with current settings
  const getCellCenterLocal = (col: number, row: number) => {
    return getCellCenter(col, row, gridType, dims, cellSize);
  };

  // Helper to get edge line with current settings
  const getEdgeLineLocal = (col: number, row: number, edge: EdgeDirection) => {
    return getEdgeLine(col, row, edge, gridType, dims, cellSize);
  };

  // Render painted cells
  const paintedCellElements = paintedCells.map((cell, index) => {
    const pixelX = cell.x * MAP_SIZE;
    const pixelY = cell.y * MAP_SIZE;
    const cellShapeType = cell.shapeType || "squares";

    const cellFill = cell.texture
      ? `url(#texture-${sanitizeTextureId(cell.texture)})`
      : cell.color;

    return (
      <polygon
        key={`painted-${index}`}
        points={getCellPath(pixelX, pixelY, cellSize, cellShapeType)}
        fill={cellFill}
        stroke="none"
      />
    );
  });

  // Render grid cells
  const cells: React.JSX.Element[] = [];
  for (let row = 0; row < gridHeight; row++) {
    for (let col = 0; col < gridWidth; col++) {
      const { x, y } = getCellCenterLocal(col, row);
      const isHovered = hoveredCell?.column === col && hoveredCell?.row === row;
      const cellLight = hasLightAtCell(col, row, lights, gridType, dims, cellSize, gridWidth, gridHeight);

      cells.push(
        <g
          key={`${col}-${row}`}
          onClick={() => onCellClick(col, row)}
          onContextMenu={(e) => onCellRightClick(e, col, row)}
          onMouseEnter={() => onCellHover(col, row, { x, y })}
          onMouseLeave={onCellLeave}
          style={{ cursor: hasSelection ? "copy" : "pointer" }}
        >
          <polygon
            points={getCellPathLocal(x, y)}
            fill="transparent"
            stroke={gridType === ("none" as GridType) ? "none" : (selectedCell && isHovered ? "#00ff00" : "rgba(255, 255, 255, 0.15)")}
            strokeWidth={isHovered ? 2 : 1}
            className="transition-all duration-100"
          />
          {cellLight && (
            <>
              <circle cx={x} cy={y} r={cellSize * 0.3} fill={cellLight.color} opacity={0.9} />
              <circle cx={x} cy={y} r={cellSize * 0.15} fill="#ffffff" opacity={0.8} />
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

  // Render wall shadow helper
  const renderWallShadow = (wall: WallEdge, rectX: number, rectY: number, rectWidth: number, rectHeight: number, isVertical: boolean) => {
    const wallCenterX = rectX + rectWidth / 2;
    const wallCenterY = rectY + rectHeight / 2;
    const shadow = calculateWallShadow(wallCenterX, wallCenterY, rectWidth, rectHeight, isVertical, lights, mapWidth, mapHeight, cellSize, gridWidth, gridHeight);

    if (!shadow || !lightsEnabled) return null;

    if (isVertical) {
      const shadowPoints = `
        ${rectX + rectWidth},${rectY}
        ${rectX + rectWidth + shadow.offsetX},${rectY + shadow.offsetY * 0.3}
        ${rectX + rectWidth + shadow.offsetX},${rectY + rectHeight + shadow.offsetY * 0.3}
        ${rectX + rectWidth},${rectY + rectHeight}
      `;
      return (
        <polygon
          points={shadowPoints}
          fill={`rgba(0, 0, 0, ${shadow.opacity})`}
          style={{ filter: 'blur(4px)' }}
        />
      );
    } else {
      const shadowPoints = `
        ${rectX},${rectY + WALL_THICKNESS}
        ${rectX + shadow.offsetX * 0.3},${rectY + WALL_THICKNESS + shadow.offsetY}
        ${rectX + cellSize + shadow.offsetX * 0.3},${rectY + WALL_THICKNESS + shadow.offsetY}
        ${rectX + cellSize},${rectY + WALL_THICKNESS}
      `;
      return (
        <polygon
          points={shadowPoints}
          fill={`rgba(0, 0, 0, ${shadow.opacity})`}
          style={{ filter: 'blur(4px)' }}
        />
      );
    }
  };

  return (
    <svg
      ref={svgRef}
      width={MAP_SIZE + 20}
      height={MAP_SIZE + 20}
      style={{
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        transformOrigin: "0 0",
      }}
    >
      {/* Pattern definitions for textures */}
      <defs>
        {uniqueTextures.map((texture) => {
          const patternSize = cellSize * 3;
          return (
            <pattern
              key={texture}
              id={`texture-${sanitizeTextureId(texture)}`}
              patternUnits="userSpaceOnUse"
              width={patternSize}
              height={patternSize}
            >
              <image
                href={texture}
                x={0}
                y={0}
                width={patternSize}
                height={patternSize}
                preserveAspectRatio="xMidYMid slice"
              />
            </pattern>
          );
        })}
      </defs>

      {/* Background */}
      <rect x={0} y={0} width={MAP_SIZE + 20} height={MAP_SIZE + 20} fill="rgba(15, 18, 28, 1)" />
      
      {/* Background Map Image */}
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
        {/* Painted cells layer */}
        {paintedCellElements}

        {/* Grid cells layer */}
        {cells}

        {/* Wall edges - 3D walls */}
        {gridType === "squares" && walls.map((wall, i) => {
          const doorAtPosition = doors.find(
            (d) => d.col === wall.col && d.row === wall.row && d.edge === wall.edge
          );

          const line = getEdgeLineLocal(wall.col, wall.row, wall.edge);
          const isVertical = wall.edge === "left" || wall.edge === "right";
          const edgeLength = cellSize;
          const wallHeight = cellSize * WALL_HEIGHT_MULTIPLIER; // Height of 2 grid squares
          const thickness = WALL_THICKNESS;

          // Helper to render a 3D wall segment
          const render3DWall = (x: number, y: number, width: number, length: number, vertical: boolean, texture: string | null | undefined, color: string) => {
            // For the 3D perspective view (looking down at slight angle):
            // - Front face: the main wall surface facing the viewer (tall vertical surface)
            // - Top face: visible due to the tilt, shows the top edge of the wall (thin strip)
            // - Side faces: the ends of the wall

            if (vertical) {
              // Vertical wall (left/right edges) - runs along Y axis
              // These walls face left or right, so we see them from the side
              const baseX = x;
              const baseY = y; // Bottom of the wall on the grid
              
              return (
                <g>
                  {/* Top face - thin strip on top showing wall thickness */}
                  {texture ? (
                    <image
                      href={texture}
                      x={baseX}
                      y={baseY - wallHeight - thickness}
                      width={width}
                      height={length}
                      preserveAspectRatio="none"
                      style={{ filter: 'brightness(0.7)' }}
                    />
                  ) : (
                    <rect
                      x={baseX}
                      y={baseY - wallHeight - thickness}
                      width={width}
                      height={length}
                      fill={color}
                      style={{ filter: 'brightness(0.7)' }}
                    />
                  )}

                  {/* Front/Side face - main visible wall surface */}
                  {texture ? (
                    <image
                      href={texture}
                      x={baseX}
                      y={baseY - wallHeight}
                      width={width}
                      height={length + wallHeight}
                      preserveAspectRatio="none"
                      style={{ filter: 'brightness(0.6)' }}
                    />
                  ) : (
                    <rect
                      x={baseX}
                      y={baseY - wallHeight}
                      width={width}
                      height={length + wallHeight}
                      fill={color}
                      style={{ filter: 'brightness(0.6)' }}
                    />
                  )}
                </g>
              );
            } else {
              // Horizontal wall (top/bottom edges) - runs along X axis
              // These walls face the viewer, so we see the front face
              const baseX = x;
              const baseY = y; // Position on the grid (bottom of where wall sits)
              
              return (
                <g>
                  {/* Top face - thin horizontal strip showing wall depth/thickness */}
                  {texture ? (
                    <image
                      href={texture}
                      x={baseX}
                      y={baseY - wallHeight - thickness}
                      width={length}
                      height={thickness}
                      preserveAspectRatio="none"
                      style={{ filter: 'brightness(0.7)' }}
                    />
                  ) : (
                    <rect
                      x={baseX}
                      y={baseY - wallHeight - thickness}
                      width={length}
                      height={thickness}
                      fill={color}
                      style={{ filter: 'brightness(0.7)' }}
                    />
                  )}

                  {/* Front face - main tall wall surface facing viewer */}
                  {texture ? (
                    <image
                      href={texture}
                      x={baseX}
                      y={baseY - wallHeight}
                      width={length}
                      height={wallHeight}
                      preserveAspectRatio="none"
                    />
                  ) : (
                    <rect
                      x={baseX}
                      y={baseY - wallHeight}
                      width={length}
                      height={wallHeight}
                      fill={color}
                    />
                  )}
                </g>
              );
            }
          };

          // If door at this position, render wall as two segments
          if (doorAtPosition) {
            const segmentLength = edgeLength * 0.25;

            if (isVertical) {
              const centerX = line.x1 - thickness / 2;
              const topY = line.y1;
              const bottomY = line.y1 + edgeLength - segmentLength;

              return (
                <g key={`wall-${i}`}>
                  {render3DWall(centerX, topY + segmentLength, thickness, segmentLength, true, wall.texture, wall.color)}
                  {render3DWall(centerX, bottomY + segmentLength, thickness, segmentLength, true, wall.texture, wall.color)}
                </g>
              );
            } else {
              const centerY = line.y1 + thickness / 2;
              const leftX = line.x1;
              const rightX = line.x1 + edgeLength - segmentLength;

              return (
                <g key={`wall-${i}`}>
                  {render3DWall(leftX, centerY, thickness, segmentLength, false, wall.texture, wall.color)}
                  {render3DWall(rightX, centerY, thickness, segmentLength, false, wall.texture, wall.color)}
                </g>
              );
            }
          }

          // No door - render full wall
          if (isVertical) {
            const wallX = line.x1 - thickness / 2;
            const wallY = line.y1;
            return (
              <g key={`wall-${i}`}>
                {render3DWall(wallX, wallY + edgeLength, thickness, edgeLength, true, wall.texture, wall.color)}
              </g>
            );
          } else {
            const wallX = line.x1;
            const wallY = line.y1 + thickness / 2;
            return (
              <g key={`wall-${i}`}>
                {render3DWall(wallX, wallY, thickness, edgeLength, false, wall.texture, wall.color)}
              </g>
            );
          }
        })}

        {/* Door edges */}
        {gridType === "squares" && doors.map((door, i) => {
          const line = getEdgeLineLocal(door.col, door.row, door.edge);
          const isVertical = door.edge === "left" || door.edge === "right";
          const doorThickness = 40;
          const edgeLength = cellSize;
          const doorKey = getDoorKey(door.col, door.row, door.edge);
          const isOpen = openDoors.has(doorKey);

          const hingeOffset = edgeLength * 0.25;
          const doorX = isVertical ? line.x1 - doorThickness / 2 : line.x1;
          const doorY = isVertical ? line.y1 : line.y1 - doorThickness / 2;
          const doorWidth = isVertical ? doorThickness : edgeLength;
          const doorHeight = isVertical ? edgeLength : doorThickness;

          let hingeX: number, hingeY: number;
          let openRotation: number;

          if (door.edge === "top") {
            hingeX = line.x1 + hingeOffset;
            hingeY = line.y1;
            openRotation = -90;
          } else if (door.edge === "bottom") {
            hingeX = line.x1 + hingeOffset;
            hingeY = line.y1;
            openRotation = 90;
          } else if (door.edge === "left") {
            hingeX = line.x1;
            hingeY = line.y1 + hingeOffset;
            openRotation = 90;
          } else {
            hingeX = line.x1;
            hingeY = line.y1 + hingeOffset;
            openRotation = -90;
          }

          const rotation = isOpen ? openRotation : 0;

          if (door.texture) {
            if (isVertical) {
              const centerX = doorX + doorWidth / 2;
              const centerY = doorY + doorHeight / 2;
              const closedWidth = doorHeight;
              const closedHeight = doorWidth;
              const openWidth = edgeLength;
              const openHeight = doorThickness;
              const scaleX = isOpen ? openWidth / closedWidth : 1;
              const scaleY = isOpen ? openHeight / closedHeight : 1;

              return (
                <g
                  key={`door-${i}`}
                  style={{
                    transformOrigin: `${hingeX}px ${hingeY}px`,
                    transform: `rotate(${rotation}deg) scaleX(${scaleX}) scaleY(${scaleY})`,
                    transition: "transform 0.3s ease-in-out"
                  }}
                >
                  <image
                    href={door.texture}
                    x={centerX - doorHeight / 2}
                    y={centerY - doorWidth / 2}
                    width={doorHeight}
                    height={doorWidth}
                    preserveAspectRatio="none"
                    transform={`rotate(90, ${centerX}, ${centerY})`}
                  />
                </g>
              );
            }

            const closedWidth = doorWidth;
            const closedHeight = doorHeight + DEPTH_HEIGHT;
            const openWidth = doorThickness;
            const openHeight = edgeLength + DEPTH_HEIGHT;
            const scaleX = isOpen ? openWidth / closedWidth : 1;
            const scaleY = isOpen ? openHeight / closedHeight : 1;

            return (
              <g key={`door-${i}`}>
                {lightsEnabled && (
                  <polygon
                    points={`
                      ${doorX},${doorY + doorThickness}
                      ${doorX + edgeLength},${doorY + doorThickness}
                      ${doorX + edgeLength},${doorY + doorThickness - DEPTH_HEIGHT}
                      ${doorX},${doorY + doorThickness - DEPTH_HEIGHT}
                    `}
                    fill="rgba(0, 0, 0, 0.5)"
                  />
                )}
                <g
                  style={{
                    transformOrigin: `${hingeX}px ${hingeY}px`,
                    transform: `rotate(${rotation}deg) scaleX(${scaleX}) scaleY(${scaleY})`,
                    transition: "transform 0.3s ease-in-out"
                  }}
                >
                  <image
                    href={door.texture}
                    x={doorX}
                    y={doorY - DEPTH_HEIGHT + 7}
                    width={doorWidth}
                    height={doorHeight + DEPTH_HEIGHT}
                    preserveAspectRatio="none"
                    style={{ filter: 'brightness(1.1)' }}
                  />
                </g>
              </g>
            );
          }

          return (
            <g
              key={`door-${i}`}
              style={{
                transformOrigin: `${hingeX}px ${hingeY}px`,
                transform: `rotate(${rotation}deg)`,
                transition: "transform 0.3s ease-in-out"
              }}
            >
              <rect x={doorX} y={doorY} width={doorWidth} height={doorHeight} fill={door.color} />
            </g>
          );
        })}

        {/* Clickable edge areas for wall mode */}
        {toolMode === "wall" && gridType === "squares" && (
          <>
            {Array.from({ length: gridHeight }).map((_, row) =>
              Array.from({ length: gridWidth }).map((_, col) => {
                const edges: EdgeDirection[] = ["top", "right", "bottom", "left"];
                return edges.map((edge) => {
                  const line = getEdgeLineLocal(col, row, edge);
                  const isHovered = hoveredEdge?.col === col && hoveredEdge?.row === row && hoveredEdge?.edge === edge;
                  const existingWall = hasWallUtil(col, row, edge, walls);
                  const edgeThickness = cellSize * 0.2;

                  let hitX, hitY, hitWidth, hitHeight;
                  if (edge === "top" || edge === "bottom") {
                    hitX = line.x1;
                    hitY = line.y1 - edgeThickness / 2;
                    hitWidth = line.x2 - line.x1;
                    hitHeight = edgeThickness;
                  } else {
                    hitX = line.x1 - edgeThickness / 2;
                    hitY = line.y1;
                    hitWidth = edgeThickness;
                    hitHeight = line.y2 - line.y1;
                  }

                  return (
                    <rect
                      key={`edge-${col}-${row}-${edge}`}
                      x={hitX}
                      y={hitY}
                      width={hitWidth}
                      height={hitHeight}
                      fill={isHovered ? (selectedWall ? "rgba(100, 200, 255, 0.4)" : (existingWall ? "rgba(255, 100, 100, 0.4)" : "rgba(100, 255, 100, 0.4)")) : "transparent"}
                      stroke={isHovered ? (selectedWall ? "#66ccff" : (existingWall ? "#ff6666" : "#66ff66")) : "transparent"}
                      strokeWidth={1}
                      style={{ cursor: selectedWall ? "copy" : "pointer" }}
                      onMouseDown={(e) => {
                        if (e.button === 0) {
                          e.stopPropagation();
                          e.preventDefault();
                          if (!selectedWall) {
                            onWallMouseDown(true);
                          }
                          onWallClick(col, row, edge, !selectedWall);
                        }
                      }}
                      onContextMenu={(e) => onWallRightClick(e, col, row, edge)}
                      onMouseUp={onWallMouseUp}
                      onMouseEnter={() => onWallDragEnter(col, row, edge)}
                      onMouseLeave={onWallDragLeave}
                    />
                  );
                });
              })
            )}
          </>
        )}

        {/* Clickable edge areas for door mode */}
        {toolMode === "door" && gridType === "squares" && (
          <>
            {Array.from({ length: gridHeight }).map((_, row) =>
              Array.from({ length: gridWidth }).map((_, col) => {
                const edges: EdgeDirection[] = ["top", "right", "bottom", "left"];
                return edges.map((edge) => {
                  const line = getEdgeLineLocal(col, row, edge);
                  const isHovered = hoveredEdge?.col === col && hoveredEdge?.row === row && hoveredEdge?.edge === edge;
                  const existingDoor = hasDoorUtil(col, row, edge, doors);
                  const edgeThickness = cellSize * 0.2;

                  let hitX, hitY, hitWidth, hitHeight;
                  if (edge === "top" || edge === "bottom") {
                    hitX = line.x1;
                    hitY = line.y1 - edgeThickness / 2;
                    hitWidth = line.x2 - line.x1;
                    hitHeight = edgeThickness;
                  } else {
                    hitX = line.x1 - edgeThickness / 2;
                    hitY = line.y1;
                    hitWidth = edgeThickness;
                    hitHeight = line.y2 - line.y1;
                  }

                  return (
                    <rect
                      key={`door-edge-${col}-${row}-${edge}`}
                      x={hitX}
                      y={hitY}
                      width={hitWidth}
                      height={hitHeight}
                      fill={isHovered ? (selectedDoor ? "rgba(100, 200, 255, 0.4)" : (existingDoor ? "rgba(255, 100, 100, 0.4)" : "rgba(200, 150, 50, 0.4)")) : "transparent"}
                      stroke={isHovered ? (selectedDoor ? "#66ccff" : (existingDoor ? "#ff6666" : "#cc9933")) : "transparent"}
                      strokeWidth={1}
                      style={{ cursor: selectedDoor ? "copy" : "pointer" }}
                      onMouseDown={(e) => {
                        if (e.button === 0) {
                          e.stopPropagation();
                          e.preventDefault();
                          onDoorClick(col, row, edge);
                        }
                      }}
                      onContextMenu={(e) => onDoorRightClick(e, col, row, edge)}
                      onMouseEnter={() => onWallDragEnter(col, row, edge)}
                      onMouseLeave={onWallDragLeave}
                    />
                  );
                });
              })
            )}
          </>
        )}

        {/* Map objects */}
        {objects.map((obj) => {
          const objX = obj.x * MAP_SIZE;
          const objY = obj.y * MAP_SIZE;
          const objSize = cellSize;
          const rotation = obj.rotation || 0;

          return (
            <g
              key={obj.id}
              transform={`rotate(${rotation}, ${objX}, ${objY})`}
              style={{ cursor: toolMode === "select" ? "pointer" : "default" }}
              onClick={(e) => onObjectClick(e, obj)}
            >
              <rect
                x={objX - objSize / 2}
                y={objY - objSize / 2}
                width={objSize}
                height={objSize}
                fill="rgba(0, 128, 0, 0.3)"
                rx={4}
              />
              {obj.texture ? (
                <image
                  href={obj.texture}
                  x={objX - objSize / 2}
                  y={objY - objSize / 2}
                  width={objSize}
                  height={objSize}
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <rect
                  x={objX - objSize / 2}
                  y={objY - objSize / 2}
                  width={objSize}
                  height={objSize}
                  fill={obj.color || "#8B4513"}
                  stroke="rgba(255, 255, 255, 0.3)"
                  strokeWidth={1}
                  rx={4}
                />
              )}
            </g>
          );
        })}

        {/* Preview element */}
        {mouseGridPos && !isTestMode && (toolMode === "paint" || toolMode === "object" || selectedObject || selectedCell) && (
          <g style={{ pointerEvents: "none" }}>
            {selectedObject && selectedObject.texture ? (
              <>
                <rect
                  x={mouseGridPos.x - cellSize / 2}
                  y={mouseGridPos.y - cellSize / 2}
                  width={cellSize}
                  height={cellSize}
                  fill="rgba(0, 128, 0, 0.3)"
                  rx={4}
                  transform={`rotate(${previewRotation}, ${mouseGridPos.x}, ${mouseGridPos.y})`}
                />
                <image
                  href={selectedObject.texture}
                  x={mouseGridPos.x - cellSize / 2}
                  y={mouseGridPos.y - cellSize / 2}
                  width={cellSize}
                  height={cellSize}
                  preserveAspectRatio="xMidYMid meet"
                  opacity={0.8}
                  transform={`rotate(${previewRotation}, ${mouseGridPos.x}, ${mouseGridPos.y})`}
                />
              </>
            ) : selectedObject ? (
              <rect
                x={mouseGridPos.x - cellSize / 2}
                y={mouseGridPos.y - cellSize / 2}
                width={cellSize}
                height={cellSize}
                fill={selectedObject.color || "#8B4513"}
                opacity={0.8}
                stroke="rgba(255, 255, 255, 0.5)"
                strokeWidth={2}
                rx={4}
                transform={`rotate(${previewRotation}, ${mouseGridPos.x}, ${mouseGridPos.y})`}
              />
            ) : toolMode === "object" && objectTexture ? (
              <image
                href={objectTexture}
                x={mouseGridPos.x - cellSize / 2}
                y={mouseGridPos.y - cellSize / 2}
                width={cellSize}
                height={cellSize}
                preserveAspectRatio="xMidYMid meet"
                opacity={0.6}
                transform={`rotate(${previewRotation}, ${mouseGridPos.x}, ${mouseGridPos.y})`}
              />
            ) : toolMode === "object" ? (
              <rect
                x={mouseGridPos.x - cellSize / 2}
                y={mouseGridPos.y - cellSize / 2}
                width={cellSize}
                height={cellSize}
                fill={currentColor}
                opacity={0.6}
                stroke="rgba(255, 255, 255, 0.5)"
                strokeWidth={2}
                rx={4}
                transform={`rotate(${previewRotation}, ${mouseGridPos.x}, ${mouseGridPos.y})`}
              />
            ) : toolMode === "paint" && currentTexture ? (
              <polygon
                points={getCellPathLocal(mouseGridPos.x, mouseGridPos.y)}
                fill={`url(#texture-${sanitizeTextureId(currentTexture)})`}
                opacity={0.6}
                stroke="rgba(255, 255, 255, 0.5)"
                strokeWidth={2}
              />
            ) : toolMode === "paint" ? (
              <polygon
                points={getCellPathLocal(mouseGridPos.x, mouseGridPos.y)}
                fill={currentColor}
                opacity={0.6}
                stroke="rgba(255, 255, 255, 0.5)"
                strokeWidth={2}
              />
            ) : null}
          </g>
        )}

        {/* Player spawn marker */}
        {playerSpawn && !isTestMode && (() => {
          const spawnX = playerSpawn.x * mapWidth;
          const spawnY = playerSpawn.y * mapHeight;
          const markerSize = cellSize * 0.4;
          return (
            <g>
              <rect
                x={spawnX - markerSize / 2}
                y={spawnY - markerSize / 2}
                width={markerSize}
                height={markerSize}
                fill="rgba(34, 197, 94, 0.6)"
                stroke="#22c55e"
                strokeWidth={2}
                transform={`rotate(45, ${spawnX}, ${spawnY})`}
              />
              <text
                x={spawnX}
                y={spawnY + markerSize * 0.15}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontSize={markerSize * 0.6}
                fontWeight="bold"
              >
                🎮
              </text>
            </g>
          );
        })()}

        {/* Player token in test mode */}
        {isTestMode && (() => {
          const spriteSize = cellSize * 1.2;
          // Get the appropriate sprite based on direction and movement state
          const getSpritePath = () => {
            const base = '/images/chibi';
            if (!playerMoving) {
              // Standing animations
              return `${base}/${playerDirection}-standing.gif`;
            }
            // Walking animations - alternate between left-leg and right-leg
            return `${base}/${playerDirection}-${walkingLeg}-leg.gif`;
          };
          
          return (
            <g
              ref={playerTokenRef}
              transform={`translate(${playerPosRef.current?.x || 0}, ${playerPosRef.current?.y || 0})`}
            >
              {/* Chibi sprite */}
              <image
                href={getSpritePath()}
                x={-spriteSize / 2}
                y={-spriteSize / 2}
                width={spriteSize}
                height={spriteSize}
                style={{ imageRendering: 'pixelated' }}
              />
            </g>
          );
        })()}

        {/* Lighting overlay */}
        {(!lightsEnabled || isTestMode) && (
          <>
            <defs>
              {lights.map((light, i) => (
                <radialGradient key={`light-grad-${i}`} id={`light-gradient-${i}`}>
                  <stop offset="0%" stopColor="black" stopOpacity="1" />
                  <stop offset="40%" stopColor="black" stopOpacity="0.95" />
                  <stop offset="70%" stopColor="black" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="black" stopOpacity="0" />
                </radialGradient>
              ))}
              {paintedCells.filter(c => c.light && c.light > 0).map((cell, i) => (
                <radialGradient key={`terrain-light-grad-${i}`} id={`terrain-light-gradient-${i}`}>
                  <stop offset="0%" stopColor="black" stopOpacity="1" />
                  <stop offset="50%" stopColor="black" stopOpacity={1 - cell.light! * 0.5} />
                  <stop offset="100%" stopColor="black" stopOpacity="0" />
                </radialGradient>
              ))}
              <filter id="shadow-blur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="8" />
              </filter>
              <mask id="lighting-mask">
                <rect x="0" y="0" width={mapWidth} height={mapHeight} fill="white" />
                {lights.map((light, lightIdx) => {
                  const lightPixelX = light.x * mapWidth;
                  const lightPixelY = light.y * mapHeight;
                  const pixelRadius = (light.radius / Math.max(gridWidth, gridHeight)) * mapWidth;

                  return (
                    <circle
                      key={`light-vis-${lightIdx}`}
                      cx={lightPixelX}
                      cy={lightPixelY}
                      r={pixelRadius}
                      fill={`url(#light-gradient-${lightIdx})`}
                      filter="url(#shadow-blur)"
                    />
                  );
                })}
                {paintedCells.filter(c => c.light && c.light > 0).map((cell, i) => {
                  const pixelX = cell.x * mapWidth;
                  const pixelY = cell.y * mapHeight;
                  const terrainRadius = (cell.light! * 2 / Math.max(gridWidth, gridHeight)) * mapWidth;
                  return (
                    <circle
                      key={`terrain-light-mask-${i}`}
                      cx={pixelX}
                      cy={pixelY}
                      r={terrainRadius}
                      fill={`url(#terrain-light-gradient-${i})`}
                    />
                  );
                })}
              </mask>
            </defs>
            <rect
              x="0"
              y="0"
              width={mapWidth}
              height={mapHeight}
              fill="rgba(0, 0, 0, 0.9)"
              mask="url(#lighting-mask)"
              pointerEvents="none"
            />
          </>
        )}
      </g>
    </svg>
  );
};

export default TileGrid;
