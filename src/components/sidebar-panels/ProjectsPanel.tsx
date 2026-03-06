// ============================================
// DaharBrowser - Projects Panel
// Project File Manager for Geotechnical Data
// ============================================

import { useState, useEffect } from 'react';
import {
  FolderOpen,
  FileText,
  Upload,
  FileJson,
  FileSpreadsheet,
  ExternalLink,
  Trash2,
  Download,
  Search,
  Filter,
  Layers,
  MapPin,
  User,
  Calendar,
  HardDrive
} from 'lucide-react';
import { open } from '@tauri-apps/api/dialog';
import { readProjectMetadata, formatFileSize } from '@/lib/tauri-api';
import type { ProjectMetadata } from '@/types';

interface ProjectFile extends ProjectMetadata {
  isSelected?: boolean;
}

export function ProjectsPanel() {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  // Mock files for demonstration
  useEffect(() => {
    const mockFiles: ProjectFile[] = [
      {
        filename: 'jakarta_foundation.json',
        path: '/projects/jakarta_foundation.json',
        size: 245760,
        modified: '2024-03-15 14:30:00',
        created: '2024-03-10 09:00:00',
        file_type: 'json',
        content_preview: '{"project_name": "Jakarta Tower Foundation", "author": "Eng. Ahmad"...',
        engineering_data: {
          project_name: 'Jakarta Tower Foundation',
          author: 'Eng. Ahmad',
          software_version: 'TerraSim v2.1',
          coordinates: { latitude: -6.2088, longitude: 106.8456, elevation: 8.5 },
          soil_layers: [
            { layer_id: 'L1', depth_from: 0, depth_to: 3, soil_type: 'Clay', unit_weight: 18.5 },
            { layer_id: 'L2', depth_from: 3, depth_to: 12, soil_type: 'Sandy Clay', unit_weight: 19.2 },
          ],
        },
      },
      {
        filename: 'bandung_bridge.geo',
        path: '/projects/bandung_bridge.geo',
        size: 524288,
        modified: '2024-03-14 16:45:00',
        created: '2024-03-08 11:20:00',
        file_type: 'geo',
        content_preview: 'PROJECT: Bandung Bridge Analysis\nAUTHOR: Eng. Siti...',
        engineering_data: {
          project_name: 'Bandung Bridge Analysis',
          author: 'Eng. Siti',
        },
      },
      {
        filename: 'surabaya_pile_data.csv',
        path: '/projects/surabaya_pile_data.csv',
        size: 102400,
        modified: '2024-03-13 10:15:00',
        created: '2024-03-05 08:30:00',
        file_type: 'csv',
        content_preview: 'depth_from,depth_to,soil_type,unit_weight...',
        engineering_data: {
          soil_layers: [
            { layer_id: 'L1', depth_from: 0, depth_to: 5, soil_type: 'Fill', unit_weight: 17.0 },
            { layer_id: 'L2', depth_from: 5, depth_to: 15, soil_type: 'Soft Clay', unit_weight: 16.5 },
            { layer_id: 'L3', depth_from: 15, depth_to: 30, soil_type: 'Dense Sand', unit_weight: 20.0 },
          ],
        },
      },
    ];
    setFiles(mockFiles);
  }, []);

  // Open file dialog
  const handleOpenFile = async () => {
    try {
      const selected = await open({
        multiple: true,
        filters: [
          {
            name: 'Engineering Files',
            extensions: ['json', 'geo', 'dat', 'csv', 'txt'],
          },
        ],
      });

      if (selected && Array.isArray(selected)) {
        for (const filePath of selected) {
          try {
            const metadata = await readProjectMetadata(filePath);
            setFiles(prev => [...prev, { ...metadata, isSelected: false }]);
          } catch (error) {
            console.error('Failed to read file:', error);
          }
        }
      }
    } catch (error) {
      console.error('File dialog error:', error);
    }
  };

  // Filter files
  const filteredFiles = files.filter(file => {
    const matchesSearch = file.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.engineering_data?.project_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || file.file_type === filterType;
    return matchesSearch && matchesType;
  });

  // Get file icon
  const getFileIcon = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case 'json':
        return <FileJson className="w-5 h-5 text-yellow-400" />;
      case 'csv':
        return <FileSpreadsheet className="w-5 h-5 text-army-400" />;
      default:
        return <FileText className="w-5 h-5 text-dahar-textMuted" />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-dahar-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-dahar-accent" />
            <span className="font-medium text-sm">Projects</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleOpenFile}
              className="btn btn-primary text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Open
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="p-3 border-b border-dahar-border space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dahar-textMuted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="input pl-10 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-dahar-textMuted" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input text-sm py-1"
          >
            <option value="all">All Types</option>
            <option value="json">JSON</option>
            <option value="geo">GEO</option>
            <option value="csv">CSV</option>
            <option value="txt">TXT</option>
          </select>
        </div>
      </div>

      {/* File List */}
      <div className="flex-1 overflow-auto">
        {filteredFiles.length === 0 ? (
          <div className="p-8 text-center">
            <FolderOpen className="w-10 h-10 text-dahar-textMuted mx-auto mb-3 opacity-50" />
            <p className="text-sm text-dahar-textMuted">No projects found</p>
            <p className="text-xs text-dahar-textMuted mt-1">
              Open geotechnical project files to get started
            </p>
          </div>
        ) : (
          <div className="divide-y divide-dahar-border">
            {filteredFiles.map((file) => (
              <div
                key={file.path}
                onClick={() => setSelectedFile(file)}
                className={`
                  p-3 cursor-pointer transition-colors
                  ${selectedFile?.path === file.path
                    ? 'bg-dahar-accent/10 border-l-2 border-l-dahar-accent'
                    : 'hover:bg-dahar-surfaceHover border-l-2 border-l-transparent'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  {getFileIcon(file.file_type)}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {file.engineering_data?.project_name || file.filename}
                    </div>
                    <div className="text-xs text-dahar-textMuted mt-0.5">
                      {file.filename}
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-dahar-textMuted">
                      <span className="flex items-center gap-1">
                        <HardDrive className="w-3 h-3" />
                        {formatFileSize(file.size)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(file.modified).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected File Details */}
      {selectedFile && (
        <div className="border-t border-dahar-border bg-dahar-bg/50">
          <div className="p-3">
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4 text-dahar-accent" />
              File Details
            </h4>

            {selectedFile.engineering_data && (
              <div className="space-y-2 text-sm">
                {selectedFile.engineering_data.project_name && (
                  <div className="flex items-center gap-2">
                    <span className="text-dahar-textMuted w-20">Project:</span>
                    <span>{selectedFile.engineering_data.project_name}</span>
                  </div>
                )}
                {selectedFile.engineering_data.author && (
                  <div className="flex items-center gap-2">
                    <span className="text-dahar-textMuted w-20">Author:</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {selectedFile.engineering_data.author}
                    </span>
                  </div>
                )}
                {selectedFile.engineering_data.software_version && (
                  <div className="flex items-center gap-2">
                    <span className="text-dahar-textMuted w-20">Version:</span>
                    <span>{selectedFile.engineering_data.software_version}</span>
                  </div>
                )}
                {selectedFile.engineering_data.coordinates && (
                  <div className="flex items-center gap-2">
                    <span className="text-dahar-textMuted w-20">Location:</span>
                    <span className="flex items-center gap-1 mono-font text-xs">
                      <MapPin className="w-3 h-3" />
                      {selectedFile.engineering_data.coordinates.latitude.toFixed(4)},
                      {selectedFile.engineering_data.coordinates.longitude.toFixed(4)}
                    </span>
                  </div>
                )}
                {selectedFile.engineering_data.soil_layers && (
                  <div className="flex items-center gap-2">
                    <span className="text-dahar-textMuted w-20">Layers:</span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      {selectedFile.engineering_data.soil_layers.length} soil layers
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-dahar-border">
              <button className="btn btn-primary flex-1 text-xs">
                <ExternalLink className="w-3.5 h-3.5" />
                Open
              </button>
              <button className="btn btn-secondary text-xs">
                <Download className="w-3.5 h-3.5" />
              </button>
              <button className="btn btn-secondary text-xs text-dahar-danger hover:bg-dahar-danger/10">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="p-3 border-t border-dahar-border">
        <div className="flex items-center justify-between text-xs text-dahar-textMuted">
          <span>{filteredFiles.length} file{filteredFiles.length !== 1 ? 's' : ''}</span>
          <span>{formatFileSize(files.reduce((acc, f) => acc + f.size, 0))} total</span>
        </div>
      </div>
    </div>
  );
}
