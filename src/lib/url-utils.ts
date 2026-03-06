// ============================================
// DaharBrowser - URL Utilities
// Protocol detection and URL handling
// ============================================

import type { ProtocolType, NavigationState, DaharProtocolHandler } from '@/types';

// ============================================
// Protocol Detection
// ============================================

export function detectProtocol(url: string): ProtocolType {
  if (url.startsWith('https://')) return 'https';
  if (url.startsWith('http://')) return 'http';
  if (url.startsWith('dahar://')) return 'dahar';
  if (url.startsWith('file://')) return 'file';
  if (url.startsWith('data:')) return 'data';
  if (url.startsWith('about:')) return 'about';
  return 'unknown';
}

export function isExternalUrl(url: string): boolean {
  const protocol = detectProtocol(url);
  return protocol === 'https' || protocol === 'http';
}

export function isInternalProtocol(url: string): boolean {
  const protocol = detectProtocol(url);
  return protocol === 'dahar' || protocol === 'file' || protocol === 'about';
}

export function isValidUrl(url: string): boolean {
  if (!url || url.trim() === '') return false;

  const protocol = detectProtocol(url);
  if (protocol !== 'unknown') return true;

  // Check if it's a valid domain-like string
  const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
  return domainRegex.test(url);
}

// ============================================
// URL Normalization
// ============================================

export function normalizeUrl(url: string): string {
  const trimmed = url.trim();

  // If it already has a protocol, return as-is
  if (detectProtocol(trimmed) !== 'unknown') {
    return trimmed;
  }

  // Check if it looks like a URL (contains dots)
  if (trimmed.includes('.') && !trimmed.includes(' ')) {
    return `https://${trimmed}`;
  }

  // Treat as search query
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

export function getDisplayUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    // For external URLs, keep the path and search params for better visibility
    if (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') {
      return urlObj.hostname + urlObj.pathname + urlObj.search;
    }
    return urlObj.hostname + urlObj.pathname;
  } catch {
    return url;
  }
}

// ============================================
// Dahar Protocol Handler
// ============================================

export function parseDaharProtocol(url: string): DaharProtocolHandler | null {
  if (!url.startsWith('dahar://')) return null;

  const path = url.replace('dahar://', '');
  const [action, ...paramParts] = path.split('/');

  const params: Record<string, string> = {};
  paramParts.forEach((part, index) => {
    if (part.includes('=')) {
      const [key, value] = part.split('=');
      params[key] = decodeURIComponent(value);
    } else {
      params[`param${index}`] = part;
    }
  });

  return {
    protocol: 'dahar',
    action,
    params,
  };
}

export function buildDaharUrl(action: string, params?: Record<string, string>): string {
  const baseUrl = `dahar://${action}`;
  if (!params || Object.keys(params).length === 0) return baseUrl;

  const paramStr = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('/');

  return `${baseUrl}/${paramStr}`;
}

// ============================================
// Dahar Protocol Actions
// ============================================

export const DAHAR_ACTIONS = {
  WELCOME: 'welcome',
  TERRASIM: 'terrasim',
  TERRAPILE: 'terrapile',
  TERRAID: 'terraid',
  SETTINGS: 'settings',
  PROJECTS: 'projects',
  CONVERTER: 'converter',
  FASTAPI: 'fastapi',
  SWAGGER: 'swagger',
} as const;

export type DaharAction = typeof DAHAR_ACTIONS[keyof typeof DAHAR_ACTIONS];

// ============================================
// Favicon Helpers
// ============================================

export function getFaviconUrl(url: string): string | undefined {
  const protocol = detectProtocol(url);

  if (protocol === 'https' || protocol === 'http') {
    try {
      const urlObj = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`;
    } catch {
      return undefined;
    }
  }

  if (protocol === 'dahar') {
    return '/icons/dahar-icon.svg';
  }

  return undefined;
}

// ============================================
// Navigation State
// ============================================

export function getNavigationState(url: string): NavigationState {
  return {
    url,
    isValid: isValidUrl(url),
    protocol: detectProtocol(url),
  };
}

// ============================================
// URL Security
// ============================================

export function isSafeUrl(url: string): boolean {
  const unsafeProtocols = ['javascript:', 'vbscript:', 'data:text/html'];
  const lowerUrl = url.toLowerCase();

  return !unsafeProtocols.some(protocol => lowerUrl.startsWith(protocol));
}

export function sanitizeUrl(url: string): string {
  if (!isSafeUrl(url)) {
    return 'about:blank';
  }
  return url;
}

// ============================================
// Search Engine Integration
// ============================================

export const SEARCH_ENGINES = {
  google: 'https://www.google.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
  bing: 'https://www.bing.com/search?q=',
} as const;

export function createSearchUrl(query: string, engine: keyof typeof SEARCH_ENGINES = 'google'): string {
  return `${SEARCH_ENGINES[engine]}${encodeURIComponent(query)}`;
}
