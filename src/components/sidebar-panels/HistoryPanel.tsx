// ============================================
// DaharBrowser - History Panel
// Browsing History with Search and Date Grouping
// ============================================

import { useState, useMemo } from 'react';
import {
    History,
    Search,
    Trash2,
    Clock,
    Calendar,
    X,
    Globe
} from 'lucide-react';
import { useBrowserStore } from '@/store/browserStore';

export function HistoryPanel() {
    const { history, deleteHistoryEntry, clearHistory } = useBrowserStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [showConfirmClear, setShowConfirmClear] = useState(false);

    // Filter history based on search
    const filteredHistory = useMemo(() => {
        if (!searchQuery.trim()) return history;
        const q = searchQuery.toLowerCase();
        return history.filter(
            h => h.title.toLowerCase().includes(q) || h.url.toLowerCase().includes(q)
        );
    }, [history, searchQuery]);

    // Group history by date
    const groupedHistory = useMemo(() => {
        const groups: Record<string, typeof filteredHistory> = {};
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterday = new Date(today.getTime() - 86400000);
        const weekAgo = new Date(today.getTime() - 7 * 86400000);

        filteredHistory.forEach(entry => {
            const date = new Date(entry.visitedAt);
            const entryDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

            let group: string;
            if (entryDate.getTime() === today.getTime()) {
                group = 'Today';
            } else if (entryDate.getTime() === yesterday.getTime()) {
                group = 'Yesterday';
            } else if (entryDate.getTime() > weekAgo.getTime()) {
                group = 'This Week';
            } else {
                group = entryDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            }

            if (!groups[group]) groups[group] = [];
            groups[group].push(entry);
        });

        return groups;
    }, [filteredHistory]);

    // Navigate to URL
    const handleNavigate = (url: string) => {
        const event = new CustomEvent('navigate-to', { detail: { url } });
        window.dispatchEvent(event);
    };

    // Format time
    const formatTime = (isoDate: string) => {
        const date = new Date(isoDate);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    // Get hostname from URL
    const getHostname = (url: string) => {
        try { return new URL(url).hostname; }
        catch { return url; }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-3 border-b border-dahar-border">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <History className="w-5 h-5 text-dahar-accent" />
                        <span className="font-medium text-sm">Browsing History</span>
                        {history.length > 0 && (
                            <span className="badge badge-muted text-xs">{history.length}</span>
                        )}
                    </div>
                    {history.length > 0 && (
                        <button
                            onClick={() => setShowConfirmClear(true)}
                            className="btn-icon text-dahar-textMuted hover:text-dahar-danger"
                            title="Clear all history"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Clear confirmation */}
            {showConfirmClear && (
                <div className="p-3 border-b border-dahar-border bg-dahar-danger/10">
                    <p className="text-xs text-dahar-text mb-2">Clear all browsing history?</p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => { clearHistory(); setShowConfirmClear(false); }}
                            className="flex-1 px-3 py-1.5 rounded text-xs bg-dahar-danger text-white hover:opacity-90 transition-opacity"
                        >
                            Clear All
                        </button>
                        <button
                            onClick={() => setShowConfirmClear(false)}
                            className="flex-1 px-3 py-1.5 rounded text-xs bg-dahar-surface border border-dahar-border hover:bg-dahar-surfaceHover transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Search */}
            <div className="p-3 border-b border-dahar-border">
                <div className="relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="     Search history..."
                        className="input w-full text-sm pl-8 pr-8"
                    />
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dahar-textMuted ${searchQuery ? 'opacity-0' : 'opacity-100'}`} />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-dahar-surfaceHover text-dahar-textMuted"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-auto">
                {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                        <Clock className="w-10 h-10 text-dahar-textMuted/30 mb-3" />
                        <p className="text-sm text-dahar-textMuted">No browsing history</p>
                        <p className="text-xs text-dahar-textMuted/60 mt-1">
                            Visited websites will appear here
                        </p>
                    </div>
                ) : filteredHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 p-6 text-center">
                        <Search className="w-8 h-8 text-dahar-textMuted/30 mb-2" />
                        <p className="text-sm text-dahar-textMuted">No results for "{searchQuery}"</p>
                    </div>
                ) : (
                    Object.entries(groupedHistory).map(([group, entries]) => (
                        <div key={group}>
                            {/* Date Group Header */}
                            <div className="sticky top-0 bg-dahar-bg/95 backdrop-blur-sm px-3 py-1.5 border-b border-dahar-border/50 z-10">
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3 h-3 text-dahar-accent" />
                                    <span className="text-xs font-medium text-dahar-accent">{group}</span>
                                    <span className="text-xs text-dahar-textMuted">({entries.length})</span>
                                </div>
                            </div>

                            {/* Entries */}
                            {entries.map(entry => (
                                <div
                                    key={entry.id}
                                    className="group flex items-center gap-2 px-3 py-2 hover:bg-dahar-surfaceHover border-b border-dahar-border/30 cursor-pointer transition-colors"
                                    onClick={() => handleNavigate(entry.url)}
                                >
                                    {/* Favicon */}
                                    <div className="shrink-0 w-5 h-5 rounded flex items-center justify-center bg-dahar-surface">
                                        {entry.favicon ? (
                                            <img
                                                src={entry.favicon}
                                                alt=""
                                                className="w-4 h-4 rounded"
                                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                            />
                                        ) : (
                                            <Globe className="w-3 h-3 text-dahar-textMuted" />
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm truncate text-dahar-text">
                                            {entry.title || getHostname(entry.url)}
                                        </p>
                                        <p className="text-xs truncate text-dahar-textMuted mono-font">
                                            {entry.url}
                                        </p>
                                    </div>

                                    {/* Time + Actions */}
                                    <div className="shrink-0 flex items-center gap-1">
                                        <span className="text-xs text-dahar-textMuted">
                                            {formatTime(entry.visitedAt)}
                                        </span>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteHistoryEntry(entry.id);
                                            }}
                                            className="p-0.5 rounded hover:bg-dahar-border text-dahar-textMuted hover:text-dahar-danger opacity-0 group-hover:opacity-100 transition-all"
                                            title="Remove from history"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
