// ============================================
// DaharBrowser - TerraID Panel
// Indonesian Geotechnical Database Integration
// ============================================

import { useState, useEffect } from 'react';
import {
  Search,
  Database,
  MapPin,
  FileText,
  ExternalLink,
  Loader2,
  Filter,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { queryTerraID, getTerraIDCategories } from '@/lib/tauri-api';
import type { TerraIDRecord, TerraIDCategory } from '@/types';

export function TerraIDPanel() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [results, setResults] = useState<TerraIDRecord[]>([]);
  const [categories, setCategories] = useState<TerraIDCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Load categories on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const cats = await getTerraIDCategories();
        setCategories(cats);
      } catch (error) {
        console.error('Failed to load TerraID categories:', error);
      }
    };
    loadCategories();
  }, []);

  // Search handler
  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      const records = await queryTerraID(
        query,
        selectedCategory || undefined,
        selectedRegion || undefined
      );
      setResults(records);
    } catch (error) {
      console.error('TerraID search failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const regions = [
    'DKI Jakarta',
    'Jawa Barat',
    'Jawa Tengah',
    'Jawa Timur',
    'Banten',
    'Yogyakarta',
    'Sumatera',
    'Kalimantan',
    'Sulawesi',
    'Papua',
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Search Section */}
      <div className="p-3 border-b border-dahar-border space-y-3">
        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="    Search TerraID database..."
            className="input pl-12 relative"
          />

          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dahar-textMuted ${query ? 'opacity-0' : 'opacity-100'}`} />
          <button
            onClick={handleSearch}
            disabled={isLoading || !query.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-dahar-surfaceHover disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-dahar-accent" />
            ) : (
              <ChevronRight className="w-4 h-4 text-dahar-textMuted" />
            )}
          </button>
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-xs text-dahar-textMuted hover:text-dahar-text transition-colors"
        >
          <Filter className="w-3.5 h-3.5" />
          <span>Filters</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>

        {/* Filters */}
        {showFilters && (
          <div className="space-y-2 animate-fade-in">
            {/* Category Filter */}
            <div>
              <label className="text-xs text-dahar-textMuted mb-1 block">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input text-sm"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Region Filter */}
            <div>
              <label className="text-xs text-dahar-textMuted mb-1 block">Region</label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="input text-sm"
              >
                <option value="">All Regions</option>
                {regions.map((region) => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results Section */}
      <div className="flex-1 overflow-auto p-3">
        {results.length === 0 && !isLoading && (
          <div className="text-center py-8">
            <Database className="w-12 h-12 text-dahar-textMuted mx-auto mb-3 opacity-50" />
            <p className="text-sm text-dahar-textMuted">
              Search the TerraID database for geotechnical data
            </p>
            <p className="text-xs text-dahar-textMuted mt-1">
              Includes soil data, borehole records, and foundation parameters
            </p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs text-dahar-textMuted mb-2">
              {results.length} result{results.length !== 1 ? 's' : ''} found
            </div>

            {results.map((record) => (
              <div
                key={record.id}
                className="border border-dahar-border rounded overflow-hidden"
              >
                {/* Record Header */}
                <button
                  onClick={() => setExpandedRecord(
                    expandedRecord === record.id ? null : record.id
                  )}
                  className="w-full flex items-center gap-2 p-2 hover:bg-dahar-surfaceHover transition-colors text-left"
                >
                  {expandedRecord === record.id ? (
                    <ChevronDown className="w-4 h-4 text-dahar-textMuted" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-dahar-textMuted" />
                  )}
                  <Database className="w-4 h-4 text-dahar-accent" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{record.name}</div>
                    <div className="text-xs text-dahar-textMuted flex items-center gap-2">
                      <span className="badge badge-accent">{record.category}</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {record.region}
                      </span>
                    </div>
                  </div>
                </button>

                {/* Expanded Content */}
                {expandedRecord === record.id && (
                  <div className="p-3 border-t border-dahar-border bg-dahar-bg/50 animate-fade-in">
                    <div className="space-y-2">
                      {/* Record Data */}
                      {Object.entries(record.data).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between text-sm">
                          <span className="text-dahar-textMuted capitalize">
                            {key.replace(/_/g, ' ')}
                          </span>
                          <span className="text-dahar-text mono-font">
                            {String(value)}
                          </span>
                        </div>
                      ))}

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2 border-t border-dahar-border">
                        <button className="btn btn-secondary flex-1 text-xs">
                          <FileText className="w-3.5 h-3.5" />
                          View Details
                        </button>
                        <button className="btn btn-secondary flex-1 text-xs">
                          <ExternalLink className="w-3.5 h-3.5" />
                          Export
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-dahar-border">
        <div className="flex items-center justify-between text-xs text-dahar-textMuted">
          <span className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-dahar-accent animate-pulse" />
            TerraID Connected
          </span>
          <span>v2.1.0</span>
        </div>
      </div>
    </div>
  );
}
