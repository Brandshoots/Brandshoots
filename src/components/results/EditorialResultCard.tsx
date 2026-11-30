import React from 'react';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { CMSResult } from '../../types/cms';
import { CLIENT_PROJECTS } from '../../data/clientsData';
import { formatMetricValue } from '../../lib/results/format';

export const resolveInstagramInfo = (
  result: CMSResult
): {
  url: string | null;
  handle: string | null;
  clientName: string;
  logoUrl: string | null;
} => {
  const directUrl = result.instagramUrl?.trim();
  const normalizedName = (result.clientName || (result as any).name || '').toLowerCase().trim();
  const matchedProject = CLIENT_PROJECTS.find(
    (project) =>
      (result.clientId && (project.id === result.clientId || project.slug === result.clientId)) ||
      project.name.toLowerCase().trim() === normalizedName
  );
  const url =
    directUrl ||
    matchedProject?.instagramUrl?.trim() ||
    (result.videoUrl?.includes('instagram.com') ? result.videoUrl.trim() : null);
  const handle = matchedProject?.instagram || null;
  const clientName = result.clientName || (result as any).name || matchedProject?.name || 'Client Case Study';
  const logoUrl = result.clientLogoUrl || matchedProject?.logoUrl || null;

  return { url, handle, clientName, logoUrl };
};

interface EditorialResultCardProps {
  result: CMSResult;
  index?: number;
}

export const EditorialResultCard: React.FC<EditorialResultCardProps> = ({ result, index: _index }) => {
  const { url, handle, clientName, logoUrl } = resolveInstagramInfo(result);

  const cardInner = (
    <div
      data-result-card
      className="group relative flex h-full flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0A0D14] p-5 sm:p-6 lg:p-7 transition-all duration-300 hover:border-[#008CFF]/50 hover:bg-[#0E131D] hover:shadow-[0_20px_45px_-15px_rgba(0,140,255,0.18)] hover:-translate-y-1"
    >
      {/* Ambient Top Glow on Hover */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 rounded-t-2xl bg-gradient-to-b from-[#008CFF]/[0.06] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* ======================================================== */}
      {/* 1. CARD HEADER: CLIENT LOGO, NAME & INSTAGRAM HANDLE    */}
      {/* ======================================================== */}
      <div className="relative z-10 flex items-center gap-3.5 sm:gap-4 min-w-0">
        {/* Logo Tile */}
        <div
          className="relative flex shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-sm border border-white/10 overflow-hidden transition-transform duration-300 group-hover:scale-105"
          style={{ width: '3.5rem', height: '3.5rem' }}
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={clientName}
              className="h-full w-full object-contain"
              loading="lazy"
            />
          ) : (
            <span className="font-display text-sm font-bold uppercase text-black">
              {clientName.slice(0, 2)}
            </span>
          )}
        </div>

        {/* Name & Handle */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base sm:text-lg font-bold tracking-[0.01em] text-white">
            {clientName}
          </h3>
          {handle ? (
            <p className="mt-0.5 truncate font-mono text-xs text-[#008CFF] font-medium">
              {handle}
            </p>
          ) : (
            <p className="mt-0.5 truncate font-mono text-[11px] text-white/40 uppercase tracking-wider">
              Case Study
            </p>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. TYPOGRAPHY-DRIVEN A vs B METRICS COMPARISON           */}
      {/* ======================================================== */}
      <div className="relative z-10 mt-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-white/[0.015] overflow-hidden">
        {/* Column A: BEFORE */}
        <div className="flex flex-col justify-between border-r border-white/[0.06] p-4 sm:p-5">
          <div className="flex items-center gap-2 border-b border-white/[0.06] pb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">
              BEFORE
            </span>
          </div>

          <div className="mt-3.5 space-y-4">
            <div>
              <span className="block font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-white/40">
                Views
              </span>
              <strong className="mt-1 block font-display text-xl sm:text-2xl lg:text-[1.65rem] font-bold tracking-[0.06em] text-white/70">
                {formatMetricValue(result.beforeViews)}
              </strong>
            </div>

            <div>
              <span className="block font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-white/40">
                Reach (Followers)
              </span>
              <strong className="mt-1 block font-display text-xl sm:text-2xl lg:text-[1.65rem] font-bold tracking-[0.06em] text-white/70">
                {formatMetricValue(result.beforeFollowers)}
              </strong>
            </div>
          </div>
        </div>

        {/* Column B: AFTER (BrandShoots Highlight) */}
        <div className="relative flex flex-col justify-between bg-[#008CFF]/[0.05] p-4 sm:p-5 transition-colors group-hover:bg-[#008CFF]/[0.09]">
          <div className="flex items-center gap-2 border-b border-[#008CFF]/20 pb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#008CFF] shadow-[0_0_8px_#008CFF]" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#008CFF]">
              AFTER
            </span>
          </div>

          <div className="mt-3.5 space-y-4">
            <div>
              <span className="block font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#008CFF]/80">
                Views
              </span>
              <strong className="mt-1 block font-display text-xl sm:text-2xl lg:text-[1.65rem] font-bold tracking-[0.06em] text-[#008CFF] drop-shadow-[0_0_12px_rgba(0,140,255,0.25)]">
                {formatMetricValue(result.afterViews)}
              </strong>
            </div>

            <div>
              <span className="block font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#008CFF]/80">
                Reach (Followers)
              </span>
              <strong className="mt-1 block font-display text-xl sm:text-2xl lg:text-[1.65rem] font-bold tracking-[0.06em] text-[#008CFF] drop-shadow-[0_0_12px_rgba(0,140,255,0.25)]">
                {formatMetricValue(result.afterFollowers)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. CARD FOOTER: VISIT INSTAGRAM CTA                     */}
      {/* ======================================================== */}
      <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/70 transition-colors group-hover:text-white">
        <span className="inline-flex items-center gap-2 font-mono text-[11px]">
          <Instagram className="h-4 w-4 text-[#008CFF]" aria-hidden="true" />
          <span>{url ? 'Visit Instagram' : 'Client Case Study'}</span>
        </span>
        {url && (
          <span className="flex items-center gap-1 font-mono text-[10px] text-white/40 group-hover:text-[#008CFF] transition-colors">
            <span>EXPLORE</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        )}
      </div>
    </div>
  );

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-[#008CFF] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090C] rounded-2xl"
        aria-label={`View ${clientName} case study on Instagram`}
      >
        {cardInner}
      </a>
    );
  }

  return <div className="h-full">{cardInner}</div>;
};

export default EditorialResultCard;
