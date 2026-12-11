import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  EASE_EDITORIAL,
  REVEAL_TRANSITION,
  SECTION_VIEWPORT,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from './motion';

const PILLARS = [
  {
    index: '01',
    title: 'End WhatsApp Fragmentation.',
    description:
      'Replace dozens of noisy WhatsApp forwards and expiring Google Forms with one verified source of truth for NIT Rourkela campus life.',
    route: '/announcements',
    linkLabel: 'View live feed',
  },
  {
    index: '02',
    title: 'Equal Visibility for Every Club.',
    description:
      'From Technical Society circles to Cultural, Literary, Sports, and Outreach groups—every club publishes with identical visibility.',
    route: '/clubs',
    linkLabel: 'Explore club directory',
  },
  {
    index: '03',
    title: 'Centralized Inductions & Events.',
    description:
      'Apply to open inductions, register for workshops, and track real-time application & registration status changes from one student dashboard.',
    route: '/inductions',
    linkLabel: 'Browse inductions',
  },
  {
    index: '04',
    title: 'Dedicated Workspaces & SAC Oversight.',
    description:
      'Empower members with private tasks, meetings, attendance, and chat—while giving EBs, Presidents, and SAC live operational clarity.',
    route: '/login',
    linkLabel: 'Try role dashboards',
  },
];

export function AboutSection() {
  const navigate = useNavigate();

  return (
    <section id="about" className="relative bg-[#101116] text-white">
      {/* Top hairline separator */}
      <div className="h-px w-full bg-white/10" />

      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
        {/* Top Editorial Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SECTION_VIEWPORT}
            transition={REVEAL_TRANSITION}
            className="lg:col-span-7"
          >
            <div className="mb-5 flex items-center gap-3">
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={SECTION_VIEWPORT}
                transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
                style={{ originX: 0 }}
                className="h-[2px] w-7 bg-[#922E32]"
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9CA3AF] uppercase">
                About Campus Connect
              </span>
            </div>
            <h2 className="text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.35rem]">
              One Campus.
              <br />
              One Connected Community.
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SECTION_VIEWPORT}
            transition={{ ...REVEAL_TRANSITION, delay: 0.1 }}
            className="lg:col-span-5 lg:pb-1"
          >
            <p className="text-lg font-normal leading-relaxed text-white/85 sm:text-xl">
              Campus Connect brings every college club, society, student, and opportunity together
              in one centralized digital ecosystem.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF]">
              Designed alongside the ethos of NIT Rourkela&apos;s Student Activity Centre —
              replacing scattered notices and fragmented links with one calm, authoritative home for
              student life.
            </p>
          </motion.div>
        </div>

        {/* Four Editorial Highlights */}
        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
          className="mt-16 grid grid-cols-1 gap-px bg-white/10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4"
        >
          {PILLARS.map((pillar) => (
            <motion.div
              key={pillar.index}
              variants={STAGGER_ITEM}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
              className="group relative flex flex-col justify-between overflow-hidden bg-[#101116] p-7 transition-colors duration-300 hover:bg-[#151720] sm:p-8"
            >
              <span
                className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-[#922E32] transition-transform duration-500 ease-out group-hover:scale-x-100"
                aria-hidden="true"
              />
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#B83B3B]">
                    {pillar.index}
                  </span>
                  <span className="h-px w-8 bg-white/15 transition-all duration-300 group-hover:w-12 group-hover:bg-[#922E32]" />
                </div>

                <h3 className="mt-7 text-xl font-semibold tracking-tight text-white">
                  {pillar.title}
                </h3>

                <p className="mt-3.5 text-sm leading-relaxed text-[#9CA3AF]">
                  {pillar.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(pillar.route)}
                className="mt-8 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-white/75 uppercase transition-colors group-hover:text-white"
              >
                <span>{pillar.linkLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#B83B3B] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
