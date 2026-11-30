import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMSContent } from '../../lib/cms/useCMSContent';

gsap.registerPlugin(ScrollTrigger);

export interface TestimonialItem {
  id: string;
  client: string;
  author: string;
  role: string;
  quote: string;
  imageUrl: string;
  buttonUrl?: string;
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  { id: 'bags-world', client: 'Bags World', author: 'Rajesh Jain', role: 'Founder & CEO', quote: 'The energy, pacing, and visual command they brought to our commercial films was electric. They gave our retail presence a nationwide luxury aura.', imageUrl: '/clients/optimized/Bags World Logo.webp', buttonUrl: '/portfolio' },
  { id: 'viswatuff', client: 'Viswatuff Glass', author: 'Visweswara Rao', role: 'Managing Director', quote: 'BrandShoots completely elevated our industrial products. The film didn’t just showcase glass — it felt like an international luxury architectural showcase.', imageUrl: '/clients/optimized/Viswatuff Glass Logo.webp', buttonUrl: '/portfolio' },
  { id: 'aabharan', client: 'Aabharan Jewellers', author: 'Kiran Kumar', role: 'Creative Director', quote: 'Their visual direction captured the heritage and intricate craftsmanship of our temple jewelry with breathtaking nuance. Pure luxury in every frame.', imageUrl: '/clients/optimized/Aabharan Logo.webp', buttonUrl: '/portfolio' },
  { id: 'shanti-pipes', client: 'Shanti Pipes', author: 'Santhi Ramudu', role: 'Executive Director', quote: 'A masterclass in industrial visual storytelling. Heavy infrastructure manufacturing looked dynamic, futuristic, and commanding.', imageUrl: '/clients/optimized/Shanti Pipes.webp', buttonUrl: '/portfolio' },
  { id: 'jain-beauty', client: 'Jain Beauty Studio', author: 'Pooja Jain', role: 'Brand Lead', quote: 'Every single frame was high-fashion editorial art. BrandShoots architects an entire visual culture for your brand that resonates deeply.', imageUrl: '/clients/optimized/Jain Beauty Logo.webp', buttonUrl: '/portfolio' },
  { id: 'sb-ventures', client: 'SB Ventures', author: 'Siva Balaji', role: 'Founder', quote: 'BrandShoots brought cinematic firepower to our brand campaigns. The viral pacing and Hollywood-grade color work created an immediate commercial breakthrough.', imageUrl: '/clients/optimized/SB Ventures Logo.webp', buttonUrl: '/portfolio' },
  { id: 'sahana-dryfruits', client: 'Sahana Dry Fruits', author: 'Sahana Reddy', role: 'Managing Partner', quote: 'The crisp vertical reel storytelling gave our premium packaging the luxury spotlight it needed. Transformed our seasonal commercial rollouts.', imageUrl: '/clients/optimized/Sahana Logo.webp', buttonUrl: '/portfolio' },
  { id: 'tea3-official', client: 'Tea3 Official', author: 'Vikram Varma', role: 'Operations Head', quote: 'The visual energy BrandShoots brings to retail beverages is unmatched. High tempo, vibrant color grading, and organic content that converts viewers.', imageUrl: '/clients/optimized/T3 Logo.webp', buttonUrl: '/portfolio' },
];

export const TestimonialsSection3D: React.FC = () => {
  const { testimonials: cmsTestimonials } = useCMSContent();
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const activeTestimonials = useMemo<TestimonialItem[]>(() => {
    const mapped: TestimonialItem[] = cmsTestimonials
      .filter((testimonial) => testimonial.visible !== false)
      .map((testimonial, index) => {
        const fallback = DEFAULT_TESTIMONIALS.find((item) =>
          item.client.toLowerCase().includes(testimonial.client.toLowerCase()) ||
          testimonial.client.toLowerCase().includes(item.client.toLowerCase())
        ) || DEFAULT_TESTIMONIALS[index % DEFAULT_TESTIMONIALS.length];

        return {
          id: testimonial.id || `cms-t-${index}`,
          client: testimonial.client || fallback.client,
          author: testimonial.author || fallback.author,
          role: testimonial.role || fallback.role,
          quote: testimonial.quote || fallback.quote,
          imageUrl: fallback.imageUrl,
          buttonUrl: '/portfolio',
        };
      });

    if (mapped.length > 0 && mapped.length < 4) {
      for (const fallbackItem of DEFAULT_TESTIMONIALS) {
        if (mapped.length >= 4) break;
        const alreadyIncluded = mapped.some(
          (item) =>
            item.id === fallbackItem.id ||
            item.client.toLowerCase() === fallbackItem.client.toLowerCase()
        );
        if (!alreadyIncluded) {
          mapped.push(fallbackItem);
        }
      }
    }

    return mapped;
  }, [cmsTestimonials]);

  const marqueeItems = useMemo(() => {
    if (activeTestimonials.length === 0) return [];
    if (activeTestimonials.length <= 2) {
      return [...activeTestimonials, ...activeTestimonials, ...activeTestimonials, ...activeTestimonials];
    }
    return [...activeTestimonials, ...activeTestimonials];
  }, [activeTestimonials]);

  useEffect(() => {
    if (!sectionRef.current || !headerRef.current) return;
    const context = gsap.context(() => {
      gsap.fromTo(headerRef.current!.children, { opacity: 0, y: 22 }, {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 82%', once: true },
      });
    }, sectionRef);
    return () => context.revert();
  }, []);

  if (activeTestimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="w-full overflow-hidden border-b border-white/10 bg-[#08090C] py-12 text-white sm:py-16"
    >
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div ref={headerRef} className="mb-10 flex items-end justify-between gap-6 border-b border-white/20 pb-8">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-black uppercase tracking-[0.02em]">
            TESTIMONIALS<span className="text-[#008CFF]">.</span>
          </h2>
          <span className="hidden font-mono text-xs uppercase tracking-[0.24em] font-semibold text-white/50 sm:block">
            WHAT LEADERS SAY
          </span>
        </div>
      </div>

      <div
        className="w-full overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
        }}
      >
        <div className="animate-client-marquee py-2">
          {marqueeItems.map((testimonial, index) => (
            <article
              key={`${testimonial.id}-${index}`}
              className={`mr-5 flex min-h-[300px] w-[290px] shrink-0 flex-col justify-between border border-white/15 bg-[#0d1015] p-6 transition-colors duration-300 hover:border-[#008CFF]/60 sm:w-[310px] sm:p-7 ${
                index % 4 === 0 ? 'border-t-2 border-t-[#008CFF]' : ''
              }`}
            >
              <div>
                <p className="font-sans font-light text-base leading-relaxed text-white/85">
                  “{testimonial.quote}”
                </p>
              </div>
              <div className="mt-8 flex items-center gap-4 border-t border-white/10 pt-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/[0.06] p-1.5 shadow-inner">
                  <img
                    src={testimonial.imageUrl}
                    alt={testimonial.client}
                    width={40}
                    height={40}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-sans text-sm font-bold text-white">{testimonial.author}</p>
                  <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase">
                    {testimonial.role}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs font-semibold tracking-wider text-[#008CFF]">
                    {testimonial.client}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection3D;
