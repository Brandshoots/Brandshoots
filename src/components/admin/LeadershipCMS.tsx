import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Save, UserCheck, AlertCircle } from 'lucide-react';
import { CMSLeadership } from '../../types/cms';
import { fetchPublishedLeadership, saveLeadership } from '../../lib/cms/cmsService';
import { INITIAL_LEADERSHIP } from '../../lib/cms/seedData';
import { CloudinaryUploader } from './CloudinaryUploader';

const LEGACY_FOUNDER_BIO =
  'Director, visual strategist, and commercial filmmaker dedicated to elevating Indian and global brands into cinematic legends.';

const DEFAULT_FOUNDER_BIO =
  'While building my own business, I realised that the same creativity, digital strategies, and branding could help other businesses grow too. That idea led to the birth of BrandShoots — built to help brands strengthen their digital presence and reach new heights.\n\nWe offer affordable digital marketing and high-impact visual production built for real brand growth — helping businesses scale their presence, reach the right audience, and turn attention into measurable revenue.';

export const LeadershipCMS: React.FC = () => {
  const [founderName, setFounderName] = useState(INITIAL_LEADERSHIP.founderName);
  const [founderRole, setFounderRole] = useState(INITIAL_LEADERSHIP.founderRole);
  const [founderBio, setFounderBio] = useState(DEFAULT_FOUNDER_BIO);
  const [founderImage, setFounderImage] = useState(INITIAL_LEADERSHIP.founderImage);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchPublishedLeadership()
      .then((data) => {
        if (!mounted) return;
        if (data) {
          setFounderName(data.founderName || INITIAL_LEADERSHIP.founderName);
          setFounderRole(data.founderRole || INITIAL_LEADERSHIP.founderRole);
          setFounderBio(
            data.founderBio && data.founderBio.trim() !== LEGACY_FOUNDER_BIO
              ? data.founderBio
              : DEFAULT_FOUNDER_BIO
          );
          setFounderImage(data.founderImage || INITIAL_LEADERSHIP.founderImage);
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const showToast = (msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    try {
      const payload: CMSLeadership = {
        founderName: founderName.trim() || INITIAL_LEADERSHIP.founderName,
        founderRole: founderRole.trim() || INITIAL_LEADERSHIP.founderRole,
        founderBio: founderBio.trim() || DEFAULT_FOUNDER_BIO,
        founderImage: founderImage.trim() || INITIAL_LEADERSHIP.founderImage,
        updatedAt: Date.now(),
      };
      await saveLeadership(payload);
      showToast('Founder note & leadership details saved & live synced!');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save changes.', true);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-white/60 font-mono text-xs uppercase tracking-[0.2em]">
        <RefreshCw className="w-4 h-4 animate-spin mr-2 text-[#008CFF]" />
        Loading Founder Settings…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-mono font-semibold shadow-2xl ${
            toast.isError
              ? 'border-rose-500/40 bg-rose-950/90 text-rose-200'
              : 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200'
          }`}
        >
          {toast.isError ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-[0.02em] text-white flex items-center gap-2.5">
            <UserCheck className="w-6 h-6 text-[#008CFF]" />
            <span>Founder &amp; Leadership Note</span>
          </h1>
          <p className="mt-1 text-xs text-white/50 font-sans">
            Edit the founder name, role, portrait, and founder&apos;s note shown on the Home and About pages.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-white/10 bg-[#0A0E17]/70 p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-mono uppercase tracking-[0.14em] text-white/70 font-bold mb-2">
              Founder Name
            </label>
            <input
              type="text"
              value={founderName}
              onChange={(e) => setFounderName(e.target.value)}
              placeholder="DURGARAO VALLEPU"
              className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/20 text-white text-sm font-sans focus:outline-none focus:border-[#008CFF] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-[0.14em] text-white/70 font-bold mb-2">
              Founder Role
            </label>
            <input
              type="text"
              value={founderRole}
              onChange={(e) => setFounderRole(e.target.value)}
              placeholder="Founder & Creative Director"
              className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/20 text-white text-sm font-sans focus:outline-none focus:border-[#008CFF] transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-[0.14em] text-white/70 font-bold mb-2">
            Founder&apos;s Note
          </label>
          <textarea
            rows={6}
            value={founderBio}
            onChange={(e) => setFounderBio(e.target.value)}
            placeholder="Write the founder's note..."
            className="w-full px-4 py-3 rounded-xl bg-black/70 border border-white/20 text-white text-sm font-sans leading-relaxed focus:outline-none focus:border-[#008CFF] transition-colors"
          />
          <p className="mt-1.5 text-[11px] text-white/40 font-mono">
            Use a blank line to separate paragraphs. Changes sync to both the Home and About pages.
          </p>
        </div>

        <div>
          <CloudinaryUploader
            label="Founder Portrait Image"
            value={founderImage}
            onChange={(url) => setFounderImage(url)}
            accept="image"
            helpText="Upload a portrait or paste an image URL (/founder.webp or https://…)."
          />
        </div>

        <div className="flex justify-end border-t border-white/10 pt-5">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#008CFF] px-6 py-3 text-xs font-mono font-bold uppercase tracking-[0.16em] text-white transition-all hover:bg-[#1a97ff] disabled:opacity-50"
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'Saving…' : 'Save Founder Note'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeadershipCMS;
