// ============================================
// DaharBrowser - Settings Panel
// Browser configuration and preferences
// ============================================

import { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Globe,
  Database,
  Trash2,
  RefreshCw,
  Save,
  AlertTriangle,
  Info,
  Code,
  Terminal,
  Cookie,
  HardDrive,
  Bell,
  Sun,
  Monitor
} from 'lucide-react';
import { useBrowserStore } from '@/store/browserStore';
import { clearCache, getSystemInfo } from '@/lib/tauri-api';
import type { SystemInfo } from '@/types';

export function SettingsPanel() {
  const [activeSection, setActiveSection] = useState<'general' | 'privacy' | 'advanced'>('general');
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [cacheSize, setCacheSize] = useState('0 MB');
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  const {
    fastAPIStatus,
  } = useBrowserStore();

  // Load system info
  useEffect(() => {
    const loadInfo = async () => {
      try {
        const info = await getSystemInfo();
        setSystemInfo(info);
      } catch (error) {
        console.error('Failed to get system info:', error);
      }
    };
    loadInfo();
  }, []);

  // Clear cache
  const handleClearCache = async () => {
    setIsClearingCache(true);
    try {
      await clearCache();
      setCacheSize('0 MB');
    } catch (error) {
      console.error('Failed to clear cache:', error);
    } finally {
      setIsClearingCache(false);
    }
  };

  // Settings state
  const [settings, setSettings] = useState({
    // General
    startupPage: 'welcome',
    searchEngine: 'google',
    downloadPath: '~/Downloads',

    // Privacy
    blockThirdPartyCookies: true,
    clearHistoryOnExit: false,
    doNotTrack: true,

    // Advanced
    hardwareAcceleration: true,
    smoothScrolling: true,
    experimentalFeatures: false,
  });

  const handleSettingChange = (key: string, value: unknown) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = () => {
    // In a real implementation, this would save to a config file
    console.log('Saving settings:', settings);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-dahar-border">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-dahar-accent" />
          <span className="font-medium text-sm">Settings</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex border-b border-dahar-border">
        {(['general', 'privacy', 'advanced'] as const).map((section) => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={`
              flex-1 py-2 text-sm font-medium capitalize transition-colors
              ${activeSection === section
                ? 'text-dahar-accent border-b-2 border-dahar-accent'
                : 'text-dahar-textMuted hover:text-dahar-text'
              }
            `}
          >
            {section}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-3 space-y-4">
        {activeSection === 'general' && (
          <>
            {/* Startup */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Monitor className="w-4 h-4 text-dahar-accent" />
                Startup
              </h4>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-dahar-textMuted mb-1.5 block">
                    On Startup
                  </label>
                  <select
                    value={settings.startupPage}
                    onChange={(e) => handleSettingChange('startupPage', e.target.value)}
                    className="input text-sm"
                  >
                    <option value="welcome">Open Welcome Page</option>
                    <option value="newtab">Open New Tab</option>
                    <option value="restore">Restore Previous Session</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Search */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Globe className="w-4 h-4 text-dahar-accent" />
                Search
              </h4>
              <div>
                <label className="text-xs text-dahar-textMuted mb-1.5 block">
                  Default Search Engine
                </label>
                <select
                  value={settings.searchEngine}
                  onChange={(e) => handleSettingChange('searchEngine', e.target.value)}
                  className="input text-sm"
                >
                  <option value="google">Google</option>
                  <option value="duckduckgo">DuckDuckGo</option>
                  <option value="bing">Bing</option>
                </select>
              </div>
            </div>

            {/* Appearance */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Sun className="w-4 h-4 text-dahar-accent" />
                Appearance
              </h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="theme" value="dark" defaultChecked className="accent-dahar-accent" />
                  <span className="text-sm">Dark (Default)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="theme" value="light" className="accent-dahar-accent" />
                  <span className="text-sm">Light</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="theme" value="system" className="accent-dahar-accent" />
                  <span className="text-sm">System</span>
                </label>
              </div>
            </div>

            {/* Notifications */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-dahar-accent" />
                Notifications
              </h4>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="accent-dahar-accent" />
                <span className="text-sm">Enable desktop notifications</span>
              </label>
            </div>
          </>
        )}

        {activeSection === 'privacy' && (
          <>
            {/* Privacy Settings */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-dahar-accent" />
                Privacy & Security
              </h4>
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.blockThirdPartyCookies}
                    onChange={(e) => handleSettingChange('blockThirdPartyCookies', e.target.checked)}
                    className="accent-dahar-accent"
                  />
                  <span className="text-sm">Block third-party cookies</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.doNotTrack}
                    onChange={(e) => handleSettingChange('doNotTrack', e.target.checked)}
                    className="accent-dahar-accent"
                  />
                  <span className="text-sm">Send "Do Not Track" requests</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.clearHistoryOnExit}
                    onChange={(e) => handleSettingChange('clearHistoryOnExit', e.target.checked)}
                    className="accent-dahar-accent"
                  />
                  <span className="text-sm">Clear history on exit</span>
                </label>
              </div>
            </div>

            {/* Cookies */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Cookie className="w-4 h-4 text-dahar-accent" />
                Cookies & Site Data
              </h4>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm">Manage cookies</div>
                  <div className="text-xs text-dahar-textMuted">View and remove stored cookies</div>
                </div>
                <button className="btn btn-secondary text-xs">
                  Manage
                </button>
              </div>
            </div>

            {/* Cache */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-dahar-accent" />
                Cache
              </h4>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm">Cached data</div>
                  <div className="text-xs text-dahar-textMuted mono-font">{cacheSize}</div>
                </div>
                <button
                  onClick={handleClearCache}
                  disabled={isClearingCache}
                  className="btn btn-secondary text-xs text-dahar-danger hover:bg-dahar-danger/10"
                >
                  {isClearingCache ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  Clear
                </button>
              </div>
            </div>

            {/* Security Info */}
            <div className="p-3 bg-dahar-accent/10 border border-dahar-accent/30 rounded">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-dahar-accent mt-0.5" />
                <div className="text-xs text-dahar-textMuted">
                  <p className="text-dahar-text mb-1">Security Note</p>
                  <p>
                    DaharBrowser uses Tauri's sandboxing to isolate web content from your system.
                    External websites cannot access local files or APIs without explicit permission.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {activeSection === 'advanced' && (
          <>
            {/* Performance */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Monitor className="w-4 h-4 text-dahar-accent" />
                Performance
              </h4>
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.hardwareAcceleration}
                    onChange={(e) => handleSettingChange('hardwareAcceleration', e.target.checked)}
                    className="accent-dahar-accent"
                  />
                  <span className="text-sm">Use hardware acceleration when available</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.smoothScrolling}
                    onChange={(e) => handleSettingChange('smoothScrolling', e.target.checked)}
                    className="accent-dahar-accent"
                  />
                  <span className="text-sm">Enable smooth scrolling</span>
                </label>
              </div>
            </div>

            {/* FastAPI */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Database className="w-4 h-4 text-dahar-accent" />
                FastAPI Integration
              </h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Server URL</span>
                  <span className="text-xs mono-font text-dahar-textMuted">{fastAPIStatus.url}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Status</span>
                  <span className={`text-xs ${fastAPIStatus.isRunning ? 'text-dahar-accent' : 'text-dahar-danger'}`}>
                    {fastAPIStatus.isRunning ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
              </div>
            </div>

            {/* Developer */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Code className="w-4 h-4 text-dahar-accent" />
                Developer
              </h4>
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.experimentalFeatures}
                    onChange={(e) => handleSettingChange('experimentalFeatures', e.target.checked)}
                    className="accent-dahar-accent"
                  />
                  <span className="text-sm">Enable experimental features</span>
                </label>
                <div className="text-xs text-dahar-textMuted">
                  Press F12 to open Developer Tools
                </div>
              </div>
            </div>

            {/* System Info */}
            {systemInfo && (
              <div className="card">
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-dahar-accent" />
                  System Information
                </h4>
                <div className="space-y-1 text-xs mono-font">
                  <div className="flex justify-between">
                    <span className="text-dahar-textMuted">Platform</span>
                    <span>{systemInfo.platform}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dahar-textMuted">Architecture</span>
                    <span>{systemInfo.arch}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-dahar-textMuted">OS Type</span>
                    <span>{systemInfo.os_type}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Reset */}
            <div className="card border-dahar-danger/30">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2 text-dahar-danger">
                <AlertTriangle className="w-4 h-4" />
                Reset Settings
              </h4>
              <p className="text-xs text-dahar-textMuted mb-3">
                This will reset all settings to their default values. Your browsing data will not be affected.
              </p>
              <button
                onClick={() => setShowRestartConfirm(true)}
                className="btn btn-secondary text-xs text-dahar-danger hover:bg-dahar-danger/10"
              >
                Reset to Defaults
              </button>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-dahar-border">
        <button
          onClick={saveSettings}
          className="w-full btn btn-primary"
        >
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {showRestartConfirm && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-dahar-surface border border-dahar-border rounded-lg p-4 max-w-sm mx-4">
            <h3 className="text-lg font-medium mb-2">Reset Settings?</h3>
            <p className="text-sm text-dahar-textMuted mb-4">
              Are you sure you want to reset all settings to their default values?
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRestartConfirm(false)}
                className="flex-1 btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setSettings({
                    startupPage: 'welcome',
                    searchEngine: 'google',
                    downloadPath: '~/Downloads',
                    blockThirdPartyCookies: true,
                    clearHistoryOnExit: false,
                    doNotTrack: true,
                    hardwareAcceleration: true,
                    smoothScrolling: true,
                    experimentalFeatures: false,
                  });
                  setShowRestartConfirm(false);
                }}
                className="flex-1 btn bg-dahar-danger hover:bg-red-600 text-white"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
