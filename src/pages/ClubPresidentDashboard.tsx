import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  FileText,
  LayoutDashboard,
  Megaphone,
  Shield,
  Users,
} from 'lucide-react';
import { AccessDenied } from '../components/AccessDenied';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import type { ClubRole } from '../types/platform';
import {
  canManageClubAsPresident,
  formatIsoDate,
  formatTimeAgo,
  getPresidentClubIds,
} from '../utils/permissions';

export function ClubPresidentDashboard() {
  const { clubId: paramClubId } = useParams<{ clubId?: string }>();
  const { state, currentUser, updateClubMemberRole, toggleClubInductionStatus } = usePlatform();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState('');
  const [designationDrafts, setDesignationDrafts] = useState<Record<string, string>>({});

  if (!currentUser) {
    return <Navigate to="/login?redirect=/dashboard/president" replace />;
  }

  const presClubIds = getPresidentClubIds(currentUser, state.memberships, state.clubs);
  const activeClubId = paramClubId ?? presClubIds[0];

  if (!activeClubId || !canManageClubAsPresident(currentUser, activeClubId, state.memberships)) {
    return (
      <AccessDenied
        title="Club President Authorization Required"
        description="The President dashboard is scoped strictly to the club where you hold the President role."
        actionLabel="Return to Clubs"
        actionTo="/clubs"
      />
    );
  }

  const club = state.clubs.find((c) => c.id === activeClubId);
  if (!club) {
    return (
      <AccessDenied
        title="Club Not Found"
        description="Could not find the requested club."
        actionLabel="Back to Clubs"
        actionTo="/clubs"
      />
    );
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const memberships = useMemo(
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

  const ebMembers = memberships.filter((m) => m.membership.role === 'eb' || m.membership.role === 'president');
  const activeMembers = memberships.filter((m) => m.membership.status === 'active');
  const inactiveMembers = memberships.filter((m) => m.membership.status !== 'active');

  const clubApps = state.applications.filter((a) => a.clubId === club.id);
  const clubTasks = state.tasks.filter((t) => t.clubId === club.id);
  const clubMeetings = state.meetings.filter((m) => m.clubId === club.id);
  const clubEvents = state.events.filter((e) => e.clubId === club.id);
  const clubAnnouncements = state.announcements.filter((a) => a.clubId === club.id);
  const clubAttendance = state.attendance.filter((a) => a.clubId === club.id);

  const taskCompleted = clubTasks.filter((t) => t.status === 'Completed').length;
  const taskCompletionPct =
    clubTasks.length === 0 ? 100 : Math.round((taskCompleted / clubTasks.length) * 100);
  const attPresent = clubAttendance.filter((a) => a.status === 'Present').length;
  const attPct =
    clubAttendance.length === 0 ? 100 : Math.round((attPresent / clubAttendance.length) * 100);

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'eb-permissions', label: 'EB & Role Permissions', icon: Shield, badge: ebMembers.length },
    { id: 'reports', label: 'Club Reports', icon: BarChart3 },
    { id: 'applications', label: 'Applications', icon: FileText, badge: clubApps.length },
    { id: 'events', label: 'Events & Meetings', icon: Calendar },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'roster', label: 'Full Roster', icon: Users },
  ];

  return (
    <DashboardShell
      portalLabel="Club President"
      portalTitle={`${club.name} — President Console`}
      portalSubtitle={`Club-Level Executive Oversight · ${activeMembers.length} Active Members · ${ebMembers.length} Leadership`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      topLeftSlot={
        <div className="space-y-2">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#B83B3B] uppercase">
            Club Leadership Scope
          </p>
          <p className="text-xs font-semibold text-white">{club.name}</p>
          <div className="flex flex-col gap-1 pt-1 text-[11px]">
            <Link to={`/dashboard/eb/${club.id}`} className="text-[#9CA3AF] hover:text-white">
              Open Full EB Operations →
            </Link>
            <Link to={`/workspace/${club.id}`} className="text-[#9CA3AF] hover:text-white">
              Open Member Workspace →
            </Link>
          </div>
        </div>
      }
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = club.inductionStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
              const res = toggleClubInductionStatus(club.id, next);
              showToast(res.message);
            }}
            className="cursor-pointer border border-[#922E32] px-3 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#922E32] uppercase hover:bg-[#922E32] hover:text-white"
          >
            Inductions: {club.inductionStatus}
          </button>
          <Link
            to={`/dashboard/eb/${club.id}`}
            className="inline-flex items-center gap-1 bg-[#101116] px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#922E32]"
          >
            <span>Operations</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      }
    >
      {toast && (
        <div className="mb-5 border-l-2 border-[#922E32] bg-white px-4 py-3 text-xs font-medium text-[#101116]">
          {toast}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Total Members', value: memberships.length },
              { label: 'EB & Leadership', value: ebMembers.length },
              { label: 'Active / Inactive', value: `${activeMembers.length} / ${inactiveMembers.length}` },
              {
                label: 'Pending Inductions',
                value: clubApps.filter((a) =>
                  ['Submitted', 'Under Review', 'Shortlisted'].includes(a.status)
                ).length,
              },
              {
                label: 'Selected Applicants',
                value: clubApps.filter((a) => a.status === 'Selected').length,
              },
              { label: 'Task Completion', value: `${taskCompletionPct}%` },
              { label: 'Attendance Rate', value: `${attPct}%` },
              { label: 'Events & Meetings', value: `${clubEvents.length} / ${clubMeetings.length}` },
            ].map((s) => (
              <div key={s.label} className="border border-[#101116]/12 bg-white p-5">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  {s.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#101116]">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Operational Progress Bars */}
            <div className="border border-[#101116]/12 bg-white p-6">
              <h2 className="border-b border-[#101116]/10 pb-3 text-sm font-semibold tracking-[0.12em] uppercase">
                Club Operational Health
              </h2>
              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-medium">
                    <span>Task Completion Velocity</span>
                    <span>
                      {taskCompleted}/{clubTasks.length} ({taskCompletionPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-[#F3F4F6]">
                    <div
                      className="h-full bg-[#922E32]"
                      style={{ width: `${taskCompletionPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium">
                    <span>Meeting Attendance Rate</span>
                    <span>
                      {attPresent}/{clubAttendance.length} ({attPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-[#F3F4F6]">
                    <div
                      className="h-full bg-[#101116]"
                      style={{ width: `${attPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Executive Actions */}
            <div className="border border-[#101116]/12 bg-white p-6">
              <h2 className="border-b border-[#101116]/10 pb-3 text-sm font-semibold tracking-[0.12em] uppercase">
                Executive Shortcuts ({club.name})
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { label: 'Review Inductions', to: `/dashboard/eb/${club.id}?tab=applications` },
                  { label: 'Manage Tasks', to: `/dashboard/eb/${club.id}?tab=tasks` },
                  { label: 'Manage Events', to: `/dashboard/eb/${club.id}?tab=events` },
                  { label: 'Mark Attendance', to: `/dashboard/eb/${club.id}?tab=attendance` },
                  { label: 'Publish Notices', to: `/dashboard/eb/${club.id}?tab=announcements` },
                  { label: 'Edit Club Profile', to: `/dashboard/eb/${club.id}?tab=profile` },
                ].map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => navigate(act.to)}
                    className="flex cursor-pointer items-center justify-between border border-[#101116]/15 bg-[#F3F4F6]/60 px-4 py-3 text-left text-xs font-semibold text-[#101116] transition-colors hover:border-[#922E32] hover:bg-white"
                  >
                    <span>{act.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#922E32]" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EB & ROLE PERMISSIONS MANAGEMENT */}
      {activeTab === 'eb-permissions' && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-[#101116]">
              EB Permission Delegation ({club.name})
            </h2>
            <p className="text-sm text-[#4B5563]">
              Promote members to Executive Body, update designations, or adjust club-level
              permissions strictly within {club.name}.
            </p>
          </div>

          <div className="overflow-x-auto border border-[#101116]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Current Role</th>
                  <th className="px-5 py-3.5">Designation</th>
                  <th className="px-5 py-3.5">Update Club Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101116]/8">
                {memberships.map(({ membership, user }) => {
                  if (!user) return null;
                  const draftDes = designationDrafts[membership.id] ?? membership.designation;
                  return (
                    <tr key={membership.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#101116]">{user.name}</p>
                        <p className="text-xs text-[#6B7280]">{user.rollNumber}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={membership.role} />
                      </td>
                      <td className="px-5 py-3.5">
                        <input
                          type="text"
                          value={draftDes}
                          onChange={(e) =>
                            setDesignationDrafts((p) => ({
                              ...p,
                              [membership.id]: e.target.value,
                            }))
                          }
                          className="border border-[#101116]/20 px-2.5 py-1 text-xs"
                        />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {(['member', 'eb', 'president'] as ClubRole[]).map((role) => (
                            <button
                              key={role}
                              type="button"
                              onClick={() => {
                                const res = updateClubMemberRole(
                                  club.id,
                                  membership.id,
                                  role,
                                  draftDes
                                );
                                showToast(`${user.name}: ${res.message}`);
                              }}
                              className={`cursor-pointer border px-2.5 py-1 text-[10px] font-semibold uppercase ${
                                membership.role === role
                                  ? 'border-[#922E32] bg-[#922E32] text-white'
                                  : 'border-[#101116]/20 bg-white text-[#101116] hover:border-[#101116]'
                              }`}
                            >
                              {role}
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
        </div>
      )}

      {/* CLUB REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-[#101116]">{club.name} Semester Report</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="border border-[#101116]/12 bg-white p-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#922E32] uppercase">
                Induction Funnel
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                {(['Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'] as const).map(
                  (st) => (
                    <div key={st} className="flex justify-between">
                      <dt className="text-[#4B5563]">{st}</dt>
                      <dd className="font-semibold text-[#101116]">
                        {clubApps.filter((a) => a.status === st).length}
                      </dd>
                    </div>
                  )
                )}
              </dl>
            </div>

            <div className="border border-[#101116]/12 bg-white p-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#922E32] uppercase">
                Task Distribution
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                {(['Pending', 'In Progress', 'Completed', 'Overdue'] as const).map((st) => (
                  <div key={st} className="flex justify-between">
                    <dt className="text-[#4B5563]">{st}</dt>
                    <dd className="font-semibold text-[#101116]">
                      {clubTasks.filter((t) => t.status === st).length}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="border border-[#101116]/12 bg-white p-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#922E32] uppercase">
                Event Participation
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#4B5563]">Total Events</dt>
                  <dd className="font-semibold text-[#101116]">{clubEvents.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4B5563]">Total Registrations</dt>
                  <dd className="font-semibold text-[#101116]">
                    {state.eventRegistrations.filter((r) => r.clubId === club.id).length}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4B5563]">Confirmed Participants</dt>
                  <dd className="font-semibold text-[#101116]">
                    {
                      state.eventRegistrations.filter(
                        (r) => r.clubId === club.id && r.status === 'Confirmed'
                      ).length
                    }
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* APPLICATIONS / EVENTS / ANNOUNCEMENTS / ROSTER VIEWS */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#101116]">
              Club Applications ({clubApps.length})
            </h2>
            <Link
              to={`/dashboard/eb/${club.id}?tab=applications`}
              className="bg-[#922E32] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase"
            >
              Review &amp; Approve in EB Queue
            </Link>
          </div>
          {clubApps.map((app) => (
            <div
              key={app.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#101116]/12 bg-white p-5"
            >
              <div>
                <p className="font-semibold text-[#101116]">{app.applicantName}</p>
                <p className="text-xs text-[#6B7280]">
                  {app.rollNumber} · {app.department} · Updated {formatTimeAgo(app.updatedAt)}
                </p>
              </div>
              <StatusBadge value={app.status} />
            </div>
          ))}
        </div>
      )}

      {activeTab === 'events' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#101116]">Club Events &amp; Meetings</h2>
            <Link
              to={`/dashboard/eb/${club.id}?tab=events`}
              className="bg-[#922E32] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase"
            >
              Create / Edit Events
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {clubEvents.map((ev) => (
              <div key={ev.id} className="border border-[#101116]/12 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#101116]">{ev.title}</p>
                  <StatusBadge value={ev.registrationOpen ? 'OPEN' : 'CLOSED'} />
                </div>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {formatIsoDate(ev.date)} · {ev.venue}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#101116]">Club Announcements</h2>
            <Link
              to={`/dashboard/eb/${club.id}?tab=announcements`}
              className="bg-[#922E32] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white uppercase"
            >
              Publish / Edit Notices
            </Link>
          </div>
          {clubAnnouncements.map((a) => (
            <div key={a.id} className="border border-[#101116]/12 bg-white p-5">
              <div className="flex items-center justify-between">
                <StatusBadge value={a.audience} />
                <span className="text-xs text-[#6B7280]">{formatTimeAgo(a.publishedAt)}</span>
              </div>
              <h3 className="mt-2 font-semibold text-[#101116]">{a.title}</h3>
              <p className="mt-1 text-sm text-[#4B5563]">{a.content}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'roster' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {memberships.map(({ membership, user }) =>
            user ? (
              <div key={membership.id} className="border border-[#101116]/12 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#101116]">{user.name}</p>
                  <StatusBadge value={membership.role} />
                </div>
                <p className="mt-1 text-xs text-[#922E32]">{membership.designation}</p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {user.rollNumber} · {user.department}
                </p>
              </div>
            ) : null
          )}
        </div>
      )}
    </DashboardShell>
  );
}
