import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { formatTimeAgo, getDefaultDashboardRoute } from '../utils/permissions';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number | string;
}

interface DashboardShellProps {
  portalLabel: string;
  portalTitle: string;
  portalSubtitle?: string;
  navItems: SidebarNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  topLeftSlot?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function DashboardShell({
  portalLabel,
  portalTitle,
  portalSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  topLeftSlot,
  headerActions,
  children,
}: DashboardShellProps) {
  const { state, currentUser, logout, loginAsDemoUser, markNotificationRead, markAllNotificationsRead } =
    usePlatform();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const userNotifications = currentUser
    ? state.notifications.filter((n) => n.userId === currentUser.id)
    : [];
  const unreadCount = userNotifications.filter((n) => !n.read).length;
  const demoAccounts = state.users.filter((u) => Boolean(u.demoAccountLabel));

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#101116] text-white">
      <div className="overflow-y-auto">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-white/20 bg-[#922E32] text-xs font-bold tracking-wider text-white">
              CC
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-white">CAMPUS CONNECT</p>
              <p className="text-[10px] tracking-[0.14em] text-[#9CA3AF] uppercase">
                {portalLabel}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="p-1 text-white/60 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optional Club / Workspace Switcher Slot */}
        {topLeftSlot && (
          <div className="border-b border-white/10 px-4 py-3">{topLeftSlot}</div>
        )}

        {/* Sidebar Navigation */}
        <nav aria-label={`${portalLabel} navigation`} className="px-3 py-4">
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`group flex w-full cursor-pointer items-center justify-between border-l-2 px-3 py-2.5 text-left text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'border-[#B83B3B] bg-white/[0.07] text-white'
                        : 'border-transparent text-[#9CA3AF] hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-[#B83B3B]' : 'text-[#6B7280] group-hover:text-white/80'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && Number(item.badge) > 0 && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-semibold ${
                          isActive ? 'bg-[#922E32] text-white' : 'bg-white/10 text-[#D1D5DB]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Bottom Public Portal Links & Sign Out */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 grid grid-cols-2 gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase">
          <Link
            to="/"
            className="flex items-center justify-center gap-1 border border-white/12 py-2 text-[#9CA3AF] transition-colors hover:border-white/30 hover:text-white"
          >
            <Globe className="h-3 w-3" />
            <span>Public Site</span>
          </Link>
          <Link
            to="/clubs"
            className="flex items-center justify-center border border-white/12 py-2 text-[#9CA3AF] transition-colors hover:border-white/30 hover:text-white"
          >
            Clubs
          </Link>
        </div>

        {currentUser && (
          <div className="flex items-center justify-between border border-white/10 bg-[#161820] px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{currentUser.name}</p>
              <p className="truncate text-[10px] text-[#9CA3AF]">{currentUser.rollNumber}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              title="Sign Out"
              aria-label="Sign out"
              className="cursor-pointer p-1.5 text-[#9CA3AF] transition-colors hover:text-[#FCA5A5]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F4F6] text-[#101116]">
      {/* Fixed Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/10 lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] border-r border-white/10 shadow-2xl">
            {renderSidebarContent()}
          </div>
          <div
            className="flex-1 bg-black/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#101116]/10 bg-white px-4 py-3.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#101116]/15 text-[#101116] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-[#101116] sm:text-lg">
                {portalTitle}
              </h1>
              {portalSubtitle && (
                <p className="truncate text-xs text-[#6B7280]">{portalSubtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {headerActions}

            {/* Live Demo Account Switcher (Presentation Superpower) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="hidden cursor-pointer items-center gap-1.5 border border-[#101116]/15 bg-[#F3F4F6] px-3 py-2 text-[11px] font-semibold tracking-[0.08em] text-[#101116] uppercase transition-colors hover:border-[#922E32] sm:inline-flex"
              >
                <Users className="h-3.5 w-3.5 text-[#922E32]" />
                <span>Switch Role</span>
                <ChevronDown className="h-3 w-3 text-[#6B7280]" />
              </button>

              {switcherOpen && (
                <div className="absolute right-0 mt-2 w-72 border border-[#101116]/15 bg-white shadow-xl">
                  <div className="border-b border-[#101116]/10 px-4 py-2.5">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#922E32] uppercase">
                      Demo Account Switcher
                    </p>
                  </div>
                  <div className="divide-y divide-[#101116]/6 p-1.5">
                    {demoAccounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          const res = loginAsDemoUser(acc.id);
                          setSwitcherOpen(false);
                          if (res.user) {
                            navigate(getDefaultDashboardRoute(res.user, state.memberships));
                          }
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                          currentUser?.id === acc.id
                            ? 'bg-[#101116] text-white'
                            : 'text-[#101116] hover:bg-[#F3F4F6]'
                        }`}
                      >
                        <div>
                          <p className="font-semibold">{acc.demoAccountLabel}</p>
                          <p
                            className={`text-[10px] ${
                              currentUser?.id === acc.id ? 'text-white/70' : 'text-[#6B7280]'
                            }`}
                          >
                            {acc.name} · {acc.rollNumber}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setSwitcherOpen(false);
                }}
                aria-label="Notifications"
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center border border-[#101116]/15 bg-white text-[#101116] transition-colors hover:border-[#922E32]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center bg-[#922E32] px-1 text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 border border-[#101116]/15 bg-white shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b border-[#101116]/10 px-4 py-3">
                    <span className="text-[11px] font-semibold tracking-[0.14em] text-[#101116] uppercase">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="cursor-pointer text-[11px] font-medium text-[#922E32] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-[#101116]/8 overflow-y-auto">
                    {userNotifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#6B7280]">
                        All caught up.
                      </p>
                    ) : (
                      userNotifications.slice(0, 10).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            navigate(n.targetRoute);
                          }}
                          className={`block w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-[#F3F4F6] ${
                            !n.read ? 'bg-[#922E32]/[0.06]' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#101116]">{n.title}</p>
                            {!n.read && (
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#922E32]" />
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#4B5563]">
                            {n.description}
                          </p>
                          <p className="mt-1 text-[10px] text-[#9CA3AF]">
                            {formatTimeAgo(n.timestamp)}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Panel Body */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
