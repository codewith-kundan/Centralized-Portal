import { useMemo, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Building2,
  Calendar,
  ClipboardList,
  Eye,
  EyeOff,
  LayoutDashboard,
  Megaphone,
  Settings,
} from 'lucide-react';
import { AccessDenied } from '../components/AccessDenied';
import { ClubEmblem } from '../components/ClubEmblem';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import {
  canAccessSAC,
  formatIsoDate,
  formatTimeAgo,
  getEventLifecycle,
} from '../utils/permissions';

export function SacAdminDashboard() {
  const {
    state,
    currentUser,
    updateClubSacGovernance,
    createAnnouncement,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState('overview');
  const [clubQuery, setClubQuery] = useState('');
  const [eventClubFilter, setEventClubFilter] = useState('ALL');
  const [eventStatusFilter, setEventStatusFilter] = useState('ALL');
  const [indStatusFilter, setIndStatusFilter] = useState<'ALL' | 'OPEN' | 'CLOSED'>('ALL');
  const [sacNoticeTitle, setSacNoticeTitle] = useState('');
  const [sacNoticeBody, setSacNoticeBody] = useState('');
  const [toast, setToast] = useState('');

  if (!currentUser) {
    return <Navigate to="/login?redirect=/dashboard/sac" replace />;
  }

  if (!canAccessSAC(currentUser)) {
    return (
      <AccessDenied
        title="SAC Administrator Access Only"
        description="This centralized Student Activity Centre console is restricted to authorized SAC Administrators and Super Administrators."
        actionLabel="Return to Student Dashboard"
        actionTo="/dashboard/student"
      />
    );
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const studentUsers = state.users.filter((u) => u.platformRole === 'student');
  const activeMemberships = state.memberships.filter((m) => m.status === 'active');
  const openInductionsCount = state.clubs.filter((c) => c.inductionStatus === 'OPEN').length;
  const upcomingEventsCount = state.events.filter(
    (e) => getEventLifecycle(e) !== 'Completed'
  ).length;

  const clubReports = useMemo(
    () =>
      [...state.clubs]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((club) => ({
          club,
          members: state.memberships.filter(
            (m) => m.clubId === club.id && m.status === 'active'
          ).length,
          applications: state.applications.filter((a) => a.clubId === club.id).length,
          events: state.events.filter((e) => e.clubId === club.id).length,
          registrations: state.eventRegistrations.filter(
            (r) => r.clubId === club.id && r.status !== 'Cancelled'
          ).length,
          tasks: state.tasks.filter((t) => t.clubId === club.id).length,
        })),
    [
      state.clubs,
      state.memberships,
      state.applications,
      state.events,
      state.eventRegistrations,
      state.tasks,
    ]
  );

  const maxParticipation = Math.max(
    1,
    ...clubReports.map((r) => r.members + r.applications + r.registrations)
  );

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'clubs', label: 'All Clubs', icon: Building2, badge: state.clubs.length },
    { id: 'events', label: 'All Events', icon: Calendar, badge: state.events.length },
    { id: 'inductions', label: 'All Inductions', icon: ClipboardList, badge: openInductionsCount },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'activities', label: 'Club Activities', icon: Activity },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handlePublishSacNotice = (e: FormEvent) => {
    e.preventDefault();
    if (!sacNoticeTitle.trim() || !sacNoticeBody.trim()) return;
    const res = createAnnouncement({
      clubId: 'sac',
      title: sacNoticeTitle,
      content: sacNoticeBody,
      category: 'College',
      audience: 'Public',
    });
    showToast(res.message);
    if (res.ok) {
      setSacNoticeTitle('');
      setSacNoticeBody('');
    }
  };

  return (
    <DashboardShell
      portalLabel="SAC Administration"
      portalTitle="Student Activity Centre — College-Wide Oversight"
      portalSubtitle={state.platformSettings.institutionName}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {toast && (
        <div className="mb-5 border-l-2 border-[#922E32] bg-white px-4 py-3 text-xs font-medium text-[#101116]">
          {toast}
        </div>
      )}

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            {[
              { label: 'Total Clubs', value: state.clubs.length },
              { label: 'Students', value: studentUsers.length },
              { label: 'Club Memberships', value: activeMemberships.length },
              { label: 'Active Inductions', value: openInductionsCount },
              { label: 'Upcoming Events', value: upcomingEventsCount },
              { label: 'Achievements', value: state.achievements.length },
            ].map((s) => (
              <div key={s.label} className="border border-[#101116]/12 bg-white p-5">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  {s.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#101116]">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Visual Activity Bar Chart */}
            <div className="border border-[#101116]/12 bg-white p-6 lg:col-span-7">
              <h2 className="border-b border-[#101116]/10 pb-3 text-sm font-semibold tracking-[0.12em] uppercase">
                College-Wide Club Activity Snapshot
              </h2>
              <div className="mt-5 space-y-3.5">
                {clubReports.map((row) => {
                  const score = row.members + row.applications + row.registrations;
                  const pct = Math.max(8, Math.round((score / maxParticipation) * 100));
                  return (
                    <div key={row.club.id}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#101116]">{row.club.name}</span>
                        <span className="text-[#6B7280]">
                          {row.members} mem · {row.applications} apps · {row.registrations} regs
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full bg-[#F3F4F6]">
                        <div className="h-full bg-[#922E32]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Achievements & Notices */}
            <div className="space-y-6 lg:col-span-5">
              <div className="border border-[#101116]/12 bg-white p-6">
                <h2 className="border-b border-[#101116]/10 pb-3 text-sm font-semibold tracking-[0.12em] uppercase">
                  Recent Achievements
                </h2>
                <div className="mt-3 space-y-3">
                  {state.achievements.slice(0, 4).map((a) => (
                    <div key={a.id} className="border-b border-[#101116]/8 pb-2.5 last:border-b-0">
                      <p className="text-xs font-semibold text-[#922E32]">
                        {state.clubs.find((c) => c.id === a.clubId)?.name}
                      </p>
                      <p className="text-sm font-medium text-[#101116]">{a.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ALL CLUBS */}
      {activeTab === 'clubs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#101116]">
              All Registered Clubs ({state.clubs.length})
            </h2>
            <input
              type="search"
              value={clubQuery}
              onChange={(e) => setClubQuery(e.target.value)}
              placeholder="Search clubs..."
              className="border border-[#101116]/20 bg-white px-3.5 py-2 text-sm sm:w-72"
            />
          </div>

          <div className="space-y-3">
            {clubReports
              .filter(({ club }) =>
                club.name.toLowerCase().includes(clubQuery.trim().toLowerCase())
              )
              .map(({ club, members, applications, events }) => (
                <article
                  key={club.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-[#101116]/12 bg-white p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <ClubEmblem kind={club.emblem} monogram={club.monogram} size="sm" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#101116]">{club.name}</h3>
                        <StatusBadge value={club.inductionStatus} />
                        <StatusBadge value={club.sacApproved ? 'APPROVED' : 'PENDING'} />
                      </div>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {club.category} · {members} members · {applications} apps · {events} events
                        · {club.meetingVenue}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const res = updateClubSacGovernance(club.id, {
                          isVisible: !club.isVisible,
                        });
                        showToast(`${club.name}: ${res.message}`);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-[#101116]/20 px-3 py-1.5 text-[11px] font-semibold uppercase hover:border-[#101116]"
                    >
                      {club.isVisible ? (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Public</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-[#922E32]" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const res = updateClubSacGovernance(club.id, {
                          sacApproved: !club.sacApproved,
                        });
                        showToast(`${club.name}: ${res.message}`);
                      }}
                      className="cursor-pointer border border-[#922E32] px-3 py-1.5 text-[11px] font-semibold text-[#922E32] uppercase hover:bg-[#922E32] hover:text-white"
                    >
                      {club.sacApproved ? 'Revoke Approval' : 'Approve Club'}
                    </button>
                  </div>
                </article>
              ))}
          </div>
        </div>
      )}

      {/* ALL EVENTS */}
      {activeTab === 'events' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#101116]">
              College-Wide Events ({state.events.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <select
                value={eventClubFilter}
                onChange={(e) => setEventClubFilter(e.target.value)}
                className="border border-[#101116]/20 bg-white px-3 py-2 text-xs"
              >
                <option value="ALL">All Clubs</option>
                {state.clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={eventStatusFilter}
                onChange={(e) => setEventStatusFilter(e.target.value)}
                className="border border-[#101116]/20 bg-white px-3 py-2 text-xs"
              >
                <option value="ALL">All Lifecycles</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#101116]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                <tr>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Club</th>
                  <th className="px-5 py-3">Date &amp; Venue</th>
                  <th className="px-5 py-3">Lifecycle</th>
                  <th className="px-5 py-3">Registrations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101116]/8">
                {state.events
                  .filter(
                    (ev) =>
                      (eventClubFilter === 'ALL' || ev.clubId === eventClubFilter) &&
                      (eventStatusFilter === 'ALL' || getEventLifecycle(ev) === eventStatusFilter)
                  )
                  .map((ev) => (
                    <tr key={ev.id}>
                      <td className="px-5 py-3.5 font-semibold text-[#101116]">{ev.title}</td>
                      <td className="px-5 py-3.5 text-xs text-[#922E32]">
                        {state.clubs.find((c) => c.id === ev.clubId)?.name}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4B5563]">
                        {formatIsoDate(ev.date)} · {ev.venue}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={getEventLifecycle(ev)} />
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-[#101116]">
                        {
                          state.eventRegistrations.filter(
                            (r) => r.eventId === ev.id && r.status !== 'Cancelled'
                          ).length
                        }
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ALL INDUCTIONS */}
      {activeTab === 'inductions' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#101116]">College-Wide Inductions</h2>
            <div className="flex gap-2">
              {(['ALL', 'OPEN', 'CLOSED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setIndStatusFilter(st)}
                  className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold uppercase ${
                    indStatusFilter === st
                      ? 'border-[#101116] bg-[#101116] text-white'
                      : 'border-[#101116]/20 bg-white text-[#374151]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#101116]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                <tr>
                  <th className="px-5 py-3">Club</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Applications</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101116]/8">
                {state.inductions
                  .map((ind) => ({
                    ind,
                    club: state.clubs.find((c) => c.id === ind.clubId),
                  }))
                  .filter((p) => p.club && (indStatusFilter === 'ALL' || p.club.inductionStatus === indStatusFilter))
                  .map(({ ind, club }) =>
                    club ? (
                      <tr key={ind.id}>
                        <td className="px-5 py-3.5 font-semibold text-[#101116]">{club.name}</td>
                        <td className="px-5 py-3.5 text-xs text-[#4B5563]">{club.category}</td>
                        <td className="px-5 py-3.5 text-xs text-[#4B5563]">
                          {formatIsoDate(ind.deadline)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge value={club.inductionStatus} />
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold">
                          {state.applications.filter((a) => a.clubId === club.id).length}
                        </td>
                      </tr>
                    ) : null
                  )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handlePublishSacNotice}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              Publish SAC-Wide College Notice
            </h2>
            <input
              type="text"
              required
              value={sacNoticeTitle}
              onChange={(e) => setSacNoticeTitle(e.target.value)}
              placeholder="Official SAC notice heading"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <textarea
              rows={4}
              required
              value={sacNoticeBody}
              onChange={(e) => setSacNoticeBody(e.target.value)}
              placeholder="Announcement content visible to all students and clubs..."
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Broadcast to Campus
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#101116]">
              All Announcements ({state.announcements.length})
            </h2>
            {state.announcements.map((a) => (
              <article key={a.id} className="border border-[#101116]/12 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StatusBadge value={a.category} />
                    <StatusBadge value={a.audience} />
                  </div>
                  <span className="text-xs text-[#6B7280]">{formatTimeAgo(a.publishedAt)}</span>
                </div>
                <h3 className="mt-2 font-semibold text-[#101116]">{a.title}</h3>
                <p className="mt-1 text-sm text-[#4B5563]">{a.content}</p>
                <p className="mt-2 text-xs text-[#922E32]">{a.authorName}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS */}
      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {state.achievements.map((ach) => (
            <article key={ach.id} className="border border-[#101116]/12 bg-white p-5">
              <div className="flex items-center justify-between">
                <StatusBadge value={ach.category} />
                <span className="text-xs text-[#6B7280]">{formatIsoDate(ach.date)}</span>
              </div>
              <p className="mt-2 text-xs font-semibold text-[#922E32]">
                {state.clubs.find((c) => c.id === ach.clubId)?.name}
              </p>
              <h3 className="mt-1 text-base font-semibold text-[#101116]">{ach.title}</h3>
              <p className="mt-1.5 text-sm text-[#4B5563]">{ach.description}</p>
            </article>
          ))}
        </div>
      )}

      {/* CLUB ACTIVITIES */}
      {activeTab === 'activities' && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-[#101116]">Live Campus Club Activities</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="border border-[#101116]/12 bg-white p-5">
              <h3 className="border-b border-[#101116]/10 pb-2.5 text-xs font-semibold tracking-[0.14em] uppercase">
                Recent Meetings Scheduled ({state.meetings.length})
              </h3>
              <div className="mt-3 space-y-2.5 text-xs">
                {state.meetings.map((m) => (
                  <div key={m.id} className="border-b border-[#101116]/8 pb-2 last:border-b-0">
                    <p className="font-semibold text-[#101116]">{m.title}</p>
                    <p className="text-[#6B7280]">
                      {state.clubs.find((c) => c.id === m.clubId)?.name} · {formatIsoDate(m.date)}{' '}
                      · {m.venue}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#101116]/12 bg-white p-5">
              <h3 className="border-b border-[#101116]/10 pb-2.5 text-xs font-semibold tracking-[0.14em] uppercase">
                Active Tasks Across Clubs ({state.tasks.length})
              </h3>
              <div className="mt-3 space-y-2.5 text-xs">
                {state.tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 border-b border-[#101116]/8 pb-2 last:border-b-0"
                  >
                    <div>
                      <p className="font-semibold text-[#101116]">{t.title}</p>
                      <p className="text-[#6B7280]">
                        {state.clubs.find((c) => c.id === t.clubId)?.name} · Due{' '}
                        {formatIsoDate(t.deadline)}
                      </p>
                    </div>
                    <StatusBadge value={t.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-[#101116]">
            SAC Institutional Summary Report
          </h2>
          <div className="overflow-x-auto border border-[#101116]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Club</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Members</th>
                  <th className="px-5 py-3.5">Applications</th>
                  <th className="px-5 py-3.5">Events</th>
                  <th className="px-5 py-3.5">Event Regs</th>
                  <th className="px-5 py-3.5">Tasks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101116]/8">
                {clubReports.map((r) => (
                  <tr key={r.club.id}>
                    <td className="px-5 py-3.5 font-semibold text-[#101116]">{r.club.name}</td>
                    <td className="px-5 py-3.5 text-xs text-[#4B5563]">{r.club.category}</td>
                    <td className="px-5 py-3.5 font-medium">{r.members}</td>
                    <td className="px-5 py-3.5 font-medium">{r.applications}</td>
                    <td className="px-5 py-3.5 font-medium">{r.events}</td>
                    <td className="px-5 py-3.5 font-medium">{r.registrations}</td>
                    <td className="px-5 py-3.5 font-medium">{r.tasks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-xl border border-[#101116]/12 bg-white p-6">
          <h2 className="text-lg font-semibold text-[#101116]">SAC Office Governance Info</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div>
              <dt className="text-xs text-[#6B7280]">Institution</dt>
              <dd className="font-medium text-[#101116]">
                {state.platformSettings.institutionName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B7280]">Academic Term</dt>
              <dd className="font-medium text-[#101116]">{state.platformSettings.academicTerm}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B7280]">SAC Desk Email</dt>
              <dd className="font-medium text-[#101116]">{state.platformSettings.sacEmail}</dd>
            </div>
          </dl>
        </div>
      )}
    </DashboardShell>
  );
}
