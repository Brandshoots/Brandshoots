import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMSContent } from '../../lib/cms/useCMSContent';
import { CMSMetricItem } from '../../types/cms';

gsap.registerPlugin(ScrollTrigger);

export interface MetricItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  sublabel: string;
}

export const BRAND_METRICS: MetricItem[] = [
  { id: 'meta-ads', value: 20, suffix: 'L+', label: 'Meta Ads', sublabel: 'Ad Spend & Scale' },
  { id: 'brands-experience', value: 30, suffix: '+', label: 'Brands Experience', sublabel: 'Industry Leaders Scaled' },
  { id: 'views', value: 100, suffix: 'M+', label: 'Organic Views', sublabel: 'High-Retention Reach' },
  { id: 'followers', value: 500, suffix: 'K+', label: 'Followers', sublabel: 'Audience Community Built' },
];

interface MetricCardProps {
  metric: MetricItem | CMSMetricItem;
  index: number;
  isTriggered: boolean;
  compact?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({ metric, index, isTriggered, compact = false }) => {
  const numberRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const numberEl = numberRef.current;
    const cardEl = cardRef.current;
    if (!numberEl) return;

    if (!isTriggered) {
      numberEl.textContent = '0';
      if (cardEl) gsap.set(cardEl, { opacity: 0, y: 20 });
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      numberEl.textContent = String(metric.value);
      if (cardEl) gsap.set(cardEl, { opacity: 1, y: 0 });
      return;
    }

    const counter = { value: 0 };
    const animation = gsap.to(counter, {
      value: metric.value,
      duration: 1.8,
      delay: index * 0.1,
      ease: 'power3.out',
      onUpdate: () => {
        if (numberRef.current) {
          numberRef.current.textContent = Math.round(counter.value).toString();
        }
      },
    });
    let cardAnimation: gsap.core.Tween | undefined;
    if (cardEl) {
      cardAnimation = gsap.fromTo(
        cardEl,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.75, delay: index * 0.1, ease: 'power3.out' }
      );
    }
    return () => {
      animation.kill();
      cardAnimation?.kill();
    };
  }, [index, isTriggered, metric.value]);

  return (
    <article ref={cardRef} className={`border-t border-white/25 ${compact ? 'py-5' : 'py-7 sm:py-9'}`}>
      <div className="flex items-baseline gap-1">
        <span ref={numberRef} className="text-5xl sm:text-6xl lg:text-7xl font-sans font-black leading-none tracking-[0.02em] text-white tabular-nums">0</span>
        <span className="text-2xl sm:text-3xl font-sans font-black leading-none text-[#008CFF]">{metric.suffix}</span>
      </div>
      <h3 className="mt-4 font-mono text-xs uppercase tracking-[0.2em] font-semibold text-white/90">{metric.label}</h3>
      <p className="mt-1.5 font-sans font-light text-sm text-white/60 leading-relaxed">{metric.sublabel}</p>
    </article>
  );
};

export const BrandMetricsGrid: React.FC<{
  isTriggered?: boolean;
  compact?: boolean;
  className?: string;
  items?: (MetricItem | CMSMetricItem)[];
}> = ({ isTriggered = true, compact = false, className = '', items }) => {
  const displayItems = items && items.length > 0 ? items : BRAND_METRICS;

  return (
    <div className={`grid w-full grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-x-10 ${className}`}>
      {displayItems.map((metric, index) => (
        <MetricCard key={metric.id || index} metric={metric} index={index} isTriggered={isTriggered} compact={compact} />
      ))}
    </div>
  );
};

export const BrandMetricsSection: React.FC<{ className?: string; id?: string }> = ({ className = '', id = 'metrics' }) => {
  const { metrics } = useCMSContent();
  const sectionRef = useRef<HTMLElement>(null);
  const [isTriggered, setIsTriggered] = useState(false);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    // Trigger only when the section is genuinely visible in the viewport (works reliably with Lenis & deferred mounting)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsTriggered(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(sectionEl);

    return () => {
      observer.disconnect();
    };
  }, []);

  const titlePrefix = metrics?.titlePrefix ?? 'DATA &';
  const titleHighlight = metrics?.titleHighlight ?? 'SCALE';
  const titleSuffix = metrics?.titleSuffix ?? 'THAT MATTERS.';
  const description =
    metrics?.description ??
    'From high-stakes commercial films to algorithmic viral retention systems, our productions translate directly into measurable audience growth and ROI.';
  const items =
    metrics?.items && metrics.items.length > 0
      ? metrics.items.filter((item) => item.visible !== false)
      : BRAND_METRICS;

  return (
    <section id={id} ref={sectionRef} aria-label="PROVEN TRACK RECORD" className={`w-full border-b border-white/10 bg-[#08090C] py-12 text-white sm:py-16 ${className}`}>
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="mb-14 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-sans font-black uppercase leading-[0.92] tracking-[0.02em]">
            {titlePrefix} <span className="text-[#008CFF]">{titleHighlight}</span> {titleSuffix}
          </h2>
          <p className="max-w-xl font-sans font-light text-sm sm:text-base text-white/75 leading-relaxed lg:justify-self-end">
            {description}
          </p>
        </div>
        <BrandMetricsGrid isTriggered={isTriggered} compact={false} items={items} />
      </div>
    </section>
  );
};

export default BrandMetricsSection;
