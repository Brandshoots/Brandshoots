import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMSContent } from '../../lib/cms/useCMSContent';
import { INITIAL_CONTACT_PAGE, INITIAL_SITE_SETTINGS } from '../../lib/cms/seedData';

gsap.registerPlugin(ScrollTrigger);

const sanitizeWhatsAppNumber = (...values: Array<string | undefined>): string => {
  for (const value of values) {
    const digits = (value || '').replace(/\D/g, '');
    if (/^\d{7,15}$/.test(digits)) return digits;
  }
  return INITIAL_SITE_SETTINGS.whatsappPhone;
};

const sanitizeTelephone = (value: string): string => {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, '');
  return `${trimmed.startsWith('+') ? '+' : ''}${digits}`;
};

interface FinalCtaSectionProps {
  onOpenContact?: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = () => {
  const { settings, contact } = useCMSContent();
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const contactGridRef = useRef<HTMLDivElement>(null);
  const whatsappPhone = sanitizeWhatsAppNumber(
    settings?.whatsappPhone,
    contact?.whatsappPhone,
    INITIAL_SITE_SETTINGS.whatsappPhone
  );
  const displayPhone =
    settings?.contactPhone || contact?.displayPhone || INITIAL_SITE_SETTINGS.contactPhone;
  const telephoneNumber =
    sanitizeTelephone(displayPhone) || sanitizeTelephone(INITIAL_SITE_SETTINGS.contactPhone);
  const cityState = contact?.cityState || INITIAL_CONTACT_PAGE.cityState;

  useEffect(() => {
    const context = gsap.context(() => {
      if (headlineRef.current) {
        gsap.fromTo(headlineRef.current.children, { opacity: 0, y: 28 }, {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', once: true },
        });
      }
      if (contactGridRef.current) {
        gsap.fromTo(contactGridRef.current.children, { opacity: 0, y: 18 }, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: contactGridRef.current, start: 'top 88%', once: true },
        });
      }
    }, sectionRef);
    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} id="cta" className="w-full border-b border-white/10 bg-[#0a0d12] py-12 text-white sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div ref={headlineRef} className="max-w-5xl">
          <h2 className="font-sans font-black uppercase text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-[4.75rem] xl:text-[5.5rem] leading-[0.94] tracking-[0.02em] text-[#F7F9FF]">
            <span className="block py-1">
              <span className="inline-block whitespace-normal md:whitespace-nowrap">
                LET'S CREATE SOMETHING
              </span>
            </span>
            <div className="relative inline-block mt-2 sm:mt-3">
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] max-w-[600px] h-[180%] pointer-events-none rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 50%, rgba(0, 140, 255, 0.16) 0%, rgba(0, 140, 255, 0.04) 50%, transparent 72%)',
                  filter: 'blur(45px)',
                }}
              />
              <span
                className="relative z-10 inline-block text-[#008CFF]"
                style={{
                  textShadow:
                    '0 0 18px rgba(0, 140, 255, 0.38), 0 0 36px rgba(0, 140, 255, 0.15)',
                }}
              >
                EXTRAORDINARY<span className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">.</span>
              </span>
            </div>
          </h2>
        </div>

        <div className="mt-14 flex flex-col gap-10 border-t border-white/20 pt-8 sm:mt-20 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="max-w-md font-sans font-light text-base leading-relaxed text-white/75">Start a conversation with the BrandShoots studio.</p>
            <Link to="/contact" className="mt-6 inline-flex items-center gap-3 border border-white/50 px-6 py-3 font-mono text-xs font-bold tracking-[0.2em] text-white transition-colors hover:border-[#008CFF] hover:bg-[#008CFF] uppercase">
              START YOUR PROJECT <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div ref={contactGridRef} className="grid w-full max-w-2xl grid-cols-1 gap-5 sm:grid-cols-3">
            <a href={`https://wa.me/${whatsappPhone}`} target="_blank" rel="noopener noreferrer" className="border-t border-white/25 pt-3 transition-colors hover:border-[#1497F5]">
              <MessageCircle className="mb-4 h-4 w-4 text-[#1497F5]" />
              <span className="block text-[10px] tracking-[0.14em] text-white/45 uppercase">WhatsApp</span>
              <span className="mt-1 block text-sm text-white">Direct Studio Chat</span>
            </a>
            <a href={`tel:${telephoneNumber}`} className="border-t border-white/25 pt-3 transition-colors hover:border-[#1497F5]">
              <Phone className="mb-4 h-4 w-4 text-[#1497F5]" />
              <span className="block text-[10px] tracking-[0.14em] text-white/45 uppercase">Hotline</span>
              <span className="mt-1 block text-sm text-white">{displayPhone}</span>
            </a>
            <div className="border-t border-white/25 pt-3">
              <MapPin className="mb-4 h-4 w-4 text-[#1497F5]" />
              <span className="block text-[10px] tracking-[0.14em] text-white/45 uppercase">Location</span>
              <span className="mt-1 block truncate text-sm text-white" title={cityState}>{cityState}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCtaSection;
