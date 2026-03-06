// ============================================
// DaharBrowser - Zustand State Management
// ============================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Tab, BrowserState, SidebarPanel, FastAPIStatus, SystemInfo, HistoryEntry } from '@/types';

interface BrowserStore extends BrowserState {
  // Tab Actions
  createTab: (url?: string, title?: string) => string;
  closeTab: (tabId: string) => void;
  activateTab: (tabId: string) => void;
  updateTab: (tabId: string, updates: Partial<Tab>) => void;
  navigateTab: (tabId: string, url: string) => void;
  goBack: (tabId: string) => void;
  goForward: (tabId: string) => void;
  reloadTab: (tabId: string) => void;

  // Sidebar Actions
  toggleSidebar: () => void;
  setSidebarPanel: (panel: SidebarPanel) => void;
  closeSidebar: () => void;

  // DevTools
  toggleDevTools: () => void;

  // FastAPI
  fastAPIStatus: FastAPIStatus;
  setFastAPIStatus: (status: Partial<FastAPIStatus>) => void;

  // System
  systemInfo: SystemInfo | null;
  setSystemInfo: (info: SystemInfo) => void;

  // History
  history: HistoryEntry[];
  addHistoryEntry: (entry: Omit<HistoryEntry, 'id' | 'visitedAt'>) => void;
  deleteHistoryEntry: (id: string) => void;
  clearHistory: () => void;
}

const generateTabId = () => `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const DEFAULT_HOME_URL = 'dahar://welcome';

const createDefaultTab = (): Tab => ({
  id: generateTabId(),
  title: 'Welcome',
  url: DEFAULT_HOME_URL,
  isLoading: false,
  canGoBack: false,
  canGoForward: false,
  isActive: true,
});

export const useBrowserStore = create<BrowserStore>()(
  persist(
    (set, get) => ({
      // Initial State
      tabs: [createDefaultTab()],
      activeTabId: null,
      sidebarOpen: true,
      sidebarPanel: 'terraid',
      devToolsOpen: false,
      fastAPIStatus: {
        isRunning: false,
        url: 'http://localhost:8000',
        lastChecked: new Date(),
      },
      systemInfo: null,
      history: [],

      // Tab Actions
      createTab: (url = DEFAULT_HOME_URL, title = 'New Tab') => {
        const newTab: Tab = {
          id: generateTabId(),
          title,
          url,
          isLoading: false,
          canGoBack: false,
          canGoForward: false,
          isActive: true,
        };

        set((state) => ({
          tabs: [...state.tabs.map(t => ({ ...t, isActive: false })), newTab],
          activeTabId: newTab.id,
        }));

        return newTab.id;
      },

      closeTab: (tabId: string) => {
        const { tabs, activeTabId } = get();
        const tabIndex = tabs.findIndex(t => t.id === tabId);

        if (tabIndex === -1) return;

        const newTabs = tabs.filter(t => t.id !== tabId);

        // If closing the active tab, activate another one
        let newActiveId = activeTabId;
        if (activeTabId === tabId) {
          if (newTabs.length > 0) {
            // Try to activate the tab to the right, otherwise the left
            const newIndex = Math.min(tabIndex, newTabs.length - 1);
            newTabs[newIndex].isActive = true;
            newActiveId = newTabs[newIndex].id;
          } else {
            newActiveId = null;
          }
        }

        set({
          tabs: newTabs,
          activeTabId: newActiveId,
        });

        // If no tabs left, create a new one
        if (newTabs.length === 0) {
          get().createTab();
        }
      },

      activateTab: (tabId: string) => {
        set((state) => ({
          tabs: state.tabs.map(t => ({
            ...t,
            isActive: t.id === tabId,
          })),
          activeTabId: tabId,
        }));
      },

      updateTab: (tabId: string, updates: Partial<Tab>) => {
        set((state) => ({
          tabs: state.tabs.map(t =>
            t.id === tabId ? { ...t, ...updates } : t
          ),
        }));
      },

      navigateTab: (tabId: string, url: string) => {
        const { tabs } = get();
        const tab = tabs.find(t => t.id === tabId);

        set((state) => ({
          tabs: state.tabs.map(t =>
            t.id === tabId
              ? { ...t, url, canGoBack: true, isLoading: true }
              : t
          ),
        }));

        // Auto-record history (skip internal dahar:// pages)
        if (!url.startsWith('dahar://')) {
          get().addHistoryEntry({
            url,
            title: tab?.title || url,
            favicon: tab?.favicon,
          });
        }
      },

      goBack: (tabId: string) => {
        // In a real implementation, this would use the webview's history
        console.log('Go back:', tabId);
      },

      goForward: (tabId: string) => {
        // In a real implementation, this would use the webview's history
        console.log('Go forward:', tabId);
      },

      reloadTab: (tabId: string) => {
        set((state) => ({
          tabs: state.tabs.map(t =>
            t.id === tabId ? { ...t, isLoading: true } : t
          ),
        }));

        // Simulate reload completion
        setTimeout(() => {
          set((state) => ({
            tabs: state.tabs.map(t =>
              t.id === tabId ? { ...t, isLoading: false } : t
            ),
          }));
        }, 500);
      },

      // Sidebar Actions
      toggleSidebar: () => {
        set((state) => ({ sidebarOpen: !state.sidebarOpen }));
      },

      setSidebarPanel: (panel: SidebarPanel) => {
        set(() => ({
          sidebarPanel: panel,
          sidebarOpen: true,
        }));
      },

      closeSidebar: () => {
        set({ sidebarOpen: false });
      },

      // DevTools
      toggleDevTools: () => {
        set((state) => ({ devToolsOpen: !state.devToolsOpen }));
      },

      // FastAPI
      setFastAPIStatus: (status: Partial<FastAPIStatus>) => {
        set((state) => ({
          fastAPIStatus: { ...state.fastAPIStatus, ...status },
        }));
      },

      // System
      setSystemInfo: (info: SystemInfo) => {
        set({ systemInfo: info });
      },

      // History
      addHistoryEntry: (entry) => {
        const newEntry: HistoryEntry = {
          ...entry,
          id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          visitedAt: new Date().toISOString(),
        };
        set((state) => ({
          history: [newEntry, ...state.history].slice(0, 500),
        }));
      },

      deleteHistoryEntry: (id: string) => {
        set((state) => ({
          history: state.history.filter(h => h.id !== id),
        }));
      },

      clearHistory: () => {
        set({ history: [] });
      },
    }),
    {
      name: 'dahar-browser-storage',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        sidebarPanel: state.sidebarPanel,
        fastAPIStatus: state.fastAPIStatus,
        history: state.history,
      }),
    }
  )
);

// Selector hooks for better performance
export const useActiveTab = () =>
  useBrowserStore((state) =>
    state.tabs.find(t => t.id === state.activeTabId) || null
  );

export const useTabCount = () =>
  useBrowserStore((state) => state.tabs.length);

export const useActiveTabUrl = () =>
  useBrowserStore((state) => {
    const tab = state.tabs.find(t => t.id === state.activeTabId);
    return tab?.url || '';
  });
