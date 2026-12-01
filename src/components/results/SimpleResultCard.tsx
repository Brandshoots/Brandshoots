import React from 'react';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { CMSResult } from '../../types/cms';
import { CLIENT_PROJECTS } from '../../data/clientsData';
import { formatMetricValue } from '../../lib/results/format';
import { getOptimizedImageUrl } from '../../utils/mediaAssets';

export const resolveInstagramInfo = (
  result: CMSResult
): { url: string | null; handle: string | null; logoUrl: string | null } => {
  const directUrl = result.instagramUrl?.trim();
  const normalizedName = result.clientName.toLowerCase().trim();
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
  const logoUrl = result.clientLogoUrl?.trim() || matchedProject?.logoUrl?.trim() || null;
  return { url, handle, logoUrl };
};

export const SimpleResultCard: React.FC<{ result: CMSResult }> = ({ result }) => {
  const { url, handle, logoUrl } = resolveInstagramInfo(result);
  const resolvedLogoSrc = logoUrl ? encodeURI(getOptimizedImageUrl(logoUrl)) : null;

  const content = (
    <div className="flex h-full w-[280px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#0d1015] p-4 transition-all duration-300 group-hover:border-[#008CFF]/70 group-hover:bg-[#10151f] group-hover:shadow-[0_0_28px_rgba(0,140,255,0.15)] sm:w-[350px] sm:p-6">
      {/* 1. Client Header: Logo, Name & Instagram Handle */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-sm sm:h-14 sm:w-16">
          {resolvedLogoSrc ? (
            <img
              src={resolvedLogoSrc}
              alt={result.clientName}
              className="h-full w-full object-contain"
              loading="lazy"
            />
          ) : (
            <span className="text-xs font-bold uppercase text-black">
              {result.clientName.slice(0, 2)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold tracking-[0.02em] text-white sm:text-lg">
            {result.clientName}
          </h3>
          {handle && (
            <p className="truncate font-mono text-xs text-[#008CFF]">{handle}</p>
          )}
        </div>
      </div>

      {/* 2. Simple A vs B Comparison UI */}
      <div className="mt-5 grid min-w-0 grid-cols-2 gap-2.5">
        {/* A · BEFORE */}
        <div className="flex min-w-0 flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-3.5 transition-colors group-hover:border-white/15">
          <div className="border-b border-white/10 pb-2">
            <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">
              A · Before
            </span>
          </div>

          <div className="mt-2.5 space-y-2.5 sm:space-y-3">
            <div className="min-w-0">
              <span className="block text-[9px] uppercase tracking-wider text-white/40 sm:text-[10px]">
                Views
              </span>
              <strong className="mt-0.5 block truncate font-display text-lg tracking-tight text-white/75 sm:text-xl">
                {formatMetricValue(result.beforeViews)}
              </strong>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] uppercase leading-tight tracking-wider text-white/40 sm:text-[10px]">
                Reach (Followers)
              </span>
              <strong className="mt-0.5 block truncate font-display text-lg tracking-tight text-white/75 sm:text-xl">
                {formatMetricValue(result.beforeFollowers)}
              </strong>
            </div>
          </div>
        </div>

        {/* B · AFTER */}
        <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#008CFF]/30 bg-[#008CFF]/[0.08] p-3 sm:p-3.5 transition-colors group-hover:border-[#008CFF]/60 group-hover:bg-[#008CFF]/[0.12] group-hover:shadow-[0_0_16px_rgba(0,140,255,0.12)]">
          <div className="border-b border-[#008CFF]/20 pb-2">
            <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#008CFF]">
              B · After
            </span>
          </div>

          <div className="mt-2.5 space-y-2.5 sm:space-y-3">
            <div className="min-w-0">
              <span className="block text-[9px] uppercase tracking-wider text-[#008CFF]/80 sm:text-[10px]">
                Views
              </span>
              <strong className="mt-0.5 block truncate font-display text-lg tracking-tight text-[#008CFF] font-bold sm:text-xl">
                {formatMetricValue(result.afterViews)}
              </strong>
            </div>

            <div className="min-w-0">
              <span className="block text-[9px] uppercase leading-tight tracking-wider text-[#008CFF]/80 sm:text-[10px]">
                Reach (Followers)
              </span>
              <strong className="mt-0.5 block truncate font-display text-lg tracking-tight text-[#008CFF] font-bold sm:text-xl">
                {formatMetricValue(result.afterFollowers)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Link to Instagram */}
      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/70 transition-colors group-hover:text-white">
        <span className="inline-flex items-center gap-2">
          <Instagram className="h-4 w-4 text-[#008CFF]" aria-hidden="true" />
          {url ? 'Visit Instagram' : 'Client Result'}
        </span>
        {url && (
          <ArrowUpRight
            className="h-4 w-4 text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#008CFF]"
            aria-hidden="true"
          />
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
        className="group mr-5 block shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#008CFF] sm:mr-6"
        aria-label={`Visit ${result.clientName} on Instagram`}
      >
        {content}
      </a>
    );
  }

  return <div className="group mr-5 shrink-0 sm:mr-6">{content}</div>;
};
