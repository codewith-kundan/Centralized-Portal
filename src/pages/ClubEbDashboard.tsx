import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Award,
  Building2,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  ListTodo,
  Megaphone,
  Plus,
  Settings,
  Ticket,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { CAMPUS_MEDIA } from '../assets/media';
import { AccessDenied } from '../components/AccessDenied';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import type {
  ApplicationStatus,
  AttendanceStatus,
  EventRegistrationStatus,
  InductionApplication,
  TaskPriority,
  TaskStatus,
} from '../types/platform';
import {
  canManageClub,
  formatIsoDate,
  formatTimeAgo,
  getManagedClubIds,
} from '../utils/permissions';

export function ClubEbDashboard() {
  const { clubId: paramClubId } = useParams<{ clubId?: string }>();
  const {
    state,
    currentUser,
    updateApplicationStatus,
    confirmApplicantMembership,
    updateEventRegistrationStatus,
    createTask,
    updateTaskAdmin,
    scheduleMeeting,
    markAttendance,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    createEvent,
    updateEvent,
    publishAchievement,
    updateClubProfile,
    toggleClubInductionStatus,
  } = usePlatform();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'overview');
  const [toast, setToast] = useState('');

  // Filters
  const [memberQuery, setMemberQuery] = useState('');
  const [appQuery, setAppQuery] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [selectedApp, setSelectedApp] = useState<InductionApplication | null>(null);
  const [appStatusEdit, setAppStatusEdit] = useState<ApplicationStatus>('Under Review');
  const [appRemarksEdit, setAppRemarksEdit] = useState('');

  const [taskStatusFilter, setTaskStatusFilter] = useState<'All' | TaskStatus>('All');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState(
    new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)
  );
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('High');

  // Meeting & Attendance
  const [mtgTitle, setMtgTitle] = useState('');
  const [mtgDate, setMtgDate] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  );
  const [mtgTime, setMtgTime] = useState('6:30 PM');
  const [mtgVenue, setMtgVenue] = useState('');
  const [mtgDesc, setMtgDesc] = useState('');
  const [selectedMeetingId, setSelectedMeetingId] = useState('');

  // Announcements
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annAudience, setAnnAudience] = useState<'Public' | 'Members'>('Public');
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  // Events & Event Registrations
  const [evtTitle, setEvtTitle] = useState('');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtDate, setEvtDate] = useState(
    new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10)
  );
  const [evtTime, setEvtTime] = useState('5:00 PM – 8:00 PM');
  const [evtVenue, setEvtVenue] = useState('');
  const [regEventFilter, setRegEventFilter] = useState('ALL');
  const [regStatusFilter, setRegStatusFilter] = useState<'All' | EventRegistrationStatus>('All');
  const [regSearch, setRegSearch] = useState('');
  const [regRemarksMap, setRegRemarksMap] = useState<Record<string, string>>({});

  // Achievements
  const [achTitle, setAchTitle] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [achCat, setAchCat] = useState<
    'Competition Win' | 'Award' | 'Workshop' | 'Milestone' | 'Cultural'
  >('Competition Win');

  // Club Profile editor
  const [editIntro, setEditIntro] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editInsta, setEditInsta] = useState('');
  const [editWeb, setEditWeb] = useState('');
  const [editVenue, setEditVenue] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  if (!currentUser) {
    return <Navigate to="/login?redirect=/dashboard/eb" replace />;
  }

  const managedIds = getManagedClubIds(currentUser, state.memberships, state.clubs);
  const activeClubId = paramClubId ?? managedIds[0];

  if (!activeClubId || !canManageClub(currentUser, activeClubId, state.memberships)) {
    return (
      <AccessDenied
        title="Club EB Authorization Required"
        description="You can only manage clubs where you hold an authorized Executive Body or President role. Switch to an authorized club EB account or return to your dashboard."
        actionLabel="Go to Student Dashboard"
        actionTo="/dashboard/student"
      />
    );
  }

  const club = state.clubs.find((c) => c.id === activeClubId);
  if (!club) {
    return (
      <AccessDenied
        title="Club Not Found"
        description="The requested club record does not exist."
        actionLabel="Back to Clubs"
        actionTo="/clubs"
      />
    );
  }

  // Sync profile form fields when switching club
  useEffect(() => {
    setEditIntro(club.shortIntro);
    setEditDesc(club.fullDescription);
    setEditInsta(club.instagramUrl);
    setEditWeb(club.websiteUrl);
    setEditVenue(club.meetingVenue);
    setMtgVenue(club.meetingVenue);
    setEvtVenue(club.meetingVenue);
  }, [club]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const clubMembers = useMemo(
    () =>
      state.memberships
        .filter((m) => m.clubId === club.id)
        .map((m) => ({
          membership: m,
          user: state.users.find((u) => u.id === m.userId),
        }))
        .filter((x) => Boolean(x.user)),
    [state.memberships, state.users, club.id]
  );

  const activeMembers = clubMembers.filter((m) => m.membership.status === 'active');

  useEffect(() => {
    if (!newTaskAssignee && activeMembers[0]?.user) {
      setNewTaskAssignee(activeMembers[0].user.id);
    }
  }, [activeMembers, newTaskAssignee]);

  const clubApps = useMemo(
    () =>
      state.applications
        .filter((a) => a.clubId === club.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.applications, club.id]
  );

  const clubTasks = useMemo(
    () => state.tasks.filter((t) => t.clubId === club.id),
    [state.tasks, club.id]
  );

  const clubMeetings = useMemo(
    () =>
      state.meetings
        .filter((m) => m.clubId === club.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.meetings, club.id]
  );

  useEffect(() => {
    if (!selectedMeetingId && clubMeetings[0]) {
      setSelectedMeetingId(clubMeetings[0].id);
    }
  }, [clubMeetings, selectedMeetingId]);

  const clubEvents = useMemo(
    () =>
      state.events
        .filter((e) => e.clubId === club.id)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.events, club.id]
  );

  const clubEventRegs = useMemo(
    () =>
      state.eventRegistrations
        .filter((r) => r.clubId === club.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.eventRegistrations, club.id]
  );

  const clubAnnouncements = useMemo(
    () => state.announcements.filter((a) => a.clubId === club.id),
    [state.announcements, club.id]
  );

  const clubAchievements = useMemo(
    () => state.achievements.filter((a) => a.clubId === club.id),
    [state.achievements, club.id]
  );

  const completedTasks = clubTasks.filter((t) => t.status === 'Completed').length;
  const taskPct = clubTasks.length === 0 ? 100 : Math.round((completedTasks / clubTasks.length) * 100);
  const clubAttRecords = state.attendance.filter((a) => a.clubId === club.id);
  const attPresent = clubAttRecords.filter((a) => a.status === 'Present').length;
  const attPct =
    clubAttRecords.length === 0 ? 100 : Math.round((attPresent / clubAttRecords.length) * 100);

  const pendingAppsCount = clubApps.filter((a) =>
    ['Submitted', 'Under Review', 'Shortlisted'].includes(a.status)
  ).length;
  const selectedAppsCount = clubApps.filter((a) => a.status === 'Selected').length;

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'members', label: 'Members', icon: Users, badge: activeMembers.length },
    {
      id: 'applications',
      label: 'Induction Applications',
      icon: FileText,
      badge: pendingAppsCount,
    },
    { id: 'tasks', label: 'Tasks', icon: ListTodo, badge: clubTasks.length },
    { id: 'meetings', label: 'Meetings', icon: CalendarPlus },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'events', label: 'Events', icon: Calendar, badge: clubEvents.length },
    {
      id: 'registrations',
      label: 'Event Registrations',
      icon: Ticket,
      badge: clubEventRegs.length,
    },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'profile', label: 'Club Profile', icon: Building2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelectTab = (id: string) => {
    setActiveTab(id);
    setSearchParams({ tab: id }, { replace: true });
  };

  const openAppReview = (app: InductionApplication) => {
    setSelectedApp(app);
    setAppStatusEdit(app.status);
    setAppRemarksEdit(app.remarks);
  };

  const handleSaveAppReview = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    const res = updateApplicationStatus(selectedApp.id, appStatusEdit, appRemarksEdit);
    showToast(res.message);
    if (res.ok) {
      setSelectedApp((prev) =>
        prev ? { ...prev, status: appStatusEdit, remarks: appRemarksEdit } : null
      );
    }
  };

  const handleConfirmMembership = (appId: string) => {
    const res = confirmApplicantMembership(appId, 'Core Member');
    showToast(res.message);
    if (res.ok) {
      setSelectedApp((prev) => (prev ? { ...prev, membershipConfirmed: true } : null));
    }
  };

  const handleCreateTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !newTaskAssignee) return;
    const res = createTask({
      clubId: club.id,
      title: newTaskTitle,
      description: newTaskDesc,
      assignedToUserId: newTaskAssignee,
      deadline: newTaskDeadline,
      priority: newTaskPriority,
    });
    showToast(res.message);
    if (res.ok) {
      setNewTaskTitle('');
      setNewTaskDesc('');
    }
  };

  const handleScheduleMeeting = (e: FormEvent) => {
    e.preventDefault();
    if (!mtgTitle.trim()) return;
    const res = scheduleMeeting({
      clubId: club.id,
      title: mtgTitle,
      date: mtgDate,
      time: mtgTime,
      venue: mtgVenue,
      description: mtgDesc,
    });
    showToast(res.message);
    if (res.ok) {
      setMtgTitle('');
      setMtgDesc('');
    }
  };

  const handleSaveAnnouncement = (e: FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    const res = editingAnnId
      ? updateAnnouncement(editingAnnId, {
          title: annTitle,
          content: annContent,
          audience: annAudience,
        })
      : createAnnouncement({
          clubId: club.id,
          title: annTitle,
          content: annContent,
          category: annAudience === 'Members' ? 'Notice' : 'Club',
          audience: annAudience,
        });
    showToast(res.message);
    if (res.ok) {
      setAnnTitle('');
      setAnnContent('');
      setEditingAnnId(null);
    }
  };

  const handleCreateEvent = (e: FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim()) return;
    const res = createEvent({
      clubId: club.id,
      title: evtTitle,
      category: club.category,
      poster: club.banner || CAMPUS_MEDIA.eventWorkshop,
      shortDescription: evtDesc.trim() || 'Upcoming campus activity organized by club EB.',
      fullDescription: evtDesc.trim() || 'Upcoming campus activity organized by club EB.',
      date: evtDate,
      time: evtTime,
      venue: evtVenue,
      registrationDeadline: evtDate,
      registrationOpen: true,
      requirements: 'Open to NIT Rourkela students.',
      schedule: [`${evtTime} — Main session at ${evtVenue}`],
    });
    showToast(res.message);
    if (res.ok) {
      setEvtTitle('');
      setEvtDesc('');
    }
  };

  const handlePublishAchievement = (e: FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim()) return;
    const res = publishAchievement({
      clubId: club.id,
      title: achTitle,
      description: achDesc,
      category: achCat,
      date: new Date().toISOString().slice(0, 10),
      image: club.banner,
    });
    showToast(res.message);
    if (res.ok) {
      setAchTitle('');
      setAchDesc('');
    }
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const res = updateClubProfile(club.id, {
      shortIntro: editIntro,
      fullDescription: editDesc,
      instagramUrl: editInsta,
      websiteUrl: editWeb,
      meetingVenue: editVenue,
    });
    showToast(res.message);
  };

  return (
    <DashboardShell
      portalLabel="Club EB Dashboard"
      portalTitle={`${club.name} — EB Control`}
      portalSubtitle={`Club-Scoped Administration · Induction Status: ${club.inductionStatus}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      topLeftSlot={
        managedIds.length > 1 ? (
          <div>
            <label className="block text-[9px] font-semibold tracking-[0.16em] text-[#6B7280] uppercase">
              Managed Club Scope
            </label>
            <select
              value={club.id}
              onChange={(e) => navigate(`/dashboard/eb/${e.target.value}`)}
              className="mt-1 w-full cursor-pointer border border-white/15 bg-[#161820] px-2.5 py-1.5 text-xs text-white"
            >
              {managedIds.map((id) => (
                <option key={id} value={id}>
                  {state.clubs.find((c) => c.id === id)?.name ?? id}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#B83B3B] uppercase">
              Authorized Scope
            </p>
            <p className="text-xs font-semibold text-white">{club.name}</p>
            <Link
              to={`/workspace/${club.id}`}
              className="inline-block text-[11px] text-[#9CA3AF] hover:text-white"
            >
              Open Member Workspace →
            </Link>
          </div>
        )
      }
      headerActions={
        <button
          type="button"
          onClick={() => {
            const next = club.inductionStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
            const res = toggleClubInductionStatus(club.id, next);
            showToast(res.message);
          }}
          className={`cursor-pointer border px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors ${
            club.inductionStatus === 'OPEN'
              ? 'border-emerald-600 bg-emerald-600/10 text-emerald-800 hover:bg-emerald-700 hover:text-white'
              : 'border-[#922E32] bg-[#922E32]/10 text-[#922E32] hover:bg-[#922E32] hover:text-white'
          }`}
        >
          Inductions: {club.inductionStatus} (Toggle)
        </button>
      }
    >
      {toast && (
        <div className="mb-5 border-l-2 border-[#922E32] bg-white px-4 py-3 text-xs font-medium text-[#101116] shadow-xs">
          {toast}
        </div>
      )}

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Active Members', value: `${activeMembers.length} / ${clubMembers.length}` },
              { label: 'Pending Applications', value: pendingAppsCount },
              { label: 'Selected Applicants', value: selectedAppsCount },
              { label: 'Task Completion', value: `${taskPct}%` },
              { label: 'Avg. Attendance', value: `${attPct}%` },
              { label: 'Upcoming Meetings', value: clubMeetings.length },
              { label: 'Club Events', value: clubEvents.length },
              { label: 'Event Registrations', value: clubEventRegs.length },
            ].map((m) => (
              <div key={m.label} className="border border-[#101116]/12 bg-white p-5">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  {m.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#101116]">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border border-[#101116]/12 bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#101116]/10 pb-3">
                <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">
                  Latest Induction Applications
                </h2>
                <button
                  type="button"
                  onClick={() => handleSelectTab('applications')}
                  className="cursor-pointer text-xs font-semibold text-[#922E32]"
                >
                  Review All
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {clubApps.slice(0, 4).map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-3 border border-[#101116]/10 bg-[#F3F4F6]/60 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#101116]">{app.applicantName}</p>
                      <p className="text-xs text-[#6B7280]">
                        {app.rollNumber} · {app.department}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge value={app.status} />
                      <button
                        type="button"
                        onClick={() => openAppReview(app)}
                        className="cursor-pointer border border-[#101116]/25 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase hover:border-[#101116]"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
                {clubApps.length === 0 && (
                  <p className="py-4 text-xs text-[#6B7280]">No applications yet.</p>
                )}
              </div>
            </div>

            <div className="border border-[#101116]/12 bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#101116]/10 pb-3">
                <h2 className="text-sm font-semibold tracking-[0.12em] uppercase">
                  Recent Club Tasks
                </h2>
                <button
                  type="button"
                  onClick={() => handleSelectTab('tasks')}
                  className="cursor-pointer text-xs font-semibold text-[#922E32]"
                >
                  Manage Tasks
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {clubTasks.slice(0, 4).map((t) => {
                  const assignee = state.users.find((u) => u.id === t.assignedToUserId);
                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 border border-[#101116]/10 bg-[#F3F4F6]/60 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#101116]">{t.title}</p>
                        <p className="text-xs text-[#6B7280]">
                          {assignee?.name ?? 'Member'} · Due {formatIsoDate(t.deadline)}
                        </p>
                      </div>
                      <StatusBadge value={t.status} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MEMBERS */}
      {activeTab === 'members' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#101116]">
              Club Members ({clubMembers.length})
            </h2>
            <input
              type="search"
              value={memberQuery}
              onChange={(e) => setMemberQuery(e.target.value)}
              placeholder="Search members..."
              className="border border-[#101116]/20 bg-white px-3.5 py-2 text-sm focus:border-[#922E32] focus:outline-none sm:w-64"
            />
          </div>

          <div className="overflow-x-auto border border-[#101116]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Role / Designation</th>
                  <th className="px-5 py-3.5">Tasks Completed</th>
                  <th className="px-5 py-3.5">Attendance</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101116]/8">
                {clubMembers
                  .filter(
                    ({ user }) =>
                      user &&
                      (user.name.toLowerCase().includes(memberQuery.toLowerCase()) ||
                        user.rollNumber.toLowerCase().includes(memberQuery.toLowerCase()))
                  )
                  .map(({ membership, user }) => {
                    if (!user) return null;
                    const uTasks = clubTasks.filter((t) => t.assignedToUserId === user.id);
                    const uDone = uTasks.filter((t) => t.status === 'Completed').length;
                    const uAtt = clubAttRecords.filter((a) => a.userId === user.id);
                    const uPres = uAtt.filter((a) => a.status === 'Present').length;
                    const pct = uAtt.length === 0 ? '—' : `${Math.round((uPres / uAtt.length) * 100)}%`;

                    return (
                      <tr key={membership.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#101116]">{user.name}</p>
                          <p className="text-xs text-[#6B7280]">
                            {user.rollNumber} · {user.department}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <StatusBadge value={membership.role} />
                            <span className="text-xs text-[#4B5563]">{membership.designation}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium text-[#101116]">
                          {uDone} / {uTasks.length}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium text-[#101116]">{pct}</td>
                        <td className="px-5 py-3.5 text-xs text-[#6B7280]">
                          {formatIsoDate(membership.joinedAt)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. INDUCTION APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#101116]">
                Induction Applications ({clubApps.length})
              </h2>
              <p className="text-xs text-[#6B7280]">
                Status updates immediately sync to the applicant&apos;s Student Dashboard and trigger
                notifications. Confirm membership after marking Selected.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value as 'All' | ApplicationStatus)}
                aria-label="Filter applications by status"
                className="border border-[#101116]/20 bg-white px-3 py-2 text-xs font-medium"
              >
                {(['All', 'Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'] as const).map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  )
                )}
              </select>
              <input
                type="search"
                value={appQuery}
                onChange={(e) => setAppQuery(e.target.value)}
                placeholder="Search applicants..."
                className="border border-[#101116]/20 bg-white px-3 py-2 text-xs focus:border-[#922E32] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3.5">
            {clubApps
              .filter((app) => {
                if (appStatusFilter !== 'All' && app.status !== appStatusFilter) return false;
                const q = appQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  app.applicantName.toLowerCase().includes(q) ||
                  app.rollNumber.toLowerCase().includes(q) ||
                  app.department.toLowerCase().includes(q)
                );
              })
              .map((app) => (
                <article
                  key={app.id}
                  className="border border-[#101116]/12 bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#101116]">
                          {app.applicantName}
                        </h3>
                        <StatusBadge value={app.status} />
                        {app.membershipConfirmed && (
                          <span className="inline-flex items-center gap-1 border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 uppercase">
                            <CheckCircle2 className="h-3 w-3" />
                            Membership Active
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {app.rollNumber} · {app.department} · {app.year} · Applied{' '}
                        {formatTimeAgo(app.submittedAt)}
                      </p>
                      <p className="mt-2 text-sm text-[#374151]">{app.whyJoin}</p>
                      {app.remarks && (
                        <p className="mt-2 text-xs text-[#922E32]">
                          <strong>Remarks:</strong> {app.remarks}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openAppReview(app)}
                        className="cursor-pointer border border-[#101116] px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#101116] uppercase hover:bg-[#101116] hover:text-white"
                      >
                        Review / Update Status
                      </button>

                      {app.status === 'Selected' && !app.membershipConfirmed && (
                        <button
                          type="button"
                          onClick={() => handleConfirmMembership(app.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 bg-emerald-700 px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-emerald-800"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Confirm Membership</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            {clubApps.length === 0 && (
              <div className="border border-dashed border-[#101116]/20 bg-white p-10 text-center text-sm text-[#6B7280]">
                No induction applications submitted to {club.name} yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. TASKS */}
      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateTask}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-4 lg:self-start"
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold tracking-[0.14em] uppercase">
              <Plus className="h-4 w-4 text-[#922E32]" />
              <span>Assign New Task</span>
            </h2>
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                Task Title
              </label>
              <input
                type="text"
                required
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g., Assemble lidar bracket"
                className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm focus:border-[#922E32] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                Assign To Member
              </label>
              <select
                value={newTaskAssignee}
                onChange={(e) => setNewTaskAssignee(e.target.value)}
                className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
              >
                {activeMembers.map(({ user }) =>
                  user ? (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.rollNumber})
                    </option>
                  ) : null
                )}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                  Deadline
                </label>
                <input
                  type="date"
                  required
                  value={newTaskDeadline}
                  onChange={(e) => setNewTaskDeadline(e.target.value)}
                  className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                  Priority
                </label>
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                  className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-xs"
                >
                  {(['Low', 'Medium', 'High', 'Urgent'] as TaskPriority[]).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={newTaskDesc}
                onChange={(e) => setNewTaskDesc(e.target.value)}
                placeholder="Clear deliverables and context..."
                className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm focus:border-[#922E32] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Create &amp; Notify Member
            </button>
          </form>

          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#101116]">
                All Club Tasks ({clubTasks.length})
              </h2>
              <div className="flex gap-2">
                <select
                  value={taskStatusFilter}
                  onChange={(e) => setTaskStatusFilter(e.target.value as 'All' | TaskStatus)}
                  className="border border-[#101116]/20 bg-white px-2.5 py-1.5 text-xs"
                >
                  {(['All', 'Pending', 'In Progress', 'Completed', 'Overdue'] as const).map((s) => (
                    <option key={s} value={s}>
                      Status: {s}
                    </option>
                  ))}
                </select>
                <select
                  value={taskPriorityFilter}
                  onChange={(e) =>
                    setTaskPriorityFilter(e.target.value as 'All' | TaskPriority)
                  }
                  className="border border-[#101116]/20 bg-white px-2.5 py-1.5 text-xs"
                >
                  {(['All', 'Low', 'Medium', 'High', 'Urgent'] as const).map((p) => (
                    <option key={p} value={p}>
                      Priority: {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {clubTasks
              .filter(
                (t) =>
                  (taskStatusFilter === 'All' || t.status === taskStatusFilter) &&
                  (taskPriorityFilter === 'All' || t.priority === taskPriorityFilter)
              )
              .map((task) => {
                const assignee = state.users.find((u) => u.id === task.assignedToUserId);
                return (
                  <article key={task.id} className="border border-[#101116]/12 bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <StatusBadge value={task.priority} />
                          <StatusBadge value={task.status} />
                        </div>
                        <h3 className="mt-2 text-base font-semibold text-[#101116]">
                          {task.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#4B5563]">{task.description}</p>
                        <p className="mt-2 text-xs text-[#6B7280]">
                          Assigned to: <strong>{assignee?.name ?? 'Member'}</strong> · Due{' '}
                          {formatIsoDate(task.deadline)}
                        </p>
                      </div>
                      <select
                        value={task.status}
                        onChange={(e) => {
                          const res = updateTaskAdmin(task.id, {
                            status: e.target.value as TaskStatus,
                          });
                          showToast(res.message);
                        }}
                        aria-label={`Update status for ${task.title}`}
                        className="border border-[#101116]/20 bg-[#F3F4F6] px-3 py-1.5 text-xs font-semibold"
                      >
                        {(['Pending', 'In Progress', 'Completed', 'Overdue'] as TaskStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </article>
                );
              })}
          </div>
        </div>
      )}

      {/* 5. MEETINGS */}
      {activeTab === 'meetings' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleScheduleMeeting}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              Schedule Club Meeting
            </h2>
            <input
              type="text"
              required
              value={mtgTitle}
              onChange={(e) => setMtgTitle(e.target.value)}
              placeholder="Meeting title"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={mtgDate}
                onChange={(e) => setMtgDate(e.target.value)}
                className="border border-[#101116]/20 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={mtgTime}
                onChange={(e) => setMtgTime(e.target.value)}
                placeholder="6:30 PM"
                className="border border-[#101116]/20 px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              required
              value={mtgVenue}
              onChange={(e) => setMtgVenue(e.target.value)}
              placeholder="Venue"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              required
              value={mtgDesc}
              onChange={(e) => setMtgDesc(e.target.value)}
              placeholder="Agenda and preparation notes..."
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Schedule &amp; Notify All Members
            </button>
          </form>

          <div className="space-y-3.5 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#101116]">
              Scheduled Meetings ({clubMeetings.length})
            </h2>
            {clubMeetings.map((m) => (
              <article key={m.id} className="border border-[#101116]/12 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#101116]">{m.title}</h3>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      {formatIsoDate(m.date)} · {m.time} · {m.venue}
                    </p>
                    <p className="mt-2 text-sm text-[#4B5563]">{m.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMeetingId(m.id);
                      handleSelectTab('attendance');
                    }}
                    className="cursor-pointer border border-[#101116] px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase hover:bg-[#101116] hover:text-white"
                  >
                    Mark Attendance
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 6. ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#101116]/12 bg-white p-5">
            <div>
              <h2 className="text-lg font-semibold text-[#101116]">Attendance Management</h2>
              <p className="text-xs text-[#6B7280]">
                Marking attendance immediately updates each member&apos;s workspace record.
              </p>
            </div>
            <select
              value={selectedMeetingId}
              onChange={(e) => setSelectedMeetingId(e.target.value)}
              aria-label="Select meeting for attendance"
              className="border border-[#101116]/20 bg-[#F3F4F6] px-3.5 py-2 text-xs font-semibold text-[#101116]"
            >
              {clubMeetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({formatIsoDate(m.date)})
                </option>
              ))}
            </select>
          </div>

          {selectedMeetingId && (
            <div className="overflow-x-auto border border-[#101116]/12 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Member</th>
                    <th className="px-5 py-3.5">Designation</th>
                    <th className="px-5 py-3.5">Recorded Status</th>
                    <th className="px-5 py-3.5">Mark Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101116]/8">
                  {activeMembers.map(({ membership, user }) => {
                    if (!user) return null;
                    const rec = state.attendance.find(
                      (a) => a.meetingId === selectedMeetingId && a.userId === user.id
                    );
                    return (
                      <tr key={membership.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#101116]">{user.name}</p>
                          <p className="text-xs text-[#6B7280]">{user.rollNumber}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#4B5563]">
                          {membership.designation}
                        </td>
                        <td className="px-5 py-3.5">
                          {rec ? (
                            <StatusBadge value={rec.status} />
                          ) : (
                            <span className="text-xs text-[#9CA3AF]">Unmarked</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {(['Present', 'Absent', 'Excused'] as AttendanceStatus[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => {
                                  const res = markAttendance(
                                    selectedMeetingId,
                                    club.id,
                                    user.id,
                                    st
                                  );
                                  showToast(`${user.name}: ${res.message}`);
                                }}
                                className={`cursor-pointer border px-2.5 py-1 text-[10px] font-semibold uppercase ${
                                  rec?.status === st
                                    ? 'border-[#922E32] bg-[#922E32] text-white'
                                    : 'border-[#101116]/20 bg-white text-[#101116] hover:border-[#101116]'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 7. ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveAnnouncement}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              {editingAnnId ? 'Edit Announcement' : 'Publish Club Announcement'}
            </h2>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <select
              value={annAudience}
              onChange={(e) => setAnnAudience(e.target.value as 'Public' | 'Members')}
              className="w-full border border-[#101116]/20 px-3 py-2 text-xs font-medium"
            >
              <option value="Public">Public (Landing Page &amp; Campus Feed)</option>
              <option value="Members">Members Only (Internal Workspace)</option>
            </select>
            <textarea
              rows={4}
              required
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
              placeholder="Write announcement details..."
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
              >
                {editingAnnId ? 'Save Changes' : 'Publish Notice'}
              </button>
              {editingAnnId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAnnId(null);
                    setAnnTitle('');
                    setAnnContent('');
                  }}
                  className="cursor-pointer border border-[#101116]/20 px-4 py-2.5 text-xs font-semibold uppercase"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3.5 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#101116]">
              Published Announcements ({clubAnnouncements.length})
            </h2>
            {clubAnnouncements.map((a) => (
              <article key={a.id} className="border border-[#101116]/12 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge value={a.audience} />
                      <span className="text-xs text-[#6B7280]">{formatTimeAgo(a.publishedAt)}</span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-[#101116]">{a.title}</h3>
                    <p className="mt-1 text-sm text-[#4B5563]">{a.content}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAnnId(a.id);
                        setAnnTitle(a.title);
                        setAnnContent(a.content);
                        setAnnAudience(a.audience);
                      }}
                      className="cursor-pointer border border-[#101116]/20 px-2.5 py-1 text-[10px] font-semibold uppercase hover:border-[#101116]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = deleteAnnouncement(a.id);
                        showToast(res.message);
                      }}
                      aria-label="Delete announcement"
                      className="cursor-pointer border border-[#922E32]/30 p-1.5 text-[#922E32] hover:bg-[#922E32] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 8. EVENTS */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateEvent}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              Create &amp; Publish Event
            </h2>
            <input
              type="text"
              required
              value={evtTitle}
              onChange={(e) => setEvtTitle(e.target.value)}
              placeholder="Event name"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="border border-[#101116]/20 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={evtTime}
                onChange={(e) => setEvtTime(e.target.value)}
                placeholder="Time"
                className="border border-[#101116]/20 px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              required
              value={evtVenue}
              onChange={(e) => setEvtVenue(e.target.value)}
              placeholder="Venue"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              required
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              placeholder="Event summary & schedule..."
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Publish Campus Event
            </button>
          </form>

          <div className="space-y-3.5 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#101116]">
              Club Events ({clubEvents.length})
            </h2>
            {clubEvents.map((ev) => {
              const count = clubEventRegs.filter(
                (r) => r.eventId === ev.id && r.status !== 'Cancelled'
              ).length;
              return (
                <article key={ev.id} className="border border-[#101116]/12 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[#101116]">{ev.title}</h3>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {formatIsoDate(ev.date)} · {ev.time} · {ev.venue} ·{' '}
                        <strong>{count} registered</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge value={ev.registrationOpen ? 'OPEN' : 'CLOSED'} />
                      <button
                        type="button"
                        onClick={() => {
                          const res = updateEvent(ev.id, {
                            registrationOpen: !ev.registrationOpen,
                          });
                          showToast(res.message);
                        }}
                        className="cursor-pointer border border-[#101116]/25 px-3 py-1 text-[10px] font-semibold uppercase hover:border-[#101116]"
                      >
                        Toggle Reg
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 9. EVENT REGISTRATIONS */}
      {activeTab === 'registrations' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#101116]">
              Event Registrations ({clubEventRegs.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <select
                value={regEventFilter}
                onChange={(e) => setRegEventFilter(e.target.value)}
                className="border border-[#101116]/20 bg-white px-3 py-2 text-xs"
              >
                <option value="ALL">All Club Events</option>
                {clubEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
              <select
                value={regStatusFilter}
                onChange={(e) =>
                  setRegStatusFilter(e.target.value as 'All' | EventRegistrationStatus)
                }
                className="border border-[#101116]/20 bg-white px-3 py-2 text-xs"
              >
                {(['All', 'Registered', 'Under Review', 'Confirmed', 'Waitlisted', 'Cancelled'] as const).map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  )
                )}
              </select>
              <input
                type="search"
                value={regSearch}
                onChange={(e) => setRegSearch(e.target.value)}
                placeholder="Search participants..."
                className="border border-[#101116]/20 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-3.5">
            {clubEventRegs
              .filter((r) => {
                if (regEventFilter !== 'ALL' && r.eventId !== regEventFilter) return false;
                if (regStatusFilter !== 'All' && r.status !== regStatusFilter) return false;
                const q = regSearch.trim().toLowerCase();
                if (!q) return true;
                return (
                  r.studentName.toLowerCase().includes(q) ||
                  r.rollNumber.toLowerCase().includes(q)
                );
              })
              .map((reg) => {
                const ev = state.events.find((e) => e.id === reg.eventId);
                const remarkDraft = regRemarksMap[reg.id] ?? reg.remarks;
                return (
                  <article key={reg.id} className="border border-[#101116]/12 bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-semibold text-[#922E32] uppercase">
                          {ev?.title ?? 'Event'}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <h3 className="text-base font-semibold text-[#101116]">
                            {reg.studentName}
                          </h3>
                          <StatusBadge value={reg.status} />
                        </div>
                        <p className="mt-0.5 text-xs text-[#6B7280]">
                          {reg.rollNumber} · {reg.department} · {reg.email}
                        </p>
                        {reg.note && (
                          <p className="mt-2 text-xs text-[#374151]">Note: {reg.note}</p>
                        )}
                      </div>

                      <div className="flex w-full flex-col gap-2 sm:w-80">
                        <input
                          type="text"
                          value={remarkDraft}
                          onChange={(e) =>
                            setRegRemarksMap((prev) => ({ ...prev, [reg.id]: e.target.value }))
                          }
                          placeholder="Add admin remark (e.g., Bench slot confirmed)..."
                          className="border border-[#101116]/20 px-3 py-1.5 text-xs"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            [
                              'Registered',
                              'Under Review',
                              'Confirmed',
                              'Waitlisted',
                              'Cancelled',
                            ] as EventRegistrationStatus[]
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                const res = updateEventRegistrationStatus(
                                  reg.id,
                                  st,
                                  remarkDraft
                                );
                                showToast(`${reg.studentName}: ${res.message}`);
                              }}
                              className={`cursor-pointer border px-2 py-1 text-[10px] font-semibold uppercase ${
                                reg.status === st
                                  ? 'border-[#922E32] bg-[#922E32] text-white'
                                  : 'border-[#101116]/20 bg-white text-[#101116] hover:border-[#101116]'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            {clubEventRegs.length === 0 && (
              <div className="border border-dashed border-[#101116]/20 bg-white p-10 text-center text-sm text-[#6B7280]">
                No participant registrations yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 10. ACHIEVEMENTS */}
      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handlePublishAchievement}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              Publish Club Achievement
            </h2>
            <input
              type="text"
              required
              value={achTitle}
              onChange={(e) => setAchTitle(e.target.value)}
              placeholder="Achievement or workshop title"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <select
              value={achCat}
              onChange={(e) =>
                setAchCat(
                  e.target.value as
                    | 'Competition Win'
                    | 'Award'
                    | 'Workshop'
                    | 'Milestone'
                    | 'Cultural'
                )
              }
              className="w-full border border-[#101116]/20 px-3 py-2 text-xs font-medium"
            >
              <option value="Competition Win">Competition Win</option>
              <option value="Award">Award</option>
              <option value="Workshop">Workshop</option>
              <option value="Milestone">Milestone</option>
              <option value="Cultural">Cultural</option>
            </select>
            <textarea
              rows={3}
              required
              value={achDesc}
              onChange={(e) => setAchDesc(e.target.value)}
              placeholder="Describe the milestone or recognition..."
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Publish to Campus Highlights
            </button>
          </form>

          <div className="space-y-3.5 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#101116]">
              Published Achievements ({clubAchievements.length})
            </h2>
            {clubAchievements.map((a) => (
              <article key={a.id} className="border border-[#101116]/12 bg-white p-5">
                <div className="flex items-center justify-between">
                  <StatusBadge value={a.category} />
                  <span className="text-xs text-[#6B7280]">{formatIsoDate(a.date)}</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-[#101116]">{a.title}</h3>
                <p className="mt-1 text-sm text-[#4B5563]">{a.description}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 11. CLUB PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl space-y-6 border border-[#101116]/12 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101116]/10 pb-5">
            <div>
              <h2 className="text-xl font-semibold text-[#101116]">Club Profile &amp; Inductions</h2>
              <p className="text-xs text-[#6B7280]">
                Changes immediately sync to the public Expandable Club Card in /clubs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = club.inductionStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
                const res = toggleClubInductionStatus(club.id, next);
                showToast(res.message);
              }}
              className="cursor-pointer bg-[#101116] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#922E32]"
            >
              Set Induction: {club.inductionStatus === 'OPEN' ? 'CLOSED' : 'OPEN'}
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                Short Introduction
              </label>
              <input
                type="text"
                value={editIntro}
                onChange={(e) => setEditIntro(e.target.value)}
                className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                Detailed Description
              </label>
              <textarea
                rows={4}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={editInsta}
                  onChange={(e) => setEditInsta(e.target.value)}
                  className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                  Official Website
                </label>
                <input
                  type="url"
                  value={editWeb}
                  onChange={(e) => setEditWeb(e.target.value)}
                  className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                Meeting Venue
              </label>
              <input
                type="text"
                value={editVenue}
                onChange={(e) => setEditVenue(e.target.value)}
                className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer bg-[#922E32] px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Save Club Profile
            </button>
          </form>
        </div>
      )}

      {/* 12. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-xl space-y-4 border border-[#101116]/12 bg-white p-6">
          <h2 className="text-lg font-semibold text-[#101116]">EB Dashboard Settings</h2>
          <p className="text-sm text-[#4B5563]">
            Signed in as <strong>{currentUser.name}</strong> with club-scoped Executive Body
            permissions for <strong>{club.name}</strong>.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/workspace/${club.id}`}
              className="bg-[#101116] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase"
            >
              Open Member Workspace
            </Link>
            <Link
              to="/clubs"
              className="border border-[#101116]/25 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#101116] uppercase"
            >
              View Public Club Card
            </Link>
          </div>
        </div>
      )}

      {/* Application Review & Status Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `Review: ${selectedApp.applicantName}` : ''}
        subtitle={
          selectedApp
            ? `${selectedApp.rollNumber} · ${selectedApp.department} · ${selectedApp.year}`
            : undefined
        }
        badge={`${club.name} · Induction Review`}
        maxWidth="lg"
      >
        {selectedApp && (
          <div className="space-y-5">
            <div className="space-y-3 border border-[#101116]/10 bg-[#F3F4F6] p-4 text-sm">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  Why They Want to Join
                </p>
                <p className="mt-1 text-[#101116]">{selectedApp.whyJoin}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                    Skills
                  </p>
                  <p className="mt-0.5 text-[#101116]">{selectedApp.skills}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                    Experience
                  </p>
                  <p className="mt-0.5 text-[#101116]">{selectedApp.experience || 'None'}</p>
                </div>
              </div>
              {Object.entries(selectedApp.customAnswers).map(([q, ans]) => (
                <div key={q} className="text-xs">
                  <p className="font-semibold text-[#4B5563]">{q}</p>
                  <p className="text-[#101116]">{ans || '—'}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSaveAppReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold tracking-[0.12em] text-[#374151] uppercase">
                  Application Status
                </label>
                <select
                  value={appStatusEdit}
                  onChange={(e) => setAppStatusEdit(e.target.value as ApplicationStatus)}
                  className="mt-1.5 w-full border border-[#101116]/20 px-3.5 py-2.5 text-sm font-medium"
                >
                  {(
                    ['Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'] as ApplicationStatus[]
                  ).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-[0.12em] text-[#374151] uppercase">
                  EB Remarks (Visible to Student)
                </label>
                <textarea
                  rows={3}
                  value={appRemarksEdit}
                  onChange={(e) => setAppRemarksEdit(e.target.value)}
                  placeholder="Interview slot, feedback, or next onboarding instructions..."
                  className="mt-1.5 w-full border border-[#101116]/20 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101116]/10 pt-4">
                <button
                  type="submit"
                  className="cursor-pointer bg-[#922E32] px-6 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
                >
                  Update Application Status
                </button>

                {selectedApp.status === 'Selected' && !selectedApp.membershipConfirmed && (
                  <button
                    type="button"
                    onClick={() => handleConfirmMembership(selectedApp.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 bg-emerald-700 px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-emerald-800"
                  >
                    <UserCheck className="h-4 w-4" />
                    <span>Confirm Club Membership</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
