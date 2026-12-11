import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, MapPin } from 'lucide-react';
import { CAMPUS_MEDIA } from '../assets/media';
import { usePlatform } from '../context/PlatformContext';
import { getEventLifecycle } from '../utils/permissions';
import { EASE_EDITORIAL } from './motion';
import { SocietySpotlightDeck, type SocietyHighlight } from './SocietySpotlightDeck';

interface HeroSectionProps {
  onSelectSociety?: (society: SocietyHighlight) => void;
}

export function HeroSection({ onSelectSociety }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const { state } = usePlatform();
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);

  const clubCount = state.clubs.filter((c) => c.isVisible).length;
  const openInductionCount = state.clubs.filter(
    (c) => c.isVisible && c.inductionStatus === 'OPEN'
  ).length;
  const upcomingEventCount = state.events.filter(
    (e) => getEventLifecycle(e) !== 'Completed'
  ).length;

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
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0D0F14] lg:min-h-[760px]"
    >
      {/* Full-Bleed Real NIT Rourkela Main Building Architectural Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <motion.img
          src={CAMPUS_MEDIA.nitrMainBuilding}
          alt="National Institute of Technology Rourkela Main Building"
          style={{
            y: prefersReducedMotion ? '0%' : bgParallaxY,
            scale: prefersReducedMotion ? 1 : bgScale,
          }}
          className="h-[112%] w-full -translate-y-[4%] object-cover object-[50%_46%]"
        />

        {/* Refined Obsidian Editorial Scrim — Preserves Iconic NIT Rourkela Maroon Center Tower Visibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(102deg, rgba(13, 15, 20, 0.92) 0%, rgba(13, 15, 20, 0.72) 44%, rgba(13, 15, 20, 0.48) 65%, rgba(13, 15, 20, 0.82) 100%)',
          }}
        />

        {/* Top & Bottom Contrast Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(13, 15, 20, 0.72) 0%, rgba(13, 15, 20, 0.14) 30%, rgba(13, 15, 20, 0.25) 72%, rgba(13, 15, 20, 0.95) 100%)',
          }}
        />

        {/* Subtle Architectural Grid Hairlines */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '120px 120px',
          }}
        />
      </div>

      {/* Main Two-Column Original Editorial Split */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pt-28 pb-10 sm:px-8 lg:px-12 lg:pt-32 lg:pb-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Identity Column */}
          <div className="lg:col-span-6">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE_EDITORIAL }}
              className="mb-6 inline-flex items-center gap-2.5 border border-white/18 bg-[#0D0F14]/65 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <MapPin className="h-3.5 w-3.5 text-[#B83B3B]" />
              <span className="text-[10px] font-semibold tracking-[0.22em] text-white/90 uppercase">
                NIT Rourkela · Student Activity Centre
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.14, ease: EASE_EDITORIAL }}
              className="text-[2.65rem] font-semibold leading-[1.04] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.65rem] xl:text-[4.25rem]"
            >
              <span className="block">One Campus.</span>
              <span className="mt-1 block text-white/95">
                Every{' '}
                <span className="relative inline-block">
                  Opportunity.
                  <motion.span
                    initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, delay: 0.55, ease: EASE_EDITORIAL }}
                    style={{ originX: 0 }}
                    className="absolute right-0 -bottom-1 left-0 h-[3px] bg-[#B83B3B]"
                  />
                </span>
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE_EDITORIAL }}
              className="mt-7 max-w-lg text-base font-normal leading-relaxed text-white/85 sm:text-lg"
            >
              Campus Connect unifies NIT Rourkela&apos;s clubs, societies, events, inductions, and
              private member workspaces—replacing scattered WhatsApp groups and links with one calm,
              connected platform.
            </motion.p>

            {/* Dual Editorial CTAs */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: EASE_EDITORIAL }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => scrollTo('clubs', '/clubs')}
                className="group inline-flex cursor-pointer items-center gap-3 bg-[#922E32] px-7 py-4 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-all duration-300 hover:bg-[#B83B3B]"
              >
                <span>Find Your Clubs</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('events', '/events')}
                className="group inline-flex cursor-pointer items-center gap-3 border border-white/35 bg-[#0D0F14]/55 px-7 py-4 text-xs font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white hover:text-[#101116]"
              >
                <span>Upcoming Events</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </motion.div>

            {/* Live Platform Pulse Strip (Real Dynamic Counts from Live Shared State) */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.44, ease: EASE_EDITORIAL }}
              className="mt-10 grid max-w-md grid-cols-3 divide-x divide-white/15 border border-white/15 bg-[#0D0F14]/65 backdrop-blur-sm"
            >
              <div className="px-4 py-3">
                <p className="text-xl font-semibold text-white">{clubCount}</p>
                <p className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-white/65 uppercase">
                  Active Clubs
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xl font-semibold text-emerald-400">{openInductionCount}</p>
                <p className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-white/65 uppercase">
                  Open Inductions
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xl font-semibold text-white">{upcomingEventCount}</p>
                <p className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-white/65 uppercase">
                  Live Events
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Original 4-Society Interactive Architectural Showcase */}
          <div className="lg:col-span-6">
            <SocietySpotlightDeck onSelectSociety={handleSocietyClick} />
          </div>
        </div>
      </div>

      {/* Bottom Architectural Location Bar + Scroll Indicator */}
      <div className="relative z-20 border-t border-white/12 bg-[#0D0F14]/70 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 sm:px-8 lg:px-12">
          <button
            type="button"
            onClick={() => scrollTo('about')}
            aria-label="Scroll to About section"
            className="group inline-flex cursor-pointer items-center gap-2.5 text-[11px] font-medium tracking-[0.2em] text-white/75 uppercase transition-colors hover:text-white"
          >
            <ChevronDown className="h-3.5 w-3.5 text-[#B83B3B] transition-transform duration-300 group-hover:translate-y-0.5" />
            <span>Scroll to explore campus</span>
          </button>

          <p className="hidden font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase sm:block">
            Main Academic Building · Rourkela, Odisha · 22.2530° N, 84.9016° E
          </p>
        </div>
      </div>
    </section>
  );
}
