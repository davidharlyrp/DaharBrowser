// ============================================
// DaharBrowser - Title Bar Component
// Window controls and branding
// ============================================

import {
  Minus,
  Square,
  X,
  Maximize2
} from 'lucide-react';
import { appWindow } from '@tauri-apps/api/window';
import { useState, useEffect } from 'react';

export function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    // Check window state
    const checkState = async () => {
      try {
        const maximized = await appWindow.isMaximized();
        setIsMaximized(maximized);
      } catch {
        // Window API not available (web mode)
      }
    };
    checkState();
  }, []);

  const handleMinimize = async () => {
    try {
      await appWindow.minimize();
    } catch {
      console.log('Minimize not available');
    }
  };

  const handleMaximize = async () => {
    try {
      if (isMaximized) {
        await appWindow.unmaximize();
      } else {
        await appWindow.maximize();
      }
      setIsMaximized(!isMaximized);
    } catch {
      console.log('Maximize not available');
    }
  };

  const handleClose = async () => {
    try {
      await appWindow.close();
    } catch {
      console.log('Close not available');
    }
  };

  return (
    <div
      data-tauri-drag-region
      className="h-10 bg-dahar-surface border-b border-dahar-border flex items-center justify-between select-none"
    >
      {/* Left - Logo and Title */}
      <div className="flex items-center gap-3 px-4 drag-region">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded flex items-center justify-center">
            <img src="/logo.png" alt="Logo" className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm tracking-tight">
            Dahar<span className="text-dahar-accent">Browser</span>
          </span>
        </div>
        <span className="text-dahar-textMuted text-xs">|</span>
        <span className="text-dahar-textMuted text-xs">Engineering Shell</span>
      </div>

      {/* Center - Empty (for dragging) */}
      <div className="flex-1 drag-region" data-tauri-drag-region />

      {/* Right - Window Controls */}
      <div className="flex items-center no-drag">
        <button
          onClick={handleMinimize}
          className="w-12 h-10 flex items-center justify-center text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surfaceHover transition-colors"
          title="Minimize"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          onClick={handleMaximize}
          className="w-12 h-10 flex items-center justify-center text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surfaceHover transition-colors"
          title={isMaximized ? 'Restore' : 'Maximize'}
        >
          {isMaximized ? (
            <Square className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>
        <button
          onClick={handleClose}
          className="w-12 h-10 flex items-center justify-center text-dahar-textMuted hover:text-white hover:bg-dahar-danger transition-colors"
          title="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
