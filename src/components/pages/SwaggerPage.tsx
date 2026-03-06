// ============================================
// DaharBrowser - Swagger UI Page
// API Documentation Interface
// ============================================

import {
  FileCode,
  ExternalLink,
  Copy,
  Check,
  Globe
} from 'lucide-react';
import { useState } from 'react';
import { useBrowserStore } from '@/store/browserStore';

export function SwaggerPage() {
  const [copied, setCopied] = useState(false);
  const { fastAPIStatus } = useBrowserStore();

  const swaggerUrl = `${fastAPIStatus.url}/docs`;
  const openApiUrl = `${fastAPIStatus.url}/openapi.json`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(swaggerUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenInTab = () => {
    const event = new CustomEvent('navigate-to', { detail: { url: swaggerUrl } });
    window.dispatchEvent(event);
  };

  return (
    <div className="w-full h-full flex flex-col bg-dahar-bg">
      {/* Header */}
      <div className="h-14 bg-dahar-surface border-b border-dahar-border flex items-center px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-army-500/20 flex items-center justify-center">
            <FileCode className="w-4 h-4 text-army-400" />
          </div>
          <div>
            <h1 className="font-semibold">Swagger UI</h1>
            <p className="text-xs text-dahar-textMuted">API Documentation</p>
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyUrl}
            className="btn btn-secondary text-xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-dahar-accent" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy URL
              </>
            )}
          </button>
          <button
            onClick={handleOpenInTab}
            className="btn btn-primary text-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open in Tab
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="h-full flex">
          {/* Left Panel - API Info */}
          <div className="w-80 bg-dahar-surface border-r border-dahar-border p-4 overflow-auto">
            <div className="space-y-6">
              {/* API Info */}
              <div>
                <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-army-400" />
                  API Information
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <div className="text-xs text-dahar-textMuted">Title</div>
                    <div>DaharBrowser API</div>
                  </div>
                  <div>
                    <div className="text-xs text-dahar-textMuted">Version</div>
                    <div className="mono-font">1.0.0</div>
                  </div>
                  <div>
                    <div className="text-xs text-dahar-textMuted">Description</div>
                    <div className="text-xs text-dahar-textMuted">
                      Backend API for DaharBrowser geotechnical engineering tools
                    </div>
                  </div>
                </div>
              </div>

              {/* Servers */}
              <div>
                <h3 className="text-sm font-medium mb-3">Servers</h3>
                <div className="space-y-2">
                  <div className="p-2 bg-dahar-bg rounded border border-dahar-border">
                    <code className="text-xs mono-font">{fastAPIStatus.url}</code>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div>
                <h3 className="text-sm font-medium mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {['Projects', 'Soil Data', 'Calculations', 'Export'].map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs bg-dahar-bg border border-dahar-border rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Authentication */}
              <div>
                <h3 className="text-sm font-medium mb-3">Authentication</h3>
                <div className="p-3 bg-dahar-bg rounded border border-dahar-border">
                  <div className="text-xs text-dahar-textMuted mb-2">Bearer Token (JWT)</div>
                  <code className="text-xs mono-font block">
                    Authorization: Bearer {'<token>'}
                  </code>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Embedded Swagger */}
          <div className="flex-1 bg-white">
            <iframe
              src={swaggerUrl}
              className="w-full h-full border-0"
              title="Swagger UI"
              sandbox="allow-scripts allow-same-origin allow-popups"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="h-8 bg-dahar-surface border-t border-dahar-border flex items-center px-4 text-xs text-dahar-textMuted">
        <div className="flex items-center gap-4">
          <span>Powered by FastAPI</span>
          <span>|</span>
          <span>OpenAPI 3.0</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          <code className="mono-font">{openApiUrl}</code>
        </div>
      </div>
    </div>
  );
}
