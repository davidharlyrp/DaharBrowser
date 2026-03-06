// ============================================
// DaharBrowser - FastAPI Dashboard Page
// Backend API management interface
// ============================================

import {
  Server,
  Activity,
  CheckCircle,
  XCircle,
  RefreshCw,
  Globe,
  Terminal,
  Database,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useBrowserStore } from '@/store/browserStore';
import { checkFastAPIStatus } from '@/lib/tauri-api';

export function FastAPIPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const { fastAPIStatus, setFastAPIStatus } = useBrowserStore();

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    setIsChecking(true);
    try {
      const status = await checkFastAPIStatus(`${fastAPIStatus.url}/health`);
      setIsRunning(status);
      setFastAPIStatus({ isRunning: status, lastChecked: new Date() });
    } catch (error) {
      setIsRunning(false);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-dahar-bg">
      {/* Header */}
      <div className="h-14 bg-dahar-surface border-b border-dahar-border flex items-center px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-teal-500/20 flex items-center justify-center">
            <Server className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <h1 className="font-semibold">FastAPI Dashboard</h1>
            <p className="text-xs text-dahar-textMuted">Local Backend Management</p>
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          <button
            onClick={checkStatus}
            disabled={isChecking}
            className="btn btn-secondary text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Status Card */}
          <div className={`card ${isRunning ? 'border-teal-500/30' : 'border-dahar-danger/30'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isRunning ? 'bg-teal-500/20' : 'bg-dahar-danger/20'}`}>
                  {isRunning ? (
                    <CheckCircle className="w-6 h-6 text-teal-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-dahar-danger" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-medium">
                    {isRunning ? 'Server Online' : 'Server Offline'}
                  </h3>
                  <p className="text-sm text-dahar-textMuted">
                    {fastAPIStatus.url}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-dahar-textMuted">Last Checked</div>
                <div className="text-sm mono-font">
                  {fastAPIStatus.lastChecked.toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => {
                const event = new CustomEvent('navigate-to', {
                  detail: { url: `${fastAPIStatus.url}/docs` }
                });
                window.dispatchEvent(event);
              }}
              className="card text-left hover:border-teal-500/30 transition-colors"
            >
              <Globe className="w-6 h-6 text-teal-400 mb-3" />
              <h4 className="font-medium text-sm">Swagger UI</h4>
              <p className="text-xs text-dahar-textMuted mt-1">Interactive API documentation</p>
            </button>

            <button
              onClick={() => {
                const event = new CustomEvent('navigate-to', {
                  detail: { url: `${fastAPIStatus.url}/redoc` }
                });
                window.dispatchEvent(event);
              }}
              className="card text-left hover:border-teal-500/30 transition-colors"
            >
              <Terminal className="w-6 h-6 text-blue-400 mb-3" />
              <h4 className="font-medium text-sm">ReDoc</h4>
              <p className="text-xs text-dahar-textMuted mt-1">Alternative API docs</p>
            </button>

            <button className="card text-left hover:border-teal-500/30 transition-colors">
              <Database className="w-6 h-6 text-purple-400 mb-3" />
              <h4 className="font-medium text-sm">Database</h4>
              <p className="text-xs text-dahar-textMuted mt-1">Manage local database</p>
            </button>
          </div>

          {/* Server Info */}
          <div className="card">
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-400" />
              Server Information
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-dahar-textMuted text-xs mb-1">Framework</div>
                <div>FastAPI 0.104.1</div>
              </div>
              <div>
                <div className="text-dahar-textMuted text-xs mb-1">Python Version</div>
                <div className="mono-font">3.11.4</div>
              </div>
              <div>
                <div className="text-dahar-textMuted text-xs mb-1">Uvicorn Workers</div>
                <div>4</div>
              </div>
              <div>
                <div className="text-dahar-textMuted text-xs mb-1">Auto-reload</div>
                <div className="text-dahar-accent">Enabled</div>
              </div>
            </div>
          </div>

          {/* Endpoints */}
          <div className="card">
            <h3 className="text-sm font-medium mb-4">Available Endpoints</h3>
            <div className="space-y-2">
              {[
                { method: 'GET', path: '/api/v1/health', description: 'Health check endpoint' },
                { method: 'GET', path: '/api/v1/projects', description: 'List all projects' },
                { method: 'POST', path: '/api/v1/projects', description: 'Create new project' },
                { method: 'GET', path: '/api/v1/soil-data', description: 'Get soil data' },
                { method: 'POST', path: '/api/v1/calculate', description: 'Run calculation' },
              ].map((endpoint, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-2 bg-dahar-bg rounded hover:bg-dahar-surfaceHover transition-colors"
                >
                  <span className={`
                    text-xs font-medium px-1.5 py-0.5 rounded
                    ${endpoint.method === 'GET' && 'bg-army-900/30 text-army-400'}
                    ${endpoint.method === 'POST' && 'bg-blue-900/30 text-blue-400'}
                  `}>
                    {endpoint.method}
                  </span>
                  <code className="text-sm mono-font flex-1">{endpoint.path}</code>
                  <span className="text-xs text-dahar-textMuted">{endpoint.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Console Logs */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Terminal className="w-4 h-4 text-teal-400" />
                Console Output
              </h3>
              <button
                onClick={() => setLogs([])}
                className="text-xs text-dahar-textMuted hover:text-dahar-text"
              >
                Clear
              </button>
            </div>
            <div className="bg-dahar-bg rounded p-3 h-48 overflow-auto mono-font text-xs">
              {logs.length === 0 ? (
                <div className="text-dahar-textMuted h-full flex items-center justify-center">
                  No logs available
                </div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="text-dahar-text py-0.5">
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
