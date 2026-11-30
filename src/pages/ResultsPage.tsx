import React, { useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MainNavbar } from '../components/navbar/MainNavbar';
import { BrandShootsFooter } from '../components/footer/BrandShootsFooter';
import { SimpleResultCard } from '../components/results/SimpleResultCard';
import { useResults } from '../lib/cms/useResults';

gsap.registerPlugin(ScrollTrigger);

interface ResultsPageProps {
  transitionActive?: boolean;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({ transitionActive = false }) => {
  const pageRef = useRef<HTMLElement>(null);
  const { results, isLoading, error } = useResults();

  useEffect(() => {
    if (transitionActive) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: reducedMotion ? 0 : 1.15,
      easing: (value) => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: !reducedMotion,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(500, 33);

    const browserWindow = window as Window & { __lenis?: Lenis };
    browserWindow.__lenis = lenis;

    return () => {
      gsap.ticker.remove(ticker);
      lenis.off('scroll', ScrollTrigger.update);
      if (browserWindow.__lenis === lenis) delete browserWindow.__lenis;
      lenis.destroy();
    };
  }, [transitionActive]);

  const marqueeItems = useMemo(() => {
    if (results.length === 0) return [];
    if (results.length <= 2) return [...results, ...results, ...results, ...results];
    return [...results, ...results];
  }, [results]);

  return (
    <main
      ref={pageRef}
      data-results-page
      className="relative min-h-screen w-full overflow-x-hidden bg-[#08090C] text-white"
      style={{ pointerEvents: transitionActive ? 'none' : 'auto' }}
      aria-hidden={transitionActive}
    >
      <MainNavbar />

      <section aria-labelledby="results-page-title" className="pb-20 pt-32 sm:pb-24 sm:pt-40">
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <header className="flex flex-col gap-4 border-b border-white/15 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <h1
              id="results-page-title"
              className="font-display text-5xl uppercase leading-[0.9] tracking-[0.02em] text-white sm:text-7xl lg:text-8xl"
            >
              Real Work. <br />Real Results.
            </h1>
            <p className="max-w-sm text-sm font-light leading-relaxed text-white/60 sm:text-right sm:text-base">
              Verified client growth. Click any card to view their Instagram account.
            </p>
          </header>
        </div>

        <div className="mt-12 w-full overflow-hidden">
          {isLoading && (
            <div className="mx-auto flex max-w-[1380px] gap-6 px-5 sm:px-8 lg:px-12">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-[270px] w-[300px] shrink-0 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] sm:w-[340px]"
                />
              ))}
            </div>
          )}

          {!isLoading && error && results.length === 0 && (
            <div className="mx-auto max-w-[1380px] px-5 py-16 text-center sm:px-8 lg:px-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1497F5]">
                Results could not be loaded
              </p>
            </div>
          )}

          {!isLoading && !error && results.length === 0 && (
            <div className="mx-auto max-w-[1380px] px-5 py-16 text-center sm:px-8 lg:px-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                No published results yet
              </p>
            </div>
          )}

          {!isLoading && marqueeItems.length > 0 && (
            <div className="animate-client-marquee py-2">
              {marqueeItems.map((result, idx) => (
                <SimpleResultCard key={`${result.id}-${idx}`} result={result} />
              ))}
            </div>
          )}
        </div>
      </section>

      <BrandShootsFooter />
    </main>
  );
};

export default ResultsPage;
