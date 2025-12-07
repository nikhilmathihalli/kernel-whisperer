import { useState, useEffect } from 'react';
import { RotateCcw, Divide, ChevronDown } from 'lucide-react';
import { kernelPresets } from '../lib/kernelPresets';
import { sessionLogger } from '../lib/sessionLogger';

export default function KernelEditor({ kernel, onKernelChange }) {
  const [localKernel, setLocalKernel] = useState(kernel || [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ]);
  const [selectedPreset, setSelectedPreset] = useState('');
  const [showPresetInfo, setShowPresetInfo] = useState(false);

  // Sync with parent kernel changes
  useEffect(() => {
    if (kernel) {
      setLocalKernel(kernel);
      // Check if current kernel matches a preset
      const matchingPreset = Object.entries(kernelPresets).find(([_, preset]) => {
        return JSON.stringify(preset.kernel) === JSON.stringify(kernel);
      });
      setSelectedPreset(matchingPreset ? matchingPreset[0] : '');
    }
  }, [kernel]);

  const handleCellChange = (row, col, value) => {
    const numValue = parseFloat(value) || 0;
    const newKernel = localKernel.map((r, rIdx) =>
      r.map((c, cIdx) => (rIdx === row && cIdx === col ? numValue : c))
    );
    setLocalKernel(newKernel);
    setSelectedPreset(''); // Clear preset selection when manually editing
    if (onKernelChange) {
      onKernelChange(newKernel);
    }
    // Log kernel change
    sessionLogger.logInteraction('kernel_change', { kernel: newKernel });
  };

  const handlePresetSelect = (presetKey) => {
    if (!presetKey) return;
    const preset = kernelPresets[presetKey];
    if (preset) {
      // Create a deep copy of the kernel to ensure React detects the change
      const kernelCopy = preset.kernel.map(row => [...row]);
      setLocalKernel(kernelCopy);
      setSelectedPreset(presetKey);
      if (onKernelChange) {
        onKernelChange(kernelCopy);
      }
      // Log preset selection
      sessionLogger.logInteraction('preset_selected', {
        presetName: preset.name,
        presetKey,
        kernel: kernelCopy,
      });
    }
  };

  const normalizeKernel = () => {
    const sum = localKernel.reduce(
      (acc, row) => acc + row.reduce((rowAcc, val) => rowAcc + val, 0),
      0
    );
    if (Math.abs(sum) < 0.0001) return; // Avoid division by zero
    
    const normalized = localKernel.map(row =>
      row.map(val => val / sum)
    );
    setLocalKernel(normalized);
    if (onKernelChange) {
      onKernelChange(normalized);
    }
  };

  const resetToIdentity = () => {
    const identity = [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ];
    setLocalKernel(identity);
    if (onKernelChange) {
      onKernelChange(identity);
    }
  };

  const sum = localKernel.reduce(
    (acc, row) => acc + row.reduce((rowAcc, val) => rowAcc + val, 0),
    0
  );

  const getEffectDescription = () => {
    const absSum = Math.abs(sum);
    if (absSum < 0.01) return "Edge Detection / Zero-sum filter";
    if (absSum < 0.5) return "Sharpening / High-pass filter";
    if (absSum > 0.9 && absSum < 1.1) return "Blur / Low-pass filter";
    if (sum > 1) return "Brightening / Enhancement";
    if (sum < 0) return "Darkening / Inversion";
    return "Custom filter";
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-lg p-2 border border-slate-700">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-5 h-5 text-purple-400">⚙️</div>
        <h2 className="text-xl font-semibold text-slate-100">The Engine</h2>
      </div>

      <div className="flex-1 flex flex-col gap-2">
        {/* Preset Dropdown */}
        <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
          <label className="block text-sm text-slate-400 mb-2">Common Filters:</label>
          <div className="relative">
            <select
              value={selectedPreset}
              onChange={(e) => handlePresetSelect(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none cursor-pointer"
            >
              <option value="">Select a filter...</option>
              {Object.entries(kernelPresets).map(([key, preset]) => (
                <option key={key} value={key}>
                  {preset.name} ({preset.category})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          {selectedPreset && kernelPresets[selectedPreset] && (
            <div className="mt-3 p-3 bg-slate-800 rounded border border-slate-700">
              <div className="text-xs text-purple-400 font-semibold mb-1">
                {kernelPresets[selectedPreset].category}
              </div>
              <div className="text-sm text-slate-300">
                {kernelPresets[selectedPreset].explanation}
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Use case: {kernelPresets[selectedPreset].useCase}
              </div>
            </div>
          )}
        </div>

        {/* 3x3 Kernel Grid */}
        <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
          <div className="text-sm text-slate-400 mb-2">Kernel Matrix (3×3):</div>
          <div className="grid grid-cols-3 gap-2">
            {localKernel.map((row, rowIdx) =>
              row.map((cell, colIdx) => (
                <input
                  key={`${rowIdx}-${colIdx}`}
                  type="number"
                  step="0.1"
                  value={cell}
                  onChange={(e) => handleCellChange(rowIdx, colIdx, e.target.value)}
                  className="w-full px-2 py-2 bg-slate-800 border border-slate-600 rounded text-center text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              ))
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-2">
          <button
            onClick={normalizeKernel}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors border border-slate-600"
          >
            <Divide className="w-4 h-4" />
            <span>Normalize</span>
          </button>
          <button
            onClick={resetToIdentity}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors border border-slate-600"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        {/* Kernel Info */}
        <div className="bg-slate-900 rounded-lg p-4 border border-slate-700 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Sum of weights:</span>
            <span className="text-slate-100 font-mono">{sum.toFixed(3)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Effect:</span>
            <span className="text-purple-400 font-semibold">{getEffectDescription()}</span>
          </div>
        </div>

      </div>
    </div>
  );
}

