import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  LayoutDashboard,
  ListTodo,
  Megaphone,
  MessageSquare,
  Send,
  Settings,
  Users,
} from 'lucide-react';
import { AccessDenied } from '../components/AccessDenied';
import { ClubEmblem } from '../components/ClubEmblem';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import type { TaskStatus } from '../types/platform';
import {
  canAccessClubWorkspace,
  canManageClub,
  formatIsoDate,
  formatTimeAgo,
  getUserClubRole,
  getUserMemberships,
} from '../utils/permissions';

export function ClubWorkspacePage() {
  const { clubId } = useParams<{ clubId: string }>();
  const {
    state,
    currentUser,
    updateOwnTaskStatus,
    sendChatMessage,
    updateOwnProfile,
    markNotificationRead,
  } = usePlatform();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'overview');
  const [taskFilter, setTaskFilter] = useState<'All' | TaskStatus>('All');
  const [chatInput, setChatInput] = useState('');
  const [statusFeedback, setStatusFeedback] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  if (!currentUser) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(`/workspace/${clubId ?? ''}`)}`}
        replace
      />
    );
  }

  const club = state.clubs.find((c) => c.id === clubId);
  if (!club) {
    return (
      <AccessDenied
        title="Club Workspace Not Found"
        description="The requested club does not exist or has been removed from Campus Connect."
        actionLabel="Back to Student Dashboard"
        actionTo="/dashboard/student"
      />
    );
  }

  // STRICT MEMBER-ONLY ACCESS GUARD (Scenario 10!)
  if (!canAccessClubWorkspace(currentUser, club.id, state.memberships)) {
    return (
      <AccessDenied
        title={`Members-Only Workspace — ${club.name}`}
        description={`Only active members of ${club.name} can access internal tasks, squad directory, attendance records, meetings, and club chat. Apply during an OPEN induction cycle to join.`}
        actionLabel="Explore Club Inductions"
        actionTo="/inductions"
      />
    );
  }

  const myMemberships = getUserMemberships(currentUser.id, state.memberships);
  const myRole = getUserClubRole(currentUser, club.id, state.memberships);
  const isClubAdmin = canManageClub(currentUser, club.id, state.memberships);

  const clubMembers = useMemo(
    () =>
      state.memberships
        .filter((m) => m.clubId === club.id && m.status === 'active')
        .map((m) => ({
          membership: m,
          user: state.users.find((u) => u.id === m.userId),
        }))
        .filter((x) => Boolean(x.user)),
    [state.memberships, state.users, club.id]
  );

  const myTasks = useMemo(
    () =>
      state.tasks.filter(
        (t) => t.clubId === club.id && t.assignedToUserId === currentUser.id
      ),
    [state.tasks, club.id, currentUser.id]
  );

  const assignedActiveTasks = myTasks.filter((t) => t.status !== 'Completed');
  const completedTasksCount = myTasks.filter((t) => t.status === 'Completed').length;
  const taskCompletionPct =
    myTasks.length === 0 ? 100 : Math.round((completedTasksCount / myTasks.length) * 100);

  const clubMeetings = useMemo(
    () =>
      state.meetings
        .filter((m) => m.clubId === club.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.meetings, club.id]
  );

  const myAttendance = useMemo(
    () =>
      state.attendance.filter(
        (a) => a.clubId === club.id && a.userId === currentUser.id
      ),
    [state.attendance, club.id, currentUser.id]
  );

  const presentCount = myAttendance.filter((a) => a.status === 'Present').length;
  const attendancePct =
    myAttendance.length === 0
      ? 100
      : Math.round((presentCount / myAttendance.length) * 100);

  const clubAnnouncements = useMemo(
    () => state.announcements.filter((a) => a.clubId === club.id),
    [state.announcements, club.id]
  );

  const clubNotifications = useMemo(
    () =>
      state.notifications.filter(
        (n) => n.userId === currentUser.id && n.clubId === club.id
      ),
    [state.notifications, currentUser.id, club.id]
  );

  const clubChat = useMemo(
    () => state.chatMessages.filter((c) => c.clubId === club.id),
    [state.chatMessages, club.id]
  );

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: clubNotifications.filter((n) => !n.read).length,
    },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'tasks', label: 'My Tasks', icon: ListTodo, badge: myTasks.length },
    {
      id: 'assigned',
      label: 'Assigned to Me',
      icon: CheckSquare,
      badge: assignedActiveTasks.length,
    },
    { id: 'squad', label: 'Squad Directory', icon: Users, badge: clubMembers.length },
    { id: 'attendance', label: 'Attendance Record', icon: ClipboardCheck },
    { id: 'meetings', label: 'Meetings', icon: Calendar },
    { id: 'chat', label: 'General Chat', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelectTab = (id: string) => {
    setActiveTab(id);
    setSearchParams({ tab: id }, { replace: true });
  };

  const handleTaskUpdate = (taskId: string, status: TaskStatus) => {
    const res = updateOwnTaskStatus(taskId, status);
    setStatusFeedback(res.message);
    setTimeout(() => setStatusFeedback(''), 2200);
  };

  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const res = sendChatMessage(club.id, chatInput);
    if (res.ok) setChatInput('');
  };

  return (
    <DashboardShell
      portalLabel="Club Workspace"
      portalTitle={club.name}
      portalSubtitle={`${club.category} · Member Workspace (${
        myMemberships.find((m) => m.clubId === club.id)?.designation ?? 'Authorized Access'
      })`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      topLeftSlot={
        <div className="space-y-2">
          <Link
            to="/dashboard/student?tab=my-clubs"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9CA3AF] hover:text-white"
          >
            <ArrowLeft className="h-3 w-3 text-[#B83B3B]" />
            <span>Back to Student Dashboard</span>
          </Link>

          {myMemberships.length > 1 && (
            <div>
              <label className="block text-[9px] font-semibold tracking-[0.16em] text-[#6B7280] uppercase">
                Switch Club Workspace
              </label>
              <select
                value={club.id}
                onChange={(e) => navigate(`/workspace/${e.target.value}`)}
                aria-label="Switch club workspace"
                className="mt-1 w-full cursor-pointer border border-white/15 bg-[#161820] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#B83B3B] focus:outline-none"
              >
                {myMemberships.map((m) => {
                  const c = state.clubs.find((item) => item.id === m.clubId);
                  return (
                    <option key={m.id} value={m.clubId}>
                      {c?.name ?? m.clubId} ({m.role.toUpperCase()})
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>
      }
      headerActions={
        isClubAdmin ? (
          <Link
            to={
              myRole === 'president'
                ? `/dashboard/president/${club.id}`
                : `/dashboard/eb/${club.id}`
            }
            className="bg-[#922E32] px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#B83B3B]"
          >
            Open {myRole === 'president' ? 'President' : 'EB'} Dashboard
          </Link>
        ) : undefined
      }
    >
      {statusFeedback && (
        <div className="mb-4 border-l-2 border-emerald-600 bg-white px-4 py-2.5 text-xs font-medium text-emerald-700 shadow-xs">
          {statusFeedback}
        </div>
      )}

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-5 border border-[#101116]/12 bg-white p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <ClubEmblem kind={club.emblem} monogram={club.monogram} />
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#922E32] uppercase">
                  {club.category} · {club.meetingVenue}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#101116]">{club.name}</h2>
                <p className="mt-1 max-w-2xl text-sm text-[#4B5563]">{club.shortIntro}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="border border-[#101116]/10 bg-[#F3F4F6] px-4 py-2.5">
                <p className="text-lg font-semibold text-[#101116]">{taskCompletionPct}%</p>
                <p className="text-[10px] font-semibold tracking-[0.12em] text-[#6B7280] uppercase">
                  Tasks Done
                </p>
              </div>
              <div className="border border-[#101116]/10 bg-[#F3F4F6] px-4 py-2.5">
                <p className="text-lg font-semibold text-[#101116]">{attendancePct}%</p>
                <p className="text-[10px] font-semibold tracking-[0.12em] text-[#6B7280] uppercase">
                  Attendance
                </p>
              </div>
              <div className="border border-[#101116]/10 bg-[#F3F4F6] px-4 py-2.5">
                <p className="text-lg font-semibold text-[#101116]">{clubMembers.length}</p>
                <p className="text-[10px] font-semibold tracking-[0.12em] text-[#6B7280] uppercase">
                  Members
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Assigned Tasks Summary */}
            <div className="border border-[#101116]/12 bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#101116]/10 pb-3">
                <h3 className="text-sm font-semibold tracking-[0.12em] uppercase">
                  My Active Tasks ({assignedActiveTasks.length})
                </h3>
                <button
                  type="button"
                  onClick={() => handleSelectTab('tasks')}
                  className="cursor-pointer text-xs font-semibold text-[#922E32]"
                >
                  Manage All
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {assignedActiveTasks.length === 0 ? (
                  <p className="py-4 text-xs text-[#6B7280]">No open tasks assigned in this club.</p>
                ) : (
                  assignedActiveTasks.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-start justify-between gap-3 border border-[#101116]/10 bg-[#F3F4F6]/60 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#101116]">{t.title}</p>
                        <p className="mt-0.5 text-xs text-[#6B7280]">
                          Due {formatIsoDate(t.deadline)} · Priority: {t.priority}
                        </p>
                      </div>
                      <StatusBadge value={t.status} />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Meetings & Latest Announcements */}
            <div className="space-y-6">
              <div className="border border-[#101116]/12 bg-white p-6">
                <h3 className="border-b border-[#101116]/10 pb-3 text-sm font-semibold tracking-[0.12em] uppercase">
                  Club Meetings
                </h3>
                <div className="mt-3 space-y-3">
                  {clubMeetings.slice(0, 3).map((m) => (
                    <div key={m.id} className="border-b border-[#101116]/8 pb-2.5 last:border-b-0">
                      <p className="text-sm font-semibold text-[#101116]">{m.title}</p>
                      <p className="text-xs text-[#6B7280]">
                        {formatIsoDate(m.date)} · {m.time} · {m.venue}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#101116]/12 bg-white p-6">
                <h3 className="border-b border-[#101116]/10 pb-3 text-sm font-semibold tracking-[0.12em] uppercase">
                  Internal &amp; Club Notices
                </h3>
                <div className="mt-3 space-y-3">
                  {clubAnnouncements.slice(0, 3).map((a) => (
                    <div key={a.id} className="border-b border-[#101116]/8 pb-2.5 last:border-b-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#101116]">{a.title}</p>
                        <StatusBadge value={a.audience} />
                      </div>
                      <p className="mt-1 text-xs text-[#4B5563]">{a.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-[#101116]">
            {club.name} Notifications
          </h2>
          {clubNotifications.length === 0 ? (
            <div className="border border-[#101116]/12 bg-white p-10 text-center text-sm text-[#6B7280]">
              No notifications for {club.name}.
            </div>
          ) : (
            clubNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className="cursor-pointer border border-[#101116]/12 bg-white p-4 hover:border-[#922E32]"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#101116]">{n.title}</p>
                  <span className="text-[11px] text-[#6B7280]">{formatTimeAgo(n.timestamp)}</span>
                </div>
                <p className="mt-1 text-xs text-[#4B5563]">{n.description}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* 3. ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-[#101116]">Club Announcements</h2>
          {clubAnnouncements.length === 0 ? (
            <div className="border border-[#101116]/12 bg-white p-10 text-center text-sm text-[#6B7280]">
              No club announcements published yet.
            </div>
          ) : (
            clubAnnouncements.map((a) => (
              <article key={a.id} className="border border-[#101116]/12 bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge value={a.audience} />
                    <StatusBadge value={a.category} />
                  </div>
                  <span className="text-xs text-[#6B7280]">{formatTimeAgo(a.publishedAt)}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-[#101116]">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{a.content}</p>
                <p className="mt-3 text-xs font-medium text-[#922E32]">{a.authorName}</p>
              </article>
            ))
          )}
        </div>
      )}

      {/* 4 & 5. MY TASKS & ASSIGNED TO ME */}
      {(activeTab === 'tasks' || activeTab === 'assigned') && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#101116]">
                {activeTab === 'assigned' ? 'Assigned to Me (Action Required)' : 'My Tasks'}
              </h2>
              <p className="text-sm text-[#4B5563]">
                Progress updates synchronize live with the Club EB &amp; President dashboards.
              </p>
            </div>
            {activeTab === 'tasks' && (
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Pending', 'In Progress', 'Completed', 'Overdue'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setTaskFilter(st)}
                    className={`cursor-pointer border px-3 py-1.5 text-xs font-medium ${
                      taskFilter === st
                        ? 'border-[#101116] bg-[#101116] text-white'
                        : 'border-[#101116]/15 bg-white text-[#374151]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3.5">
            {(activeTab === 'assigned'
              ? assignedActiveTasks
              : myTasks.filter((t) => taskFilter === 'All' || t.status === taskFilter)
            ).map((task) => {
              const assigner = state.users.find((u) => u.id === task.assignedByUserId);
              return (
                <article key={task.id} className="border border-[#101116]/12 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={task.priority} />
                        <StatusBadge value={task.status} />
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-[#101116]">{task.title}</h3>
                      <p className="mt-1 text-sm text-[#4B5563]">{task.description}</p>
                      <p className="mt-2.5 text-xs text-[#6B7280]">
                        Assigned by <strong>{assigner?.name ?? 'Club EB'}</strong> on{' '}
                        {formatIsoDate(task.assignedAt)} · Deadline:{' '}
                        <strong className="text-[#922E32]">{formatIsoDate(task.deadline)}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(['Pending', 'In Progress', 'Completed'] as TaskStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleTaskUpdate(task.id, st)}
                          className={`cursor-pointer border px-3 py-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                            task.status === st
                              ? 'border-[#922E32] bg-[#922E32] text-white'
                              : 'border-[#101116]/20 bg-white text-[#101116] hover:border-[#101116]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
            {(activeTab === 'assigned' ? assignedActiveTasks : myTasks).length === 0 && (
              <div className="border border-dashed border-[#101116]/20 bg-white p-10 text-center text-sm text-[#6B7280]">
                No tasks in this view.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. SQUAD DIRECTORY */}
      {activeTab === 'squad' && (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-[#101116]">
            Squad Directory ({clubMembers.length} Active Members)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clubMembers.map(({ membership, user }) =>
              user ? (
                <div key={membership.id} className="border border-[#101116]/12 bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center bg-[#101116] text-xs font-bold text-white">
                        {user.avatarInitials}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#101116]">{user.name}</p>
                        <p className="text-xs font-medium text-[#922E32]">
                          {membership.designation}
                        </p>
                      </div>
                    </div>
                    <StatusBadge value={membership.role} />
                  </div>
                  <div className="mt-4 space-y-1 border-t border-[#101116]/8 pt-3 text-xs text-[#4B5563]">
                    <p>
                      {user.rollNumber} · {user.year}
                    </p>
                    <p>{user.department}</p>
                    <p className="text-[#6B7280]">Joined {formatIsoDate(membership.joinedAt)}</p>
                  </div>
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {/* 7. ATTENDANCE RECORD */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#101116]/12 bg-white p-6">
            <div>
              <h2 className="text-xl font-semibold text-[#101116]">My Attendance Record</h2>
              <p className="text-sm text-[#4B5563]">
                Attendance records marked by {club.name} Executive Body appear here immediately.
              </p>
            </div>
            <div className="border border-[#101116]/15 bg-[#101116] px-5 py-3 text-center text-white">
              <p className="text-2xl font-semibold">{attendancePct}%</p>
              <p className="text-[10px] tracking-[0.14em] text-[#9CA3AF] uppercase">
                Overall Attendance
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#101116]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Meeting</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Venue</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101116]/8">
                {clubMeetings.map((mtg) => {
                  const rec = myAttendance.find((a) => a.meetingId === mtg.id);
                  return (
                    <tr key={mtg.id}>
                      <td className="px-5 py-3.5 font-medium text-[#101116]">{mtg.title}</td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5563]">
                        {formatIsoDate(mtg.date)} · {mtg.time}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5563]">{mtg.venue}</td>
                      <td className="px-5 py-3.5">
                        {rec ? (
                          <StatusBadge value={rec.status} />
                        ) : (
                          <span className="text-xs text-[#9CA3AF]">Not marked yet</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8. MEETINGS */}
      {activeTab === 'meetings' && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-[#101116]">Club Meetings</h2>
          {clubMeetings.map((m) => (
            <article key={m.id} className="border border-[#101116]/12 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-[#101116]">{m.title}</h3>
                <span className="bg-[#F3F4F6] px-2.5 py-1 text-xs font-medium text-[#101116]">
                  {formatIsoDate(m.date)} · {m.time}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#4B5563]">{m.description}</p>
              <p className="mt-2 text-xs font-medium text-[#922E32]">Venue: {m.venue}</p>
            </article>
          ))}
        </div>
      )}

      {/* 9. GENERAL CHAT */}
      {activeTab === 'chat' && (
        <div className="flex h-[560px] flex-col border border-[#101116]/12 bg-white">
          <div className="border-b border-[#101116]/10 bg-[#101116] px-5 py-3.5 text-white">
            <h2 className="text-sm font-semibold">#{club.slug} — General Club Chat</h2>
            <p className="text-[11px] text-[#9CA3AF]">
              Private member channel · Shared live state across members
            </p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {clubChat.map((msg) => {
              const isMine = msg.userId === currentUser.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[11px] text-[#6B7280]">
                    <span className="font-semibold text-[#101116]">{msg.senderName}</span>
                    <span>· {msg.senderRole}</span>
                    <span>· {formatTimeAgo(msg.timestamp)}</span>
                  </div>
                  <div
                    className={`mt-1 max-w-lg px-4 py-2.5 text-sm ${
                      isMine
                        ? 'bg-[#922E32] text-white'
                        : 'border border-[#101116]/10 bg-[#F3F4F6] text-[#101116]'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSendChat}
            className="flex items-center gap-2 border-t border-[#101116]/10 p-3.5"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Message #${club.slug}...`}
              className="flex-1 border border-[#101116]/18 px-3.5 py-2.5 text-sm focus:border-[#922E32] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 bg-[#922E32] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#B83B3B]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

      {/* 10. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-xl border border-[#101116]/12 bg-white p-6">
          <h2 className="text-lg font-semibold text-[#101116]">Workspace Preferences</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Manage notification settings for your club activity.
          </p>
          <div className="mt-5 divide-y divide-[#101116]/10">
            {(
              [
                ['tasks', 'Task assignment alerts'],
                ['meetings', 'Meeting & attendance updates'],
                ['announcements', 'Internal club announcements'],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex cursor-pointer items-center justify-between py-3 text-sm">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={currentUser.notificationPrefs[k]}
                  onChange={() =>
                    updateOwnProfile({
                      notificationPrefs: {
                        ...currentUser.notificationPrefs,
                        [k]: !currentUser.notificationPrefs[k],
                      },
                    })
                  }
                  className="h-4 w-4 accent-[#922E32]"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
