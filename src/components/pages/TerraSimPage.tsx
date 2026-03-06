// ============================================
// DaharBrowser - TerraSim Page
// Geotechnical Simulation Software Interface
// ============================================

import {
  Database,
  Play,
  Pause,
  Save,
  FolderOpen,
  Layers,
  BarChart3,
  FileJson,
  Download,
  Share2,
  Info,
} from 'lucide-react';
import { useState } from 'react';

interface SimulationParams {
  projectName: string;
  soilLayers: number;
  loadType: 'static' | 'dynamic' | 'cyclic';
  analysisType: 'settlement' | 'bearing' | 'slope';
}

export function TerraSimPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'setup' | 'layers' | 'results'>('setup');
  const [params, setParams] = useState<SimulationParams>({
    projectName: 'New Project',
    soilLayers: 3,
    loadType: 'static',
    analysisType: 'settlement',
  });

  const handleRunSimulation = () => {
    setIsRunning(true);
    setProgress(0);

    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 500);
  };

  return (
    <div className="w-full h-full flex flex-col bg-dahar-bg">
      {/* Header */}
      <div className="h-14 bg-dahar-surface border-b border-dahar-border flex items-center px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center">
            <Database className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h1 className="font-semibold">TerraSim</h1>
            <p className="text-xs text-dahar-textMuted">Geotechnical Simulation Engine</p>
          </div>
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary text-xs">
            <FolderOpen className="w-3.5 h-3.5" />
            Open
          </button>
          <button className="btn btn-secondary text-xs">
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
          <div className="w-px h-6 bg-dahar-border mx-1" />
          <button
            onClick={handleRunSimulation}
            disabled={isRunning}
            className="btn btn-primary text-xs"
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Run Simulation
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dahar-border bg-dahar-surface">
        {(['setup', 'layers', 'results'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              px-4 py-2 text-sm font-medium capitalize transition-colors
              ${activeTab === tab
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-dahar-textMuted hover:text-dahar-text'
              }
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'setup' && (
          <div className="max-w-2xl space-y-6">
            {/* Project Info */}
            <div className="card">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-400" />
                Project Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-dahar-textMuted mb-1.5 block">Project Name</label>
                  <input
                    type="text"
                    value={params.projectName}
                    onChange={(e) => setParams({ ...params, projectName: e.target.value })}
                    className="input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-dahar-textMuted mb-1.5 block">Analysis Type</label>
                    <select
                      value={params.analysisType}
                      onChange={(e) => setParams({ ...params, analysisType: e.target.value as any })}
                      className="input"
                    >
                      <option value="settlement">Settlement Analysis</option>
                      <option value="bearing">Bearing Capacity</option>
                      <option value="slope">Slope Stability</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-dahar-textMuted mb-1.5 block">Load Type</label>
                    <select
                      value={params.loadType}
                      onChange={(e) => setParams({ ...params, loadType: e.target.value as any })}
                      className="input"
                    >
                      <option value="static">Static Load</option>
                      <option value="dynamic">Dynamic Load</option>
                      <option value="cyclic">Cyclic Load</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Soil Profile */}
            <div className="card">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-army-400" />
                Soil Profile
              </h3>
              <div>
                <label className="text-xs text-dahar-textMuted mb-1.5 block">
                  Number of Soil Layers
                </label>
                <input
                  type="number"
                  value={params.soilLayers}
                  onChange={(e) => setParams({ ...params, soilLayers: parseInt(e.target.value) })}
                  min={1}
                  max={20}
                  className="input"
                />
              </div>
            </div>

            {/* Progress */}
            {isRunning && (
              <div className="card border-blue-500/30">
                <h3 className="text-sm font-medium mb-3">Simulation Progress</h3>
                <div className="space-y-2">
                  <div className="h-2 bg-dahar-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-dahar-textMuted">Running analysis...</span>
                    <span className="mono-font">{Math.min(Math.round(progress), 100)}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Help */}
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-400 mt-0.5" />
                <div className="text-sm text-dahar-textMuted">
                  <p className="text-dahar-text mb-1">Getting Started</p>
                  <p>
                    Configure your project parameters and soil layers, then click "Run Simulation"
                    to start the analysis. Results will be available in the Results tab.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'layers' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Soil Layer Configuration</h3>
              <button className="btn btn-secondary text-xs">
                <Layers className="w-3.5 h-3.5" />
                Add Layer
              </button>
            </div>

            {/* Layer Table */}
            <div className="border border-dahar-border rounded overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-dahar-surface">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs text-dahar-textMuted font-medium">Layer</th>
                    <th className="px-4 py-2 text-left text-xs text-dahar-textMuted font-medium">Depth (m)</th>
                    <th className="px-4 py-2 text-left text-xs text-dahar-textMuted font-medium">Soil Type</th>
                    <th className="px-4 py-2 text-left text-xs text-dahar-textMuted font-medium">γ (kN/m³)</th>
                    <th className="px-4 py-2 text-left text-xs text-dahar-textMuted font-medium">c (kPa)</th>
                    <th className="px-4 py-2 text-left text-xs text-dahar-textMuted font-medium">φ (°)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dahar-border">
                  {[
                    { layer: 1, from: 0, to: 3, type: 'Clay', gamma: 18.5, c: 25, phi: 0 },
                    { layer: 2, from: 3, to: 8, type: 'Sandy Clay', gamma: 19.2, c: 15, phi: 18 },
                    { layer: 3, from: 8, to: 15, type: 'Dense Sand', gamma: 20.5, c: 0, phi: 32 },
                  ].map((row) => (
                    <tr key={row.layer} className="hover:bg-dahar-surfaceHover">
                      <td className="px-4 py-2">{row.layer}</td>
                      <td className="px-4 py-2 mono-font">{row.from} - {row.to}</td>
                      <td className="px-4 py-2">{row.type}</td>
                      <td className="px-4 py-2 mono-font">{row.gamma}</td>
                      <td className="px-4 py-2 mono-font">{row.c}</td>
                      <td className="px-4 py-2 mono-font">{row.phi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="space-y-6">
            {/* Result Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="card">
                <div className="text-xs text-dahar-textMuted mb-1">Total Settlement</div>
                <div className="text-2xl font-semibold text-blue-400 mono-font">45.2 mm</div>
              </div>
              <div className="card">
                <div className="text-xs text-dahar-textMuted mb-1">Bearing Capacity</div>
                <div className="text-2xl font-semibold text-army-400 mono-font">285 kPa</div>
              </div>
              <div className="card">
                <div className="text-xs text-dahar-textMuted mb-1">Safety Factor</div>
                <div className="text-2xl font-semibold text-dahar-accent mono-font">2.8</div>
              </div>
            </div>

            {/* Charts Placeholder */}
            <div className="card">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-dahar-accent" />
                Settlement Curve
              </h3>
              <div className="h-48 bg-dahar-bg rounded border border-dahar-border flex items-center justify-center">
                <span className="text-dahar-textMuted">Chart visualization would appear here</span>
              </div>
            </div>

            {/* Export */}
            <div className="flex items-center gap-2">
              <button className="btn btn-secondary text-xs">
                <FileJson className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button className="btn btn-secondary text-xs">
                <Download className="w-3.5 h-3.5" />
                Download Report
              </button>
              <button className="btn btn-secondary text-xs">
                <Share2 className="w-3.5 h-3.5" />
                Share
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
