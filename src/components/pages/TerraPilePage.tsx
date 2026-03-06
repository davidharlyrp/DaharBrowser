// ============================================
// DaharBrowser - TerraPile Page
// Pile Foundation Analysis Interface
// ============================================

import {
  Calculator,
  Play,
  Save,
  FolderOpen,
  Layers,
  TrendingUp,
  AlertTriangle,
  FileText,
  Download,
  Info
} from 'lucide-react';
import { useState } from 'react';

interface PileParams {
  pileType: 'bored' | 'driven' | 'cfp';
  diameter: number;
  length: number;
  soilProfile: string;
  loadType: 'compression' | 'tension' | 'lateral';
}

export function TerraPilePage() {
  const [activeTab, setActiveTab] = useState<'input' | 'analysis' | 'report'>('input');
  const [params, setParams] = useState<PileParams>({
    pileType: 'bored',
    diameter: 0.8,
    length: 15,
    soilProfile: 'default',
    loadType: 'compression',
  });

  return (
    <div className="w-full h-full flex flex-col bg-dahar-bg">
      {/* Header */}
      <div className="h-14 bg-dahar-surface border-b border-dahar-border flex items-center px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-army-500/20 flex items-center justify-center">
            <Calculator className="w-4 h-4 text-army-400" />
          </div>
          <div>
            <h1 className="font-semibold">TerraPile</h1>
            <p className="text-xs text-dahar-textMuted">Pile Foundation Analysis</p>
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
          <button className="btn btn-primary text-xs">
            <Play className="w-3.5 h-3.5" />
            Calculate
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dahar-border bg-dahar-surface">
        {(['input', 'analysis', 'report'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              px-4 py-2 text-sm font-medium capitalize transition-colors
              ${activeTab === tab
                ? 'text-army-400 border-b-2 border-army-400'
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
        {activeTab === 'input' && (
          <div className="max-w-3xl grid grid-cols-2 gap-6">
            {/* Pile Properties */}
            <div className="card">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <Info className="w-4 h-4 text-army-400" />
                Pile Properties
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-dahar-textMuted mb-1.5 block">Pile Type</label>
                  <select
                    value={params.pileType}
                    onChange={(e) => setParams({ ...params, pileType: e.target.value as any })}
                    className="input"
                  >
                    <option value="bored">Bored Pile</option>
                    <option value="driven">Driven Pile</option>
                    <option value="cfp">Continuous Flight Auger</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-dahar-textMuted mb-1.5 block">Diameter (m)</label>
                    <input
                      type="number"
                      value={params.diameter}
                      onChange={(e) => setParams({ ...params, diameter: parseFloat(e.target.value) })}
                      step={0.1}
                      min={0.3}
                      max={3}
                      className="input mono-font"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-dahar-textMuted mb-1.5 block">Length (m)</label>
                    <input
                      type="number"
                      value={params.length}
                      onChange={(e) => setParams({ ...params, length: parseFloat(e.target.value) })}
                      step={0.5}
                      min={3}
                      max={100}
                      className="input mono-font"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Load Configuration */}
            <div className="card">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-400" />
                Load Configuration
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-dahar-textMuted mb-1.5 block">Load Type</label>
                  <select
                    value={params.loadType}
                    onChange={(e) => setParams({ ...params, loadType: e.target.value as any })}
                    className="input"
                  >
                    <option value="compression">Compression</option>
                    <option value="tension">Tension (Uplift)</option>
                    <option value="lateral">Lateral</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-dahar-textMuted mb-1.5 block">Design Load (kN)</label>
                  <input
                    type="number"
                    defaultValue={5000}
                    className="input mono-font"
                  />
                </div>
                <div>
                  <label className="text-xs text-dahar-textMuted mb-1.5 block">Safety Factor</label>
                  <input
                    type="number"
                    defaultValue={2.5}
                    step={0.1}
                    min={1.5}
                    max={4}
                    className="input mono-font"
                  />
                </div>
              </div>
            </div>

            {/* Soil Profile */}
            <div className="col-span-2 card">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-yellow-400" />
                Soil Profile
              </h3>
              <div className="border border-dahar-border rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-dahar-surface">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs text-dahar-textMuted">Layer</th>
                      <th className="px-4 py-2 text-left text-xs text-dahar-textMuted">Depth (m)</th>
                      <th className="px-4 py-2 text-left text-xs text-dahar-textMuted">Soil Type</th>
                      <th className="px-4 py-2 text-left text-xs text-dahar-textMuted">N-SPT</th>
                      <th className="px-4 py-2 text-left text-xs text-dahar-textMuted">qs (kPa)</th>
                      <th className="px-4 py-2 text-left text-xs text-dahar-textMuted">qb (kPa)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dahar-border">
                    {[
                      { layer: 1, depth: '0-3', type: 'Fill', spt: 4, qs: 15, qb: 0 },
                      { layer: 2, depth: '3-8', type: 'Soft Clay', spt: 2, qs: 12, qb: 0 },
                      { layer: 3, depth: '8-15', type: 'Medium Sand', spt: 15, qs: 45, qb: 500 },
                      { layer: 4, depth: '15-25', type: 'Dense Sand', spt: 35, qs: 85, qb: 2000 },
                    ].map((row) => (
                      <tr key={row.layer} className="hover:bg-dahar-surfaceHover">
                        <td className="px-4 py-2">{row.layer}</td>
                        <td className="px-4 py-2 mono-font">{row.depth}</td>
                        <td className="px-4 py-2">{row.type}</td>
                        <td className="px-4 py-2 mono-font">{row.spt}</td>
                        <td className="px-4 py-2 mono-font">{row.qs}</td>
                        <td className="px-4 py-2 mono-font">{row.qb}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analysis' && (
          <div className="space-y-6">
            {/* Results Summary */}
            <div className="grid grid-cols-4 gap-4">
              <div className="card">
                <div className="text-xs text-dahar-textMuted mb-1">Skin Friction (Qs)</div>
                <div className="text-xl font-semibold text-blue-400 mono-font">3,250 kN</div>
              </div>
              <div className="card">
                <div className="text-xs text-dahar-textMuted mb-1">End Bearing (Qb)</div>
                <div className="text-xl font-semibold text-army-400 mono-font">2,850 kN</div>
              </div>
              <div className="card">
                <div className="text-xs text-dahar-textMuted mb-1">Ultimate Capacity (Qu)</div>
                <div className="text-xl font-semibold text-dahar-accent mono-font">6,100 kN</div>
              </div>
              <div className="card">
                <div className="text-xs text-dahar-textMuted mb-1">Allowable Capacity (Qa)</div>
                <div className="text-xl font-semibold text-purple-400 mono-font">2,440 kN</div>
              </div>
            </div>

            {/* Capacity Check */}
            <div className="card">
              <h3 className="text-sm font-medium mb-4">Capacity Check</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-dahar-bg rounded">
                  <div>
                    <div className="text-sm">Design Load</div>
                    <div className="text-xs text-dahar-textMuted">Working load on pile</div>
                  </div>
                  <div className="text-lg mono-font">5,000 kN</div>
                </div>
                <div className="flex items-center justify-between p-3 bg-dahar-bg rounded">
                  <div>
                    <div className="text-sm">Allowable Capacity</div>
                    <div className="text-xs text-dahar-textMuted">Qu / Safety Factor</div>
                  </div>
                  <div className="text-lg mono-font text-army-400">2,440 kN</div>
                </div>
                <div className="flex items-center justify-between p-3 bg-dahar-danger/10 border border-dahar-danger/30 rounded">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-dahar-danger" />
                    <div>
                      <div className="text-sm font-medium text-dahar-danger">CAPACITY EXCEEDED</div>
                      <div className="text-xs text-dahar-textMuted">Design load exceeds allowable capacity</div>
                    </div>
                  </div>
                  <div className="text-lg mono-font text-dahar-danger">205%</div>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="card border-yellow-500/30">
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-yellow-400" />
                Recommendations
              </h3>
              <ul className="space-y-2 text-sm text-dahar-textMuted">
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400">•</span>
                  Increase pile length to 25m to reach denser soil layer
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400">•</span>
                  Consider increasing pile diameter to 1.0m
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400">•</span>
                  Use pile group configuration to distribute load
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'report' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="card">
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold mb-2">Pile Foundation Analysis Report</h2>
                <p className="text-sm text-dahar-textMuted">Generated by TerraPile v1.0</p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4 p-4 bg-dahar-bg rounded">
                  <div>
                    <div className="text-dahar-textMuted">Project</div>
                    <div>Sample Project</div>
                  </div>
                  <div>
                    <div className="text-dahar-textMuted">Date</div>
                    <div>{new Date().toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="text-dahar-textMuted">Engineer</div>
                    <div>Eng. Example</div>
                  </div>
                  <div>
                    <div className="text-dahar-textMuted">Standard</div>
                    <div>SNI 8460:2017</div>
                  </div>
                </div>

                <div className="border-t border-dahar-border pt-4">
                  <h4 className="font-medium mb-2">Executive Summary</h4>
                  <p className="text-dahar-textMuted">
                    The pile foundation analysis indicates that the current design with a single
                    bored pile of 0.8m diameter and 15m length does not meet the required capacity
                    for the design load of 5,000 kN. Recommendations include increasing pile length
                    or diameter, or using a pile group configuration.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-6 pt-4 border-t border-dahar-border">
                <button className="btn btn-primary text-xs">
                  <FileText className="w-3.5 h-3.5" />
                  Generate PDF
                </button>
                <button className="btn btn-secondary text-xs">
                  <Download className="w-3.5 h-3.5" />
                  Download Word
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
