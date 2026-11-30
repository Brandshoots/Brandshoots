import React from 'react';
import { ArrowRight, ArrowUpRight, Instagram } from 'lucide-react';
import { CMSResult } from '../../types/cms';
import { CLIENT_PROJECTS } from '../../data/clientsData';
import { formatMetricValue } from '../../lib/results/format';

export const resolveInstagramInfo = (
  result: CMSResult
): { url: string | null; handle: string | null } => {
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
  return { url, handle };
};

export const SimpleResultCard: React.FC<{ result: CMSResult }> = ({ result }) => {
  const { url, handle } = resolveInstagramInfo(result);

  const content = (
    <div className="flex h-full w-[300px] shrink-0 flex-col justify-between rounded-2xl border border-white/15 bg-[#0d1015] p-6 transition-all duration-300 group-hover:border-[#1497F5]/70 group-hover:bg-[#11161f] sm:w-[340px]">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg bg-white p-2">
          {result.clientLogoUrl ? (
            <img
              src={result.clientLogoUrl}
              alt={result.clientName}
              className="max-h-full max-w-full object-contain"
              loading="lazy"
            />
          ) : (
            <span className="text-xs font-bold uppercase text-black">
              {result.clientName.slice(0, 2)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold tracking-[0.02em] text-white">
            {result.clientName}
          </h3>
          {handle && (
            <p className="truncate font-mono text-xs text-[#1497F5]">{handle}</p>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
        <div className="flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-[0.14em] text-white/50">
            Before Followers
          </span>
          <strong className="font-display text-2xl tracking-[0.02em] text-white">
            {formatMetricValue(result.beforeFollowers)}
          </strong>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
          <div className="min-w-0">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-white/45">
              Before Reach
            </span>
            <strong className="mt-0.5 block truncate font-display text-2xl text-white/75">
              {formatMetricValue(result.beforeViews)}
            </strong>
          </div>

          <ArrowRight className="h-4 w-4 shrink-0 text-[#1497F5]" aria-hidden="true" />

          <div className="min-w-0 text-right">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-white/60">
              After Reach
            </span>
            <strong className="mt-0.5 block truncate font-display text-2xl text-[#1497F5]">
              {formatMetricValue(result.afterViews)}
            </strong>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/70 transition-colors group-hover:text-white">
        <span className="inline-flex items-center gap-2">
          <Instagram className="h-4 w-4 text-[#1497F5]" aria-hidden="true" />
          {url ? 'Visit Instagram' : 'Client Result'}
        </span>
        {url && (
          <ArrowUpRight
            className="h-4 w-4 text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1497F5]"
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
        className="group mr-5 block shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1497F5] sm:mr-6"
        aria-label={`Visit ${result.clientName} on Instagram`}
      >
        {content}
      </a>
    );
  }

  return <div className="group mr-5 shrink-0 sm:mr-6">{content}</div>;
};
