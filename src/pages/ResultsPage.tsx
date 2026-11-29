import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CMSResult } from '../types/cms';
import { MainNavbar } from '../components/navbar/MainNavbar';
import { BrandShootsFooter } from '../components/footer/BrandShootsFooter';
import { ResultCard } from '../components/results/ResultCard';
import { ResultCaseStudyModal } from '../components/results/ResultCaseStudyModal';
import { useResults } from '../lib/cms/useResults';

gsap.registerPlugin(ScrollTrigger);

interface ResultsPageProps {
  transitionActive?: boolean;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({ transitionActive = false }) => {
  const pageRef = useRef<HTMLElement>(null);
  const {
    results,
    isLoading,
    isLoadingMore,
    hasMore,
    loadMore,
    error,
  } = useResults();
  const [selectedResult, setSelectedResult] = useState<CMSResult | null>(null);
  const [playVideoOnOpen, setPlayVideoOnOpen] = useState(false);

  const openCaseStudy = useCallback((result: CMSResult) => {
    setPlayVideoOnOpen(false);
    setSelectedResult(result);
  }, []);

  const openResultVideo = useCallback((result: CMSResult) => {
    setPlayVideoOnOpen(true);
    setSelectedResult(result);
  }, []);

  const closeCaseStudy = useCallback(() => {
    setSelectedResult(null);
    setPlayVideoOnOpen(false);
  }, []);

  useEffect(() => {
    if (transitionActive) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: reducedMotion ? 0 : 1.25,
      easing: (value) => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: !reducedMotion,
      wheelMultiplier: reducedMotion ? 1 : 0.95,
      touchMultiplier: reducedMotion ? 1 : 1.1,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(500, 33);

    const browserWindow = window as Window & { __lenis?: Lenis };
    browserWindow.__lenis = lenis;

    const firstRefresh = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    const secondRefresh = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    const handleVisibilityChange = () => {
      if (document.hidden) gsap.ticker.remove(ticker);
      else gsap.ticker.add(ticker);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearTimeout(firstRefresh);
      window.clearTimeout(secondRefresh);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      gsap.ticker.remove(ticker);
      lenis.off('scroll', ScrollTrigger.update);
      if (browserWindow.__lenis === lenis) delete browserWindow.__lenis;
      lenis.destroy();
    };
  }, [transitionActive]);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page || transitionActive) return;

    const revealElements = page.querySelectorAll<HTMLElement>('[data-results-page-reveal]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(revealElements, { clearProps: 'all' });
      return;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        revealElements,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.09, ease: 'power2.out' }
      );
    }, page);

    return () => context.revert();
  }, [transitionActive]);

  useEffect(() => {
    if (isLoading) return;
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(refreshTimer);
  }, [isLoading, results.length]);

  return (
    <main
      ref={pageRef}
      data-results-page
      className="relative min-h-screen w-full overflow-x-hidden bg-[#08090C] text-white"
      style={{ pointerEvents: transitionActive ? 'none' : 'auto' }}
      aria-hidden={transitionActive}
    >
      <MainNavbar />

      <section aria-labelledby="results-page-title" className="px-5 pb-28 pt-36 sm:px-8 sm:pb-32 sm:pt-44 lg:px-12 lg:pb-40">
        <div className="mx-auto w-full max-w-[1380px]">
          <header data-results-page-reveal className="grid min-w-0 gap-8 border-b border-white/15 pb-12 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(280px,420px)] lg:items-end">
            <div className="min-w-0">
              <h1 id="results-page-title" className="font-display break-words text-6xl uppercase leading-[0.88] tracking-[0.02em] text-white sm:text-8xl lg:text-[7.5rem]">
                REAL WORK. <br />REAL RESULTS.
              </h1>
            </div>
            <p className="max-w-md text-base font-light leading-relaxed text-white/65 sm:text-lg lg:justify-self-end">
              Show how BrandShoots helps businesses grow through creative production and content.
            </p>
          </header>

          <div className="min-w-0 min-h-[540px] pt-6 sm:pt-10" aria-busy={isLoading || isLoadingMore}>
            {isLoading && (
              <div data-results-loading role="status" className="space-y-16 py-10">
                <div className="space-y-8 border-t border-white/15 pt-10 first:border-t-0">
                  <div className="h-12 w-64 animate-pulse bg-white/[0.06]" />
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="h-44 animate-pulse bg-white/[0.04] lg:col-span-5" />
                    <div className="h-64 animate-pulse bg-white/[0.04] lg:col-span-7" />
                  </div>
                </div>
              </div>
            )}

            {!isLoading && error && results.length === 0 && (
              <div data-results-error role="alert" className="border-y border-white/15 py-20 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1497F5]">
                  Results could not be loaded
                </p>
                <p className="mx-auto mt-3 max-w-md text-sm font-light leading-relaxed text-white/55">
                  Please check your connection and try again.
                </p>
              </div>
            )}

            {!isLoading && !error && results.length === 0 && (
              <div data-results-empty className="border-y border-white/15 py-20 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                  No published results yet
                </p>
              </div>
            )}

            {!isLoading && results.length > 0 && (
              <>
                {error && (
                  <div data-results-error role="alert" className="mb-8 border-l-2 border-[#1497F5] py-2 pl-4 text-sm text-white/60">
                    Live updates are temporarily unavailable. Showing the latest loaded results.
                  </div>
                )}

                <div data-results-grid className="min-w-0">
                  {results.map((result, index) => (
                    <ResultCard
                      key={result.id}
                      result={result}
                      layout="editorial"
                      index={index}
                      onViewCaseStudy={openCaseStudy}
                      onPlayVideo={openResultVideo}
                    />
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-8 flex justify-center border-t border-white/15 pt-12">
                    <button
                      type="button"
                      data-results-load-more
                      onClick={loadMore}
                      disabled={isLoadingMore}
                      className="min-h-[48px] min-w-[200px] border border-white/30 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:border-[#1497F5] hover:bg-[#1497F5] disabled:cursor-wait disabled:opacity-55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1497F5]"
                    >
                      {isLoadingMore ? 'Loading…' : 'Load more'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <BrandShootsFooter />

      <ResultCaseStudyModal
        isOpen={selectedResult !== null}
        result={selectedResult}
        onClose={closeCaseStudy}
        initialVideoPlayback={playVideoOnOpen}
      />
    </main>
  );
};

export default ResultsPage;
