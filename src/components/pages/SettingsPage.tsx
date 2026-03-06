// ============================================
// DaharBrowser - Settings Page
// Browser configuration page
// ============================================

import { 
  Settings, 
  Save, 
  RotateCcw,
  CheckCircle2,
  Info,
  Github,
  ExternalLink
} from 'lucide-react';
import { useState } from 'react';

export function SettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="w-full h-full overflow-auto bg-dahar-bg p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded bg-dahar-accent/20 flex items-center justify-center">
            <Settings className="w-5 h-5 text-dahar-accent" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">Settings</h1>
            <p className="text-sm text-dahar-textMuted">Configure DaharBrowser preferences</p>
          </div>
        </div>

        {/* Settings Form */}
        <div className="space-y-6">
          {/* General Settings */}
          <div className="card">
            <h3 className="text-sm font-medium mb-4">General</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-dahar-textMuted mb-1.5 block">Startup Page</label>
                <select className="input">
                  <option value="welcome">Welcome Page</option>
                  <option value="newtab">New Tab</option>
                  <option value="restore">Restore Previous Session</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-dahar-textMuted mb-1.5 block">Default Search Engine</label>
                <select className="input">
                  <option value="google">Google</option>
                  <option value="duckduckgo">DuckDuckGo</option>
                  <option value="bing">Bing</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-dahar-textMuted mb-1.5 block">Download Location</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    defaultValue="~/Downloads"
                    className="input flex-1"
                    readOnly
                  />
                  <button className="btn btn-secondary text-xs">Browse</button>
                </div>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="card">
            <h3 className="text-sm font-medium mb-4">Appearance</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="theme" defaultChecked className="accent-dahar-accent" />
                <span className="text-sm">Dark Theme</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="theme" className="accent-dahar-accent" />
                <span className="text-sm">Light Theme</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="theme" className="accent-dahar-accent" />
                <span className="text-sm">System Default</span>
              </label>
            </div>
          </div>

          {/* Privacy */}
          <div className="card">
            <h3 className="text-sm font-medium mb-4">Privacy & Security</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="accent-dahar-accent" />
                <span className="text-sm">Block third-party cookies</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="accent-dahar-accent" />
                <span className="text-sm">Clear browsing data on exit</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="accent-dahar-accent" />
                <span className="text-sm">Send "Do Not Track" requests</span>
              </label>
            </div>
          </div>

          {/* About */}
          <div className="card">
            <h3 className="text-sm font-medium mb-4">About</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-dahar-textMuted">Version</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dahar-textMuted">Build</span>
                <span className="mono-font">2024.03.15-stable</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dahar-textMuted">Engine</span>
                <span>Tauri v1.5 + React v18</span>
              </div>
              <div className="pt-3 border-t border-dahar-border flex items-center gap-4">
                <button className="flex items-center gap-1.5 text-sm text-dahar-accent hover:underline">
                  <Github className="w-4 h-4" />
                  GitHub
                </button>
                <button className="flex items-center gap-1.5 text-sm text-dahar-accent hover:underline">
                  <ExternalLink className="w-4 h-4" />
                  Documentation
                </button>
              </div>
            </div>
          </div>

          {/* Security Info */}
          <div className="p-4 bg-dahar-accent/10 border border-dahar-accent/30 rounded">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-dahar-accent mt-0.5" />
              <div className="text-xs text-dahar-textMuted">
                <p className="text-dahar-text mb-1">Security Information</p>
                <p>
                  DaharBrowser uses Tauri's multi-process architecture with sandboxing to ensure 
                  external web content cannot access your local file system. Each tab runs in an 
                  isolated context with restricted permissions.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="btn btn-primary"
            >
              {saved ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
            <button className="btn btn-secondary">
              <RotateCcw className="w-4 h-4" />
              Reset to Defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
