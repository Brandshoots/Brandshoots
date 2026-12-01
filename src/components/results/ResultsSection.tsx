import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useResults } from '../../lib/cms/useResults';
import { SimpleResultCard } from './SimpleResultCard';

gsap.registerPlugin(ScrollTrigger);

export const ResultsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { results, isLoading, error } = useResults();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || results.length === 0) return;

    const revealElements = section.querySelectorAll<HTMLElement>('[data-results-reveal]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(revealElements, { clearProps: 'all' });
      return;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        revealElements,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, section);

    return () => context.revert();
  }, [results]);

  const marqueeItems = useMemo(() => {
    if (results.length === 0) return [];
    if (results.length === 1) return [...results, ...results, ...results, ...results, ...results, ...results];
    if (results.length <= 3) return [...results, ...results, ...results, ...results];
    return [...results, ...results];
  }, [results]);

  if (!isLoading && (error || results.length === 0)) return null;

  return (
    <section
      ref={sectionRef}
      data-results-section="featured"
      aria-labelledby="featured-results-title"
      className="w-full overflow-hidden border-b border-white/10 bg-[#08090C] py-12 text-white sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div
          data-results-reveal
          className="flex flex-col gap-6 border-b border-white/15 pb-8 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <h2
              id="featured-results-title"
              className="font-display text-5xl uppercase leading-[0.9] tracking-[0.02em] text-white sm:text-7xl lg:text-8xl"
            >
              Real Work. <br />Real Results.
            </h2>
          </div>
          <p className="max-w-sm text-sm font-light leading-relaxed text-white/60 sm:text-right sm:text-base">
            Verified client growth. Click any card to view their Instagram account.
          </p>
        </div>
      </div>

      <div className="mt-10 w-full overflow-hidden">
        {isLoading ? (
          <div className="mx-auto flex max-w-[1380px] gap-6 px-5 sm:px-8 lg:px-12">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-[270px] w-[280px] shrink-0 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] sm:w-[350px]"
              />
            ))}
          </div>
        ) : (
          <div className="animate-client-marquee py-2">
            {marqueeItems.map((result, idx) => (
              <SimpleResultCard key={`${result.id}-${idx}`} result={result} />
            ))}
          </div>
        )}
      </div>

      {!isLoading && results.length > 0 && (
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div data-results-reveal className="mt-10 border-t border-white/15 pt-8 text-right">
            <Link
              to="/results"
              className="group inline-flex min-h-[44px] items-center gap-3 border-b border-[#1497F5] pb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:text-[#1497F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1497F5]"
            >
              View all results
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};

export default ResultsSection;
