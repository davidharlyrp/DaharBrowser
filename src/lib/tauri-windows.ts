// ============================================
// DaharBrowser - Tauri Multi-Window API Bridge
// Manages native windows for browser tabs
// ============================================

import { invoke } from '@tauri-apps/api/tauri';

/**
 * Open a new native Tauri window for a browser tab.
 * The window is borderless and positioned over the content area.
 */
export async function openTabWindow(
    label: string,
    url: string,
    x: number,
    y: number,
    width: number,
    height: number
): Promise<void> {
    return invoke('open_tab_window', { label, url, x, y, width, height });
}

/**
 * Close a tab window by its label.
 */
export async function closeTabWindow(label: string): Promise<void> {
    return invoke('close_tab_window', { label });
}

/**
 * Show a previously hidden tab window and bring it to focus.
 */
export async function showTabWindow(label: string): Promise<void> {
    return invoke('show_tab_window', { label });
}

/**
 * Hide a tab window without closing it.
 */
export async function hideTabWindow(label: string): Promise<void> {
    return invoke('hide_tab_window', { label });
}

/**
 * Navigate a tab window to a new URL.
 */
export async function navigateTabWindow(label: string, url: string): Promise<void> {
    return invoke('navigate_tab_window', { label, url });
}

/**
 * Resize and reposition a tab window.
 */
export async function resizeTabWindow(
    label: string,
    x: number,
    y: number,
    width: number,
    height: number
): Promise<void> {
    return invoke('resize_tab_window', { label, x, y, width, height });
}

/**
 * Sanitize a tab ID to be a valid Tauri window label.
 * Tauri labels must be alphanumeric with hyphens/underscores.
 */
export function tabIdToLabel(tabId: string): string {
    return tabId.replace(/[^a-zA-Z0-9_-]/g, '_');
}
