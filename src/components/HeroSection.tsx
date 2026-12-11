import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { CAMPUS_MEDIA } from '../assets/media';
import { ImagePanels } from './ImagePanels';
import { EASE_EDITORIAL } from './motion';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const panelParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  const scrollTo = (id: string, fallbackRoute?: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (fallbackRoute) {
      navigate(fallbackRoute);
    }
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#101116] lg:h-[100svh] lg:min-h-[700px] lg:max-h-[1020px]"
    >
      {/* Left-side Full-Bleed Campus Architecture Photography + Rich SAC Burgundy Overlay */}
      <div className="pointer-events-none absolute inset-0 lg:w-[68vw]">
        <motion.img
          src={CAMPUS_MEDIA.heroCampus}
          alt="Indian college campus Student Activity Centre architecture"
          style={{ y: prefersReducedMotion ? '0%' : bgParallaxY }}
          className="h-[115%] w-full -translate-y-[5%] object-cover object-center"
        />

        {/* Deep burgundy + charcoal translucent architectural glaze matching SAC aesthetic */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(115deg, rgba(16, 17, 22, 0.72) 0%, rgba(146, 46, 50, 0.78) 46%, rgba(146, 46, 50, 0.64) 100%)',
          }}
        />

        {/* Subtle vertical contrast vignette for crisp top navbar & editorial text readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 17, 22, 0.58) 0%, rgba(16, 17, 22, 0.14) 28%, rgba(16, 17, 22, 0.2) 72%, rgba(16, 17, 22, 0.68) 100%)',
          }}
        />
      </div>

      {/* Main Editorial Left Content (55-60% visual territory, clean spacing from diagonal blades) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pt-28 pb-6 sm:px-8 lg:px-12 lg:pt-24 lg:pb-16">
        <div className="w-full max-w-xl lg:w-[50vw] lg:max-w-[680px]">
          {/* Subtle Institutional Eyebrow */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: EASE_EDITORIAL }}
            className="mb-6 flex items-center gap-3"
          >
            <span className="h-[2px] w-8 bg-white/85" aria-hidden="true" />
            <span className="text-[11px] font-semibold tracking-[0.24em] text-white/85 uppercase">
              NIT Rourkela · Student Activity Centre
            </span>
          </motion.div>

          {/* Editorial Display Headline */}
          <motion.h1
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease: EASE_EDITORIAL }}
            className="text-[2.6rem] font-semibold leading-[1.06] tracking-[-0.032em] text-white sm:text-5xl lg:text-[3.45rem] xl:text-[4.15rem]"
          >
            <span className="block sm:whitespace-nowrap">One Campus.</span>
            <span className="block text-white/95">Every Opportunity.</span>
          </motion.h1>

          {/* Supporting Copy */}
          <motion.p
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.26, ease: EASE_EDITORIAL }}
            className="mt-6 max-w-lg text-base font-normal leading-relaxed text-white/85 sm:text-lg"
          >
            Campus Connect unifies every NIT Rourkela club, society, event, induction, and member
            workspace—replacing scattered WhatsApp groups and links with one connected platform.
          </motion.p>

          {/* Dual Editorial CTAs */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.36, ease: EASE_EDITORIAL }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => scrollTo('clubs', '/clubs')}
              className="group inline-flex cursor-pointer items-center gap-3 bg-white px-7 py-4 text-xs font-semibold tracking-[0.18em] text-[#101116] uppercase transition-all duration-300 hover:bg-[#101116] hover:text-white"
            >
              <span>Explore Clubs</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo('events', '/events')}
              className="group inline-flex cursor-pointer items-center gap-3 border border-white/55 bg-[#101116]/25 px-7 py-4 text-xs font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-xs transition-all duration-300 hover:border-white hover:bg-white/15"
            >
              <span>Explore Events</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </motion.div>
        </div>
      </div>

      {/* Right Side: 4 Tall Overlapping Diagonal Photographic Panels */}
      <ImagePanels parallaxY={panelParallaxY} />

      {/* Subtle Animated Scroll Indicator */}
      <motion.button
        type="button"
        onClick={() => scrollTo('about')}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75, duration: 0.6 }}
        aria-label="Scroll to About section"
        className="group absolute bottom-7 left-5 z-20 hidden cursor-pointer items-center gap-3 text-white/75 transition-colors hover:text-white sm:left-8 lg:left-12 lg:inline-flex"
      >
        <span className="relative flex h-9 w-5 items-start justify-center border border-white/40 pt-1.5">
          <motion.span
            animate={prefersReducedMotion ? undefined : { y: [0, 12, 0], opacity: [1, 0.25, 1] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            className="h-2 w-[2px] bg-white"
          />
        </span>
        <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
          Scroll to explore
        </span>
        <ChevronDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
      </motion.button>
    </section>
  );
}
