import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CAMPUS_MEDIA } from '../assets/media';
import { EASE_EDITORIAL } from './motion';
import { SocietySpotlightDeck, type SocietyHighlight } from './SocietySpotlightDeck';

interface HeroSectionProps {
  onSelectSociety?: (society: SocietyHighlight) => void;
}

export function HeroSection({ onSelectSociety }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);

  const scrollTo = (id: string, fallbackRoute?: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (fallbackRoute) {
      navigate(fallbackRoute);
    }
  };

  const handleSocietyClick = (society: SocietyHighlight) => {
    if (onSelectSociety) {
      onSelectSociety(society);
    } else {
      scrollTo('clubs', '/clubs');
    }
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#090A0E] px-5 pt-28 pb-16 sm:px-8 lg:min-h-[100svh] lg:px-12"
    >
      {/* Full-Bleed Real NIT Rourkela Main Building Photograph in Background */}
      <div className="pointer-events-none absolute inset-0">
        <motion.img
          src={CAMPUS_MEDIA.nitrMainBuilding}
          alt="National Institute of Technology Rourkela Main Building"
          style={{ y: prefersReducedMotion ? '0%' : bgParallaxY }}
          className="h-[112%] w-full -translate-y-[4%] object-cover object-[50%_46%] opacity-55"
        />

        {/* Deep cinematic radial vignette — frames the NIT Rourkela Main Building cleanly behind centered text */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 50% 48%, rgba(9, 10, 14, 0.56) 0%, rgba(9, 10, 14, 0.78) 68%, rgba(9, 10, 14, 0.94) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(9, 10, 14, 0.72) 0%, rgba(9, 10, 14, 0.12) 28%, rgba(9, 10, 14, 0.25) 75%, rgba(9, 10, 14, 0.96) 100%)',
          }}
        />
      </div>

      {/* Centered High-Impact Typography & Pill CTAs */}
      <div className="relative z-20 mx-auto flex max-w-3xl flex-col items-center text-center">
        <motion.p
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05, ease: EASE_EDITORIAL }}
          className="mb-5 text-[11px] font-semibold tracking-[0.24em] text-white/75 uppercase"
        >
          NIT Rourkela · Student Activity Centre
        </motion.p>

        <motion.h1
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.12, ease: EASE_EDITORIAL }}
          className="text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.85rem]"
        >
          <span className="sm:whitespace-nowrap">
            Ready to <span className="text-[#E04F44]">transform</span> your
          </span>
          <br />
          Campus experience?
        </motion.h1>

        <motion.p
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.68, delay: 0.22, ease: EASE_EDITORIAL }}
          className="mt-5 max-w-xl text-sm font-normal leading-relaxed text-white/80 sm:text-base lg:text-lg"
        >
          Whether you&apos;re a student discovering clubs and inductions or a club leader
          coordinating events and workspaces — Campus Connect is built for NIT Rourkela.
        </motion.p>

        {/* Rounded Pill CTA Buttons */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.68, delay: 0.32, ease: EASE_EDITORIAL }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            type="button"
            onClick={() => scrollTo('clubs', '/clubs')}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#B83B3B] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#922E32]/40 transition-all duration-300 hover:bg-[#D4443C] hover:shadow-xl hover:shadow-[#922E32]/50"
          >
            <span>Explore Clubs</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => scrollTo('events', '/events')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:border-white/55 hover:bg-white/18"
          >
            <span>Explore Events</span>
          </button>
        </motion.div>
      </div>

      {/* 4 Floating Society Cards Positioned Around the Center (Desktop) & 2x2 Below CTAs (Mobile) */}
      <SocietySpotlightDeck onSelectSociety={handleSocietyClick} />
    </section>
  );
}
