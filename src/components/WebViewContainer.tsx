// ============================================
// DaharBrowser - WebView Container Component
// Renders external URLs in iframe/webview
// ============================================

import { useEffect, useRef, useState, useCallback } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { detectProtocol, getFaviconUrl } from '@/lib/url-utils';
import { fetchWebsiteTitle } from '@/lib/tauri-api';

interface WebViewContainerProps {
  url: string;
  tabId: string;
  onTitleChange?: (title: string) => void;
  onFaviconChange?: (favicon: string) => void;
  onLoadingChange?: (isLoading: boolean) => void;
}

export function WebViewContainer({
  url,
  tabId,
  onTitleChange,
  onFaviconChange,
  onLoadingChange,
}: WebViewContainerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);

  const protocol = detectProtocol(url);
  const isExternal = protocol === 'https' || protocol === 'http';

  // Simulate loading progress
  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadProgress(prev => {
          if (prev >= 90) return prev;
          return prev + Math.random() * 15;
        });
      }, 200);
      return () => clearInterval(interval);
    } else {
      setLoadProgress(100);
    }
  }, [isLoading]);

  // Handle iframe load events
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleLoad = async () => {
      setIsLoading(false);
      setLoadProgress(100);
      onLoadingChange?.(false);

      // Try to get title from iframe (may be blocked by CORS)
      let title = '';
      try {
        title = iframe.contentDocument?.title || '';
      } catch {
        // CORS blocked access to contentDocument
      }

      if (title) {
        onTitleChange?.(title);
      } else {
        // Iframe title empty (likely cross-origin), try Rust backend
        try {
          const fetchedTitle = await fetchWebsiteTitle(url);
          if (fetchedTitle && fetchedTitle.trim()) {
            onTitleChange?.(fetchedTitle.trim());
          } else {
            throw new Error('Title fetch failed');
          }
        } catch {
          // Last resort: use hostname
          try {
            const urlObj = new URL(url);
            onTitleChange?.(urlObj.hostname);
          } catch {
            onTitleChange?.(url);
          }
        }
      }
    };

    const handleError = () => {
      setIsLoading(false);
      setError('Failed to load page');
      onLoadingChange?.(false);
    };

    iframe.addEventListener('load', handleLoad);
    iframe.addEventListener('error', handleError);

    return () => {
      iframe.removeEventListener('load', handleLoad);
      iframe.removeEventListener('error', handleError);
    };
  }, [url, onTitleChange, onLoadingChange]);

  // Listen for navigation events from parent
  useEffect(() => {
    const handleReload = (e: CustomEvent) => {
      if (e.detail.tabId === tabId) {
        setIsLoading(true);
        setLoadProgress(0);
        setError(null);
        iframeRef.current?.contentWindow?.location.reload();
      }
    };

    const handleGoBack = (e: CustomEvent) => {
      if (e.detail.tabId === tabId) {
        try {
          iframeRef.current?.contentWindow?.history.back();
        } catch {
          console.log('Cannot go back');
        }
      }
    };

    const handleGoForward = (e: CustomEvent) => {
      if (e.detail.tabId === tabId) {
        try {
          iframeRef.current?.contentWindow?.history.forward();
        } catch {
          console.log('Cannot go forward');
        }
      }
    };

    window.addEventListener('reload-tab', handleReload as EventListener);
    window.addEventListener('go-back', handleGoBack as EventListener);
    window.addEventListener('go-forward', handleGoForward as EventListener);

    return () => {
      window.removeEventListener('reload-tab', handleReload as EventListener);
      window.removeEventListener('go-back', handleGoBack as EventListener);
      window.removeEventListener('go-forward', handleGoForward as EventListener);
    };
  }, [tabId]);

  // Reset state when URL changes
  useEffect(() => {
    setIsLoading(true);
    setLoadProgress(0);
    setError(null);
    onLoadingChange?.(true);

    // Set favicon
    const favicon = getFaviconUrl(url);
    if (favicon) {
      onFaviconChange?.(favicon);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // Security: Sanitize URL
  const sanitizedUrl = useCallback(() => {
    // Block dangerous protocols
    const blockedProtocols = ['javascript:', 'vbscript:', 'data:text/html'];
    const lowerUrl = url.toLowerCase();

    if (blockedProtocols.some(p => lowerUrl.startsWith(p))) {
      return 'about:blank';
    }

    return url;
  }, [url]);

  if (!isExternal) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-dahar-bg">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-dahar-warning mx-auto mb-4" />
          <h3 className="text-lg font-medium text-dahar-text mb-2">Invalid URL</h3>
          <p className="text-sm text-dahar-textMuted">This URL cannot be displayed in the browser.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-dahar-bg">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-dahar-danger mx-auto mb-4" />
          <h3 className="text-lg font-medium text-dahar-text mb-2">Failed to Load</h3>
          <p className="text-sm text-dahar-textMuted mb-4">{error}</p>
          <button
            onClick={() => {
              setError(null);
              setIsLoading(true);
              iframeRef.current?.contentWindow?.location.reload();
            }}
            className="btn btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-white">
      {/* Loading Indicator */}
      {isLoading && (
        <div className="absolute inset-0 bg-dahar-bg z-10 flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-dahar-accent animate-spin mb-4" />
          <p className="text-sm text-dahar-textMuted mb-2">Loading...</p>

          {/* Progress Bar */}
          <div className="w-64 h-1 bg-dahar-border rounded-full overflow-hidden">
            <div
              className="h-full bg-dahar-accent transition-all duration-200"
              style={{ width: `${Math.min(loadProgress, 100)}%` }}
            />
          </div>

          <p className="text-xs text-dahar-textMuted mt-2 mono-font truncate max-w-md">
            {url}
          </p>
        </div>
      )}

      {/* Iframe */}
      <iframe
        ref={iframeRef}
        src={sanitizedUrl()}
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads allow-top-navigation allow-modals allow-popups-to-escape-sandbox"
        allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; microphone; midi"
        title={`WebView-${tabId}`}
      />
    </div>
  );
}
