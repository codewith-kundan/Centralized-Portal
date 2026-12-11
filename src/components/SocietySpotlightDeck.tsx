import { useState } from 'react';
import { motion } from 'framer-motion';
import { CAMPUS_MEDIA } from '../assets/media';
import type { SocietyCategory } from '../types/platform';
import { EASE_EDITORIAL } from './motion';

export interface SocietyHighlight {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  image: string;
  filterCategory: 'All' | SocietyCategory;
  filterInterest?: string;
}

const FOUR_SOCIETIES: SocietyHighlight[] = [
  {
    id: 'soc-technical',
    name: 'Technical Society',
    shortName: 'Technical',
    tagline: 'Robotics, Coding & Hardware',
    image: CAMPUS_MEDIA.societyCardTechnical,
    filterCategory: 'Technical',
  },
  {
    id: 'soc-cultural',
    name: 'Literary & Cultural',
    shortName: 'Cultural',
    tagline: 'Theatre, Debate & Arts',
    image: CAMPUS_MEDIA.societyCardCultural,
    filterCategory: 'Cultural',
  },
  {
    id: 'soc-film-music',
    name: 'Film & Music',
    shortName: 'Film & Music',
    tagline: 'Cinema, Lens & Acoustics',
    image: CAMPUS_MEDIA.societyCardFilmMusic,
    filterCategory: 'All',
    filterInterest: 'design',
  },
  {
    id: 'soc-sports',
    name: 'Games & Sports',
    shortName: 'Sports',
    tagline: 'Athletics, Courts & Teams',
    image: CAMPUS_MEDIA.societyCardSports,
    filterCategory: 'All',
  },
];

interface SocietySpotlightDeckProps {
  onSelectSociety: (society: SocietyHighlight) => void;
}

/**
 * Simple, frameless expanding vertical photographic strips for the 4 SAC societies.
 * Zero chrome, zero boxes-in-boxes, pure photography with calm hover expansion.
 */
export function SocietySpotlightDeck({ onSelectSociety }: SocietySpotlightDeckProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div
      className="flex h-[340px] w-full items-stretch gap-2.5 sm:h-[420px] lg:h-[480px] xl:h-[520px]"
      onMouseLeave={() => setHoveredId(null)}
    >
      {FOUR_SOCIETIES.map((soc, idx) => {
        const isHovered = hoveredId === soc.id;
        const isDimmed = hoveredId !== null && !isHovered;
        const staggerOffset = idx % 2 === 1 ? 'lg:translate-y-5' : 'lg:-translate-y-2';

        return (
          <motion.button
            key={soc.id}
            type="button"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18 + idx * 0.09, ease: EASE_EDITORIAL }}
            onMouseEnter={() => setHoveredId(soc.id)}
            onFocus={() => setHoveredId(soc.id)}
            onClick={() => onSelectSociety(soc)}
            aria-label={`Explore ${soc.name}`}
            className={`group relative cursor-pointer overflow-hidden bg-[#101116] text-left shadow-2xl shadow-black/50 transition-[flex-grow,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none ${staggerOffset} ${
              isHovered ? 'flex-[2.2]' : 'flex-1'
            } ${isDimmed ? 'opacity-70' : 'opacity-100'}`}
          >
            <img
              src={soc.image}
              alt={soc.name}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />

            {/* Simple natural gradient scrim for crisp bottom legibility */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

            {/* Clean minimal caption — no badges, no arrow boxes, no clutter */}
            <div className="pointer-events-none absolute right-3.5 bottom-4 left-3.5 sm:right-4 sm:bottom-5 sm:left-4">
              <p className="text-xs font-semibold tracking-wide text-white sm:text-sm">
                {isHovered ? soc.name : soc.shortName}
              </p>
              <p
                className={`mt-1 overflow-hidden text-xs text-white/75 transition-all duration-300 ${
                  isHovered ? 'max-h-10 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                {soc.tagline}
              </p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
