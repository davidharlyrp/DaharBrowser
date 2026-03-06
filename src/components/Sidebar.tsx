// ============================================
// DaharBrowser - Sidebar Component
// Engineering Toolbar (The "Dahar" Toolbar)
// ============================================

import {
  PanelLeft,
  Database,
  Calculator,
  Server,
  FolderOpen,
  Settings,
  ChevronLeft,
  FileCode,
  Globe,
  Beaker,
  History
} from 'lucide-react';
import { useState } from 'react';
import type { SidebarPanel } from '@/types';

// Sidebar Panels
import { TerraIDPanel } from './sidebar-panels/TerraIDPanel';
import { UnitConverterPanel } from './sidebar-panels/UnitConverterPanel';
import { FastAPIPanel } from './sidebar-panels/FastAPIPanel';
import { ProjectsPanel } from './sidebar-panels/ProjectsPanel';
import { HistoryPanel } from './sidebar-panels/HistoryPanel';
import { SettingsPanel } from './sidebar-panels/SettingsPanel';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onPanelSelect: (panel: SidebarPanel) => void;
}

interface SidebarItem {
  id: SidebarPanel;
  label: string;
  icon: React.ElementType;
  description: string;
}

const sidebarItems: SidebarItem[] = [
  {
    id: 'terraid',
    label: 'TerraID',
    icon: Database,
    description: 'Indonesian Geotechnical Database',
  },
  {
    id: 'converter',
    label: 'Converter',
    icon: Calculator,
    description: 'Engineering Unit Converter',
  },
  {
    id: 'fastapi',
    label: 'FastAPI',
    icon: Server,
    description: 'Backend API Dashboard',
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: FolderOpen,
    description: 'Project File Manager',
  },
  {
    id: 'history',
    label: 'History',
    icon: History,
    description: 'Browsing History',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    description: 'Browser Settings',
  },
];

export function Sidebar({ isOpen, onToggle, onPanelSelect }: SidebarProps) {
  const [activePanel, setActivePanel] = useState<SidebarPanel>('terraid');

  const handlePanelClick = (panel: SidebarPanel) => {
    setActivePanel(panel);
    onPanelSelect(panel);
    if (!isOpen) {
      onToggle();
    }
  };

  // Render all panels but hide inactive ones using CSS to preserve state
  const renderPanels = () => {
    return (
      <>
        <div style={{ display: activePanel === 'terraid' ? 'block' : 'none' }} className="h-full">
          <TerraIDPanel />
        </div>
        <div style={{ display: activePanel === 'converter' ? 'block' : 'none' }} className="h-full">
          <UnitConverterPanel />
        </div>
        <div style={{ display: activePanel === 'fastapi' ? 'block' : 'none' }} className="h-full">
          <FastAPIPanel />
        </div>
        <div style={{ display: activePanel === 'projects' ? 'block' : 'none' }} className="h-full">
          <ProjectsPanel />
        </div>
        <div style={{ display: activePanel === 'history' ? 'block' : 'none' }} className="h-full">
          <HistoryPanel />
        </div>
        <div style={{ display: activePanel === 'settings' ? 'block' : 'none' }} className="h-full">
          <SettingsPanel />
        </div>
      </>
    );
  };

  return (
    <div
      className={`
        flex border-r border-dahar-border bg-dahar-surface
        transition-all duration-300 ease-out
        ${isOpen ? 'w-[400px]' : 'w-12'}
      `}
    >
      {/* Icon Rail */}
      <div className="w-12 flex flex-col border-r border-dahar-border">
        {/* Toggle Button */}
        <button
          onClick={onToggle}
          className="w-12 h-12 flex items-center justify-center text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surfaceHover transition-colors border-b border-dahar-border"
          title={isOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
        >
          {isOpen ? (
            <ChevronLeft className="w-5 h-5" />
          ) : (
            <PanelLeft className="w-5 h-5" />
          )}
        </button>

        {/* Navigation Icons */}
        <div className="flex-1 flex flex-col py-2 gap-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handlePanelClick(item.id)}
              className={`
                w-12 h-10 flex items-center justify-center transition-colors relative
                ${activePanel === item.id
                  ? 'text-dahar-accent bg-dahar-accent/10'
                  : 'text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surfaceHover'
                }
              `}
              title={item.label}
            >
              <item.icon className="w-5 h-5" />
              {activePanel === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-dahar-accent rounded-r" />
              )}
            </button>
          ))}
        </div>

        {/* Bottom Icons */}
        <div className="border-t border-dahar-border py-2 flex flex-col gap-1">
          <button
            className="w-12 h-10 flex items-center justify-center text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surfaceHover transition-colors"
            title="TerraSim"
          >
            <Beaker className="w-5 h-5" />
          </button>
          <button
            className="w-12 h-10 flex items-center justify-center text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surfaceHover transition-colors"
            title="Swagger UI"
          >
            <FileCode className="w-5 h-5" />
          </button>
          <button
            className="w-12 h-10 flex items-center justify-center text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surfaceHover transition-colors"
            title="Web"
          >
            <Globe className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Expanded Panel */}
      <div
        className="flex-1 flex flex-col overflow-hidden transition-opacity duration-300"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          display: isOpen ? 'flex' : 'none'
        }}
      >

        {/* Panel Content */}
        <div className="flex-1 overflow-auto">
          {renderPanels()}
        </div>
      </div>
    </div>
  );
}
