import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Play, X } from 'lucide-react';
import { CMSResult } from '../../types/cms';
import {
  formatDurationMonths,
  formatMetricDelta,
  formatMetricValue,
  isRealScreenshotUrl,
} from '../../lib/results/format';
import { isYouTubeResultVideo, parseResultVideoUrl } from '../../lib/results/video';

interface ResultCaseStudyModalProps {
  isOpen: boolean;
  result: CMSResult | null;
  onClose: () => void;
  initialVideoPlayback?: boolean;
}

interface LenisController {
  isStopped?: boolean;
  start: () => void;
  stop: () => void;
}

interface DetailedMetricProps {
  label: string;
  before: number | null;
  after: number | null;
}

const DetailedMetric: React.FC<DetailedMetricProps> = ({ label, before, after }) => {
  if (before === null && after === null) return null;
  const delta = formatMetricDelta(before, after);

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-4 border-t border-white/15 py-5">
      <div className="min-w-0">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-white/45">
          Before {label}
        </span>
        <strong className="mt-1 block break-words font-display text-4xl leading-none tracking-[0.02em] text-white/75 sm:text-5xl">
          {formatMetricValue(before)}
        </strong>
      </div>
      <ArrowRight className="mt-7 h-5 w-5 shrink-0 text-[#1497F5]" aria-hidden="true" />
      <div className="min-w-0 text-right">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-white/60">
          After {label}
        </span>
        <strong className="mt-1 block break-words font-display text-4xl leading-none tracking-[0.02em] text-white sm:text-5xl">
          {formatMetricValue(after)}
        </strong>
        {delta && (
          <span className="mt-1.5 block text-xs font-semibold text-[#1497F5]">
            {delta}
          </span>
        )}
      </div>
    </div>
  );
};

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'iframe',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (element) => element.getAttribute('aria-hidden') !== 'true' && element.getClientRects().length > 0
  );
}

export const ResultCaseStudyModal: React.FC<ResultCaseStudyModalProps> = ({
  isOpen,
  result,
  onClose,
  initialVideoPlayback = false,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();
  const video = useMemo(() => parseResultVideoUrl(result?.videoUrl), [result?.videoUrl]);
  const [isYouTubeActive, setIsYouTubeActive] = useState(false);

  onCloseRef.current = onClose;

  const handleClose = useCallback(() => {
    setIsYouTubeActive(false);
    onCloseRef.current();
  }, []);

  useEffect(() => {
    if (!isOpen || !result) {
      setIsYouTubeActive(false);
      return;
    }

    setIsYouTubeActive(initialVideoPlayback && isYouTubeResultVideo(video));
  }, [initialVideoPlayback, isOpen, result, video]);

  useEffect(() => {
    if (!isOpen || !result) return;

    restoreFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    const lenis = (window as Window & { __lenis?: LenisController }).__lenis;
    const lenisWasStopped = Boolean(lenis?.isStopped);
    lenis?.stop();

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusableElements = getFocusableElements(dialogRef.current);
      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      } else if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      if (lenis && !lenisWasStopped) lenis.start();

      const restoreTarget = restoreFocusRef.current;
      if (restoreTarget?.isConnected) {
        window.requestAnimationFrame(() => restoreTarget.focus());
      }
    };
  }, [handleClose, isOpen, result]);

  if (!isOpen || !result) return null;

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

  return (
    <div
      data-result-modal
      className="fixed inset-0 z-[300] flex items-center justify-center p-3 sm:p-6 lg:p-10"
      onWheel={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
    >
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="absolute inset-0 bg-black/90"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="custom-scrollbar relative z-10 max-h-[92vh] w-full max-w-[1180px] overflow-y-auto border border-white/15 bg-[#08090C] text-white outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/15 bg-[#08090C]/95 px-5 py-4 backdrop-blur-md sm:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
            Case Study
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Close case study"
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1497F5]"
          >
            Close
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14">
          <header className="flex flex-col gap-6 border-b border-white/15 pb-9 md:flex-row md:items-end md:justify-between">
            <div className="flex min-w-0 items-center gap-5">
              {result.clientLogoUrl?.trim() && (
                <div className="flex h-16 w-24 shrink-0 items-center justify-center bg-white p-2.5 sm:h-20 sm:w-28">
                  <img
                    src={result.clientLogoUrl}
                    alt={`${result.clientName} logo`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="font-display break-words text-4xl uppercase leading-[0.9] tracking-[0.02em] text-white sm:text-6xl"
                >
                  {result.clientName}
                </h2>
                <p id={descriptionId} className="mt-2 max-w-xl text-sm font-light leading-relaxed text-white/60">
                  Verified client performance and campaign evidence.
                </p>
              </div>
            </div>
            {hasDuration && (
              <div className="shrink-0 md:text-right">
                <span className="block text-xs uppercase tracking-[0.16em] text-white/45">
                  Timeframe
                </span>
                <strong className="mt-1 block text-lg font-semibold text-white">
                  {formatDurationMonths(result.durationMonths)}
                </strong>
              </div>
            )}
          </header>

          {(hasAnyScreenshot || hasMetrics) && (
            <section aria-labelledby={`${titleId}-comparison`} className="pt-10">
              <h3 id={`${titleId}-comparison`} className="font-display text-3xl uppercase tracking-[0.02em] sm:text-4xl">
                Before <span className="text-[#1497F5]">→</span> After
              </h3>

              {hasAnyScreenshot && (
                <div
                  className={`mt-6 grid min-w-0 grid-cols-1 gap-6 ${
                    hasBeforeShot && hasAfterShot ? 'sm:grid-cols-2' : ''
                  }`}
                >
                  {hasBeforeShot && (
                    <figure className="min-w-0">
                      <div className="aspect-[16/10] bg-black">
                        <img
                          src={result.beforeScreenshotUrl}
                          alt={`${result.clientName} before BrandShoots`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <figcaption className="mt-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                        Before
                      </figcaption>
                    </figure>
                  )}
                  {hasAfterShot && (
                    <figure className="min-w-0">
                      <div className="aspect-[16/10] bg-black">
                        <img
                          src={result.afterScreenshotUrl}
                          alt={`${result.clientName} after BrandShoots`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <figcaption className="mt-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1497F5]">
                        After
                      </figcaption>
                    </figure>
                  )}
                </div>
              )}

              {hasMetrics && (
                <div className="mt-8 grid min-w-0 gap-x-10 lg:grid-cols-2">
                  <DetailedMetric label="followers" before={result.beforeFollowers} after={result.afterFollowers} />
                  <DetailedMetric label="views" before={result.beforeViews} after={result.afterViews} />
                </div>
              )}
            </section>
          )}

          {result.testimonial?.trim() && (
            <blockquote className="mt-12 border-y border-white/15 py-9 sm:py-12">
              <p className="max-w-4xl text-xl font-light leading-relaxed text-white sm:text-3xl">
                “{result.testimonial}”
              </p>
              <footer className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#1497F5]">
                {result.clientName}
              </footer>
            </blockquote>
          )}

          {video && (
            <section aria-labelledby={`${titleId}-video`} className="mt-12">
              <div className="border-b border-white/15 pb-4">
                <h3 id={`${titleId}-video`} className="font-display text-3xl uppercase tracking-[0.02em] sm:text-4xl">
                  Watch Video
                </h3>
              </div>

              {isYouTubeResultVideo(video) && !isYouTubeActive && (
                <button
                  type="button"
                  data-result-video-placeholder
                  data-result-video-type="youtube"
                  onClick={() => setIsYouTubeActive(true)}
                  aria-label={`Play ${result.clientName} video`}
                  className="group relative mt-6 flex aspect-video w-full items-center justify-center overflow-hidden bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1497F5]"
                >
                  {result.videoPosterUrl && (
                    <img
                      src={result.videoPosterUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
                    />
                  )}
                  <span className="absolute inset-0 bg-black/35 transition-colors group-hover:bg-black/25" />
                  <span className="relative inline-flex min-h-[44px] items-center gap-2.5 bg-black/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors group-hover:bg-[#1497F5]">
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    Watch Video
                  </span>
                </button>
              )}

              {isYouTubeResultVideo(video) && isYouTubeActive && (
                <div className="mt-6 aspect-video overflow-hidden bg-black">
                  <iframe
                    data-result-video-iframe
                    data-result-video-type="youtube"
                    src={video.embedUrl}
                    title={`${result.clientName} result film`}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="no-referrer"
                    className="h-full w-full"
                  />
                </div>
              )}

              {video.type !== 'youtube' && (
                <a
                  href={video.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-result-video-placeholder
                  data-result-video-type={video.type}
                  className="mt-6 inline-flex min-h-[44px] items-center gap-3 border-b border-[#1497F5] pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:text-[#1497F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1497F5]"
                >
                  Watch Video on Instagram
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultCaseStudyModal;
