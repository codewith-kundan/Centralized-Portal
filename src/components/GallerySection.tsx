import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import {
  GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from '../data/gallery';
import { EASE_EDITORIAL, REVEAL_TRANSITION, SECTION_VIEWPORT } from './motion';

const GALLERY_TABS: GalleryCategory[] = [
  'All',
  'Campus',
  'Technical',
  'Cultural',
  'Film & Music',
  'Sports',
  'Workshops',
];

export function GallerySection() {
  const [activeTab, setActiveTab] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos = useMemo(() => {
    if (activeTab === 'All') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === activeTab);
  }, [activeTab]);

  const currentPhoto: GalleryPhoto | null =
    lightboxIndex !== null ? visiblePhotos[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, visiblePhotos.length]);

  const showPrev = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
    );
  };

  const showNext = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % visiblePhotos.length
    );
  };

  return (
    <section id="gallery" className="bg-[#101116] text-white">
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SECTION_VIEWPORT}
          transition={REVEAL_TRANSITION}
          className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#B83B3B]" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9CA3AF] uppercase">
                Campus Photography • Replaceable Archive
              </span>
            </div>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.75rem]">
              Moments That Make Campus Life.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              Festivals, hackathons, floodlit tournaments, classical performances, and late-evening
              workshops captured across campus.
            </p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {GALLERY_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setLightboxIndex(null);
                  }}
                  className={`cursor-pointer border px-3.5 py-2 text-xs font-medium tracking-[0.08em] transition-colors ${
                    active
                      ? 'border-[#B83B3B] bg-[#922E32] text-white'
                      : 'border-white/15 bg-[#161820] text-white/75 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Asymmetric Editorial Masonry Grid */}
        <div className="mt-12 grid auto-rows-[210px] grid-cols-1 gap-4 sm:grid-cols-2 sm:auto-rows-[230px] md:grid-cols-4 md:auto-rows-[210px] lg:auto-rows-[235px]">
          {visiblePhotos.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.55, delay: Math.min(idx * 0.04, 0.24), ease: EASE_EDITORIAL }}
              onClick={() => setLightboxIndex(idx)}
              aria-label={`View full photo: ${photo.title}`}
              className={`group relative cursor-pointer overflow-hidden border border-white/10 bg-[#161820] text-left focus:outline-none ${
                activeTab === 'All' ? photo.spanClass : 'md:col-span-2 md:row-span-1'
              }`}
            >
              <img
                src={photo.src}
                alt={photo.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />

              {/* Subtle resting scrim + hover illumination */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101116]/88 via-[#101116]/15 to-transparent opacity-75 transition-opacity duration-300 group-hover:opacity-95" />

              {/* Top-right expand cue */}
              <span className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center border border-white/25 bg-[#101116]/60 text-white opacity-0 backdrop-blur-xs transition-all duration-300 group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </span>

              {/* Caption */}
              <div className="absolute right-4 bottom-4 left-4">
                <span className="inline-block border-l-2 border-[#B83B3B] pl-2 text-[10px] font-semibold tracking-[0.16em] text-white/85 uppercase">
                  {photo.category}
                </span>
                <p className="mt-1.5 text-sm font-semibold tracking-tight text-white">
                  {photo.title}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Animated Full-Screen Lightbox */}
      <AnimatePresence>
        {currentPhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#101116]/96 p-4 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`Lightbox view: ${currentPhoto.title}`}
          >
            {/* Top Bar */}
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3 text-xs tracking-[0.16em] text-[#9CA3AF] uppercase">
                <span className="font-semibold text-[#B83B3B]">{currentPhoto.category}</span>
                <span>•</span>
                <span>
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(visiblePhotos.length).padStart(2, '0')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-white hover:bg-white hover:text-[#101116]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Center Image Stage */}
            <div className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center overflow-hidden">
              {visiblePhotos.length > 1 && (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous photograph"
                  className="absolute left-0 z-10 flex h-11 w-11 cursor-pointer items-center justify-center border border-white/20 bg-[#101116]/80 text-white transition-colors hover:border-white hover:bg-[#922E32]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <motion.img
                key={currentPhoto.id}
                src={currentPhoto.src}
                alt={currentPhoto.title}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                className="max-h-[70vh] max-w-full border border-white/10 object-contain shadow-2xl"
              />

              {visiblePhotos.length > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photograph"
                  className="absolute right-0 z-10 flex h-11 w-11 cursor-pointer items-center justify-center border border-white/20 bg-[#101116]/80 text-white transition-colors hover:border-white hover:bg-[#922E32]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Bottom Caption Bar */}
            <div className="mx-auto w-full max-w-6xl border-t border-white/10 pt-4 text-center sm:text-left">
              <h3 className="text-lg font-semibold text-white">{currentPhoto.title}</h3>
              <p className="mt-1 text-sm text-[#9CA3AF]">{currentPhoto.caption}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
