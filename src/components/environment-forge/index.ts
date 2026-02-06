// Main components
export { default as BattleMap } from "./BattleMapEditor";
export { default as BattleMapEditor } from "./BattleMapEditor";
export { default as BattleMap3D } from "./BattleMap3D";

// Header components
export { HeaderToolbar } from "./header";

// Tool bar components
export { 
  ObjectTool, 
  LandscapeTool, 
  LightTool, 
  DemolitionTool, 
  MiscTool 
} from "./tool-bar";

// Grid components
export { 
  GridViewer, 
  ResourceMonitor 
} from "./grid";

// Content drawer components
export { 
  ObjectViewer, 
  LandscapeViewer, 
  LightsViewer, 
  MiscViewer 
} from "./content-drawer";

// 3D Asset components
export {
  Wall3D,
  MergedWall3D,
  mergeWalls,
  Door3D,
  getDoorKey,
  FloorTile3D,
  Player3D,
  Torch3D,
  Light3D,
  CameraController,
  ClickablePlane,
  SelectionPreview,
  WallPlacementGrid,
  WallPreview,
  LightPlacementPlane,
  ClickableWallSurface,
  ObjectPlacementPlane,
  PerformanceMonitor,
  StatsOverlay,
} from "./assets";

// Re-export types
export type { ObjectToolProps } from "./tool-bar/ObjectTool";
export type { LandscapeToolProps } from "./tool-bar/LandscapeTool";
export type { LightToolProps } from "./tool-bar/LightTool";
export type { DemolitionToolProps } from "./tool-bar/DemolitionTool";
export type { MiscToolProps } from "./tool-bar/MiscTool";
export type { GridViewerProps } from "./grid/GridViewer";
export type { ResourceMonitorProps } from "./grid/ResourceMonitor";
export type { ObjectViewerProps } from "./content-drawer/ObjectViewer";
export type { LandscapeViewerProps } from "./content-drawer/LandscapeViewer";
export type { LightsViewerProps } from "./content-drawer/LightsViewer";
export type { MiscViewerProps } from "./content-drawer/MiscViewer";

// Re-export asset types
export type {
  PerformanceStats,
  MergedWallSegment,
  BaseGrid3DProps,
  Wall3DProps,
  MergedWall3DProps,
  Door3DProps,
  FloorTile3DProps,
  Player3DProps,
  Torch3DProps,
  CameraControllerProps,
  ClickablePlaneProps,
  SelectionPreviewProps,
  WallPlacementGridProps,
  WallPreviewProps,
} from "./assets/types";
