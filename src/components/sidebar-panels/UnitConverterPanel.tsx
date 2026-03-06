// ============================================
// DaharBrowser - Unit Converter Panel
// Engineering-focused unit conversion tool
// ============================================

import { useState, useEffect, useCallback } from 'react';
import {
  ArrowRightLeft,
  RotateCcw,
  Copy,
  Check,
  Calculator,
  History,
  ChevronDown,
  Trash2
} from 'lucide-react';
import {
  convertEngineeringUnits,
  getEngineeringUnits,
  getUnitCategories
} from '@/lib/tauri-api';
import type { UnitCategory, UnitConversion } from '@/types';

interface ConversionHistory {
  id: string;
  from: string;
  to: string;
  result: number;
  timestamp: Date;
}

export function UnitConverterPanel() {
  const [categories, setCategories] = useState<UnitCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('force');
  const [units, setUnits] = useState<string[]>([]);
  const [fromUnit, setFromUnit] = useState('');
  const [toUnit, setToUnit] = useState('');
  const [inputValue, setInputValue] = useState('1');
  const [result, setResult] = useState<UnitConversion | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<ConversionHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load categories on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const cats = await getUnitCategories();
        if (cats && cats.length > 0) {
          setCategories(cats);
          return;
        }
      } catch (error) {
        console.warn('Backend not available, using fallback categories');
      }

      // Fallback for npm run dev
      setCategories([
        { id: 'force', name: 'Force', description: 'Force units (N, kN, etc.)' },
        { id: 'pressure', name: 'Pressure', description: 'Pressure units (Pa, MPa, etc.)' },
        { id: 'length', name: 'Length', description: 'Length units (m, mm, etc.)' },
        { id: 'area', name: 'Area', description: 'Area units (m², etc.)' },
        { id: 'volume', name: 'Volume', description: 'Volume units (m³, etc.)' },
      ]);
    };
    loadCategories();
  }, []);

  // Load units when category changes
  useEffect(() => {
    const loadUnits = async () => {
      try {
        const unitList = await getEngineeringUnits(selectedCategory);
        if (unitList && unitList.length > 0) {
          setUnits(unitList);
          if (unitList.length >= 2) {
            setFromUnit(unitList[0]);
            setToUnit(unitList[1]);
          }
          return;
        }
      } catch (error) {
        // Fall back to mock units
      }

      // Fallback units for npm run dev
      const mockUnits: Record<string, string[]> = {
        'force': ['N', 'kN', 'MN', 'kgf', 'lbf'],
        'pressure': ['Pa', 'kPa', 'MPa', 'bar', 'psi'],
        'length': ['m', 'cm', 'mm', 'km', 'in', 'ft'],
        'area': ['m²', 'cm²', 'mm²', 'ha', 'ft²'],
        'volume': ['m³', 'L', 'mL', 'gal'],
      };

      const unitList = mockUnits[selectedCategory] || ['m'];
      setUnits(unitList);
      if (unitList.length >= 2) {
        setFromUnit(unitList[0]);
        setToUnit(unitList[1]);
      }
    };
    loadUnits();
  }, [selectedCategory]);

  // Perform conversion
  const handleConvert = useCallback(async () => {
    const value = parseFloat(inputValue);
    if (isNaN(value) || !fromUnit || !toUnit) return;

    try {
      let conversion: UnitConversion;

      try {
        // Try backend first
        conversion = await convertEngineeringUnits(
          value,
          fromUnit,
          toUnit,
          selectedCategory
        );
      } catch {
        // Fallback calculation for npm run dev
        // This is a very simplified mock conversion just to show UI works
        let result = value;
        if (fromUnit === 'kN' && toUnit === 'N') result = value * 1000;
        else if (fromUnit === 'N' && toUnit === 'kN') result = value / 1000;
        else if (fromUnit === 'MPa' && toUnit === 'kPa') result = value * 1000;
        else if (fromUnit === 'm' && toUnit === 'mm') result = value * 1000;
        else if (fromUnit !== toUnit) result = value * 1.5; // Dummy factor for other combos

        conversion = {
          from_value: value,
          from_unit: fromUnit,
          to_unit: toUnit,
          result: result,
          formula: `${value} ${fromUnit} → ${result} ${toUnit} (Mock Fallback)`
        };
      }

      setResult(conversion);

      // Add to history
      const newHistory: ConversionHistory = {
        id: Date.now().toString(),
        from: `${value} ${fromUnit}`,
        to: `${conversion.result.toFixed(6)} ${toUnit}`,
        result: conversion.result,
        timestamp: new Date(),
      };
      setHistory(prev => [newHistory, ...prev].slice(0, 10));
    } catch (error) {
      console.error('Conversion failed:', error);
    }
  }, [inputValue, fromUnit, toUnit, selectedCategory]);

  // Auto-convert when inputs change
  useEffect(() => {
    handleConvert();
  }, [handleConvert]);

  // Swap units
  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  // Copy result
  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.result.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Reset
  const handleReset = () => {
    setInputValue('1');
    setResult(null);
    setHistory([]);
  };

  // Quick value buttons
  const quickValues = ['0.1', '0.5', '1', '10', '100', '1000'];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-dahar-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-dahar-accent" />
            <span className="font-medium text-sm">Engineering Converter</span>
          </div>
          <button
            onClick={handleReset}
            className="btn-icon"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Converter Form */}
      <div className="p-3 space-y-4">
        {/* Category Selection */}
        <div>
          <label className="text-xs text-dahar-textMuted mb-1.5 block">Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-dahar-textMuted mt-1">
            {categories.find(c => c.id === selectedCategory)?.description}
          </p>
        </div>

        {/* Input Value */}
        <div>
          <label className="text-xs text-dahar-textMuted mb-1.5 block">Value</label>
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="input mono-font text-lg"
            placeholder="Enter value..."
          />
          {/* Quick Values */}
          <div className="flex flex-wrap gap-1 mt-2">
            {quickValues.map((val) => (
              <button
                key={val}
                onClick={() => setInputValue(val)}
                className="px-2 py-1 text-xs bg-dahar-surfaceHover hover:bg-dahar-border rounded text-dahar-textMuted hover:text-dahar-text transition-colors"
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {/* Unit Selection */}
        <div className="grid grid-cols-[1fr,auto,1fr] gap-2 items-end">
          {/* From Unit */}
          <div>
            <label className="text-xs text-dahar-textMuted mb-1.5 block">From</label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="input"
            >
              {units.map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <button
            onClick={handleSwap}
            className="w-10 h-10 flex items-center justify-center rounded bg-dahar-surfaceHover hover:bg-dahar-border text-dahar-textMuted hover:text-dahar-text transition-colors"
            title="Swap units"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          {/* To Unit */}
          <div>
            <label className="text-xs text-dahar-textMuted mb-1.5 block">To</label>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="input"
            >
              {units.map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Result */}
        {result && (
          <div className="p-4 bg-dahar-accent/10 border border-dahar-accent/30 rounded">
            <div className="text-xs text-dahar-textMuted mb-1">Result</div>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-semibold text-dahar-accent mono-font">
                {Number(result.result.toFixed(3)).toLocaleString(undefined, {
                  maximumFractionDigits: 6,
                  notation: result.result > 1000000 || result.result < 0.0001 ? 'scientific' : 'standard'
                })}
              </div>
              <button
                onClick={handleCopy}
                className="btn-icon"
                title="Copy result"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-dahar-accent" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <div className="text-sm text-dahar-textMuted mt-1">
              {toUnit}
            </div>
            {result.formula && (
              <div className="text-xs text-dahar-textMuted mt-2 pt-2 border-t border-dahar-accent/20">
                {result.formula}
              </div>
            )}
          </div>
        )}
      </div>

      {/* History Section */}
      <div className="flex-1 border-t border-dahar-border">
        <div
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex items-center justify-between p-3 hover:bg-dahar-surfaceHover transition-colors cursor-pointer"
          role="button"
          tabIndex={0}
        >
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-dahar-textMuted" />
            <span className="text-sm">History</span>
            {history.length > 0 && (
              <span className="badge badge-muted">{history.length}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setHistory([]);
                }}
                className="p-1 rounded hover:bg-dahar-border text-dahar-textMuted hover:text-dahar-danger transition-colors"
                title="Clear history"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <ChevronDown className={`w-4 h-4 text-dahar-textMuted transition-transform ${showHistory ? 'rotate-180' : ''}`} />
          </div>
        </div>

        {showHistory && (
          <div className="max-h-48 overflow-auto">
            {history.length === 0 ? (
              <div className="p-4 text-center text-sm text-dahar-textMuted">
                No conversion history
              </div>
            ) : (
              <div className="divide-y divide-dahar-border">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 hover:bg-dahar-surfaceHover transition-colors"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-dahar-textMuted">{item.from}</span>
                      <ArrowRightLeft className="w-3 h-3 text-dahar-textMuted" />
                      <span className="text-dahar-accent mono-font">{item.to}</span>
                    </div>
                    <div className="text-xs text-dahar-textMuted mt-1">
                      {item.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Common Conversions Reference */}
      <div className="p-3 border-t border-dahar-border bg-dahar-bg/50">
        <div className="text-xs font-medium text-dahar-textMuted mb-2">Quick Reference</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex justify-between">
            <span className="text-dahar-textMuted">1 kN</span>
            <span className="text-dahar-text mono-font">= 101.97 kgf</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dahar-textMuted">1 MPa</span>
            <span className="text-dahar-text mono-font">= 10.197 kg/cm²</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dahar-textMuted">1 kN/m³</span>
            <span className="text-dahar-text mono-font">= 101.97 kg/m³</span>
          </div>
          <div className="flex justify-between">
            <span className="text-dahar-textMuted">1 m</span>
            <span className="text-dahar-text mono-font">= 3.281 ft</span>
          </div>
        </div>
      </div>
    </div>
  );
}
