import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppNavbar } from '../components/AppNavbar';
import { ClubFinderDirectory } from '../components/ClubFinderDirectory';
import { Footer } from '../components/Footer';
import { InductionApplyModal } from '../components/InductionApplyModal';
import { REVEAL_TRANSITION } from '../components/motion';
import {
  SOCIETY_CATEGORIES,
  type Club,
  type InductionCampaign,
  type SocietyCategory,
} from '../types/platform';

export function ClubsPage() {
  const [searchParams] = useSearchParams();
  const rawCat = searchParams.get('category');
  const initialCategory: 'All' | SocietyCategory =
    rawCat && (SOCIETY_CATEGORIES as readonly string[]).includes(rawCat)
      ? (rawCat as SocietyCategory)
      : 'All';

  const [applyTarget, setApplyTarget] = useState<{
    club: Club;
    induction: InductionCampaign;
  } | null>(null);

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#101116]">
      <AppNavbar />

      {/* Dark Editorial Header Banner */}
      <section className="relative overflow-hidden bg-[#101116] pt-28 pb-14 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, rgba(146, 46, 50, 0.45), transparent 52%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={REVEAL_TRANSITION}
          className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12"
        >
          <div className="flex items-center gap-3">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              style={{ originX: 0 }}
              className="h-[2px] w-7 bg-[#B83B3B]"
            />
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9CA3AF] uppercase">
              NIT Rourkela · Student Activity Centre Directory
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
            Find Your Clubs &amp; Societies
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Filter by your personal interests, society category, or live induction availability.
            Every recognized club receives equal visibility—click{' '}
            <strong className="text-white">View More</strong> on any card to expand full details in
            place.
          </p>
        </motion.div>
      </section>

      <main className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        <ClubFinderDirectory
          initialCategory={initialCategory}
          onApply={(club, induction) => setApplyTarget({ club, induction })}
        />
      </main>

      <Footer />

      <InductionApplyModal
        open={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        club={applyTarget?.club ?? null}
        induction={applyTarget?.induction ?? null}
      />
    </div>
  );
}
