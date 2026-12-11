import { motion, useReducedMotion, type MotionValue } from 'framer-motion';
import { CAMPUS_MEDIA } from '../assets/media';
import { EASE_EDITORIAL } from './motion';

interface PanelConfig {
  id: string;
  label: string;
  sublabel: string;
  image: string;
  targetSection: string;
  /** Desktop horizontal layout geometry using identical 9.2vw diagonal shear */
  left: string;
  width?: string;
  right?: string;
  clipPath: string;
  objectPosition: string;
  overlayClass: string;
  zIndex: number;
}

/**
 * 4 tall overlapping slanted photographic blades modeled directly after the
 * NIT/SAC hero visual grammar: parallel top-right-to-bottom-left diagonal cuts,
 * varied strip widths, subtle depth overlap, and dark translucent scrims.
 */
const HERO_PANELS: PanelConfig[] = [
  {
    id: 'panel-techfest',
    label: 'Technical & Fests',
    sublabel: 'Stage & Innovation',
    image: CAMPUS_MEDIA.heroTechfest,
    targetSection: 'events',
    left: '50.5vw',
    width: 'calc(12.4vw + 9.2vw)',
    clipPath: 'polygon(9.2vw 0, 100% 0, calc(100% - 9.2vw) 100%, 0 100%)',
    objectPosition: 'center 35%',
    overlayClass:
      'bg-gradient-to-b from-[#101116]/60 via-[#101116]/25 to-[#101116]/75',
    zIndex: 11,
  },
  {
    id: 'panel-sports',
    label: 'Sports & Athletics',
    sublabel: 'Tournaments & Fields',
    image: CAMPUS_MEDIA.heroSports,
    targetSection: 'clubs',
    left: '61.9vw',
    width: 'calc(13.2vw + 9.2vw)',
    clipPath: 'polygon(9.2vw 0, 100% 0, calc(100% - 9.2vw) 100%, 0 100%)',
    objectPosition: '46% 52%',
    overlayClass:
      'bg-gradient-to-b from-[#101116]/52 via-[#101116]/20 to-[#101116]/68',
    zIndex: 12,
  },
  {
    id: 'panel-cultural',
    label: 'Music & Heritage',
    sublabel: 'Classical Nights',
    image: CAMPUS_MEDIA.heroCultural,
    targetSection: 'gallery',
    left: '74.1vw',
    width: 'calc(15.4vw + 9.2vw)',
    clipPath: 'polygon(9.2vw 0, 100% 0, calc(100% - 9.2vw) 100%, 0 100%)',
    objectPosition: '50% 24%',
    overlayClass:
      'bg-gradient-to-b from-[#101116]/46 via-[#101116]/14 to-[#101116]/65',
    zIndex: 13,
  },
  {
    id: 'panel-dance',
    label: 'Dance & Arts',
    sublabel: 'Performing Culture',
    image: CAMPUS_MEDIA.heroDance,
    targetSection: 'gallery',
    left: '88.5vw',
    right: '0',
    clipPath: 'polygon(9.2vw 0, 100% 0, 100% 100%, 0 100%)',
    objectPosition: '48% 22%',
    overlayClass:
      'bg-gradient-to-b from-[#101116]/48 via-[#101116]/16 to-[#101116]/72',
    zIndex: 14,
  },
];

interface ImagePanelsProps {
  parallaxY: MotionValue<string>;
}

export function ImagePanels({ parallaxY }: ImagePanelsProps) {
  const prefersReducedMotion = useReducedMotion();

  const scrollToTarget = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Desktop: Full-height overlapping diagonal panels (SAC composition) */}
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        aria-label="Campus life photographic panels"
      >
        {HERO_PANELS.map((panel, index) => (
          <motion.div
            key={panel.id}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 42, scale: 1.03 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.85,
              delay: 0.16 + index * 0.11,
              ease: EASE_EDITORIAL,
            }}
            style={{
              left: panel.left,
              width: panel.width,
              right: panel.right,
              zIndex: panel.zIndex,
              filter: 'drop-shadow(-12px 0px 18px rgba(0, 0, 0, 0.52))',
            }}
            className="pointer-events-auto absolute top-0 bottom-0"
          >
            <button
              type="button"
              onClick={() => scrollToTarget(panel.targetSection)}
              style={{ clipPath: panel.clipPath }}
              aria-label={`Explore ${panel.label}`}
              className="group relative block h-full w-full cursor-pointer overflow-hidden bg-[#101116] text-left focus:outline-none"
            >
              <motion.img
                src={panel.image}
                alt={panel.label}
                style={{
                  y: prefersReducedMotion ? '0%' : parallaxY,
                  objectPosition: panel.objectPosition,
                }}
                className="h-[114%] w-full -translate-y-[6%] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
              />

              {/* Dark translucent editorial scrim */}
              <div
                className={`absolute inset-0 transition-opacity duration-500 group-hover:opacity-65 ${panel.overlayClass}`}
              />

              {/* Subtle diagonal burgundy highlight edge on hover */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#101116]/90 via-[#101116]/40 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

              {/* Discreet bottom micro-caption revealed gracefully on hover */}
              <div className="pointer-events-none absolute right-5 bottom-6 left-4 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <span className="block h-[2px] w-5 bg-[#B83B3B]" />
                <p className="mt-2 text-[11px] font-semibold tracking-[0.14em] text-white uppercase">
                  {panel.label}
                </p>
                <p className="mt-0.5 text-[11px] text-white/70">{panel.sublabel}</p>
              </div>
            </button>
          </motion.div>
        ))}
      </div>

      {/* Tablet & Mobile: Responsive slanted photographic strip gallery below hero text */}
      <div className="relative z-20 mt-10 grid grid-cols-4 gap-0 overflow-hidden border-t border-white/15 bg-[#101116] lg:hidden">
        {HERO_PANELS.map((panel, index) => (
          <motion.button
            key={`mobile-${panel.id}`}
            type="button"
            onClick={() => scrollToTarget(panel.targetSection)}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.2 + index * 0.08,
              ease: EASE_EDITORIAL,
            }}
            style={{
              clipPath:
                index === 0
                  ? 'polygon(0 0, 100% 0, 88% 100%, 0 100%)'
                  : index === HERO_PANELS.length - 1
                  ? 'polygon(12% 0, 100% 0, 100% 100%, 0 100%)'
                  : 'polygon(12% 0, 100% 0, 88% 100%, 0 100%)',
            }}
            className="group relative -mx-2 h-44 cursor-pointer overflow-hidden sm:h-56"
            aria-label={`Explore ${panel.label}`}
          >
            <img
              src={panel.image}
              alt={panel.label}
              style={{ objectPosition: panel.objectPosition }}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101116]/85 via-[#101116]/25 to-[#101116]/35" />
            <span className="absolute right-2 bottom-2.5 left-3 text-left text-[10px] font-semibold tracking-[0.12em] text-white/90 uppercase">
              {panel.label.split(' ')[0]}
            </span>
          </motion.button>
        ))}
      </div>
    </>
  );
}
