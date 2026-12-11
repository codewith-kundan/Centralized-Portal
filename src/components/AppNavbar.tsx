import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { formatTimeAgo, getDefaultDashboardRoute } from '../utils/permissions';
import { EASE_EDITORIAL } from './motion';

function SacCrest() {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-9 w-9 shrink-0"
      aria-hidden="true"
    >
      <circle cx="22" cy="22" r="20" stroke="white" strokeOpacity="0.88" strokeWidth="1.4" />
      <circle
        cx="22"
        cy="22"
        r="15.5"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="2 2.5"
      />
      <polygon
        points="22,8.5 33.5,15.2 33.5,28.8 22,35.5 10.5,28.8 10.5,15.2"
        stroke="white"
        strokeWidth="1.2"
        fill="rgba(146, 46, 50, 0.35)"
      />
      <path
        d="M16 26.5V17.5L22 14L28 17.5V26.5M19 26.5V21.5H25V26.5"
        stroke="white"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}

const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/#about', label: 'About' },
  { to: '/clubs', label: 'Clubs' },
  { to: '/events', label: 'Events' },
  { to: '/inductions', label: 'Inductions' },
  { to: '/announcements', label: 'Announcements' },
];

export function AppNavbar() {
  const { state, currentUser, logout, loginAsDemoUser, markNotificationRead, markAllNotificationsRead } =
    usePlatform();
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const userNotifications = currentUser
    ? state.notifications.filter((n) => n.userId === currentUser.id)
    : [];
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const dashboardRoute = currentUser
    ? getDefaultDashboardRoute(currentUser, state.memberships)
    : '/login';

  const demoAccounts = state.users.filter((u) => Boolean(u.demoAccountLabel));

  const handleNavLink = (to: string) => {
    setMobileOpen(false);
    if (to === '/#about') {
      if (location.pathname === '/') {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }
    navigate(to);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const solidHeader = !isLanding || scrolled;

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          solidHeader
            ? 'border-b border-white/10 bg-[#101116]/94 py-3.5 shadow-xl shadow-black/25 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-[#101116]/70 via-[#101116]/25 to-transparent py-5'
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
        >
          {/* Left: NIT Rourkela SAC / Campus Connect Brand */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex items-center gap-3.5 focus:outline-none"
          >
            <SacCrest />
            <div className="flex flex-col">
              <span className="text-[13px] font-bold tracking-[0.22em] text-white sm:text-sm">
                CAMPUS CONNECT
              </span>
              <span className="text-[10px] font-medium tracking-[0.16em] text-white/65 uppercase transition-colors group-hover:text-white/90">
                NIT Rourkela · SAC
              </span>
            </div>
          </Link>

          {/* Center/Right: Desktop Navigation */}
          <div className="hidden items-center gap-6 lg:flex" ref={dropdownRef}>
            <ul className="flex items-center gap-5 xl:gap-6">
              {PUBLIC_NAV.map((item) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : item.to !== '/#about' && location.pathname.startsWith(item.to);
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => handleNavLink(item.to)}
                      className={`relative cursor-pointer py-1.5 text-[13px] font-medium tracking-[0.03em] transition-colors ${
                        isActive ? 'text-white' : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="public-nav-underline"
                          transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                          className="absolute right-0 -bottom-0.5 left-0 h-[2px] bg-[#B83B3B]"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <span className="h-4 w-px bg-white/18" aria-hidden="true" />

            {currentUser ? (
              <div className="flex items-center gap-2.5">
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((v) => !v);
                      setAccountOpen(false);
                    }}
                    aria-label="Open notifications"
                    className="relative flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 bg-white/5 text-white transition-colors hover:border-white/50"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center bg-[#B83B3B] px-1 text-[9px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                        className="absolute right-0 mt-2 w-88 border border-white/15 bg-[#14161D] shadow-2xl"
                      >
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                        <span className="text-[11px] font-semibold tracking-[0.16em] text-white uppercase">
                          Notifications ({unreadCount} unread)
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="cursor-pointer text-[11px] text-[#B83B3B] hover:text-white"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 divide-y divide-white/8 overflow-y-auto">
                        {userNotifications.length === 0 ? (
                          <p className="px-4 py-6 text-center text-xs text-[#9CA3AF]">
                            No notifications yet.
                          </p>
                        ) : (
                          userNotifications.slice(0, 8).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id);
                                setNotifOpen(false);
                                navigate(n.targetRoute);
                              }}
                              className={`block w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-white/5 ${
                                !n.read ? 'bg-[#922E32]/12' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-white">{n.title}</p>
                                {!n.read && (
                                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B83B3B]" />
                                )}
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-[#9CA3AF]">
                                {n.description}
                              </p>
                              <p className="mt-1 text-[10px] text-[#6B7280]">
                                {formatTimeAgo(n.timestamp)}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Dashboard Button */}
                <Link
                  to={dashboardRoute}
                  className="inline-flex items-center gap-2 bg-[#922E32] px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                </Link>

                {/* User / Quick Demo Switcher Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen((v) => !v);
                      setNotifOpen(false);
                    }}
                    className="flex cursor-pointer items-center gap-2 border border-white/20 bg-white/5 px-3 py-1.5 text-left transition-colors hover:border-white/50"
                  >
                    <span className="flex h-6 w-6 items-center justify-center bg-[#922E32] text-[10px] font-bold text-white">
                      {currentUser.avatarInitials}
                    </span>
                    <span className="max-w-[110px] truncate text-xs font-medium text-white">
                      {currentUser.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-white/60" />
                  </button>

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                        className="absolute right-0 mt-2 w-72 border border-white/15 bg-[#14161D] shadow-2xl"
                      >
                      <div className="border-b border-white/10 px-4 py-3">
                        <p className="text-xs font-semibold text-white">{currentUser.name}</p>
                        <p className="text-[11px] text-[#9CA3AF]">
                          {currentUser.rollNumber} · {currentUser.demoAccountLabel ?? currentUser.platformRole}
                        </p>
                      </div>
                      <div className="border-b border-white/10 px-4 py-2.5">
                        <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#9CA3AF] uppercase">
                          <Users className="h-3 w-3 text-[#B83B3B]" />
                          <span>Switch Demo Account</span>
                        </p>
                        <div className="space-y-1">
                          {demoAccounts.map((acc) => (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() => {
                                const res = loginAsDemoUser(acc.id);
                                setAccountOpen(false);
                                if (res.user) {
                                  navigate(getDefaultDashboardRoute(res.user, state.memberships));
                                }
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                                acc.id === currentUser.id
                                  ? 'bg-[#922E32]/25 text-white'
                                  : 'text-[#D1D5DB] hover:bg-white/8 hover:text-white'
                              }`}
                            >
                              <span className="truncate font-medium">{acc.demoAccountLabel}</span>
                              {acc.id === currentUser.id && (
                                <span className="text-[9px] font-semibold text-[#FCA5A5] uppercase">
                                  Active
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="p-2">
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setAccountOpen(false);
                            navigate('/');
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-xs text-[#FCA5A5] transition-colors hover:bg-white/5"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="border border-white/30 bg-white/5 px-4 py-2 text-[11px] font-semibold tracking-[0.15em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#101116]"
                >
                  Login
                </Link>
                <Link
                  to="/login?mode=start"
                  className="bg-[#922E32] px-4 py-2 text-[11px] font-semibold tracking-[0.15em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            {currentUser && (
              <Link
                to={dashboardRoute}
                className="bg-[#922E32] px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-white uppercase"
              >
                Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/25 bg-[#101116]/50 text-white"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
        {/* Subtle Scroll Progress Rail */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollScaleX }}
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-gradient-to-r from-[#922E32] via-[#B83B3B] to-[#E15858]"
        />
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#101116]/98 p-6 backdrop-blur-lg lg:hidden"
          >
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <SacCrest />
                  <div>
                    <p className="text-sm font-bold tracking-[0.2em] text-white">CAMPUS CONNECT</p>
                    <p className="text-[10px] tracking-[0.15em] text-[#9CA3AF] uppercase">
                      NIT Rourkela · SAC
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close mobile menu"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <ul className="my-auto space-y-1 py-6">
                {PUBLIC_NAV.map((item, idx) => (
                  <motion.li
                    key={item.label}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.25, ease: EASE_EDITORIAL }}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavLink(item.to)}
                      className="block w-full cursor-pointer border-b border-white/8 py-3.5 text-left text-xl font-medium text-white/85 hover:text-white"
                    >
                      {item.label}
                    </button>
                  </motion.li>
                ))}
              </ul>

              <div className="space-y-2.5 border-t border-white/10 pt-5">
                {currentUser ? (
                  <>
                    <Link
                      to={dashboardRoute}
                      onClick={() => setMobileOpen(false)}
                      className="block w-full bg-[#922E32] py-3 text-center text-xs font-semibold tracking-[0.16em] text-white uppercase"
                    >
                      Open Dashboard ({currentUser.name.split(' ')[0]})
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                        navigate('/');
                      }}
                      className="w-full cursor-pointer border border-white/20 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="border border-white/30 py-3 text-center text-xs font-semibold tracking-[0.16em] text-white uppercase"
                    >
                      Login
                    </Link>
                    <Link
                      to="/login?mode=start"
                      onClick={() => setMobileOpen(false)}
                      className="bg-[#922E32] py-3 text-center text-xs font-semibold tracking-[0.16em] text-white uppercase"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
