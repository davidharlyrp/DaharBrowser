// ============================================
// DaharBrowser - Main Application Component
// ============================================

import { useEffect, useCallback, useRef, useState } from 'react';
import { useBrowserStore } from '@/store/browserStore';
import { getSystemInfo, toggleDevTools, fetchWebsiteTitle } from '@/lib/tauri-api';
import { isExternalUrl, parseDaharProtocol } from '@/lib/url-utils';
import { tabIdToLabel } from '@/lib/tauri-windows';
import { Loader2 } from 'lucide-react';

import { TabBar } from '@/components/TabBar';
import { Sidebar } from '@/components/Sidebar';
import { AddressBar } from '@/components/AddressBar';

function App() {
  const {
    tabs,
    activeTabId,
    sidebarOpen,
    createTab,
    activateTab,
    closeTab,
    updateTab,
    navigateTab,
    toggleSidebar,
    setSidebarPanel,
    setSystemInfo,
  } = useBrowserStore();

  // Get active tab
  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  // ==========================================
  // STATE & REFS
  // ==========================================
  const [mountedTabs, setMountedTabs] = useState<Set<string>>(new Set());
  const contentAreaRef = useRef<HTMLDivElement>(null);
  const prevActiveTabRef = useRef<string | null>(null);
  const tabsRef = useRef(tabs);
  const lastNavigatedUrlRef = useRef<Record<string, string>>({});

  // Check if we're running inside Tauri
  const isTauri = typeof window !== 'undefined' && '__TAURI__' in window;

  // Sync ref for event listeners
  useEffect(() => {
    tabsRef.current = tabs;
  }, [tabs]);

  // Ensure activeTabId is set
  useEffect(() => {
    if (!activeTabId && tabs.length > 0) {
      activateTab(tabs[0].id);
    }
  }, [activeTabId, tabs, activateTab]);

  // Handle system info
  useEffect(() => {
    const initSystem = async () => {
      try {
        const info = await getSystemInfo();
        setSystemInfo(info);
      } catch (error) {
        console.error('Failed to get system info:', error);
      }
    };
    initSystem();
  }, [setSystemInfo]);

  // ==========================================
  // HELPERS
  // ==========================================
  const handleLoadingChange = useCallback((id: string, isLoading: boolean) => {
    updateTab(id, { isLoading });
  }, [updateTab]);

  const getContentBounds = useCallback(() => {
    const el = contentAreaRef.current;
    if (!el) return { x: 0, y: 0, width: 800, height: 600 };
    const rect = el.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    return {
      x: Math.round(rect.left * dpr),
      y: Math.round(rect.top * dpr),
      width: Math.round(rect.width * dpr),
      height: Math.round(rect.height * dpr),
    };
  }, []);

  const openOrShowTabWindow = useCallback(async (tabId: string, url: string) => {
    if (!isTauri) return;
    const label = tabIdToLabel(tabId);

    try {
      const { invoke } = await import('@tauri-apps/api/tauri');
      const bounds = getContentBounds();

      await invoke('mount_webview', {
        label,
        url,
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height
      });

      setMountedTabs(prev => {
        const next = new Set(prev);
        next.add(tabId);
        return next;
      });

      // Show/Focus with a small nudge
      setTimeout(() => {
        invoke('switch_webview', { activeLabel: label });
      }, 150);

      // Fetch title for external URLs
      if (isExternalUrl(url)) {
        fetchWebsiteTitle(url).then(title => {
          if (title) updateTab(tabId, { title });
        }).catch(() => { });
      }

      // Safety: stop spinner
      setTimeout(() => handleLoadingChange(tabId, false), 3000);

    } catch (err) {
      console.error('Mount error:', err);
      handleLoadingChange(tabId, false);
    }
  }, [isTauri, getContentBounds, updateTab, handleLoadingChange]);

  // ==========================================
  // EVENTS & EFFECTS
  // ==========================================

  // Listen for native events
  useEffect(() => {
    if (!isTauri) return;
    import('@tauri-apps/api/event').then(({ listen }) => {
      listen<{ url: string }>('new-tab-request', (event) => {
        createTab(event.payload.url);
      });
      listen<{ label: string }>('page-load-complete', (event) => {
        const tab = tabsRef.current.find(t => tabIdToLabel(t.id) === event.payload.label);
        if (tab) handleLoadingChange(tab.id, false);
      });
      listen<{ url: string, label: string }>('url-changed', (event) => {
        const tab = tabsRef.current.find(t => tabIdToLabel(t.id) === event.payload.label);
        if (tab && tab.url !== event.payload.url) {
          updateTab(tab.id, { url: event.payload.url });
          lastNavigatedUrlRef.current[tab.id] = event.payload.url;

          // Auto-fetch title for external URLs
          if (isExternalUrl(event.payload.url)) {
            fetchWebsiteTitle(event.payload.url).then(title => {
              if (title) updateTab(tab.id, { title });
            }).catch(() => { });
          }
        }
      });
      listen<{ title: string, label: string }>('title-changed', (event) => {
        const tab = tabsRef.current.find(t => tabIdToLabel(t.id) === event.payload.label);
        if (tab && tab.title !== event.payload.title) {
          updateTab(tab.id, { title: event.payload.title });
        }
      });
      listen('focus-address-bar', () => {
        document.getElementById('address-bar-input')?.focus();
      });
    });
  }, [isTauri, createTab, handleLoadingChange]);

  // Native window switching and navigation
  useEffect(() => {
    if (!isTauri || !activeTabId) return;

    const activeTab = tabs.find(t => t.id === activeTabId);
    if (!activeTab) return;

    const tabChanged = prevActiveTabRef.current !== activeTabId;

    // Robust URL comparison (ignoring trailing slashes)
    const normalize = (u: string) => u.trim().replace(/\/$/, '');
    const currentUrl = normalize(activeTab.url);
    const lastUrl = normalize(lastNavigatedUrlRef.current[activeTabId] || '');
    const urlChanged = currentUrl !== lastUrl;

    // Only proceed if tab changed OR URL within tab changed (from the React side)
    // If it's just a tab switch, we don't want to re-navigate/mount if already mounted
    if (!tabChanged && !urlChanged && mountedTabs.has(activeTabId)) return;

    // Update tracking refs
    if (tabChanged) prevActiveTabRef.current = activeTabId;
    if (urlChanged) lastNavigatedUrlRef.current[activeTabId] = activeTab.url;

    if (mountedTabs.has(activeTabId)) {
      if (tabChanged) {
        import('@tauri-apps/api/tauri').then(({ invoke }) => {
          invoke('switch_webview', { activeLabel: tabIdToLabel(activeTabId) });
        });
      } else if (urlChanged) {
        // Only trigger navigation if the URL change came from React (e.g. typing in address bar)
        openOrShowTabWindow(activeTabId, activeTab.url);
      }
    } else {
      openOrShowTabWindow(activeTabId, activeTab.url);
    }
  }, [activeTabId, activeTab?.url, tabs, isTauri, openOrShowTabWindow, mountedTabs]);

  // Resize handler
  useEffect(() => {
    if (!isTauri) return;
    const el = contentAreaRef.current;
    if (!el) return;

    const resizeWindows = () => {
      if (activeTabId && mountedTabs.has(activeTabId)) {
        const bounds = getContentBounds();
        import('@tauri-apps/api/tauri').then(({ invoke }) => {
          invoke('resize_tab_window', {
            label: tabIdToLabel(activeTabId),
            x: bounds.x,
            y: bounds.y,
            width: bounds.width,
            height: bounds.height
          }).catch(() => { });
        });
      }
    };

    const observer = new ResizeObserver(resizeWindows);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isTauri, activeTabId, mountedTabs, getContentBounds]);

  // Navigation logic
  const handleNavigation = useCallback((url: string) => {
    if (!activeTabId) return;
    navigateTab(activeTabId, url);

    const handler = parseDaharProtocol(url);
    if (handler) {
      updateTab(activeTabId, {
        title: handler.action.charAt(0).toUpperCase() + handler.action.slice(1)
      });
    }
  }, [activeTabId, navigateTab, updateTab]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F12') { e.preventDefault(); toggleDevTools(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 't') { e.preventDefault(); createTab(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'w') { e.preventDefault(); if (activeTabId) closeTab(activeTabId); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [createTab, closeTab, activeTabId]);

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="flex flex-col h-screen bg-dahar-bg text-dahar-text overflow-hidden">
      {/* Tab Bar */}
      <TabBar
        tabs={tabs}
        activeTabId={activeTabId}
        onTabClick={activateTab}
        onTabClose={(id) => {
          if (isTauri) {
            import('@tauri-apps/api/tauri').then(({ invoke }) => {
              invoke('close_tab_window', { label: tabIdToLabel(id) }).catch(() => { });
            });
          }
          closeTab(id);
        }}
        onNewTab={() => createTab()}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={toggleSidebar}
          onPanelSelect={setSidebarPanel}
        />

        <div className="flex flex-1 flex-col min-w-0">
          <AddressBar
            url={activeTab?.url || ''}
            isLoading={activeTab?.isLoading || false}
            canGoBack={true}
            canGoForward={true}
            onNavigate={handleNavigation}
            onRefresh={() => {
              if (isTauri && activeTabId) {
                import('@tauri-apps/api/tauri').then(({ invoke }) => {
                  invoke('refresh_tab', { label: tabIdToLabel(activeTabId) }).catch(() => { });
                });
              }
            }}
            onGoBack={() => {
              if (isTauri && activeTabId) {
                import('@tauri-apps/api/tauri').then(({ invoke }) => {
                  invoke('go_back', { label: tabIdToLabel(activeTabId) }).catch(() => { });
                });
              }
            }}
            onGoForward={() => {
              if (isTauri && activeTabId) {
                import('@tauri-apps/api/tauri').then(({ invoke }) => {
                  invoke('go_forward', { label: tabIdToLabel(activeTabId) }).catch(() => { });
                });
              }
            }}
          />

          <main ref={contentAreaRef} className="flex-1 relative bg-dahar-bg overflow-hidden">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTabId;
              const isMounted = mountedTabs.has(tab.id);

              if (isActive && !isMounted) {
                return (
                  <div key={tab.id} className="absolute inset-0 flex items-center justify-center bg-dahar-bg z-10">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="w-8 h-8 text-dahar-accent animate-spin" />
                      <span className="text-sm text-dahar-textMuted">Initializing Native Layer...</span>
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </main>

          <footer className='h-8 w-full bg-dahar-surface px-4 py-0.5 flex items-center gap-2 border-t border-dahar-border'>
            <span className='text-[10px] text-dahar-textMuted'>Dahar Browser v1.0.0</span>
            <span className='text-[10px] text-dahar-textMuted'>|</span>
            <span className='text-[10px] text-dahar-textMuted uppercase tracking-widest'>Stable</span>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default App;
