// ============================================
// DaharBrowser - TypeScript Type Definitions
// ============================================

export interface Tab {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  isActive: boolean;
}

export interface BrowserState {
  tabs: Tab[];
  activeTabId: string | null;
  sidebarOpen: boolean;
  sidebarPanel: SidebarPanel;
  devToolsOpen: boolean;
}

export type SidebarPanel =
  | 'terraid'
  | 'converter'
  | 'fastapi'
  | 'projects'
  | 'history'
  | 'settings'
  | null;

export interface NavigationState {
  url: string;
  isValid: boolean;
  protocol: ProtocolType;
}

export type ProtocolType =
  | 'https'
  | 'http'
  | 'dahar'
  | 'file'
  | 'data'
  | 'about'
  | 'unknown';

export interface ProjectMetadata {
  filename: string;
  path: string;
  size: number;
  modified: string;
  created: string;
  file_type: string;
  content_preview?: string;
  engineering_data?: EngineeringData;
}

export interface EngineeringData {
  project_name?: string;
  author?: string;
  software_version?: string;
  coordinates?: Coordinates;
  soil_layers?: SoilLayer[];
  calculations?: Calculation[];
}

export interface Coordinates {
  latitude: number;
  longitude: number;
  elevation: number;
}

export interface SoilLayer {
  layer_id: string;
  depth_from: number;
  depth_to: number;
  soil_type: string;
  unit_weight: number;
  cohesion?: number;
  friction_angle?: number;
}

export interface Calculation {
  calc_type: string;
  result: number;
  unit: string;
  timestamp: string;
}

export interface UnitConversion {
  from_value: number;
  from_unit: string;
  to_unit: string;
  result: number;
  formula: string;
}

export interface UnitCategory {
  id: string;
  name: string;
  description: string;
}

export interface TerraIDRecord {
  id: string;
  name: string;
  category: string;
  region: string;
  data: Record<string, unknown>;
}

export interface TerraIDCategory {
  id: string;
  name: string;
}

export interface FastAPIStatus {
  isRunning: boolean;
  url: string;
  lastChecked: Date;
}

export interface CacheEntry {
  key: string;
  value: string;
  expiresAt?: Date;
}

export interface SystemInfo {
  platform: string;
  arch: string;
  family: string;
  os_type: string;
}

export interface DaharProtocolHandler {
  protocol: string;
  action: string;
  params: Record<string, string>;
}

// API Response Types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Event Types
export interface TabEvent {
  type: 'create' | 'close' | 'activate' | 'update';
  tabId: string;
  data?: Partial<Tab>;
}

export interface NavigationEvent {
  type: 'start' | 'complete' | 'error';
  tabId: string;
  url: string;
  error?: string;
}

export interface HistoryEntry {
  id: string;
  url: string;
  title: string;
  favicon?: string;
  visitedAt: string; // ISO date string
}
