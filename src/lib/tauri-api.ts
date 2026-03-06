// ============================================
// DaharBrowser - Tauri API Wrapper
// Rust-React Bridge for invoking commands
// ============================================

import { invoke } from '@tauri-apps/api/tauri';
import type {
  ProjectMetadata,
  UnitConversion,
  UnitCategory,
  TerraIDRecord,
  TerraIDCategory,
  SystemInfo
} from '@/types';

// ============================================
// Project File Operations
// ============================================

export async function readProjectMetadata(filePath: string): Promise<ProjectMetadata> {
  return invoke<ProjectMetadata>('read_project_metadata', { filePath });
}

// ============================================
// Unit Converter
// ============================================

export async function convertEngineeringUnits(
  value: number,
  fromUnit: string,
  toUnit: string,
  category: string
): Promise<UnitConversion> {
  return invoke<UnitConversion>('convert_engineering_units', {
    value,
    fromUnit,
    toUnit,
    category,
  });
}

export async function getEngineeringUnits(category: string): Promise<string[]> {
  return invoke<string[]>('get_engineering_units', { category });
}

export async function getUnitCategories(): Promise<UnitCategory[]> {
  return invoke<UnitCategory[]>('get_unit_categories');
}

// ============================================
// TerraID Integration
// ============================================

export async function queryTerraID(
  query: string,
  category?: string,
  region?: string
): Promise<TerraIDRecord[]> {
  return invoke<TerraIDRecord[]>('query_terraid', { query, category, region });
}

export async function getTerraIDCategories(): Promise<TerraIDCategory[]> {
  return invoke<TerraIDCategory[]>('get_terraid_categories');
}

// ============================================
// Cache Management
// ============================================

export async function setCacheItem(
  key: string,
  value: string,
  ttlSeconds?: number
): Promise<void> {
  return invoke('set_cache_item', { key, value, ttlSeconds });
}

export async function getCacheItem(key: string): Promise<string | null> {
  return invoke<string | null>('get_cache_item', { key });
}

export async function clearCache(): Promise<void> {
  return invoke('clear_cache');
}

// ============================================
// DevTools & System
// ============================================

export async function toggleDevTools(): Promise<void> {
  return invoke('toggle_devtools');
}

export async function openExternal(url: string): Promise<void> {
  return invoke('open_external', { url });
}

export async function getSystemInfo(): Promise<SystemInfo> {
  return invoke<SystemInfo>('get_system_info');
}

// ============================================
// FastAPI Integration
// ============================================

export async function checkFastAPIStatus(url: string): Promise<boolean> {
  return invoke<boolean>('check_fastapi_status', { url });
}

export async function fastAPIRequest(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  body?: unknown
): Promise<string> {
  const bodyStr = body ? JSON.stringify(body) : undefined;
  return invoke<string>('fastapi_request', {
    method,
    endpoint,
    body: bodyStr,
  });
}

// ============================================
// Utility Functions
// ============================================

export async function fetchWebsiteTitle(url: string): Promise<string> {
  return invoke<string>('fetch_title', { url });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
}
