// ============================================
// DaharBrowser - Tab Bar Component
// Multi-tab management with drag support
// ============================================

import { Plus, X, Loader2 } from 'lucide-react';
import type { Tab } from '@/types';
import { getFaviconUrl } from '@/lib/url-utils';
import { useState, useRef } from 'react';

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string | null;
  onTabClick: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onNewTab: () => void;
}

export function TabBar({
  tabs,
  activeTabId,
  onTabClick,
  onTabClose,
  onNewTab
}: TabBarProps) {
  const [draggedTab, setDraggedTab] = useState<string | null>(null);
  const [dragOverTab, setDragOverTab] = useState<string | null>(null);
  const tabRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const handleDragStart = (e: React.DragEvent, tabId: string) => {
    setDraggedTab(tabId);
    e.dataTransfer.effectAllowed = 'move';
    // Set drag image
    const tabElement = tabRefs.current.get(tabId);
    if (tabElement) {
      e.dataTransfer.setDragImage(tabElement, 0, 0);
    }
  };

  const handleDragOver = (e: React.DragEvent, tabId: string) => {
    e.preventDefault();
    if (draggedTab && draggedTab !== tabId) {
      setDragOverTab(tabId);
    }
  };

  const handleDragEnd = () => {
    setDraggedTab(null);
    setDragOverTab(null);
  };

  const handleDrop = (e: React.DragEvent, targetTabId: string) => {
    e.preventDefault();
    if (draggedTab && draggedTab !== targetTabId) {
      // In a full implementation, this would reorder tabs
      console.log('Reordering tabs:', draggedTab, '->', targetTabId);
    }
    handleDragEnd();
  };

  return (
    <div className="h-9 bg-dahar-bg border-b border-dahar-border flex items-center">
      {/* Tabs Container */}
      <div className="flex-1 flex items-center overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          const favicon = tab.favicon || getFaviconUrl(tab.url);

          return (
            <div
              key={tab.id}
              ref={(el) => {
                if (el) tabRefs.current.set(tab.id, el);
              }}
              draggable
              onDragStart={(e) => handleDragStart(e, tab.id)}
              onDragOver={(e) => handleDragOver(e, tab.id)}
              onDragEnd={handleDragEnd}
              onDrop={(e) => handleDrop(e, tab.id)}
              onClick={() => onTabClick(tab.id)}
              className={`
                group relative flex items-center gap-2 min-w-[140px] max-w-[200px] h-8 px-3 
                border-r border-dahar-border cursor-pointer transition-all
                ${isActive
                  ? 'bg-dahar-surface text-dahar-text border-b-2 border-b-dahar-accent'
                  : 'bg-dahar-bg text-dahar-textMuted hover:bg-dahar-surfaceHover hover:text-dahar-text'
                }
                ${dragOverTab === tab.id ? 'border-l-2 border-l-dahar-accent' : ''}
              `}
            >
              {/* Favicon or Loading Spinner */}
              <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                {tab.isLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-dahar-accent" />
                ) : favicon ? (
                  <img
                    src={favicon}
                    alt=""
                    className="w-4 h-4 object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full bg-dahar-border" />
                )}
              </div>

              {/* Tab Title */}
              <span className="flex-1 truncate text-sm">
                {tab.title}
              </span>

              {/* Close Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onTabClose(tab.id);
                }}
                className={`
                  w-5 h-5 flex items-center justify-center rounded
                  opacity-0 group-hover:opacity-100
                  ${isActive ? 'opacity-100' : ''}
                  hover:bg-dahar-border transition-all
                `}
              >
                <X className="w-3 h-3" />
              </button>

              {/* Active Indicator */}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-dahar-accent" />
              )}
            </div>
          );
        })}
      </div>

      {/* New Tab Button */}
      <button
        onClick={onNewTab}
        className="w-9 h-9 flex items-center justify-center text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surface transition-colors border-l border-dahar-border"
        title="New Tab (Ctrl+T)"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
