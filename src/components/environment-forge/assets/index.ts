// 3D Asset Components for Environment Forge

// Utilities
export { default as TextureCache } from './TextureCache';

// Core 3D elements
export { default as Wall3D, MergedWall3D, mergeWalls } from './Wall3D';
export { default as LODWall3D } from './LODWall3D';
export { default as Door3D, getDoorKey } from './Door3D';
export { default as FloorTile3D } from './FloorTile3D';
export { default as LODFloorTile3D } from './LODFloorTile3D';
export { default as InstancedFloorTiles } from './InstancedFloorTiles';
export { default as Chest3D } from './Chest3D';
export { default as Staircase3D } from './Staircase3D';
export { default as SimpleWall3D } from './SimpleWall3D';
export { default as Player3D } from './Player3D';
export { default as Torch3D, Light3D } from './Torch3D';

// Camera and controls
export { default as CameraController } from './CameraController';

// Interaction planes
export { default as ClickablePlane, SelectionPreview } from './ClickablePlane';
export { default as WallPlacementGrid, WallPreview } from './WallPlacementGrid';
export { default as LightPlacementPlane, ClickableWallSurface } from './LightPlacementPlane';
export { default as ObjectPlacementPlane } from './ObjectPlacementPlane';

// Performance monitoring
export { default as PerformanceMonitor } from './PerformanceMonitor';
export { default as StatsOverlay } from './StatsOverlay';

// Postprocessing / Lighting Effects
export { default as LightingEffects } from './LightingEffects';

// Types
export * from './types';
