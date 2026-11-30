import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MainNavbar } from '../components/navbar/MainNavbar';
import { EditorialResultCard } from '../components/results/EditorialResultCard';
import { FinalCtaSection } from '../components/cta/FinalCtaSection';
import { BrandShootsFooter } from '../components/footer/BrandShootsFooter';
import { useResults } from '../lib/cms/useResults';

gsap.registerPlugin(ScrollTrigger);

interface ResultsPageProps {
  transitionActive?: boolean;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({ transitionActive = false }) => {
  const pageRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { results, isLoading, isLoadingMore, hasMore, loadMore, error } = useResults();

  // Lenis Smooth Scroll Configuration
  useEffect(() => {
    if (transitionActive) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: reducedMotion ? 0 : 1.2,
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

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      clearTimeout(refreshTimer);
      gsap.ticker.remove(ticker);
      lenis.off('scroll', ScrollTrigger.update);
      if (browserWindow.__lenis === lenis) delete browserWindow.__lenis;
      lenis.destroy();
    };
  }, [transitionActive]);

  // Tasteful GSAP Stagger Entrance Animations
  useEffect(() => {
    if (isLoading || results.length === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Hero elements entrance
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current.querySelectorAll('[data-hero-reveal]'),
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );
      }

      // Results cards stagger
      if (gridRef.current) {
        const cards = gridRef.current.querySelectorAll('[data-result-card]');
        gsap.fromTo(
          cards,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, [isLoading, results]);

  return (
    <main
      ref={pageRef}
      data-results-page
      className="relative min-h-screen w-full overflow-x-hidden bg-[#04060A] text-white selection:bg-[#008CFF] selection:text-white"
      style={{ pointerEvents: transitionActive ? 'none' : 'auto' }}
      aria-hidden={transitionActive}
    >
      <MainNavbar />

      {/* ======================================================== */}
      {/* 1. EDITORIAL HERO SECTION: TWO-COLUMN CLEAN IMPACT       */}
      {/* ======================================================== */}
      <section aria-labelledby="results-page-title" className="relative pt-32 pb-16 sm:pt-40 sm:pb-20 lg:pt-44 lg:pb-24">
        {/* Ambient Studio Backlight Glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[85vw] max-w-[1100px] h-[500px] opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at 50% 30%, rgba(0, 140, 255, 0.16) 0%, rgba(0, 100, 220, 0.04) 50%, transparent 75%)',
            filter: 'blur(95px)',
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          {/* Hero Two-Column Header Grid */}
          <div
            ref={heroRef}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end border-b border-white/[0.08] pb-12 sm:pb-16"
          >
            {/* Left Column: Headline */}
            <div className="lg:col-span-7 xl:col-span-8">
              {/* Kicker Pill */}
              <div
                data-hero-reveal
                className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#008CFF]/10 border border-[#008CFF]/25 mb-6"
              >
                <span className="w-2 h-2 rounded-full bg-[#008CFF] shadow-[0_0_8px_#008CFF]" />
                <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#008CFF] font-semibold">
                  PROVEN CLIENT IMPACT
                </span>
              </div>

              {/* Monolithic Typography */}
              <h1
                id="results-page-title"
                data-hero-reveal
                className="font-display font-black text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] xl:text-[6.25rem] uppercase leading-[0.9] tracking-[0.05em] text-[#F7F9FF]"
              >
                REAL WORK.{' '}
                <span className="block mt-1 sm:mt-2 text-[#008CFF] drop-shadow-[0_0_24px_rgba(0,140,255,0.3)]">
                  REAL RESULTS.
                </span>
              </h1>
            </div>

            {/* Right Column: Editorial Summary & Impact Badges */}
            <div data-hero-reveal className="lg:col-span-5 xl:col-span-4 flex flex-col justify-end lg:pl-4">
              <p className="font-sans text-sm sm:text-base text-white/70 font-light leading-relaxed mb-6">
                Verified commercial growth and audience traction engineered through cinematic video production. Every case study represents organic reach and tangible brand elevation across South India.
              </p>

              {/* Metric Highlights Strip */}
              <div className="grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-5">
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-white/40">
                    IMPACT MULTIPLIER
                  </span>
                  <span className="mt-1 block font-display text-2xl sm:text-3xl font-bold text-white tracking-[0.05em]">
                    10x–30x
                  </span>
                  <span className="text-[11px] text-white/50 font-light">Organic reach surge</span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-white/40">
                    AUDITED METRICS
                  </span>
                  <span className="mt-1 block font-display text-2xl sm:text-3xl font-bold text-[#008CFF] tracking-[0.05em]">
                    100%
                  </span>
                  <span className="text-[11px] text-white/50 font-light">Live Instagram data</span>
                </div>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* 2. RESULTS GRID: RESPONSIVE 1 / 2 / 3 COLUMN LAYOUT      */}
          {/* ======================================================== */}
          <div className="pt-12 sm:pt-16 lg:pt-20">
            {/* Loading State */}
            {isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-[380px] animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.02]"
                  />
                ))}
              </div>
            )}

            {/* Error State */}
            {!isLoading && error && results.length === 0 && (
              <div className="py-24 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#008CFF]">
                  Results could not be loaded at this time.
                </p>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && results.length === 0 && (
              <div className="py-24 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">
                  No published client results yet.
                </p>
              </div>
            )}

            {/* Populated Grid */}
            {!isLoading && results.length > 0 && (
              <div
                ref={gridRef}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
              >
                {results.map((result, idx) => (
                  <EditorialResultCard
                    key={result.id || idx}
                    result={result}
                    index={idx}
                  />
                ))}
              </div>
            )}

            {/* Optional Pagination / Load More */}
            {hasMore && (
              <div className="mt-16 text-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full border border-white/20 bg-white/[0.04] text-xs font-mono font-bold tracking-[0.2em] text-white uppercase hover:border-[#008CFF] hover:bg-[#008CFF]/10 transition-colors cursor-pointer"
                >
                  {isLoadingMore ? 'LOADING...' : 'VIEW MORE CASE STUDIES'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. CLIMAX CTA: READY TO COLLABORATE                      */}
      {/* ======================================================== */}
      <FinalCtaSection />

      {/* ======================================================== */}
      {/* 4. FOOTER                                                */}
      {/* ======================================================== */}
      <BrandShootsFooter />
    </main>
  );
};

export default ResultsPage;
