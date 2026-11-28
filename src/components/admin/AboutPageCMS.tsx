import React, { useState, useEffect } from 'react';
import {
  Film,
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
  RefreshCw,
  Layers,
  Type,
  Video,
} from 'lucide-react';
import { CMSAboutPage, CMSAboutReel } from '../../types/cms';
import {
  fetchPublishedAboutPage,
  saveAboutPage,
  resetAboutPageToDefaults,
} from '../../lib/cms/cmsService';
import { INITIAL_ABOUT_PAGE } from '../../lib/cms/seedData';
import { pushAboutPageUndoAction } from '../../lib/cms/cmsHistory';
import { SimpleReelModal } from './SimpleReelModal';

// Helper for stage positioning badges in the 3D arc
const getAboutReelPosition = (index: number) => {
  switch (index) {
    case 0:
      return {
        label: 'FAR LEFT (WING 01)',
        color: 'text-amber-300 bg-amber-400/15 border-amber-400/35',
        badge: '⏪ WING L1',
      };
    case 1:
      return {
        label: 'LEFT INNER (WING 02)',
        color: 'text-sky-300 bg-sky-400/15 border-sky-400/35',
        badge: '👈 WING L2',
      };
    case 2:
      return {
        label: 'CENTER FOCUS (STAGE 03)',
        color: 'text-[#008CFF] bg-[#008CFF]/25 border-[#008CFF]/60 shadow-[0_0_12px_rgba(0,140,255,0.4)]',
        badge: '🎯 CENTER FOCUS',
      };
    case 3:
      return {
        label: 'RIGHT INNER (WING 04)',
        color: 'text-teal-300 bg-teal-400/15 border-teal-400/35',
        badge: '👉 WING R1',
      };
    case 4:
      return {
        label: 'RIGHT OUTER (WING 05)',
        color: 'text-purple-300 bg-purple-400/15 border-purple-400/35',
        badge: '⏩ WING R2',
      };
    case 5:
      return {
        label: 'FAR RIGHT (WING 06)',
        color: 'text-pink-300 bg-pink-400/15 border-pink-400/35',
        badge: '🎬 WING R3',
      };
    default:
      return {
        label: `AMBIENT SLOT #${index + 1}`,
        color: 'text-white/70 bg-white/10 border-white/20',
        badge: `SLOT #${index + 1}`,
      };
  }
};

export const AboutPageCMS: React.FC = () => {
  const [aboutData, setAboutData] = useState<CMSAboutPage>(INITIAL_ABOUT_PAGE);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Modal State for replacing / adding reels
  const [replacingReel, setReplacingReel] = useState<{ reel: CMSAboutReel; index: number } | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // Load from Firebase / local cache
  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setIsLoading(true);
        const data = await fetchPublishedAboutPage();
        if (isMounted) {
          setAboutData(data);
          setIsLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || 'Failed to load About page configuration.');
          setIsLoading(false);
        }
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  // Climax text change
  const handleClimaxChange = (field: 'climaxTitle' | 'climaxHighlight', value: string) => {
    setAboutData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleWordChange = (idx: number, value: string) => {
    setAboutData((prev) => {
      const words = [...(prev.climaxWords || ['CREATE', 'SHOOT', 'GROW'])];
      words[idx] = value.toUpperCase();
      return {
        ...prev,
        climaxWords: words,
      };
    });
  };

  // Reel actions: toggle visible
  const handleToggleVisible = (index: number) => {
    setAboutData((prev) => {
      const updated = [...prev.reels];
      updated[index] = {
        ...updated[index],
        visible: updated[index].visible === false ? true : false,
      };
      return {
        ...prev,
        reels: updated,
      };
    });
  };

  // Reel actions: move up or down
  const handleMoveReel = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= aboutData.reels.length) return;

    setAboutData((prev) => {
      const updated = [...prev.reels];
      const temp = updated[index];
      updated[index] = updated[target];
      updated[target] = temp;
      return {
        ...prev,
        reels: updated.map((r, idx) => ({ ...r, order: idx })),
      };
    });
  };

  // Reel actions: delete reel
  const handleDeleteReel = (index: number) => {
    const reel = aboutData.reels[index];
    if (!window.confirm(`Delete reel "${reel.label || 'Reel #' + (index + 1)}"?`)) return;

    setAboutData((prev) => {
      const updated = prev.reels.filter((_, i) => i !== index);
      return {
        ...prev,
        reels: updated.map((r, idx) => ({ ...r, order: idx })),
      };
    });
  };

  // Save replaced reel from modal
  const handleSaveReplacedReel = (data: {
    src: string;
    title: string;
    client: string;
    poster: string;
  }) => {
    if (!replacingReel) return;
    const index = replacingReel.index;

    setAboutData((prev) => {
      const updated = [...prev.reels];
      updated[index] = {
        ...updated[index],
        video: data.src,
        poster: data.poster,
        label: data.title || updated[index].label,
        title: data.title,
        description: data.client,
        updatedAt: Date.now(),
      };
      return {
        ...prev,
        reels: updated,
      };
    });
    setReplacingReel(null);
  };

  // Add new reel from modal
  const handleSaveNewReel = (data: {
    src: string;
    title: string;
    client: string;
    poster: string;
  }) => {
    const newReel: CMSAboutReel = {
      id: `about-reel-${Date.now()}`,
      video: data.src,
      poster: data.poster,
      label: data.title || `ABOUT REEL 0${aboutData.reels.length + 1}`,
      title: data.title,
      description: data.client,
      order: aboutData.reels.length,
      visible: true,
      updatedAt: Date.now(),
    };

    setAboutData((prev) => ({
      ...prev,
      reels: [...prev.reels, newReel],
    }));
    setIsAddModalOpen(false);
  };

  // Save & publish
  const handleSave = async () => {
    try {
      setIsSaving(true);
      setError(null);
      setSaveSuccess(false);

      pushAboutPageUndoAction('Updated About Page Reels & Stage', aboutData);
      await saveAboutPage(aboutData);

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to publish About page changes.');
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to defaults
  const handleResetDefaults = async () => {
    if (!window.confirm('Reset About Page 3D reels to default BrandShoots showcase archive?')) {
      return;
    }
    try {
      setIsSaving(true);
      setError(null);
      pushAboutPageUndoAction('Reset About Page to Defaults', aboutData);
      const defaults = await resetAboutPageToDefaults();
      setAboutData(defaults);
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
          Loading About page configuration...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#070B12] border border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#008CFF]/15 border border-[#008CFF]/30 flex items-center justify-center text-[#008CFF] shrink-0">
            <Film className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-display font-black uppercase text-white tracking-wide">
                About Page CMS
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#008CFF]/20 border border-[#008CFF]/40 text-[#008CFF] font-mono text-[10px] font-bold">
                6 3D CORE REELS
              </span>
            </div>
            <p className="text-xs font-mono text-white/50 mt-0.5">
              Edit the 6 floating showcase reels and manifesto tagline rendered in the About Page 3D chapter.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white font-mono text-xs font-semibold transition-all cursor-pointer disabled:opacity-40"
            title="Reset to initial 6 BrandShoots reels"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-mono text-xs font-bold transition-all cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-4 h-4 text-[#008CFF]" />
            <span>Add Reel Slot</span>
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
            <span>{isSaving ? 'Publishing...' : 'Publish About Page'}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-sm flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>About Page 3D reels &amp; manifesto successfully published to live site!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 font-mono text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. 3D Stage Order Guide Banner */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-[#008CFF]/10 via-[#0A0D14] to-purple-500/10 p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#008CFF]/20 border border-[#008CFF]/40 flex items-center justify-center text-[#008CFF] shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-white tracking-wide flex items-center gap-2">
                <span>About Page 3D Stage Arc Order</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#008CFF]/25 text-[#008CFF] border border-[#008CFF]/40">
                  {aboutData.reels.length} SLOTS
                </span>
              </h4>
              <p className="text-xs text-white/60 font-sans mt-0.5">
                Arranged from Left Wing to Right Wing. Slot #3 is the center front highlight reel.
              </p>
            </div>
          </div>

          {/* Key */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <div className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/35 text-amber-300 font-semibold">
              #1 Outer Left
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-sky-400/15 border border-sky-400/35 text-sky-300 font-semibold">
              #2 Inner Left
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-[#008CFF]/25 border border-[#008CFF]/60 text-white font-black shadow-[0_0_12px_rgba(0,140,255,0.4)]">
              🎯 #3 Center Highlight
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-teal-400/15 border border-teal-400/35 text-teal-300 font-semibold">
              #4 Inner Right
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-purple-400/15 border border-purple-400/35 text-purple-300 font-semibold">
              #5 Outer Right
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-pink-400/15 border border-pink-400/35 text-pink-300 font-semibold">
              #6 Far Right
            </div>
          </div>
        </div>
      </div>

      {/* 3. Grid of the 6 3D Reels */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-[#008CFF]" />
            <h3 className="font-sans font-bold text-sm uppercase text-white tracking-wide">
              3D Showcase Reels ({aboutData.reels.length})
            </h3>
          </div>
          <span className="text-xs font-mono text-white/40">
            Hover to play video • Click Replace to swap media
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5">
          {aboutData.reels.map((reel, index) => {
            const isHidden = reel.visible === false;
            const pos = getAboutReelPosition(index);

            return (
              <div
                key={reel.id || index}
                className={`group relative rounded-2xl overflow-hidden bg-[#0A0D14] border flex flex-col transition-all ${
                  isHidden
                    ? 'border-white/5 opacity-60'
                    : 'border-white/15 hover:border-white/35 hover:shadow-[0_16px_40px_rgba(0,0,0,0.9)]'
                }`}
              >
                {/* 9:16 Video / Poster Container */}
                <div className="relative w-full aspect-[9/16] bg-black overflow-hidden">
                  <video
                    src={reel.video}
                    poster={reel.poster}
                    muted
                    playsInline
                    loop
                    onMouseEnter={(e) => {
                      const promise = e.currentTarget.play();
                      if (promise !== undefined) {
                        promise.catch(() => {});
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                    className="w-full h-full object-cover"
                  />

                  {/* Top Left: Slot number & Arc position badge */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
                    <div className="px-2 py-0.5 rounded-md bg-black/90 backdrop-blur-md border border-white/30 text-white font-mono font-black text-xs shadow-md">
                      #{index + 1}
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold tracking-wider uppercase border ${pos.color}`}>
                      {pos.badge}
                    </span>
                  </div>

                  {/* Top Right: Controls */}
                  <div className="absolute top-2 right-2 grid grid-cols-2 gap-1 z-10">
                    <button
                      type="button"
                      onClick={() => handleMoveReel(index, -1)}
                      disabled={index === 0}
                      className="w-7 h-7 rounded-lg bg-black/90 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all cursor-pointer shadow disabled:opacity-30"
                      title="Move left in 3D arc"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveReel(index, 1)}
                      disabled={index === aboutData.reels.length - 1}
                      className="w-7 h-7 rounded-lg bg-black/90 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all cursor-pointer shadow disabled:opacity-30"
                      title="Move right in 3D arc"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVisible(index)}
                      className="w-7 h-7 rounded-lg bg-black/90 hover:bg-[#008CFF] text-white flex items-center justify-center transition-all cursor-pointer shadow"
                      title={isHidden ? 'Show reel' : 'Hide reel'}
                    >
                      {isHidden ? <EyeOff className="w-3 h-3 text-amber-300" /> : <Eye className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplacingReel({ reel, index })}
                      className="w-7 h-7 rounded-lg bg-black/90 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all cursor-pointer shadow"
                      title="Replace video & poster"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReel(index)}
                      className="col-span-2 w-full h-7 rounded-lg bg-black/90 hover:bg-red-600 text-white flex items-center justify-center transition-all cursor-pointer shadow"
                      title="Delete reel"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  {isHidden && (
                    <div className="absolute inset-x-0 bottom-0 bg-black/85 px-2 py-1 text-center text-[9px] font-mono font-bold uppercase tracking-wider text-amber-300">
                      Hidden
                    </div>
                  )}
                </div>

                {/* Card Bottom: Label Input */}
                <div className="p-3 bg-black/85 border-t border-white/10 flex flex-col gap-2 flex-1 justify-between">
                  <div>
                    <label className="block text-[10px] font-mono text-white/50 uppercase mb-1">
                      Label
                    </label>
                    <input
                      type="text"
                      value={reel.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAboutData((prev) => {
                          const updated = [...prev.reels];
                          updated[index] = { ...updated[index], label: val };
                          return { ...prev, reels: updated };
                        });
                      }}
                      placeholder="STUDIO ARCHIVE 01"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white font-mono text-xs focus:border-[#008CFF] focus:outline-none"
                    />
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/40">
                    <span className="font-bold text-white/70">SLOT #{index + 1}</span>
                    <span className="truncate max-w-[80px]">{pos.badge}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Climax Creed & Manifesto Tagline */}
      <div className="rounded-3xl border border-white/10 bg-[#070B12] p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
          <Type className="w-4 h-4 text-[#008CFF]" />
          <h3 className="font-sans font-bold text-sm uppercase text-white tracking-wide">
            Chapter 04 Climax Creed &amp; Pillars
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-white/60 uppercase mb-1.5">
              Climax Title Prefix
            </label>
            <input
              type="text"
              value={aboutData.climaxTitle}
              onChange={(e) => handleClimaxChange('climaxTitle', e.target.value)}
              placeholder="WE CREATE STORIES THAT"
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-sans text-sm focus:border-[#008CFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#008CFF] uppercase mb-1.5 flex items-center gap-1">
              <span>Highlighted Climax (Blue)</span>
              <span className="w-2 h-2 rounded-full bg-[#008CFF]" />
            </label>
            <input
              type="text"
              value={aboutData.climaxHighlight}
              onChange={(e) => handleClimaxChange('climaxHighlight', e.target.value)}
              placeholder="MOVE PEOPLE."
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-[#008CFF]/40 text-[#008CFF] font-sans font-bold text-sm focus:border-[#008CFF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-white/60 uppercase mb-2">
            3 Brand Pillars (Shown below creed)
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <input
                key={i}
                type="text"
                value={(aboutData.climaxWords || ['CREATE', 'SHOOT', 'GROW'])[i] || ''}
                onChange={(e) => handleWordChange(i, e.target.value)}
                placeholder={i === 0 ? 'CREATE' : i === 1 ? 'SHOOT' : 'GROW'}
                className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-mono font-bold text-xs uppercase tracking-wider focus:border-[#008CFF] focus:outline-none text-center"
              />
            ))}
          </div>
        </div>
      </div>

      {/* 5. Replace Reel Simple Modal */}
      {replacingReel && (
        <SimpleReelModal
          isOpen={true}
          mode="replace"
          slotNumber={replacingReel.index + 1}
          initialData={{
            src: replacingReel.reel.video,
            title: replacingReel.reel.label,
            client: replacingReel.reel.description || 'BrandShoots Showcase',
            poster: replacingReel.reel.poster,
          }}
          onClose={() => setReplacingReel(null)}
          onSave={handleSaveReplacedReel}
        />
      )}

      {/* 6. Add Reel Simple Modal */}
      {isAddModalOpen && (
        <SimpleReelModal
          isOpen={true}
          mode="add"
          slotNumber={aboutData.reels.length + 1}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSaveNewReel}
        />
      )}
    </div>
  );
};

export default AboutPageCMS;
