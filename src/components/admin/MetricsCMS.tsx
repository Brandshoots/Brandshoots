import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Type,
  TrendingUp,
} from 'lucide-react';
import { CMSMetricItem, CMSMetricsSection } from '../../types/cms';
import {
  fetchPublishedMetrics,
  saveMetrics,
  resetMetricsToDefaults,
} from '../../lib/cms/cmsService';
import { INITIAL_METRICS } from '../../lib/cms/seedData';
import { pushMetricsUndoAction } from '../../lib/cms/cmsHistory';

export const MetricsCMS: React.FC = () => {
  const [metricsData, setMetricsData] = useState<CMSMetricsSection>(INITIAL_METRICS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // New metric inline / modal state
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newMetric, setNewMetric] = useState<{
    value: number;
    suffix: string;
    label: string;
    sublabel: string;
  }>({
    value: 10,
    suffix: '+',
    label: '',
    sublabel: '',
  });

  // Load metrics from Firebase / local storage
  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setIsLoading(true);
        const data = await fetchPublishedMetrics();
        if (isMounted) {
          setMetricsData(data);
          setIsLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Failed to load metrics from server.');
          setIsLoading(false);
        }
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  // Update Section Header fields
  const handleHeaderChange = (field: keyof Omit<CMSMetricsSection, 'items' | 'updatedAt'>, value: string) => {
    setMetricsData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Update individual metric item
  const handleItemChange = (index: number, field: keyof CMSMetricItem, value: any) => {
    setMetricsData((prev) => {
      const updatedItems = [...prev.items];
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value,
      };
      return {
        ...prev,
        items: updatedItems,
      };
    });
  };

  // Toggle item visibility
  const handleToggleVisible = (index: number) => {
    setMetricsData((prev) => {
      const updatedItems = [...prev.items];
      const current = updatedItems[index];
      updatedItems[index] = {
        ...current,
        visible: current.visible === false ? true : false,
      };
      return {
        ...prev,
        items: updatedItems,
      };
    });
  };

  // Move metric up or down
  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= metricsData.items.length) return;

    setMetricsData((prev) => {
      const updatedItems = [...prev.items];
      const temp = updatedItems[index];
      updatedItems[index] = updatedItems[target];
      updatedItems[target] = temp;
      return {
        ...prev,
        items: updatedItems.map((item, idx) => ({ ...item, order: idx })),
      };
    });
  };

  // Delete metric
  const handleDelete = (index: number) => {
    const item = metricsData.items[index];
    if (!window.confirm(`Delete metric "${item.label || 'Metric #' + (index + 1)}"?`)) return;

    setMetricsData((prev) => {
      const updatedItems = prev.items.filter((_, i) => i !== index);
      return {
        ...prev,
        items: updatedItems.map((it, idx) => ({ ...it, order: idx })),
      };
    });
  };

  // Add new metric
  const handleAddMetric = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMetric.label.trim()) {
      alert('Please provide a metric label (e.g. "CLIENT REVIEWS").');
      return;
    }

    const item: CMSMetricItem = {
      id: `metric_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      value: Number(newMetric.value) || 0,
      suffix: newMetric.suffix.trim() || '+',
      label: newMetric.label.trim(),
      sublabel: newMetric.sublabel.trim() || 'Key Growth Factor',
      order: metricsData.items.length,
      visible: true,
      updatedAt: Date.now(),
    };

    setMetricsData((prev) => ({
      ...prev,
      items: [...prev.items, item],
    }));

    setNewMetric({
      value: 10,
      suffix: '+',
      label: '',
      sublabel: '',
    });
    setShowAddForm(false);
  };

  // Save & Publish to Firebase RTDB
  const handleSave = async () => {
    try {
      setIsSaving(true);
      setError(null);
      setSaveSuccess(false);

      // Push undo action before saving
      pushMetricsUndoAction('Updated Metrics Section', metricsData);

      await saveMetrics(metricsData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to publish metrics changes.');
    } finally {
      setIsSaving(false);
    }
  };

  // Restore defaults
  const handleResetDefaults = async () => {
    if (!window.confirm('Reset all metrics (Data & Scale) to default BrandShoots values?')) {
      return;
    }
    try {
      setIsSaving(true);
      setError(null);
      pushMetricsUndoAction('Reset Metrics to Defaults', metricsData);
      const defaults = await resetMetricsToDefaults();
      setMetricsData(defaults);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to restore defaults.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-3xl border border-white/10 bg-[#070B12]/80">
        <div className="flex items-center gap-3 text-sm text-white/60 font-mono">
          <div className="w-5 h-5 border-2 border-[#008CFF] border-t-transparent rounded-full animate-spin" />
          Loading metrics configuration...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Header Banner & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#070B12] border border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#008CFF]/15 border border-[#008CFF]/30 flex items-center justify-center text-[#008CFF] shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-display font-black uppercase text-white tracking-wide">
                Homepage Metrics CMS
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#008CFF]/20 border border-[#008CFF]/40 text-[#008CFF] font-mono text-[10px] font-bold">
                DATA & SCALE
              </span>
            </div>
            <p className="text-xs font-mono text-white/50 mt-0.5">
              Live headline, counters, animated suffixes, and labels on the homepage proven track record.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white font-mono text-xs font-semibold transition-all cursor-pointer disabled:opacity-40"
            title="Reset metrics to initial values"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-mono text-xs font-bold transition-all cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-4 h-4 text-[#008CFF]" />
            <span>Add Metric</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#008CFF] hover:bg-[#0070cc] text-white font-sans font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(0,140,255,0.4)] cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSaving ? 'Publishing...' : 'Publish Metrics'}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-sm flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Homepage metrics successfully published to live site!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 font-mono text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Live Homepage Preview */}
      <div className="rounded-3xl border border-white/10 bg-[#08090C] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#008CFF]" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white/70">
              Live Homepage Preview
            </h3>
          </div>
          <span className="text-[10px] font-mono text-white/40 uppercase">
            Real-time visual reflection
          </span>
        </div>

        {/* Headline preview */}
        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-sans font-black uppercase leading-[0.95] tracking-[0.02em]">
            {metricsData.titlePrefix || 'DATA &'}{' '}
            <span className="text-[#008CFF]">{metricsData.titleHighlight || 'SCALE'}</span>{' '}
            {metricsData.titleSuffix || 'THAT MATTERS.'}
          </h2>
          <p className="font-sans font-light text-xs sm:text-sm text-white/75 leading-relaxed">
            {metricsData.description || 'From high-stakes commercial films to algorithmic viral retention systems, our productions translate directly into measurable audience growth and ROI.'}
          </p>
        </div>

        {/* Metrics Grid preview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
          {metricsData.items
            .filter((item) => item.visible !== false)
            .map((item, idx) => (
              <div key={item.id || idx} className="border-t border-white/25 pt-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl sm:text-5xl font-sans font-black text-white tabular-nums">
                    {item.value}
                  </span>
                  <span className="text-xl sm:text-2xl font-sans font-black text-[#008CFF]">
                    {item.suffix}
                  </span>
                </div>
                <h4 className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] font-semibold text-white/90">
                  {item.label}
                </h4>
                <p className="mt-1 font-sans font-light text-xs text-white/60">
                  {item.sublabel}
                </p>
              </div>
            ))}
        </div>
      </div>

      {/* 3. Section Headline & Description Editor */}
      <div className="rounded-3xl border border-white/10 bg-[#070B12] p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <Type className="w-4 h-4 text-[#008CFF]" />
          <h3 className="font-sans font-bold text-sm uppercase text-white tracking-wide">
            Section Headline &amp; Subtitle
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono text-white/60 uppercase mb-1.5">
              Title Prefix
            </label>
            <input
              type="text"
              value={metricsData.titlePrefix}
              onChange={(e) => handleHeaderChange('titlePrefix', e.target.value)}
              placeholder="DATA &"
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-sans text-sm focus:border-[#008CFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#008CFF] uppercase mb-1.5 flex items-center gap-1">
              <span>Highlighted Word (Blue)</span>
              <span className="w-2 h-2 rounded-full bg-[#008CFF]" />
            </label>
            <input
              type="text"
              value={metricsData.titleHighlight}
              onChange={(e) => handleHeaderChange('titleHighlight', e.target.value)}
              placeholder="SCALE"
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-[#008CFF]/40 text-[#008CFF] font-sans font-bold text-sm focus:border-[#008CFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-white/60 uppercase mb-1.5">
              Title Suffix
            </label>
            <input
              type="text"
              value={metricsData.titleSuffix}
              onChange={(e) => handleHeaderChange('titleSuffix', e.target.value)}
              placeholder="THAT MATTERS."
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-sans text-sm focus:border-[#008CFF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-white/60 uppercase mb-1.5">
            Subtitle / Description Paragraph
          </label>
          <textarea
            rows={2}
            value={metricsData.description}
            onChange={(e) => handleHeaderChange('description', e.target.value)}
            placeholder="From high-stakes commercial films to algorithmic viral retention systems..."
            className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-sans text-sm focus:border-[#008CFF] focus:outline-none"
          />
        </div>
      </div>

      {/* 4. Metric Items Cards Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#008CFF]" />
            <h3 className="font-sans font-bold text-sm uppercase text-white tracking-wide">
              Metric Counters &amp; Labels ({metricsData.items.length})
            </h3>
          </div>
          <span className="text-xs font-mono text-white/40">
            Reorder or edit each counter
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {metricsData.items.map((item, index) => {
            const isHidden = item.visible === false;

            return (
              <div
                key={item.id || index}
                className={`rounded-2xl border p-5 bg-[#070B12] flex flex-col justify-between gap-4 transition-all ${
                  isHidden
                    ? 'border-white/5 opacity-60 bg-black/40'
                    : 'border-white/15 hover:border-white/30'
                }`}
              >
                {/* Card Header: Slot badge + Controls */}
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-black border border-white/25 text-[#008CFF] font-mono font-black text-xs">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-mono font-bold uppercase text-white/80">
                      {item.label || 'UNTITLED METRIC'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMove(index, -1)}
                      disabled={index === 0}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center transition-all disabled:opacity-20 cursor-pointer"
                      title="Move metric left/up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(index, 1)}
                      disabled={index === metricsData.items.length - 1}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center transition-all disabled:opacity-20 cursor-pointer"
                      title="Move metric right/down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVisible(index)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                        isHidden
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-white/5 hover:bg-[#008CFF] text-white/80 hover:text-white'
                      }`}
                      title={isHidden ? 'Show on homepage' : 'Hide from homepage'}
                    >
                      {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(index)}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-red-600 text-white/70 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                      title="Delete metric"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Metric Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-mono text-white/50 uppercase mb-1">
                      Counter Value (Number)
                    </label>
                    <input
                      type="number"
                      value={item.value}
                      onChange={(e) => handleItemChange(index, 'value', Number(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono font-bold text-sm focus:border-[#008CFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-white/50 uppercase mb-1">
                      Suffix (e.g. L+, M+, K+, +)
                    </label>
                    <input
                      type="text"
                      value={item.suffix}
                      onChange={(e) => handleItemChange(index, 'suffix', e.target.value)}
                      placeholder="L+, M+, K+, +"
                      className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-[#008CFF] font-mono font-black text-sm focus:border-[#008CFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-white/50 uppercase mb-1">
                      Label / Heading
                    </label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => handleItemChange(index, 'label', e.target.value)}
                      placeholder="META ADS"
                      className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-sans text-sm focus:border-[#008CFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-white/50 uppercase mb-1">
                      Sublabel / Description
                    </label>
                    <input
                      type="text"
                      value={item.sublabel}
                      onChange={(e) => handleItemChange(index, 'sublabel', e.target.value)}
                      placeholder="Ad Spend & Scale"
                      className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-white/80 font-sans text-sm focus:border-[#008CFF] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Card Peek */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs font-mono text-white/40">
                  <div className="flex items-center gap-1.5">
                    <span className="text-white font-bold">{item.value}</span>
                    <span className="text-[#008CFF] font-bold">{item.suffix}</span>
                    <span className="text-white/60 font-semibold">• {item.label || 'UNTITLED'}</span>
                  </div>
                  {isHidden ? (
                    <span className="text-amber-400 font-semibold">Hidden</span>
                  ) : (
                    <span className="text-emerald-400 font-semibold">Visible</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Add New Metric Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl bg-[#090C12] border border-white/15 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#008CFF]/20 border border-[#008CFF]/40 flex items-center justify-center text-[#008CFF]">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-black text-lg uppercase text-white">
                    Add Metric Counter
                  </h3>
                  <p className="text-xs font-mono text-white/50">
                    Add a new data metric to the homepage track record
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddMetric} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-white/60 uppercase mb-1">
                    Value (Number) *
                  </label>
                  <input
                    type="number"
                    required
                    value={newMetric.value}
                    onChange={(e) => setNewMetric({ ...newMetric, value: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl bg-black border border-white/15 text-white font-mono text-sm focus:border-[#008CFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-white/60 uppercase mb-1">
                    Suffix (e.g. L+, M+, +) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newMetric.suffix}
                    onChange={(e) => setNewMetric({ ...newMetric, suffix: e.target.value })}
                    placeholder="L+, M+, K+, +"
                    className="w-full px-4 py-2.5 rounded-xl bg-black border border-white/15 text-[#008CFF] font-mono font-bold text-sm focus:border-[#008CFF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-white/60 uppercase mb-1">
                  Label (Heading) *
                </label>
                <input
                  type="text"
                  required
                  value={newMetric.label}
                  onChange={(e) => setNewMetric({ ...newMetric, label: e.target.value })}
                  placeholder="e.g. CLIENT RETENTION"
                  className="w-full px-4 py-2.5 rounded-xl bg-black border border-white/15 text-white font-sans text-sm focus:border-[#008CFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-white/60 uppercase mb-1">
                  Sublabel (Description)
                </label>
                <input
                  type="text"
                  value={newMetric.sublabel}
                  onChange={(e) => setNewMetric({ ...newMetric, sublabel: e.target.value })}
                  placeholder="e.g. High-Ticket Brand Trust"
                  className="w-full px-4 py-2.5 rounded-xl bg-black border border-white/15 text-white font-sans text-sm focus:border-[#008CFF] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#008CFF] hover:bg-[#0070cc] text-white font-mono text-xs font-bold uppercase tracking-wider shadow-lg"
                >
                  Add to List
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MetricsCMS;
