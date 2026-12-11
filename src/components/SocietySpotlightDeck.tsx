import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CAMPUS_MEDIA } from '../assets/media';
import type { SocietyCategory } from '../types/platform';
import { EASE_EDITORIAL } from './motion';

export interface SocietyHighlight {
  id: string;
  index: string;
  name: string;
  tagline: string;
  image: string;
  filterCategory: 'All' | SocietyCategory;
  filterInterest?: string;
}

const FOUR_SOCIETIES: SocietyHighlight[] = [
  {
    id: 'soc-technical',
    index: '01',
    name: 'Technical Society',
    tagline: 'Robotics, AI, Open-Source & Hardware Labs',
    image: CAMPUS_MEDIA.societyCardTechnical,
    filterCategory: 'Technical',
  },
  {
    id: 'soc-cultural',
    index: '02',
    name: 'Literary & Cultural',
    tagline: 'Theatre, Debate, Dance & Stage Heritage',
    image: CAMPUS_MEDIA.societyCardCultural,
    filterCategory: 'Cultural',
  },
  {
    id: 'soc-film-music',
    index: '03',
    name: 'Film & Music',
    tagline: 'Campus Cinema, Photography & Live Acoustics',
    image: CAMPUS_MEDIA.societyCardFilmMusic,
    filterCategory: 'All',
    filterInterest: 'design',
  },
  {
    id: 'soc-sports',
    index: '04',
    name: 'Games & Sports',
    tagline: 'Inter-NIT Athletics, Courts & Fitness Circles',
    image: CAMPUS_MEDIA.societyCardSports,
    filterCategory: 'All',
  },
];

interface SocietySpotlightDeckProps {
  onSelectSociety: (society: SocietyHighlight) => void;
}

/**
 * Original 2x2 architectural showcase deck for the 4 official SAC societies.
 * Features live hover-to-focus depth, hairline frames, and instant filter jump.
 */
export function SocietySpotlightDeck({ onSelectSociety }: SocietySpotlightDeckProps) {
  const [activeId, setActiveId] = useState<string>(FOUR_SOCIETIES[0].id);
  const activeSociety = FOUR_SOCIETIES.find((s) => s.id === activeId) ?? FOUR_SOCIETIES[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: 0.22, ease: EASE_EDITORIAL }}
      className="relative border border-white/15 bg-[#0D0F14]/78 p-3 shadow-2xl shadow-black/45 backdrop-blur-md sm:p-4"
    >
      {/* Top architectural bar */}
      <div className="mb-3 flex items-center justify-between border-b border-white/12 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 bg-[#B83B3B]" />
          <span className="text-[10px] font-semibold tracking-[0.22em] text-white/80 uppercase">
            Four Pillars of SAC · NIT Rourkela
          </span>
        </div>
        <span className="font-mono text-[10px] tracking-[0.16em] text-white/50">
          {activeSociety.index} / 04
        </span>
      </div>

      {/* 2x2 Architectural Photographic Mosaic (Zero Diagonal Strips) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {FOUR_SOCIETIES.map((soc, idx) => {
          const isFocused = activeId === soc.id;
          return (
            <motion.button
              key={soc.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28 + idx * 0.08, ease: EASE_EDITORIAL }}
              onMouseEnter={() => setActiveId(soc.id)}
              onFocus={() => setActiveId(soc.id)}
              onClick={() => onSelectSociety(soc)}
              className={`group relative aspect-[4/3] cursor-pointer overflow-hidden border text-left transition-all duration-300 focus:outline-none ${
                isFocused
                  ? 'border-[#B83B3B] ring-1 ring-[#B83B3B]/40'
                  : 'border-white/12 opacity-85 hover:opacity-100'
              }`}
            >
              <img
                src={soc.image}
                alt={soc.name}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
              />

              {/* Subtle editorial depth gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F14]/92 via-[#0D0F14]/25 to-[#0D0F14]/20 transition-opacity duration-300 group-hover:via-[#0D0F14]/15" />

              {/* Top row: Monospace index + action arrow */}
              <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between">
                <span className="border border-white/20 bg-[#0D0F14]/70 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-white backdrop-blur-xs">
                  {soc.index}
                </span>
                <span
                  className={`flex h-6 w-6 items-center justify-center border transition-all duration-300 ${
                    isFocused
                      ? 'border-[#B83B3B] bg-[#922E32] text-white'
                      : 'border-white/20 bg-[#0D0F14]/60 text-white/70 group-hover:border-white group-hover:text-white'
                  }`}
                >
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              {/* Bottom title & animated accent bar */}
              <div className="absolute right-3 bottom-3 left-3">
                <p className="text-xs font-semibold tracking-tight text-white sm:text-sm">
                  {soc.name}
                </p>
                <p className="mt-0.5 hidden truncate text-[11px] text-white/70 sm:block">
                  {soc.tagline}
                </p>
              </div>

              <span
                className={`absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-[#B83B3B] transition-transform duration-300 ${
                  isFocused ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`}
              />
            </motion.button>
          );
        })}
      </div>

      {/* Live Active Society Readout Bar */}
      <button
        type="button"
        onClick={() => onSelectSociety(activeSociety)}
        className="mt-3 flex w-full cursor-pointer items-center justify-between gap-3 border-t border-white/12 pt-2.5 text-left transition-colors hover:text-[#FCA5A5]"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-white">{activeSociety.name}</p>
          <p className="truncate text-[11px] text-white/65">{activeSociety.tagline}</p>
        </div>
        <span className="shrink-0 text-[10px] font-semibold tracking-[0.16em] text-[#E57373] uppercase">
          Explore →
        </span>
      </button>
    </motion.div>
  );
}
