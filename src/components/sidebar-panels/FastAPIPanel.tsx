// ============================================
// DaharBrowser - FastAPI Panel
// Backend API Dashboard and Swagger UI integration
// ============================================

import { useState, useEffect, useCallback } from 'react';
import {
  Server,
  Activity,
  CheckCircle,
  XCircle,
  RefreshCw,
  Globe,
  Terminal,
  Loader2,
  ExternalLink,
  Database,
  Clock,
  Save,
  Trash2,
  ChevronDown
} from 'lucide-react';
import { checkFastAPIStatus, fastAPIRequest } from '@/lib/tauri-api';
import { useBrowserStore } from '@/store/browserStore';

interface APILog {
  id: string;
  method: string;
  endpoint: string;
  status: 'pending' | 'success' | 'error';
  timestamp: Date;
  response?: string;
}

const STORAGE_KEY_SERVERS = 'dahar-fastapi-saved-servers';
const STORAGE_KEY_LAST_URL = 'dahar-fastapi-last-url';

interface SavedServer {
  url: string;
  label: string;
}

export function FastAPIPanel() {
  const [isRunning, setIsRunning] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [serverUrl, setServerUrl] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY_LAST_URL) || 'http://localhost:8000'; }
    catch { return 'http://localhost:8000'; }
  });
  const [logs, setLogs] = useState<APILog[]>([]);
  const [selectedEndpoint, setSelectedEndpoint] = useState('/api/v1/health');
  const [requestBody, setRequestBody] = useState('');
  const [activeTab, setActiveTab] = useState<'status' | 'test' | 'logs'>('status');
  const [savedServers, setSavedServers] = useState<SavedServer[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SERVERS);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });
  const [showSavedDropdown, setShowSavedDropdown] = useState(false);

  const { setFastAPIStatus } = useBrowserStore();

  // Persist saved servers to localStorage
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_SERVERS, JSON.stringify(savedServers)); }
    catch { /* ignore */ }
  }, [savedServers]);

  // Persist last used URL
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_LAST_URL, serverUrl); }
    catch { /* ignore */ }
  }, [serverUrl]);

  // Save current server URL
  const saveCurrentServer = () => {
    const trimmed = serverUrl.trim();
    if (!trimmed) return;
    if (savedServers.some(s => s.url === trimmed)) return; // already saved
    try {
      const hostname = new URL(trimmed).hostname;
      setSavedServers(prev => [...prev, { url: trimmed, label: hostname }]);
    } catch {
      setSavedServers(prev => [...prev, { url: trimmed, label: trimmed }]);
    }
  };

  // Delete a saved server
  const deleteSavedServer = (url: string) => {
    setSavedServers(prev => prev.filter(s => s.url !== url));
  };

  // Select a saved server
  const selectSavedServer = (url: string) => {
    setServerUrl(url);
    setShowSavedDropdown(false);
  };

  // Check server status
  const checkStatus = useCallback(async () => {
    setIsChecking(true);
    try {
      // Try base URL first, then /health
      let status = false;
      try {
        status = await checkFastAPIStatus(serverUrl);
      } catch {
        // ignore
      }
      if (!status) {
        try {
          status = await checkFastAPIStatus(`${serverUrl}/health`);
        } catch {
          // ignore
        }
      }
      setIsRunning(status);
      setFastAPIStatus({ isRunning: status, lastChecked: new Date() });
    } catch (error) {
      setIsRunning(false);
      setFastAPIStatus({ isRunning: false, lastChecked: new Date() });
    } finally {
      setIsChecking(false);
    }
  }, [serverUrl, setFastAPIStatus]);

  // Auto-check on mount
  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [checkStatus]);

  // Send test request
  const sendRequest = async (method: 'GET' | 'POST' | 'PUT' | 'DELETE') => {
    const logId = Date.now().toString();
    const newLog: APILog = {
      id: logId,
      method,
      endpoint: selectedEndpoint,
      status: 'pending',
      timestamp: new Date(),
    };

    setLogs(prev => [newLog, ...prev].slice(0, 50));

    try {
      const response = await fastAPIRequest(
        method,
        `${serverUrl}${selectedEndpoint}`,
        requestBody ? JSON.parse(requestBody) : undefined
      );

      setLogs(prev => prev.map(log =>
        log.id === logId
          ? { ...log, status: 'success', response }
          : log
      ));
    } catch (error) {
      setLogs(prev => prev.map(log =>
        log.id === logId
          ? { ...log, status: 'error', response: String(error) }
          : log
      ));
    }
  };

  // Open Swagger UI
  const openSwagger = () => {
    const event = new CustomEvent('navigate-to', {
      detail: { url: `${serverUrl}/docs` }
    });
    window.dispatchEvent(event);
  };

  // Common endpoints
  const commonEndpoints = [
    { path: '/api/v1/health', method: 'GET', description: 'Health check' },
    { path: '/api/v1/projects', method: 'GET', description: 'List projects' },
    { path: '/api/v1/projects', method: 'POST', description: 'Create project' },
    { path: '/api/v1/soil-data', method: 'GET', description: 'Get soil data' },
    { path: '/api/v1/calculate', method: 'POST', description: 'Run calculation' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-dahar-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-dahar-accent" />
            <span className="font-medium text-sm">FastAPI Bridge</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={checkStatus}
              disabled={isChecking}
              className="btn-icon"
              title="Refresh status"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={openSwagger}
              className="btn-icon"
              title="Open Swagger UI"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Server URL */}
      <div className="p-3 border-b border-dahar-border">
        <label className="text-xs text-dahar-textMuted mb-1.5 block">Server URL</label>
        <div className="flex gap-1.5">
          <div className="relative flex-1">
            <input
              type="text"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              className="input w-full mono-font text-sm pr-7"
              placeholder="http://localhost:8000"
            />
            {savedServers.length > 0 && (
              <button
                onClick={() => setShowSavedDropdown(!showSavedDropdown)}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-dahar-surfaceHover text-dahar-textMuted"
                title="Saved servers"
              >
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSavedDropdown ? 'rotate-180' : ''}`} />
              </button>
            )}

            {/* Saved servers dropdown */}
            {showSavedDropdown && savedServers.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-dahar-surface border border-dahar-border rounded shadow-lg z-50 max-h-40 overflow-auto">
                {savedServers.map((server) => (
                  <div
                    key={server.url}
                    className="flex items-center justify-between px-2 py-1.5 hover:bg-dahar-surfaceHover group cursor-pointer"
                  >
                    <div
                      className="flex-1 truncate text-xs mono-font"
                      onClick={() => selectSavedServer(server.url)}
                      title={server.url}
                    >
                      <span className="text-dahar-accent">{server.label}</span>
                      <span className="text-dahar-textMuted ml-1.5">{server.url}</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteSavedServer(server.url); }}
                      className="p-0.5 rounded hover:bg-dahar-border text-dahar-textMuted hover:text-dahar-danger opacity-0 group-hover:opacity-100 transition-opacity ml-1 shrink-0"
                      title="Remove"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={saveCurrentServer}
            className="btn-icon shrink-0"
            title={savedServers.some(s => s.url === serverUrl.trim()) ? 'Already saved' : 'Save server URL'}
            disabled={savedServers.some(s => s.url === serverUrl.trim())}
          >
            <Save className={`w-4 h-4 ${savedServers.some(s => s.url === serverUrl.trim()) ? 'text-dahar-accent' : ''}`} />
          </button>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="p-3 border-b border-dahar-border">
        <div className={`
          flex items-center gap-3 p-3 rounded border
          ${isRunning
            ? 'bg-dahar-accent/10 border-dahar-accent/30'
            : 'bg-dahar-danger/10 border-dahar-danger/30'
          }
        `}>
          <div className={`
            w-3 h-3 rounded-full
            ${isRunning ? 'bg-dahar-accent animate-pulse' : 'bg-dahar-danger'}
          `} />
          <div className="flex-1">
            <div className="text-sm font-medium">
              {isRunning ? 'Server Online' : 'Server Offline'}
            </div>
            <div className="text-xs text-dahar-textMuted">
              {isRunning
                ? 'FastAPI backend is running and responding'
                : 'Cannot connect to FastAPI server'
              }
            </div>
          </div>
          {isRunning && <CheckCircle className="w-5 h-5 text-dahar-accent" />}
          {!isRunning && <XCircle className="w-5 h-5 text-dahar-danger" />}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dahar-border">
        {(['status', 'test', 'logs'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              flex-1 py-2 text-sm font-medium capitalize transition-colors
              ${activeTab === tab
                ? 'text-dahar-accent border-b-2 border-dahar-accent'
                : 'text-dahar-textMuted hover:text-dahar-text'
              }
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'status' && (
          <div className="p-3 space-y-3">
            {/* Server Info */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-dahar-accent" />
                Server Information
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-dahar-textMuted">Status</span>
                  <span className={isRunning ? 'text-dahar-accent' : 'text-dahar-danger'}>
                    {isRunning ? 'Running' : 'Stopped'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dahar-textMuted">URL</span>
                  <span className="mono-font">{serverUrl}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dahar-textMuted">Documentation</span>
                  <button
                    onClick={openSwagger}
                    className="text-dahar-accent hover:underline flex items-center gap-1"
                  >
                    /docs <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h4 className="text-sm font-medium mb-3">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setSelectedEndpoint('/api/v1/health');
                    setActiveTab('test');
                  }}
                  className="btn btn-secondary text-xs"
                >
                  <Activity className="w-3.5 h-3.5" />
                  Health Check
                </button>
                <button
                  onClick={openSwagger}
                  className="btn btn-secondary text-xs"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Swagger UI
                </button>
                <button
                  onClick={() => {
                    const event = new CustomEvent('navigate-to', {
                      detail: { url: 'dahar://swagger' }
                    });
                    window.dispatchEvent(event);
                  }}
                  className="btn btn-secondary text-xs"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  API Console
                </button>
                <button
                  onClick={() => {
                    const event = new CustomEvent('navigate-to', {
                      detail: { url: 'dahar://projects' }
                    });
                    window.dispatchEvent(event);
                  }}
                  className="btn btn-secondary text-xs"
                >
                  <Database className="w-3.5 h-3.5" />
                  Projects
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'test' && (
          <div className="p-3 space-y-3">
            {/* Endpoint Input */}
            <div>
              <label className="text-xs text-dahar-textMuted mb-1.5 block">Endpoint</label>
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  list="endpoint-templates"
                  value={selectedEndpoint}
                  onChange={(e) => setSelectedEndpoint(e.target.value)}
                  className="input mono-font text-sm w-full"
                  placeholder="e.g. /api/v1/users"
                />
                <datalist id="endpoint-templates">
                  {commonEndpoints.map((ep) => (
                    <option key={`${ep.method}-${ep.path}`} value={ep.path}>
                      {ep.description}
                    </option>
                  ))}
                </datalist>
                <div className="text-[10px] text-dahar-textMuted">
                  Tip: Type manually or select from the dropdown arrow.
                </div>
              </div>
            </div>

            {/* Request Body */}
            <div>
              <label className="text-xs text-dahar-textMuted mb-1.5 block">
                Request Body (JSON)
              </label>
              <textarea
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                placeholder={`{\n  "key": "value"\n}`}
                className="input mono-font text-xs h-24 resize-none"
              />
            </div>

            {/* Method Buttons */}
            <div className="grid grid-cols-4 gap-2">
              {(['GET', 'POST', 'PUT', 'DELETE'] as const).map((method) => (
                <button
                  key={method}
                  onClick={() => sendRequest(method)}
                  className={`
                    btn text-xs
                    ${method === 'GET' && 'btn-primary'}
                    ${method === 'POST' && 'bg-blue-600 hover:bg-blue-700 text-white'}
                    ${method === 'PUT' && 'bg-yellow-600 hover:bg-yellow-700 text-white'}
                    ${method === 'DELETE' && 'bg-red-600 hover:bg-red-700 text-white'}
                  `}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="divide-y divide-dahar-border">
            {logs.length === 0 ? (
              <div className="p-8 text-center">
                <Terminal className="w-10 h-10 text-dahar-textMuted mx-auto mb-3 opacity-50" />
                <p className="text-sm text-dahar-textMuted">No API requests yet</p>
                <p className="text-xs text-dahar-textMuted mt-1">
                  Send a request to see logs here
                </p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="p-3 hover:bg-dahar-surfaceHover transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`
                      text-xs font-medium px-1.5 py-0.5 rounded
                      ${log.method === 'GET' && 'bg-army-900/30 text-army-400'}
                      ${log.method === 'POST' && 'bg-blue-900/30 text-blue-400'}
                      ${log.method === 'PUT' && 'bg-yellow-900/30 text-yellow-400'}
                      ${log.method === 'DELETE' && 'bg-red-900/30 text-red-400'}
                    `}>
                      {log.method}
                    </span>
                    <span className="text-sm mono-font flex-1 truncate">{log.endpoint}</span>
                    <span className="text-xs text-dahar-textMuted">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {log.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {log.status === 'pending' && (
                      <Loader2 className="w-3 h-3 animate-spin text-dahar-warning" />
                    )}
                    {log.status === 'success' && (
                      <CheckCircle className="w-3 h-3 text-dahar-accent" />
                    )}
                    {log.status === 'error' && (
                      <XCircle className="w-3 h-3 text-dahar-danger" />
                    )}
                    <span className={`
                      text-xs capitalize
                      ${log.status === 'pending' && 'text-dahar-warning'}
                      ${log.status === 'success' && 'text-dahar-accent'}
                      ${log.status === 'error' && 'text-dahar-danger'}
                    `}>
                      {log.status}
                    </span>
                  </div>
                  {log.response && log.status !== 'pending' && (
                    <div className="mt-2 p-2 bg-dahar-bg rounded text-xs mono-font overflow-x-auto">
                      {log.response.substring(0, 200)}
                      {log.response.length > 200 && '...'}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-dahar-border">
        <div className="flex items-center justify-between text-xs text-dahar-textMuted">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            Local Backend
          </span>
          <span>{logs.length} request{logs.length !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </div>
  );
}
