import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileText,
  LayoutDashboard,
  Megaphone,
  Settings,
  Ticket,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { ClubEmblem } from '../components/ClubEmblem';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { EventModals } from '../components/EventModals';
import { ClubFinderDirectory } from '../components/ClubFinderDirectory';
import { InductionApplyModal } from '../components/InductionApplyModal';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import type {
  Club,
  InductionApplication,
  InductionCampaign,
  PlatformEvent,
} from '../types/platform';
import {
  formatIsoDate,
  formatTimeAgo,
  getEventLifecycle,
  getUserMemberships,
} from '../utils/permissions';

export function StudentDashboard() {
  const {
    state,
    currentUser,
    updateOwnProfile,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatform();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'overview');
  const [viewApp, setViewApp] = useState<InductionApplication | null>(null);
  const [applyTarget, setApplyTarget] = useState<{
    club: Club;
    induction: InductionCampaign;
  } | null>(null);
  const [detailEvent, setDetailEvent] = useState<PlatformEvent | null>(null);
  const [registerEvent, setRegisterEvent] = useState<PlatformEvent | null>(null);

  // Profile & settings local state
  const [profileName, setProfileName] = useState(currentUser?.name ?? '');
  const [profileDept, setProfileDept] = useState(currentUser?.department ?? '');
  const [profileYear, setProfileYear] = useState(currentUser?.year ?? '');
  const [profileBio, setProfileBio] = useState(currentUser?.bio ?? '');
  const [saveToast, setSaveToast] = useState('');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name);
      setProfileDept(currentUser.department);
      setProfileYear(currentUser.year);
      setProfileBio(currentUser.bio);
    }
  }, [currentUser]);

  if (!currentUser) {
    return <Navigate to="/login?redirect=/dashboard/student" replace />;
  }

  const myMemberships = useMemo(
    () => getUserMemberships(currentUser.id, state.memberships),
    [currentUser.id, state.memberships]
  );
  const myApplications = useMemo(
    () =>
      state.applications
        .filter((a) => a.userId === currentUser.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.applications, currentUser.id]
  );
  const myRegistrations = useMemo(
    () =>
      state.eventRegistrations
        .filter((r) => r.userId === currentUser.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.eventRegistrations, currentUser.id]
  );
  const myNotifications = useMemo(
    () => state.notifications.filter((n) => n.userId === currentUser.id),
    [state.notifications, currentUser.id]
  );
  const unreadNotifs = myNotifications.filter((n) => !n.read).length;

  const pendingApps = myApplications.filter((a) =>
    ['Submitted', 'Under Review', 'Shortlisted'].includes(a.status)
  ).length;
  const selectedApps = myApplications.filter((a) => a.status === 'Selected').length;

  const upcomingEvents = useMemo(
    () =>
      state.events
        .filter((e) => getEventLifecycle(e) !== 'Completed')
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.events]
  );

  const upcomingRegisteredEvents = myRegistrations.filter((r) => {
    const ev = state.events.find((e) => e.id === r.eventId);
    return ev && getEventLifecycle(ev) !== 'Completed' && r.status !== 'Cancelled';
  });

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'my-clubs', label: 'My Clubs', icon: Users, badge: myMemberships.length },
    { id: 'discover', label: 'Discover Clubs', icon: Compass },
    { id: 'applications', label: 'My Applications', icon: FileText, badge: myApplications.length },
    { id: 'registrations', label: 'My Registrations', icon: Ticket, badge: myRegistrations.length },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'inductions', label: 'Inductions', icon: ClipboardList },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelectTab = (id: string) => {
    setActiveTab(id);
    setSearchParams({ tab: id }, { replace: true });
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const res = updateOwnProfile({
      name: profileName,
      department: profileDept,
      year: profileYear,
      bio: profileBio,
    });
    setSaveToast(res.message);
    setTimeout(() => setSaveToast(''), 2500);
  };

  const togglePref = (key: keyof typeof currentUser.notificationPrefs) => {
    updateOwnProfile({
      notificationPrefs: {
        ...currentUser.notificationPrefs,
        [key]: !currentUser.notificationPrefs[key],
      },
    });
    setSaveToast('Notification preferences updated.');
    setTimeout(() => setSaveToast(''), 2000);
  };

  const openInductions = state.inductions
    .map((ind) => ({ ind, club: state.clubs.find((c) => c.id === ind.clubId) }))
    .filter((p): p is { ind: InductionCampaign; club: Club } => Boolean(p.club && p.club.isVisible))
    .sort((a, b) => a.ind.deadline.localeCompare(b.ind.deadline));

  return (
    <DashboardShell
      portalLabel="Student Portal"
      portalTitle={`Welcome, ${currentUser.name}`}
      portalSubtitle={`${currentUser.rollNumber} · ${currentUser.department} · ${currentUser.year}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
    >
      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Clubs Joined', value: myMemberships.length, tab: 'my-clubs' },
              { label: 'Pending Applications', value: pendingApps, tab: 'applications' },
              { label: 'Selected Applications', value: selectedApps, tab: 'applications' },
              {
                label: 'Upcoming Registrations',
                value: upcomingRegisteredEvents.length,
                tab: 'registrations',
              },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => handleSelectTab(stat.tab)}
                className="cursor-pointer border border-[#101116]/12 bg-white p-5 text-left transition-colors hover:border-[#922E32]"
              >
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-[#101116]">
                  {stat.value}
                </p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Quick Access: My Clubs */}
            <div className="border border-[#101116]/12 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#101116]/10 pb-3.5">
                <h2 className="text-sm font-semibold tracking-[0.12em] text-[#101116] uppercase">
                  My Clubs ({myMemberships.length})
                </h2>
                <button
                  type="button"
                  onClick={() => handleSelectTab('my-clubs')}
                  className="cursor-pointer text-xs font-semibold text-[#922E32] hover:underline"
                >
                  View All
                </button>
              </div>

              {myMemberships.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-medium text-[#101116]">
                    You haven&apos;t joined any club yet.
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Explore open inductions and submit your first application to unlock club
                    workspaces.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('inductions')}
                    className="mt-4 cursor-pointer bg-[#922E32] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#B83B3B]"
                  >
                    Browse Open Inductions
                  </button>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {myMemberships.map((mem) => {
                    const club = state.clubs.find((c) => c.id === mem.clubId);
                    if (!club) return null;
                    const clubTaskCount = state.tasks.filter(
                      (t) =>
                        t.clubId === club.id &&
                        t.assignedToUserId === currentUser.id &&
                        t.status !== 'Completed'
                    ).length;

                    return (
                      <div
                        key={mem.id}
                        className="flex flex-wrap items-center justify-between gap-3 border border-[#101116]/10 bg-[#F3F4F6]/60 p-4"
                      >
                        <div className="flex items-center gap-3">
                          <ClubEmblem kind={club.emblem} monogram={club.monogram} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-[#101116]">{club.name}</p>
                            <p className="text-xs text-[#4B5563]">
                              {mem.designation} · {clubTaskCount} open task
                              {clubTaskCount === 1 ? '' : 's'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            to={`/workspace/${club.id}`}
                            className="inline-flex items-center gap-1.5 bg-[#101116] px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#922E32]"
                          >
                            <span>Workspace</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                          {(mem.role === 'eb' || mem.role === 'president') && (
                            <Link
                              to={
                                mem.role === 'president'
                                  ? `/dashboard/president/${club.id}`
                                  : `/dashboard/eb/${club.id}`
                              }
                              className="border border-[#922E32] px-3 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#922E32] uppercase hover:bg-[#922E32] hover:text-white"
                            >
                              {mem.role === 'president' ? 'President' : 'EB'} Panel
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Recent Notifications & Deadlines */}
            <div className="space-y-6 lg:col-span-5">
              <div className="border border-[#101116]/12 bg-white p-6">
                <div className="flex items-center justify-between border-b border-[#101116]/10 pb-3.5">
                  <h2 className="text-sm font-semibold tracking-[0.12em] text-[#101116] uppercase">
                    Recent Notifications
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('notifications')}
                    className="cursor-pointer text-xs font-semibold text-[#922E32] hover:underline"
                  >
                    See All
                  </button>
                </div>
                <div className="mt-3 space-y-2.5">
                  {myNotifications.slice(0, 4).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        navigate(n.targetRoute);
                      }}
                      className={`block w-full cursor-pointer border p-3 text-left transition-colors hover:border-[#922E32] ${
                        !n.read
                          ? 'border-[#922E32]/30 bg-[#922E32]/[0.05]'
                          : 'border-[#101116]/10 bg-[#F3F4F6]/50'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#101116]">{n.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#4B5563]">{n.description}</p>
                    </button>
                  ))}
                  {myNotifications.length === 0 && (
                    <p className="py-4 text-xs text-[#6B7280]">No recent notifications.</p>
                  )}
                </div>
              </div>

              <div className="border border-[#101116]/12 bg-white p-6">
                <h2 className="border-b border-[#101116]/10 pb-3.5 text-sm font-semibold tracking-[0.12em] text-[#101116] uppercase">
                  Upcoming Deadlines &amp; Notices
                </h2>
                <div className="mt-3 space-y-3 text-xs">
                  {openInductions
                    .filter((p) => p.club.inductionStatus === 'OPEN')
                    .slice(0, 3)
                    .map(({ club, ind }) => (
                      <div
                        key={ind.id}
                        className="flex items-center justify-between border-b border-[#101116]/8 pb-2.5"
                      >
                        <div>
                          <p className="font-semibold text-[#101116]">{club.name} Induction</p>
                          <p className="text-[11px] text-[#6B7280]">
                            Closes {formatIsoDate(ind.deadline)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectTab('inductions')}
                          className="cursor-pointer font-semibold text-[#922E32] hover:underline"
                        >
                          View
                        </button>
                      </div>
                    ))}
                  {state.announcements
                    .filter((a) => a.audience === 'Public')
                    .slice(0, 2)
                    .map((a) => (
                      <div key={a.id} className="flex items-start gap-2 pt-1">
                        <Megaphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#922E32]" />
                        <div>
                          <p className="font-semibold text-[#101116]">{a.title}</p>
                          <p className="text-[11px] text-[#6B7280]">{a.authorName}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MY CLUBS (Multiple Simultaneous Memberships) */}
      {activeTab === 'my-clubs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#101116]">
                My Club Memberships ({myMemberships.length})
              </h2>
              <p className="text-sm text-[#4B5563]">
                Each club maintains its own separate member workspace, tasks, attendance, and chat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectTab('discover')}
              className="cursor-pointer border border-[#101116] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-[#101116] uppercase hover:bg-[#101116] hover:text-white"
            >
              Discover More Clubs
            </button>
          </div>

          {myMemberships.length === 0 ? (
            <div className="border border-dashed border-[#101116]/25 bg-white p-12 text-center">
              <p className="text-base font-semibold text-[#101116]">
                No active club memberships yet
              </p>
              <p className="mt-1.5 text-sm text-[#6B7280]">
                Apply to an OPEN club induction. Once selected and confirmed by the club EB, your
                club workspace will appear here automatically.
              </p>
              <button
                type="button"
                onClick={() => handleSelectTab('inductions')}
                className="mt-5 cursor-pointer bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase"
              >
                Explore Open Inductions
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {myMemberships.map((mem) => {
                const club = state.clubs.find((c) => c.id === mem.clubId);
                if (!club) return null;
                const openTasks = state.tasks.filter(
                  (t) =>
                    t.clubId === club.id &&
                    t.assignedToUserId === currentUser.id &&
                    t.status !== 'Completed'
                ).length;
                const latestAnn = state.announcements.find((a) => a.clubId === club.id);
                const nextMeeting = state.meetings.find((m) => m.clubId === club.id);

                return (
                  <article
                    key={mem.id}
                    className="flex flex-col justify-between border border-[#101116]/12 bg-white p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                          <ClubEmblem kind={club.emblem} monogram={club.monogram} />
                          <div>
                            <span className="text-[10px] font-semibold tracking-[0.16em] text-[#922E32] uppercase">
                              {club.category}
                            </span>
                            <h3 className="mt-0.5 text-lg font-semibold text-[#101116]">
                              {club.name}
                            </h3>
                            <p className="text-xs font-medium text-[#4B5563]">
                              Role: <strong className="text-[#101116]">{mem.designation}</strong>
                            </p>
                          </div>
                        </div>
                        <StatusBadge value={mem.role} />
                      </div>

                      <div className="mt-4 space-y-2 border-t border-[#101116]/10 pt-4 text-xs text-[#4B5563]">
                        <p>
                          Assigned Pending/Active Tasks:{' '}
                          <strong className="text-[#101116]">{openTasks}</strong>
                        </p>
                        {nextMeeting && (
                          <p>
                            Meeting: <strong className="text-[#101116]">{nextMeeting.title}</strong>{' '}
                            ({formatIsoDate(nextMeeting.date)})
                          </p>
                        )}
                        {latestAnn && (
                          <p className="truncate">
                            Latest Notice:{' '}
                            <span className="text-[#101116]">{latestAnn.title}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#101116]/10 pt-4">
                      <Link
                        to={`/workspace/${club.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 bg-[#101116] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#922E32]"
                      >
                        <span>Open Club Workspace</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {(mem.role === 'eb' || mem.role === 'president') && (
                        <Link
                          to={
                            mem.role === 'president'
                              ? `/dashboard/president/${club.id}`
                              : `/dashboard/eb/${club.id}`
                          }
                          className="border border-[#922E32] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#922E32] uppercase hover:bg-[#922E32] hover:text-white"
                        >
                          Admin Panel
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. DISCOVER CLUBS */}
      {activeTab === 'discover' && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-[#101116]">Find &amp; Discover Clubs</h2>
            <p className="text-sm text-[#4B5563]">
              Filter by your interests, society, or open induction status—expand any card in-place.
            </p>
          </div>
          <ClubFinderDirectory
            onApply={(c, ind) => setApplyTarget({ club: c, induction: ind })}
          />
        </div>
      )}

      {/* 4. MY APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#101116]">My Induction Applications</h2>
              <p className="text-sm text-[#4B5563]">
                Live status updates and remarks synchronized directly from club Executive Bodies.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectTab('inductions')}
              className="cursor-pointer bg-[#922E32] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Browse Open Inductions
            </button>
          </div>

          {myApplications.length === 0 ? (
            <div className="border border-dashed border-[#101116]/25 bg-white p-12 text-center text-sm text-[#6B7280]">
              You have not submitted any induction applications yet.
            </div>
          ) : (
            <div className="space-y-3.5">
              {myApplications.map((app) => {
                const club = state.clubs.find((c) => c.id === app.clubId);
                return (
                  <article
                    key={app.id}
                    className="border border-[#101116]/12 bg-white p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        {club && (
                          <ClubEmblem kind={club.emblem} monogram={club.monogram} size="sm" />
                        )}
                        <div>
                          <h3 className="text-base font-semibold text-[#101116]">
                            {club?.name ?? 'Club'}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            Submitted {formatIsoDate(app.submittedAt)} · Last updated{' '}
                            {formatTimeAgo(app.updatedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <StatusBadge value={app.status} />
                        {app.membershipConfirmed && (
                          <span className="inline-flex items-center gap-1 border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.1em] text-emerald-700 uppercase">
                            <CheckCircle2 className="h-3 w-3" />
                            Member Confirmed
                          </span>
                        )}
                      </div>
                    </div>

                    {app.remarks && (
                      <div className="mt-4 border-l-2 border-[#922E32] bg-[#F3F4F6] px-4 py-2.5 text-xs text-[#374151]">
                        <span className="font-semibold text-[#101116]">Club Remarks: </span>
                        {app.remarks}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#101116]/8 pt-3.5">
                      <button
                        type="button"
                        onClick={() => setViewApp(app)}
                        className="cursor-pointer border border-[#101116]/25 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#101116] uppercase hover:border-[#101116]"
                      >
                        View Application
                      </button>

                      {app.membershipConfirmed && (
                        <Link
                          to={`/workspace/${app.clubId}`}
                          className="inline-flex items-center gap-1.5 bg-[#101116] px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#922E32]"
                        >
                          <span>Open Club Workspace</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. MY REGISTRATIONS */}
      {activeTab === 'registrations' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#101116]">My Event Registrations</h2>
              <p className="text-sm text-[#4B5563]">
                Live status updates synced with organizing club event administrators.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectTab('events')}
              className="cursor-pointer bg-[#922E32] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase"
            >
              Explore Upcoming Events
            </button>
          </div>

          {myRegistrations.length === 0 ? (
            <div className="border border-dashed border-[#101116]/25 bg-white p-12 text-center text-sm text-[#6B7280]">
              You have not registered for any events yet.
            </div>
          ) : (
            <div className="space-y-4">
              {myRegistrations.map((reg) => {
                const ev = state.events.find((e) => e.id === reg.eventId);
                const club = state.clubs.find((c) => c.id === reg.clubId);
                if (!ev) return null;

                return (
                  <article
                    key={reg.id}
                    className="flex flex-col gap-4 border border-[#101116]/12 bg-white p-5 sm:flex-row"
                  >
                    <img
                      src={ev.poster}
                      alt={ev.title}
                      className="h-32 w-full shrink-0 object-cover sm:w-44"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#922E32] uppercase">
                            {club?.name ?? 'Organizing Club'}
                          </p>
                          <h3 className="mt-0.5 text-base font-semibold text-[#101116]">
                            {ev.title}
                          </h3>
                        </div>
                        <StatusBadge value={reg.status} />
                      </div>

                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#4B5563]">
                        <span>Event Date: {formatIsoDate(ev.date)}</span>
                        <span>Venue: {ev.venue}</span>
                        <span>Registered: {formatIsoDate(reg.registeredAt)}</span>
                        <span>Updated: {formatTimeAgo(reg.updatedAt)}</span>
                      </div>

                      {reg.remarks && (
                        <div className="mt-3 border-l-2 border-[#922E32] bg-[#F3F4F6] px-3 py-2 text-xs text-[#374151]">
                          <strong className="text-[#101116]">Admin Note: </strong>
                          {reg.remarks}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 6. EVENTS */}
      {activeTab === 'events' && (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-[#101116]">Upcoming Campus Events</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((ev) => {
              const club = state.clubs.find((c) => c.id === ev.clubId);
              const myReg = myRegistrations.find(
                (r) => r.eventId === ev.id && r.status !== 'Cancelled'
              );
              return (
                <article key={ev.id} className="flex flex-col border border-[#101116]/12 bg-white">
                  <img src={ev.poster} alt={ev.title} className="aspect-[16/10] object-cover" />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-[11px] font-semibold text-[#922E32] uppercase">
                        {club?.name}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#101116]">{ev.title}</h3>
                      <p className="mt-1.5 text-xs text-[#4B5563]">
                        {formatIsoDate(ev.date)} · {ev.venue}
                      </p>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailEvent(ev)}
                        className="cursor-pointer border border-[#101116]/25 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase"
                      >
                        Details
                      </button>
                      {myReg ? (
                        <span className="flex items-center justify-center bg-[#101116] py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
                          {myReg.status}
                        </span>
                      ) : ev.registrationOpen ? (
                        <button
                          type="button"
                          onClick={() => setRegisterEvent(ev)}
                          className="cursor-pointer bg-[#922E32] py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#B83B3B]"
                        >
                          Register
                        </button>
                      ) : (
                        <span className="flex items-center justify-center bg-[#E5E7EB] py-2 text-[11px] font-semibold text-[#6B7280] uppercase">
                          Closed
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. INDUCTIONS */}
      {activeTab === 'inductions' && (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-[#101116]">Club Induction Cycles</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {openInductions.map(({ club, ind }) => {
              const isOpen = club.inductionStatus === 'OPEN';
              const isMem = myMemberships.some((m) => m.clubId === club.id);
              const myApp = myApplications.find((a) => a.clubId === club.id);

              return (
                <article
                  key={ind.id}
                  className="flex flex-col justify-between border border-[#101116]/12 bg-white p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <ClubEmblem kind={club.emblem} monogram={club.monogram} size="sm" />
                        <div>
                          <h3 className="text-base font-semibold text-[#101116]">{club.name}</h3>
                          <p className="text-xs text-[#6B7280]">
                            Deadline: {formatIsoDate(ind.deadline)}
                          </p>
                        </div>
                      </div>
                      <StatusBadge value={club.inductionStatus} />
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#4B5563]">{ind.intro}</p>
                    <p className="mt-2 text-[11px] text-[#6B7280]">
                      Eligibility: <strong className="text-[#101116]">{ind.eligibility}</strong>
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#101116]/10 pt-4">
                    {isMem ? (
                      <Link
                        to={`/workspace/${club.id}`}
                        className="block w-full bg-[#101116] py-2.5 text-center text-xs font-semibold tracking-[0.14em] text-white uppercase"
                      >
                        Already a Member — Open Workspace
                      </Link>
                    ) : myApp ? (
                      <button
                        type="button"
                        onClick={() => handleSelectTab('applications')}
                        className="w-full cursor-pointer border border-[#101116] py-2.5 text-xs font-semibold tracking-[0.14em] text-[#101116] uppercase"
                      >
                        Applied ({myApp.status}) — Track Status
                      </button>
                    ) : isOpen ? (
                      <button
                        type="button"
                        onClick={() => setApplyTarget({ club, induction: ind })}
                        className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#B83B3B]"
                      >
                        Apply Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full cursor-not-allowed bg-[#E5E7EB] py-2.5 text-xs font-semibold tracking-[0.14em] text-[#6B7280] uppercase"
                      >
                        Induction Closed
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#101116]">
              Notifications ({unreadNotifs} unread)
            </h2>
            {unreadNotifs > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="cursor-pointer border border-[#101116]/25 bg-white px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase hover:border-[#101116]"
              >
                Mark All Read
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {myNotifications.length === 0 ? (
              <div className="border border-[#101116]/12 bg-white p-10 text-center text-sm text-[#6B7280]">
                You have no notifications right now.
              </div>
            ) : (
              myNotifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    navigate(n.targetRoute);
                  }}
                  className={`flex w-full cursor-pointer items-start justify-between gap-4 border p-4 text-left transition-colors hover:border-[#922E32] ${
                    !n.read ? 'border-[#922E32]/40 bg-white' : 'border-[#101116]/10 bg-white/75'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#101116]">{n.title}</p>
                    <p className="mt-1 text-xs text-[#4B5563]">{n.description}</p>
                    <p className="mt-1.5 text-[11px] text-[#9CA3AF]">
                      {formatTimeAgo(n.timestamp)}
                    </p>
                  </div>
                  {!n.read && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#922E32]" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* 9. PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl border border-[#101116]/12 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#101116]">Student Profile</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Roll Number: <strong>{currentUser.rollNumber}</strong> · Email:{' '}
            <strong>{currentUser.email}</strong>
          </p>

          <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold tracking-[0.12em] text-[#374151] uppercase">
                Full Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="mt-1.5 w-full border border-[#101116]/20 px-3.5 py-2.5 text-sm focus:border-[#922E32] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold tracking-[0.12em] text-[#374151] uppercase">
                  Department
                </label>
                <input
                  type="text"
                  value={profileDept}
                  onChange={(e) => setProfileDept(e.target.value)}
                  className="mt-1.5 w-full border border-[#101116]/20 px-3.5 py-2.5 text-sm focus:border-[#922E32] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-[0.12em] text-[#374151] uppercase">
                  Academic Year
                </label>
                <input
                  type="text"
                  value={profileYear}
                  onChange={(e) => setProfileYear(e.target.value)}
                  className="mt-1.5 w-full border border-[#101116]/20 px-3.5 py-2.5 text-sm focus:border-[#922E32] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-[0.12em] text-[#374151] uppercase">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={profileBio}
                onChange={(e) => setProfileBio(e.target.value)}
                className="mt-1.5 w-full border border-[#101116]/20 px-3.5 py-2.5 text-sm focus:border-[#922E32] focus:outline-none"
              />
            </div>

            {saveToast && <p className="text-xs font-medium text-emerald-700">{saveToast}</p>}

            <button
              type="submit"
              className="cursor-pointer bg-[#922E32] px-6 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Save Profile
            </button>
          </form>
        </div>
      )}

      {/* 10. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl border border-[#101116]/12 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#101116]">Notification Preferences</h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Control which Campus Connect alerts appear in your notification stream.
          </p>

          <div className="mt-6 divide-y divide-[#101116]/10">
            {(
              [
                ['inductions', 'Induction application status & remarks'],
                ['events', 'Event registration updates & schedule changes'],
                ['tasks', 'New club task assignments & deadlines'],
                ['meetings', 'Club meeting schedules & attendance records'],
                ['announcements', 'SAC and club announcements'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between py-3.5 text-sm"
              >
                <span className="text-[#101116]">{label}</span>
                <input
                  type="checkbox"
                  checked={currentUser.notificationPrefs[key]}
                  onChange={() => togglePref(key)}
                  className="h-4 w-4 accent-[#922E32]"
                />
              </label>
            ))}
          </div>
          {saveToast && <p className="mt-4 text-xs font-medium text-emerald-700">{saveToast}</p>}
        </div>
      )}

      {/* View Submitted Application Detail Modal (Read-Only for Students!) */}
      <Modal
        open={Boolean(viewApp)}
        onClose={() => setViewApp(null)}
        title={
          viewApp
            ? `Application: ${state.clubs.find((c) => c.id === viewApp.clubId)?.name ?? ''}`
            : ''
        }
        subtitle={viewApp ? `Submitted ${formatIsoDate(viewApp.submittedAt)}` : undefined}
        badge="Induction Application Record"
        maxWidth="lg"
      >
        {viewApp && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between border border-[#101116]/10 bg-[#F3F4F6] p-4">
              <div>
                <p className="text-xs text-[#6B7280]">Current Status (Managed by Club EB)</p>
                <p className="mt-1 font-semibold text-[#101116]">{viewApp.status}</p>
              </div>
              <StatusBadge value={viewApp.status} />
            </div>

            {viewApp.remarks && (
              <div className="border-l-2 border-[#922E32] bg-[#F3F4F6] p-3.5 text-xs text-[#374151]">
                <strong className="text-[#101116]">EB Remarks:</strong> {viewApp.remarks}
              </div>
            )}

            <div>
              <h4 className="text-xs font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                Why I Want to Join
              </h4>
              <p className="mt-1 text-[#101116]">{viewApp.whyJoin}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  Relevant Skills
                </h4>
                <p className="mt-1 text-[#101116]">{viewApp.skills}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  Previous Experience
                </h4>
                <p className="mt-1 text-[#101116]">{viewApp.experience || 'None listed'}</p>
              </div>
            </div>
            {Object.keys(viewApp.customAnswers).length > 0 && (
              <div className="space-y-2 border-t border-[#101116]/10 pt-3">
                <h4 className="text-xs font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  Club Questions
                </h4>
                {Object.entries(viewApp.customAnswers).map(([q, ans]) => (
                  <div key={q} className="text-xs">
                    <p className="font-medium text-[#4B5563]">{q}</p>
                    <p className="mt-0.5 text-[#101116]">{ans || '—'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <InductionApplyModal
        open={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        club={applyTarget?.club ?? null}
        induction={applyTarget?.induction ?? null}
      />

      <EventModals
        detailEvent={detailEvent}
        registerEvent={registerEvent}
        onCloseDetail={() => setDetailEvent(null)}
        onCloseRegister={() => setRegisterEvent(null)}
        onOpenRegister={(ev) => setRegisterEvent(ev)}
      />
    </DashboardShell>
  );
}
