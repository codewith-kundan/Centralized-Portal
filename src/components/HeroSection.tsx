import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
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
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#101116] lg:min-h-[720px]"
    >
      {/* Full-Bleed Real NIT Rourkela Main Building Photograph */}
      <div className="pointer-events-none absolute inset-0">
        <motion.img
          src={CAMPUS_MEDIA.nitrMainBuilding}
          alt="National Institute of Technology Rourkela Main Building"
          style={{ y: prefersReducedMotion ? '0%' : bgParallaxY }}
          className="h-[112%] w-full -translate-y-[4%] object-cover object-[50%_45%]"
        />

        {/* Clean, natural editorial darkening so text reads crisply while NIT Rourkela Main Building stands proud */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(16, 17, 22, 0.88) 0%, rgba(16, 17, 22, 0.62) 48%, rgba(16, 17, 22, 0.45) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 17, 22, 0.62) 0%, rgba(16, 17, 22, 0.08) 32%, rgba(16, 17, 22, 0.22) 74%, rgba(16, 17, 22, 0.85) 100%)',
          }}
        />
      </div>

      {/* Clean, Simple Two-Column Composition */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pt-28 pb-14 sm:px-8 lg:px-12 lg:pt-28 lg:pb-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Side: Calm, Pure Editorial Typography */}
          <div className="lg:col-span-6">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE_EDITORIAL }}
              className="mb-5 flex items-center gap-3"
            >
              <span className="h-[2px] w-7 bg-[#B83B3B]" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-white/85 uppercase">
                NIT Rourkela · Student Activity Centre
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.12, ease: EASE_EDITORIAL }}
              className="text-[2.7rem] font-semibold leading-[1.06] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.75rem] xl:text-[4.35rem]"
            >
              <span className="block">One Campus.</span>
              <span className="block text-white/95">Every Opportunity.</span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.22, ease: EASE_EDITORIAL }}
              className="mt-6 max-w-lg text-base font-normal leading-relaxed text-white/85 sm:text-lg"
            >
              Discover clubs, explore inductions, participate in campus events, and collaborate
              inside your club workspaces—all in one place for NIT Rourkela.
            </motion.p>

            {/* Simple High-Contrast Dual CTAs */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.32, ease: EASE_EDITORIAL }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => scrollTo('clubs', '/clubs')}
                className="group inline-flex cursor-pointer items-center gap-3 bg-white px-7 py-4 text-xs font-semibold tracking-[0.18em] text-[#101116] uppercase transition-colors duration-300 hover:bg-[#922E32] hover:text-white"
              >
                <span>Explore Clubs</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('events', '/events')}
                className="group inline-flex cursor-pointer items-center gap-3 border border-white/50 bg-[#101116]/30 px-7 py-4 text-xs font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-xs transition-colors duration-300 hover:border-white hover:bg-white/15"
              >
                <span>Explore Events</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>

          {/* Right Side: 4 Clean Frameless Vertical Society Strips (Hover to Expand) */}
          <div className="lg:col-span-6">
            <SocietySpotlightDeck onSelectSociety={handleSocietyClick} />
          </div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <motion.button
        type="button"
        onClick={() => scrollTo('about')}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.65, duration: 0.6 }}
        aria-label="Scroll to About section"
        className="group absolute bottom-6 left-5 z-20 hidden cursor-pointer items-center gap-2.5 text-white/75 transition-colors hover:text-white sm:left-8 lg:left-12 lg:inline-flex"
      >
        <ChevronDown className="h-4 w-4 text-white/80 transition-transform duration-300 group-hover:translate-y-0.5" />
        <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
          Scroll to explore
        </span>
      </motion.button>
    </section>
  );
}
