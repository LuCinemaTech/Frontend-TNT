"use client";

import React from "react";
import { PerformanceStats } from "../assets/types";

// Re-export for consumers
export type { PerformanceStats };

export interface ResourceMonitorProps {
  stats: PerformanceStats;
  showMonitor: boolean;
  onShowMonitorChange: (show: boolean) => void;
}

const ResourceMonitor: React.FC<ResourceMonitorProps> = ({
  stats,
  showMonitor,
  onShowMonitorChange,
}) => {
  // Calculate load percentages
  const cpuLoad = Math.min(100, Math.max(0, Math.round((1 - stats.fps / 60) * 100)));
  const gpuLoad = Math.min(100, Math.max(0, Math.round((stats.drawCalls / 500) * 100)));
  
  // Get performance status color
  const getStatusColor = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return 'text-green-400';
    if (value <= thresholds.warning) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getFpsColor = (fps: number) => {
    if (fps >= 50) return 'text-green-400';
    if (fps >= 30) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Toggle Button */}
      <button
        onClick={() => onShowMonitorChange(!showMonitor)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
          showMonitor
            ? "bg-cyan-600/30 text-cyan-400"
            : "bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-white"
        }`}
      >
        <span className="text-lg">⚡</span>
        <span className="text-[11px] font-medium">Performance</span>
        <span className={`ml-auto text-[10px] ${getFpsColor(stats.fps)}`}>
          {stats.fps} FPS
        </span>
      </button>

      {/* Detailed Stats Panel */}
      {showMonitor && (
        <div className="flex flex-col gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-700/50">
          {/* FPS Meter */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-500">Frame Rate</span>
              <span className={`text-[12px] font-mono font-bold ${getFpsColor(stats.fps)}`}>
                {stats.fps} FPS
              </span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${
                  stats.fps >= 50 ? 'bg-green-500' : stats.fps >= 30 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(100, (stats.fps / 60) * 100)}%` }}
              />
            </div>
          </div>

          {/* CPU/GPU Load */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="text-[10px] text-gray-500">CPU</span>
                <span className={`text-[10px] font-mono ${getStatusColor(cpuLoad, { good: 50, warning: 80 })}`}>
                  ~{cpuLoad}%
                </span>
              </div>
              <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    cpuLoad <= 50 ? 'bg-green-500' : cpuLoad <= 80 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${cpuLoad}%` }}
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="text-[10px] text-gray-500">GPU</span>
                <span className={`text-[10px] font-mono ${getStatusColor(gpuLoad, { good: 50, warning: 80 })}`}>
                  ~{gpuLoad}%
                </span>
              </div>
              <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    gpuLoad <= 50 ? 'bg-green-500' : gpuLoad <= 80 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${gpuLoad}%` }}
                />
              </div>
            </div>
          </div>

          {/* Render Stats */}
          <div className="border-t border-gray-700/50 pt-2">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Render Stats</span>
            <div className="grid grid-cols-2 gap-2 mt-2 text-[10px]">
              <div className="flex justify-between">
                <span className="text-gray-500">Draw Calls:</span>
                <span className="text-gray-300 font-mono">{stats.drawCalls}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Triangles:</span>
                <span className="text-gray-300 font-mono">{(stats.triangles / 1000).toFixed(1)}k</span>
              </div>
            </div>
          </div>

          {/* Memory Stats */}
          <div className="border-t border-gray-700/50 pt-2">
            <span className="text-[10px] text-gray-500 uppercase tracking-wide">Memory</span>
            <div className="grid grid-cols-2 gap-2 mt-2 text-[10px]">
              <div className="flex justify-between">
                <span className="text-gray-500">GPU Mem:</span>
                <span className="text-gray-300 font-mono">{stats.gpuMemory} objs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">JS Heap:</span>
                <span className="text-gray-300 font-mono">{stats.jsHeapUsed}/{stats.jsHeapTotal} MB</span>
              </div>
            </div>
            
            {/* Memory Bar */}
            {stats.jsHeapTotal > 0 && (
              <div className="mt-2">
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${(stats.jsHeapUsed / stats.jsHeapTotal) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Performance Tips */}
          {(cpuLoad > 80 || gpuLoad > 80 || stats.fps < 30) && (
            <div className="border-t border-gray-700/50 pt-2">
              <span className="text-[10px] text-amber-400">⚠️ Performance Tips:</span>
              <ul className="mt-1 text-[9px] text-gray-400 list-disc list-inside">
                {stats.fps < 30 && <li>Low FPS - consider reducing map complexity</li>}
                {stats.drawCalls > 400 && <li>High draw calls - merge walls where possible</li>}
                {stats.triangles > 100000 && <li>High triangle count - reduce object detail</li>}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResourceMonitor;
