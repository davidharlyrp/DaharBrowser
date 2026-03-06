// ============================================
// DaharBrowser - Address Bar Component
// URL input with protocol indicators and navigation controls
// ============================================

import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Lock,
  AlertTriangle,
  Hexagon,
  FileText,
  Search,
  Shield,
  ShieldAlert
} from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { detectProtocol, normalizeUrl, isSafeUrl, getDisplayUrl } from '@/lib/url-utils';
import type { ProtocolType } from '@/types';

interface AddressBarProps {
  url: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onNavigate: (url: string) => void;
  onRefresh: () => void;
  onGoBack: () => void;
  onGoForward: () => void;
}

const ProtocolIcon = ({ protocol, isSecure }: { protocol: ProtocolType; isSecure: boolean }) => {
  switch (protocol) {
    case 'https':
      return isSecure ? (
        <Lock className="w-3.5 h-3.5 text-dahar-accent" />
      ) : (
        <ShieldAlert className="w-3.5 h-3.5 text-dahar-warning" />
      );
    case 'http':
      return <AlertTriangle className="w-3.5 h-3.5 text-dahar-warning" />;
    case 'dahar':
      return <Hexagon className="w-3.5 h-3.5 text-dahar-accent" />;
    case 'file':
      return <FileText className="w-3.5 h-3.5 text-dahar-info" />;
    default:
      return <Search className="w-3.5 h-3.5 text-dahar-textMuted" />;
  }
};

const ProtocolBadge = ({ protocol }: { protocol: ProtocolType }) => {
  const getBadgeClass = () => {
    switch (protocol) {
      case 'https':
        return 'protocol-https';
      case 'http':
        return 'protocol-http';
      case 'dahar':
        return 'protocol-dahar';
      case 'file':
        return 'protocol-file';
      default:
        return 'badge-muted';
    }
  };

  return (
    <span className={`protocol-badge ${getBadgeClass()}`}>
      {protocol}
    </span>
  );
};

export function AddressBar({
  url,
  isLoading,
  canGoBack,
  canGoForward,
  onNavigate,
  onRefresh,
  onGoBack,
  onGoForward,
}: AddressBarProps) {
  const [inputValue, setInputValue] = useState(url);
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const protocol = detectProtocol(url);
  const isSecure = protocol === 'https' || protocol === 'dahar';

  // Sync input with prop when navigation happens
  useEffect(() => {
    if (!isFocused) {
      const dUrl = getDisplayUrl(url);
      setInputValue(dUrl);
    }
  }, [url, isFocused]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    const trimmedValue = inputValue.trim();
    if (!trimmedValue) return;

    if (!isSafeUrl(trimmedValue)) {
      alert('Unsafe URL detected');
      return;
    }

    const normalizedUrl = normalizeUrl(trimmedValue);

    // Update local state immediately for feedback
    setInputValue(getDisplayUrl(normalizedUrl));
    setIsFocused(false);
    setShowSuggestions(false);
    inputRef.current?.blur();

    // Trigger navigation
    onNavigate(normalizedUrl);
  }, [inputValue, onNavigate]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      const dUrl = getDisplayUrl(url);
      setInputValue(dUrl);
      setIsFocused(false);
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  }, [url]);

  const handleFocus = () => {
    setIsFocused(true);
    setInputValue(url);
    setTimeout(() => inputRef.current?.select(), 0);
  };

  const handleBlur = () => {
    // Small delay to allow suggestion clicks
    setTimeout(() => {
      setIsFocused(false);
      setShowSuggestions(false);
    }, 200);
  };

  // Suggestions based on input
  const suggestions = [
    { url: 'dahar://welcome', title: 'Dahar Welcome', icon: Hexagon },
    { url: 'dahar://terrasim', title: 'TerraSim', icon: Hexagon },
    { url: 'dahar://terrapile', title: 'TerraPile', icon: Hexagon },
    { url: 'dahar://fastapi', title: 'FastAPI Dashboard', icon: Hexagon },
    { url: 'http://localhost:8000/docs', title: 'Swagger UI', icon: Shield },
  ].filter(s =>
    inputValue &&
    (s.url.toLowerCase().includes(inputValue.toLowerCase()) ||
      s.title.toLowerCase().includes(inputValue.toLowerCase()))
  );

  return (
    <div className="h-11 bg-dahar-bg border-b border-dahar-border flex items-center gap-2 px-3">
      {/* Navigation Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={onGoBack}
          disabled={!canGoBack}
          className="w-8 h-8 flex items-center justify-center rounded text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surface disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Go Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          onClick={onGoForward}
          disabled={!canGoForward}
          className="w-8 h-8 flex items-center justify-center rounded text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surface disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Go Forward"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="w-8 h-8 flex items-center justify-center rounded text-dahar-textMuted hover:text-dahar-text hover:bg-dahar-surface disabled:opacity-50 transition-colors"
          title="Refresh"
        >
          <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Address Input */}
      <form onSubmit={handleSubmit} className="flex-1 relative">
        <div
          className={`
            flex items-center gap-2 h-8 px-3 rounded
            bg-dahar-surface border transition-all
            ${isFocused
              ? 'border-dahar-accent ring-1 ring-dahar-accent/30'
              : 'border-dahar-border hover:border-dahar-borderHover'
            }
          `}
        >
          {/* Protocol Icon */}
          <ProtocolIcon protocol={protocol} isSecure={isSecure} />

          {/* Protocol Badge (when focused) */}
          {isFocused && protocol !== 'unknown' && (
            <ProtocolBadge protocol={protocol} />
          )}

          {/* Input */}
          <input
            ref={inputRef}
            id="address-bar-input"
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setShowSuggestions(e.target.value.length > 0);
            }}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder="Enter URL or search..."
            className="flex-1 bg-transparent border-0 outline-none text-sm text-dahar-text placeholder-dahar-textMuted"
            autoComplete="off"
            spellCheck={false}
          />

          {/* Security Indicator */}
          {protocol === 'https' && !isFocused && (
            <Shield className="w-3.5 h-3.5 text-dahar-accent" />
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-dahar-surface border border-dahar-border rounded shadow-lg z-50">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  onNavigate(suggestion.url);
                  setShowSuggestions(false);
                  setInputValue(suggestion.url);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-dahar-surfaceHover transition-colors"
              >
                <suggestion.icon className="w-4 h-4 text-dahar-textMuted" />
                <div className="flex-1">
                  <div className="text-sm text-dahar-text">{suggestion.title}</div>
                  <div className="text-xs text-dahar-textMuted mono-font">{suggestion.url}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Right Side Actions */}
      <div className="flex items-center gap-1">
        {/* Security Status */}
        <div
          className={`
            flex items-center gap-1.5 px-2 py-1 rounded text-xs
            ${isSecure
              ? 'text-dahar-accent bg-dahar-accent/10'
              : 'text-dahar-warning bg-dahar-warning/10'
            }
          `}
          title={isSecure ? 'Secure Connection' : 'Insecure Connection'}
        >
          {isSecure ? (
            <>
              <Lock className="w-3 h-3" />
              <span>Secure</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-3 h-3" />
              <span>Not Secure</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
