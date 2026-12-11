import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { CAMPUS_MEDIA } from '../assets/media';
import { Modal } from './Modal';
import { REVEAL_TRANSITION, SECTION_VIEWPORT } from './motion';

type LegalDialogType = 'help' | 'privacy' | 'terms' | 'contact' | null;

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/clubs', label: 'Clubs Directory' },
  { to: '/events', label: 'Events' },
  { to: '/inductions', label: 'Inductions' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/login', label: 'Portal Login' },
];

const AMBIENT_COLLAGE = [
  { src: CAMPUS_MEDIA.eventConcert, className: 'top-8 left-[3%] w-44 sm:w-56 opacity-40' },
  { src: CAMPUS_MEDIA.heroSports, className: 'top-6 right-[4%] w-40 sm:w-52 opacity-40' },
  { src: CAMPUS_MEDIA.eventWorkshop, className: 'bottom-8 left-[8%] w-40 sm:w-52 opacity-35' },
  { src: CAMPUS_MEDIA.campusBasketball, className: 'bottom-8 right-[7%] w-44 sm:w-56 opacity-40' },
];

export function Footer() {
  const [dialog, setDialog] = useState<LegalDialogType>(null);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMsg, setInquiryMsg] = useState('');

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
  };

  return (
    <footer id="contact" className="border-t border-white/10 bg-[#0B0C10] text-white">
      {/* Dark Atmospheric Editorial Closing Strip (inspired by modern campus photo storytelling) */}
      <div className="relative overflow-hidden border-b border-white/10 bg-[#101116] py-24 sm:py-28">
        {/* Subtle low-key atmospheric campus frames in background */}
        <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
          {AMBIENT_COLLAGE.map((item, i) => (
            <div
              key={i}
              className={`absolute overflow-hidden border border-white/10 ${item.className}`}
            >
              <img
                src={item.src}
                alt=""
                loading="lazy"
                className="aspect-[16/10] w-full object-cover grayscale-[20%]"
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,17,22,0.72)_0%,rgba(16,17,22,0.58)_55%,rgba(16,17,22,0.88)_100%)]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SECTION_VIEWPORT}
          transition={REVEAL_TRANSITION}
          className="relative z-10 mx-auto max-w-3xl px-5 text-center sm:px-8"
        >
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#B83B3B] uppercase">
            Student Activity Centre • Unified Campus Ecosystem
          </p>
          <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-5xl">
            Ready to Transform Your{' '}
            <span className="text-[#B83B3B]">Campus</span> Experience?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Whether you are a student discovering your first society, preparing for inductions, or
            an Executive Body coordinating campus-wide events — Campus Connect is built for your
            community.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/inductions"
              className="group inline-flex cursor-pointer items-center gap-2.5 bg-[#922E32] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
            >
              <span>Explore Inductions</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setInquirySent(false);
                setDialog('contact');
              }}
              className="cursor-pointer border border-white/25 bg-white/5 px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#101116]"
            >
              Contact SAC Office
            </button>
          </div>
        </motion.div>
      </div>

      {/* Main Institutional Footer Columns */}
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & SAC Attribution Placeholder */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center border border-white/25 bg-[#922E32]/25 text-xs font-bold tracking-widest text-white">
                CC
              </span>
              <div>
                <p className="text-sm font-bold tracking-[0.22em] text-white uppercase">
                  CAMPUS CONNECT
                </p>
                <p className="text-[10px] tracking-[0.14em] text-[#9CA3AF] uppercase">
                  Student Activity Centre
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#9CA3AF]">
              Bringing every club, student, and opportunity together.
            </p>

            <div className="mt-6 border-l-2 border-[#922E32] pl-4 text-xs text-[#9CA3AF]">
              <p className="font-semibold text-white/90">
                National Institute of Technology Rourkela
              </p>
              <p className="mt-1">Student Activity Centre (SAC) Digital Ecosystem</p>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
                    className="text-[#9CA3AF] transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Additional Links */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
              Resources &amp; Policies
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setInquirySent(false);
                    setDialog('contact');
                  }}
                  className="cursor-pointer text-[#9CA3AF] transition-colors hover:text-white"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setDialog('help')}
                  className="cursor-pointer text-[#9CA3AF] transition-colors hover:text-white"
                >
                  Help
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setDialog('privacy')}
                  className="cursor-pointer text-[#9CA3AF] transition-colors hover:text-white"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setDialog('terms')}
                  className="cursor-pointer text-[#9CA3AF] transition-colors hover:text-white"
                >
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Social */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
              SAC Office Desk
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#9CA3AF]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B83B3B]" />
                <span>Student Activity Centre (SAC), NIT Rourkela Campus</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B83B3B]" />
                <span>sac@nitrkl.ac.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B83B3B]" />
                <span>Mon–Fri · 9:30 AM – 5:30 PM IST</span>
              </li>
            </ul>

            {/* Social Channels */}
            <div className="mt-6">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#6B7280] uppercase">
                Campus Channels
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {['Instagram', 'LinkedIn', 'YouTube', 'X'].map((network) => (
                  <button
                    key={network}
                    type="button"
                    onClick={() => {
                      setInquirySent(false);
                      setDialog('contact');
                    }}
                    className="cursor-pointer border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#9CA3AF] transition-colors hover:border-[#922E32] hover:text-white"
                  >
                    {network}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Attribution Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-xs text-[#6B7280] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Campus Connect — NIT Rourkela Student Activity Centre.
          </p>
          <p className="text-[#9CA3AF]">
            Interactive platform prototype powered by live synchronized local state.
          </p>
        </div>
      </div>

      {/* Footer Utility Modals (so every link is genuinely functional) */}
      <Modal
        open={dialog === 'contact'}
        onClose={() => setDialog(null)}
        title="Contact Student Activity Centre"
        subtitle="Placeholder inquiry interface for clubs, Executive Bodies, and students"
        badge="Campus Connect • SAC Desk"
        theme="dark"
        maxWidth="md"
      >
        {inquirySent ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h4 className="text-lg font-semibold text-white">Sample Inquiry Received</h4>
            <p className="text-sm text-[#9CA3AF]">
              In production, this message will be routed directly to the Student Activity Centre
              coordination desk.
            </p>
            <button
              type="button"
              onClick={() => setDialog(null)}
              className="cursor-pointer bg-white px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#101116] uppercase hover:bg-[#922E32] hover:text-white"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleInquirySubmit} className="space-y-4">
            <p className="text-xs leading-relaxed text-[#9CA3AF]">
              Official institution address, helpline, and social handles will be configured by the
              Student Activity Centre upon deployment.
            </p>
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                Name
              </label>
              <input
                type="text"
                required
                value={inquiryName}
                onChange={(e) => setInquiryName(e.target.value)}
                placeholder="Your name or club role"
                className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-2.5 text-sm text-white focus:border-[#B83B3B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                Email
              </label>
              <input
                type="email"
                required
                value={inquiryEmail}
                onChange={(e) => setInquiryEmail(e.target.value)}
                placeholder="name@institution-placeholder.edu.in"
                className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-2.5 text-sm text-white focus:border-[#B83B3B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                Message
              </label>
              <textarea
                rows={3}
                required
                value={inquiryMsg}
                onChange={(e) => setInquiryMsg(e.target.value)}
                placeholder="Event proposal, club onboarding query, or induction coordination..."
                className="mt-1.5 w-full border border-white/15 bg-[#101116] px-3.5 py-2.5 text-sm text-white focus:border-[#B83B3B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Send Sample Inquiry
            </button>
          </form>
        )}
      </Modal>

      <Modal
        open={dialog === 'help'}
        onClose={() => setDialog(null)}
        title="Campus Connect Help Guide"
        badge="Support & Onboarding"
        theme="dark"
        maxWidth="md"
      >
        <div className="space-y-4 text-sm leading-relaxed text-[#D1D5DB]">
          <p>
            <strong className="text-white">For Students:</strong> Filter clubs by personal
            interests, browse chronological events, apply to open inductions, and collaborate inside
            private club member workspaces.
          </p>
          <p>
            <strong className="text-white">For Club EBs, Presidents &amp; SAC:</strong> Use the
            role-scoped dashboards via Portal Login to review applications, confirm memberships,
            assign tasks, track attendance, and publish campus notices.
          </p>
          <p className="text-xs text-[#9CA3AF]">
            Switch roles anytime using the demo account selector on the Login page or dashboard top
            bar.
          </p>
        </div>
      </Modal>

      <Modal
        open={dialog === 'privacy'}
        onClose={() => setDialog(null)}
        title="Privacy Policy (Placeholder)"
        badge="Campus Connect Governance"
        theme="dark"
        maxWidth="md"
      >
        <div className="space-y-3 text-sm leading-relaxed text-[#D1D5DB]">
          <p>
            This landing page showcase operates entirely in your browser and does not transmit or
            store personal data on any external server.
          </p>
          <p className="text-xs text-[#9CA3AF]">
            Upon institutional deployment by the Student Activity Centre, this page will display the
            college&apos;s official student data protection and authentication policy.
          </p>
        </div>
      </Modal>

      <Modal
        open={dialog === 'terms'}
        onClose={() => setDialog(null)}
        title="Terms and Conditions (Placeholder)"
        badge="Campus Connect Governance"
        theme="dark"
        maxWidth="md"
      >
        <div className="space-y-3 text-sm leading-relaxed text-[#D1D5DB]">
          <p>
            Campus Connect is designed as a centralized portal for recognized college societies,
            clubs, and Student Activity Centre announcements.
          </p>
          <p className="text-xs text-[#9CA3AF]">
            All event listings, club profiles, induction timelines, and highlights shown here are
            sample demonstration entries pending institutional onboarding.
          </p>
        </div>
      </Modal>
    </footer>
  );
}
