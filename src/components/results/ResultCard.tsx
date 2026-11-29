import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Play } from 'lucide-react';
import { CMSResult } from '../../types/cms';
import { CLIENT_PROJECTS } from '../../data/clientsData';
import {
  formatDerivedGrowth,
  formatDurationMonths,
  formatMetricValue,
  isRealScreenshotUrl,
} from '../../lib/results/format';
import { parseResultVideoUrl } from '../../lib/results/video';

interface ResultCardProps {
  result: CMSResult;
  onViewCaseStudy: (result: CMSResult) => void;
  onPlayVideo?: (result: CMSResult) => void;
  layout?: 'editorial' | 'card' | 'spotlight';
  index?: number;
}

interface MetricRowProps {
  label: string;
  before: number | null;
  after: number | null;
}

const resolveReelVideoUrl = (result: CMSResult): string | null => {
  if (result.reelVideoUrl?.trim()) return result.reelVideoUrl.trim();
  const normalizedName = result.clientName.toLowerCase().trim();
  const matchedProject = CLIENT_PROJECTS.find(
    (project) =>
      (result.clientId && (project.id === result.clientId || project.slug === result.clientId)) ||
      project.name.toLowerCase().trim() === normalizedName
  );
  return matchedProject?.videoUrl?.trim() || null;
};

const MetricRow: React.FC<MetricRowProps> = ({ label, before, after }) => {
  if (before === null && after === null) return null;
  const growth = formatDerivedGrowth(before, after);

  return (
    <div className="border-t border-white/15 py-4 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-white/50">
          {label}
        </span>
        {growth && (
          <span className="text-sm font-semibold text-[#1497F5]">
            {growth}
          </span>
        )}
      </div>

      <div className="mt-2.5 grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline gap-4">
        <div className="min-w-0">
          <span className="block text-xs text-white/45">Before</span>
          <strong className="mt-1 block truncate font-display text-3xl leading-none tracking-[0.02em] text-white/70 sm:text-4xl">
            {formatMetricValue(before)}
          </strong>
        </div>

        <ArrowRight className="h-4 w-4 shrink-0 self-center text-[#1497F5]" aria-hidden="true" />

        <div className="min-w-0 text-right">
          <span className="block text-xs text-white/60">After</span>
          <strong className="mt-1 block truncate font-display text-3xl leading-none tracking-[0.02em] text-white sm:text-4xl">
            {formatMetricValue(after)}
          </strong>
        </div>
      </div>
    </div>
  );
};

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  onViewCaseStudy,
  onPlayVideo,
  layout = 'card',
  index,
}) => {
  const [isReelPlaying, setIsReelPlaying] = useState(false);
  const reelVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isReelPlaying) return;
    const videoEl = reelVideoRef.current;
    if (!videoEl) return;

    // Pause any other unmuted/active videos on the page so audio never overlaps
    document.querySelectorAll('video').forEach((other) => {
      if (other !== videoEl && !other.paused) {
        other.pause();
      }
    });

    const playWithAudio = () => {
      videoEl.muted = false;
      videoEl.defaultMuted = false;
      videoEl.volume = 1;
      const promise = videoEl.play();
      if (promise !== undefined) {
        promise.catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'NotAllowedError') {
            videoEl.muted = true;
            videoEl.play().catch(() => {});
          }
        });
      }
    };

    playWithAudio();
    videoEl.addEventListener('canplay', playWithAudio, { once: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && !videoEl.paused) {
            videoEl.pause();
          }
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(videoEl);

    return () => {
      observer.disconnect();
      videoEl.removeEventListener('canplay', playWithAudio);
    };
  }, [isReelPlaying]);
  const video = parseResultVideoUrl(result.videoUrl);
  const reelSrc = useMemo(() => resolveReelVideoUrl(result), [result]);
  const hasBeforeShot = isRealScreenshotUrl(result.beforeScreenshotUrl);
  const hasAfterShot = isRealScreenshotUrl(result.afterScreenshotUrl);
  const hasAnyScreenshot = hasBeforeShot || hasAfterShot;
  const hasDuration =
    result.durationMonths !== null &&
    Number.isSafeInteger(result.durationMonths) &&
    result.durationMonths > 0;
  const hasMetrics =
    result.beforeFollowers !== null ||
    result.afterFollowers !== null ||
    result.beforeViews !== null ||
    result.afterViews !== null;
  const hasTestimonial = Boolean(result.testimonial?.trim());
  const hasPoster = Boolean(result.videoPosterUrl?.trim());
  const indexLabel = typeof index === 'number' ? String(index + 1).padStart(2, '0') : null;

  const clientIdentity = (
    <div className="flex min-w-0 items-center gap-4">
      {result.clientLogoUrl?.trim() && (
        <div className="flex h-12 w-16 shrink-0 items-center justify-center bg-white px-2 py-1.5 sm:h-14 sm:w-20">
          <img
            src={result.clientLogoUrl}
            alt={`${result.clientName} logo`}
            loading="lazy"
            decoding="async"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
      <div className="min-w-0">
        {indexLabel && (
          <span className="block text-xs font-medium tracking-[0.16em] text-white/40">
            {indexLabel}
          </span>
        )}
        <h3 className="font-display text-3xl leading-[0.95] tracking-[0.02em] text-white sm:text-4xl">
          {result.clientName}
        </h3>
      </div>
    </div>
  );

  const durationText = hasDuration ? (
    <div className="shrink-0 text-left sm:text-right">
      <span className="block text-xs uppercase tracking-[0.14em] text-white/45">Timeframe</span>
      <span className="mt-0.5 block text-base font-semibold text-white">
        {formatDurationMonths(result.durationMonths)}
      </span>
    </div>
  ) : null;

  const screenshotsBlock = hasAnyScreenshot ? (
    <div
      className={`grid min-w-0 grid-cols-1 gap-5 ${
        hasBeforeShot && hasAfterShot ? 'sm:grid-cols-2' : ''
      }`}
    >
      {hasBeforeShot && (
        <figure className="min-w-0">
          <div className="aspect-[16/10] overflow-hidden bg-black">
            <img
              src={result.beforeScreenshotUrl}
              alt={`${result.clientName} before BrandShoots`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="mt-2.5 text-xs font-medium uppercase tracking-[0.16em] text-white/50">
            Before
          </figcaption>
        </figure>
      )}
      {hasAfterShot && (
        <figure className="min-w-0">
          <div className="aspect-[16/10] overflow-hidden bg-black">
            <img
              src={result.afterScreenshotUrl}
              alt={`${result.clientName} after BrandShoots`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="mt-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#1497F5]">
            After
          </figcaption>
        </figure>
      )}
    </div>
  ) : null;

  const reelPlayerBlock = reelSrc ? (
    <div className="w-full">
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-black">
        {isReelPlaying ? (
          <video
            ref={reelVideoRef}
            src={reelSrc}
            poster={result.videoPosterUrl || undefined}
            controls
            autoPlay
            playsInline
            loop
            className="h-full w-full object-cover"
          />
        ) : (
          <button
            type="button"
            data-result-video-placeholder
            data-result-video-type="reel"
            onClick={() => setIsReelPlaying(true)}
            aria-label={`Watch ${result.clientName} reel`}
            className="group/video relative flex h-full w-full items-center justify-center overflow-hidden bg-black text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1497F5]"
          >
            {hasPoster ? (
              <img
                src={result.videoPosterUrl}
                alt={`${result.clientName} reel preview`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/video:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
              />
            ) : (
              <video
                src={reelSrc}
                preload="metadata"
                muted
                playsInline
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
            )}
            <span className="absolute inset-0 bg-black/25 transition-colors group-hover/video:bg-black/15" />
            <span className="relative inline-flex min-h-[44px] items-center gap-2.5 bg-black/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors group-hover/video:bg-[#1497F5]">
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Watch Reel
            </span>
          </button>
        )}
      </div>

      {video && (
        <div className="mt-3 flex items-center justify-between gap-3">
          {video.type === 'youtube' ? (
            <button
              type="button"
              onClick={() => (onPlayVideo ?? onViewCaseStudy)(result)}
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/70 transition-colors hover:text-[#1497F5]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Watch on YouTube
            </button>
          ) : (
            <a
              href={video.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/70 transition-colors hover:text-[#1497F5]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Open on Instagram
            </a>
          )}
        </div>
      )}
    </div>
  ) : video && hasPoster ? (
    video.type === 'youtube' ? (
      <button
        type="button"
        data-result-video-placeholder
        data-result-video-type="youtube"
        onClick={() => (onPlayVideo ?? onViewCaseStudy)(result)}
        aria-label={`Watch ${result.clientName} video`}
        className="group/video relative flex aspect-[9/16] w-full items-center justify-center overflow-hidden bg-black text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1497F5]"
      >
        <img
          src={result.videoPosterUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/video:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
        />
        <span className="absolute inset-0 bg-black/35 transition-colors group-hover/video:bg-black/20" />
        <span className="relative inline-flex min-h-[44px] items-center gap-2.5 bg-black/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors group-hover/video:bg-[#1497F5]">
          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          Watch Video
        </span>
      </button>
    ) : (
      <a
        href={video.originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-result-video-placeholder
        data-result-video-type={video.type}
        aria-label={`Watch ${result.clientName} video on Instagram`}
        className="group/video relative flex aspect-[9/16] w-full items-center justify-center overflow-hidden bg-black text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1497F5]"
      >
        <img
          src={result.videoPosterUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/video:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
        />
        <span className="absolute inset-0 bg-black/35 transition-colors group-hover/video:bg-black/20" />
        <span className="relative inline-flex min-h-[44px] items-center gap-2.5 bg-black/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors group-hover/video:bg-[#1497F5]">
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          Watch Video
        </span>
      </a>
    )
  ) : null;

  const videoTextAction = video && !reelSrc && !hasPoster ? (
    video.type === 'youtube' ? (
      <button
        type="button"
        data-result-video-placeholder
        data-result-video-type="youtube"
        onClick={() => (onPlayVideo ?? onViewCaseStudy)(result)}
        className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#1497F5] hover:text-[#1497F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1497F5]"
      >
        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        Watch Video
      </button>
    ) : (
      <a
        href={video.originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-result-video-placeholder
        data-result-video-type={video.type}
        className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#1497F5] hover:text-[#1497F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1497F5]"
      >
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        Watch Video
      </a>
    )
  ) : null;

  const caseStudyAction = (
    <button
      type="button"
      onClick={() => onViewCaseStudy(result)}
      aria-label={`View ${result.clientName} case study`}
      className="group inline-flex min-h-[44px] items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:text-[#1497F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1497F5]"
    >
      <span className="border-b border-white/30 pb-1 transition-colors group-hover:border-[#1497F5]">
        View Case Study
      </span>
      <ArrowRight
        className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
        aria-hidden="true"
      />
    </button>
  );

  // Full-width editorial case-study spread for /results
  if (layout === 'editorial' || layout === 'spotlight') {
    const hasVisualRight = Boolean(screenshotsBlock || reelPlayerBlock);

    return (
      <article
        data-result-card
        data-result-id={result.id}
        className="border-t border-white/15 py-12 text-white first:border-t-0 first:pt-4 sm:py-16 lg:py-20"
      >
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          {clientIdentity}
          {durationText}
        </header>

        <div className="mt-10 grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          <div className={`min-w-0 space-y-8 ${hasVisualRight ? 'lg:col-span-6' : 'lg:col-span-12'}`}>
            {hasMetrics && (
              <div className="border-y border-white/15 py-5">
                <MetricRow label="Followers" before={result.beforeFollowers} after={result.afterFollowers} />
                <MetricRow label="Views" before={result.beforeViews} after={result.afterViews} />
              </div>
            )}

            {hasTestimonial && (
              <blockquote className="border-l-2 border-[#1497F5] pl-5">
                <p className="text-base font-light leading-relaxed text-white/85 sm:text-lg">
                  “{result.testimonial}”
                </p>
              </blockquote>
            )}

            <div className="flex flex-wrap items-center gap-5 pt-1">
              {caseStudyAction}
              {videoTextAction}
            </div>
          </div>

          {hasVisualRight && (
            <div className="min-w-0 space-y-8 lg:col-span-6">
              {screenshotsBlock}
              {reelPlayerBlock && (
                <div className="mx-auto w-full max-w-[320px] lg:ml-auto lg:mr-0">
                  {reelPlayerBlock}
                </div>
              )}
            </div>
          )}
        </div>
      </article>
    );
  }

  // Homepage / compact editorial column presentation
  return (
    <article
      data-result-card
      data-result-id={result.id}
      className="flex min-w-0 flex-col justify-between gap-7 border-t border-white/20 pt-7 text-white"
    >
      <div className="space-y-6">
        <header className="flex min-w-0 items-start justify-between gap-4">
          {clientIdentity}
          {durationText}
        </header>

        {screenshotsBlock}

        {hasMetrics && (
          <div className="border-y border-white/15 py-4">
            <MetricRow label="Followers" before={result.beforeFollowers} after={result.afterFollowers} />
            <MetricRow label="Views" before={result.beforeViews} after={result.afterViews} />
          </div>
        )}

        {hasTestimonial && (
          <p className="border-l-2 border-[#1497F5] pl-4 text-sm font-light leading-relaxed text-white/75">
            “{result.testimonial}”
          </p>
        )}

        {reelPlayerBlock && (
          <div className="mx-auto w-full max-w-[280px]">
            {reelPlayerBlock}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-5 pt-1">
        {caseStudyAction}
        {videoTextAction}
      </div>
    </article>
  );
};

export default ResultCard;
