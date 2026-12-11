import { motion, useReducedMotion } from 'framer-motion';
import { CAMPUS_MEDIA } from '../assets/media';
import type { SocietyCategory } from '../types/platform';
import { EASE_EDITORIAL } from './motion';

export interface SocietyHighlight {
  id: string;
  name: string;
  tagline: string;
  image: string;
  filterCategory: 'All' | SocietyCategory;
  filterInterest?: string;
  desktopPosClass: string;
  floatDelay: number;
  floatRange: number;
  rotateClass: string;
}

const FOUR_SOCIETIES: SocietyHighlight[] = [
  {
    id: 'soc-technical',
    name: 'Technical Society',
    tagline: 'Cyborg, OpenCode, Webwiz, Udaan, SAE & E-Cell',
    image: CAMPUS_MEDIA.societyCardTechnical,
    filterCategory: 'Technical Society',
    desktopPosClass: 'top-[15%] left-[2.5%] xl:left-[4%] w-[215px] lg:w-[235px] xl:w-[270px]',
    floatDelay: 0,
    floatRange: 8,
    rotateClass: '-rotate-[2deg]',
  },
  {
    id: 'soc-cultural',
    name: 'Literary and Cultural Society',
    tagline: 'Clarion, Monday Morning, Pantomime, Synergy & Aasra',
    image: CAMPUS_MEDIA.societyCardCultural,
    filterCategory: 'Literary and Cultural Society',
    desktopPosClass: 'top-[16%] right-[2.5%] xl:right-[4%] w-[215px] lg:w-[235px] xl:w-[270px]',
    floatDelay: 0.7,
    floatRange: 9,
    rotateClass: 'rotate-[2deg]',
  },
  {
    id: 'soc-film-music',
    name: 'Film and Music Society',
    tagline: 'Euphony, Heartbeats, Third Eye, Cinematics & Ritvic',
    image: CAMPUS_MEDIA.societyCardFilmMusic,
    filterCategory: 'Film and Music Society',
    desktopPosClass: 'bottom-[9%] left-[4%] xl:left-[6.5%] w-[220px] lg:w-[240px] xl:w-[275px]',
    floatDelay: 1.3,
    floatRange: 7,
    rotateClass: 'rotate-[1.5deg]',
  },
  {
    id: 'soc-sports',
    name: 'Games and Sports Society',
    tagline: 'The Knights Club, Athletics, Courts & Vriddhi',
    image: CAMPUS_MEDIA.societyCardSports,
    filterCategory: 'Games and Sports Society',
    desktopPosClass: 'bottom-[10%] right-[4%] xl:right-[6.5%] w-[215px] lg:w-[235px] xl:w-[270px]',
    floatDelay: 0.4,
    floatRange: 8,
    rotateClass: '-rotate-[1.5deg]',
  },
];

interface SocietySpotlightDeckProps {
  onSelectSociety: (society: SocietyHighlight) => void;
}

/**
 * 4 floating interactive society photography cards gently drifting around the
 * centered hero typography, with the real NIT Rourkela Main Building visible behind.
 */
export function SocietySpotlightDeck({ onSelectSociety }: SocietySpotlightDeckProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      {/* Desktop: 4 Floating Society Cards Scattered Cleanly Around the Center Copy */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
        {FOUR_SOCIETIES.map((soc, idx) => (
          <motion.div
            key={soc.id}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 24, scale: 0.94 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    y: [0, -soc.floatRange, 0],
                  }
            }
            transition={{
              opacity: { duration: 0.75, delay: 0.15 + idx * 0.1, ease: EASE_EDITORIAL },
              scale: { duration: 0.75, delay: 0.15 + idx * 0.1, ease: EASE_EDITORIAL },
              y: {
                duration: 5.5 + idx * 0.6,
                delay: soc.floatDelay,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
            className={`pointer-events-auto absolute ${soc.desktopPosClass} ${soc.rotateClass}`}
          >
            <button
              type="button"
              onClick={() => onSelectSociety(soc)}
              aria-label={`Explore ${soc.name}`}
              className="group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-[#101116] text-left shadow-2xl shadow-black/65 transition-all duration-400 ease-out hover:z-30 hover:scale-[1.06] hover:rotate-0 hover:border-[#D9463E]/80 hover:shadow-[0_24px_60px_rgba(0,0,0,0.8)] focus:outline-none"
            >
              <img
                src={soc.image}
                alt={soc.name}
                className="h-full w-full object-cover opacity-85 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/80" />

              <div className="pointer-events-none absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold tracking-tight text-white">
                    {soc.name}
                  </p>
                  <p className="text-[10px] text-white/70">{soc.tagline}</p>
                </div>
                <span className="translate-x-1 text-[10px] font-semibold text-[#F87171] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                  Explore →
                </span>
              </div>
            </button>
          </motion.div>
        ))}
      </div>

      {/* Tablet & Mobile: Clean 2x2 Floating Cluster Below Centered Hero CTAs */}
      <div className="relative z-20 mx-auto mt-10 grid w-full max-w-lg grid-cols-2 gap-3 lg:hidden">
        {FOUR_SOCIETIES.map((soc, idx) => (
          <motion.button
            key={`mobile-${soc.id}`}
            type="button"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.25 + idx * 0.08, ease: EASE_EDITORIAL }}
            onClick={() => onSelectSociety(soc)}
            aria-label={`Explore ${soc.name}`}
            className="group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-[#101116] text-left shadow-xl shadow-black/50"
          >
            <img
              src={soc.image}
              alt={soc.name}
              className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute right-2.5 bottom-2.5 left-2.5">
              <p className="text-xs font-semibold text-white">{soc.name}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </>
  );
}
