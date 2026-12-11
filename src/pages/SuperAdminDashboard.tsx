import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  RotateCcw,
  Settings,
  Shield,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import { AccessDenied } from '../components/AccessDenied';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import type { ClubRole, InductionOpenStatus, PlatformRole, SocietyCategory } from '../types/platform';
import { canAccessSuperAdmin, formatTimeAgo } from '../utils/permissions';

const CATEGORIES: SocietyCategory[] = [
  'Technical',
  'Cultural',
  'Literary',
  'Sports',
  'Entrepreneurship',
  'Social Outreach',
  'Arts and Photography',
  'Other Societies',
];

export function SuperAdminDashboard() {
  const {
    state,
    currentUser,
    updateUserPlatformRole,
    assignUserClubMembership,
    removeClubMembership,
    createClub,
    deleteClub,
    updatePlatformSettings,
    resetDemoData,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState('');

  // Assign membership form
  const [assignUserId, setAssignUserId] = useState(state.users[0]?.id ?? '');
  const [assignClubId, setAssignClubId] = useState(state.clubs[0]?.id ?? '');
  const [assignRole, setAssignRole] = useState<ClubRole>('member');
  const [assignDesignation, setAssignDesignation] = useState('Core Member');

  // Create club form
  const [newClubName, setNewClubName] = useState('');
  const [newClubCategory, setNewClubCategory] = useState<SocietyCategory>('Technical');
  const [newClubIntro, setNewClubIntro] = useState('');
  const [newClubVenue, setNewClubVenue] = useState('SAC Innovation Wing');
  const [newClubEmail, setNewClubEmail] = useState('');
  const [newClubIndStatus, setNewClubIndStatus] = useState<InductionOpenStatus>('OPEN');

  // Platform settings
  const [instName, setInstName] = useState(state.platformSettings.institutionName);
  const [term, setTerm] = useState(state.platformSettings.academicTerm);
  const [sacEmail, setSacEmail] = useState(state.platformSettings.sacEmail);

  if (!currentUser) {
    return <Navigate to="/login?redirect=/dashboard/super-admin" replace />;
  }

  if (!canAccessSuperAdmin(currentUser)) {
    return (
      <AccessDenied
        title="Super Administrator Access Required"
        description="Platform-level user management, club creation/removal, and demo state reset are restricted strictly to the Super Administrator."
        actionLabel="Return to Clubs"
        actionTo="/clubs"
      />
    );
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const sacAdmins = state.users.filter(
    (u) => u.platformRole === 'sac_admin' || u.platformRole === 'super_admin'
  );

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users, badge: state.users.length },
    { id: 'roles', label: 'Club Roles & Access', icon: Shield, badge: state.memberships.length },
    { id: 'clubs', label: 'Clubs Registry', icon: Building2, badge: state.clubs.length },
    { id: 'sac-admins', label: 'SAC Administrators', icon: UserCog, badge: sacAdmins.length },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
    { id: 'reset', label: 'Demo Data Reset', icon: RotateCcw },
  ];

  const handleAssignMembership = (e: FormEvent) => {
    e.preventDefault();
    const res = assignUserClubMembership(assignUserId, assignClubId, assignRole, assignDesignation);
    showToast(res.message);
  };

  const handleCreateClub = (e: FormEvent) => {
    e.preventDefault();
    if (!newClubName.trim() || !newClubIntro.trim()) return;
    const res = createClub({
      name: newClubName,
      category: newClubCategory,
      shortIntro: newClubIntro,
      meetingVenue: newClubVenue,
      contactEmail: newClubEmail,
      inductionStatus: newClubIndStatus,
    });
    showToast(res.message);
    if (res.ok) {
      setNewClubName('');
      setNewClubIntro('');
      setNewClubEmail('');
    }
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const res = updatePlatformSettings({
      institutionName: instName,
      academicTerm: term,
      sacEmail,
    });
    showToast(res.message);
  };

  return (
    <DashboardShell
      portalLabel="Super Admin"
      portalTitle="Campus Connect — Super Administrator"
      portalSubtitle="Platform-Wide Governance, Permissions & Demo Controls"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      headerActions={
        <Link
          to="/dashboard/sac"
          className="border border-[#101116]/25 px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#101116] uppercase hover:border-[#922E32]"
        >
          Open SAC Console
        </Link>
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
              { label: 'Total Users', value: state.users.length },
              { label: 'Registered Clubs', value: state.clubs.length },
              { label: 'Active Memberships', value: state.memberships.length },
              { label: 'Applications / Regs', value: `${state.applications.length} / ${state.eventRegistrations.length}` },
            ].map((s) => (
              <div key={s.label} className="border border-[#101116]/12 bg-white p-5">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                  {s.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#101116]">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="border border-[#101116]/12 bg-white p-6">
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              Direct Platform Dashboard Access
            </h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/dashboard/sac"
                className="bg-[#101116] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#922E32]"
              >
                SAC Dashboard
              </Link>
              <Link
                to="/dashboard/president/club-robotics"
                className="border border-[#101116] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#101116] uppercase hover:bg-[#101116] hover:text-white"
              >
                President Console (Robotics)
              </Link>
              <Link
                to="/dashboard/eb/club-robotics"
                className="border border-[#101116] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#101116] uppercase hover:bg-[#101116] hover:text-white"
              >
                EB Dashboard (Robotics)
              </Link>
              <Link
                to="/dashboard/student"
                className="border border-[#101116]/30 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#101116] uppercase hover:border-[#101116]"
              >
                Student Portal
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-[#101116]/12 bg-white p-6 lg:col-span-5">
              <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
                Role &amp; Governance Breakdown
              </h2>
              <div className="mt-4 divide-y divide-[#101116]/8 text-sm">
                {[
                  {
                    label: 'Super Administrators',
                    count: state.users.filter((u) => u.platformRole === 'super_admin').length,
                  },
                  {
                    label: 'SAC Administrators',
                    count: state.users.filter((u) => u.platformRole === 'sac_admin').length,
                  },
                  {
                    label: 'Club Presidents (Active)',
                    count: state.memberships.filter(
                      (m) => m.status === 'active' && m.role === 'president'
                    ).length,
                  },
                  {
                    label: 'Club Executive Body (EB)',
                    count: state.memberships.filter(
                      (m) => m.status === 'active' && m.role === 'eb'
                    ).length,
                  },
                  {
                    label: 'Active Club Memberships',
                    count: state.memberships.filter(
                      (m) => m.status === 'active' && m.role === 'member'
                    ).length,
                  },
                  {
                    label: 'Open Induction Campaigns',
                    count: state.clubs.filter((c) => c.inductionStatus === 'OPEN').length,
                  },
                  {
                    label: 'Active Tasks / Meetings',
                    count: `${state.tasks.length} / ${state.meetings.length}`,
                  },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-2.5">
                    <span className="text-[#4B5563]">{row.label}</span>
                    <span className="font-semibold text-[#101116]">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#101116]/12 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
                  Overall Platform Activity
                </h2>
                <span className="text-[11px] font-medium text-[#6B7280]">
                  Live synchronized state ({state.platformSettings.academicTerm})
                </span>
              </div>
              <div className="mt-4 divide-y divide-[#101116]/8">
                {Array.from(
                  new Map(
                    state.notifications.map((n) => [
                      `${n.title}::${n.description}`,
                      {
                        id: n.id,
                        title: n.title,
                        detail: n.description,
                        time: n.timestamp,
                      },
                    ])
                  ).values()
                )
                  .slice(0, 6)
                  .map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-[#101116]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#4B5563]">{item.detail}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#6B7280]">
                      {formatTimeAgo(item.time)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS */}
      {activeTab === 'users' && (
        <div className="overflow-x-auto border border-[#101116]/12 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#101116]/10 bg-[#F3F4F6] text-[11px] font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Roll / Email</th>
                <th className="px-5 py-3.5">Club Memberships</th>
                <th className="px-5 py-3.5">Platform Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#101116]/8">
              {state.users.map((u) => {
                const count = state.memberships.filter(
                  (m) => m.userId === u.id && m.status === 'active'
                ).length;
                return (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5 font-semibold text-[#101116]">{u.name}</td>
                    <td className="px-5 py-3.5 text-xs text-[#6B7280]">
                      {u.rollNumber} · {u.email}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium">{count} clubs</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.platformRole}
                        onChange={(e) => {
                          const res = updateUserPlatformRole(
                            u.id,
                            e.target.value as PlatformRole
                          );
                          showToast(`${u.name}: ${res.message}`);
                        }}
                        className="border border-[#101116]/20 bg-[#F3F4F6] px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="student">student</option>
                        <option value="sac_admin">sac_admin</option>
                        <option value="super_admin">super_admin</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CLUB ROLES & PERMISSIONS */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAssignMembership}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-4 lg:self-start"
          >
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              Assign Club Membership / Role
            </h2>
            <select
              value={assignUserId}
              onChange={(e) => setAssignUserId(e.target.value)}
              className="w-full border border-[#101116]/20 px-3 py-2 text-xs"
            >
              {state.users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.rollNumber})
                </option>
              ))}
            </select>
            <select
              value={assignClubId}
              onChange={(e) => setAssignClubId(e.target.value)}
              className="w-full border border-[#101116]/20 px-3 py-2 text-xs"
            >
              {state.clubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={assignRole}
              onChange={(e) => setAssignRole(e.target.value as ClubRole)}
              className="w-full border border-[#101116]/20 px-3 py-2 text-xs"
            >
              <option value="member">Member</option>
              <option value="eb">Club EB</option>
              <option value="president">Club President</option>
            </select>
            <input
              type="text"
              value={assignDesignation}
              onChange={(e) => setAssignDesignation(e.target.value)}
              placeholder="Designation"
              className="w-full border border-[#101116]/20 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Save Club Assignment
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-8">
            <h2 className="text-lg font-semibold text-[#101116]">
              Scoped Club Memberships ({state.memberships.length})
            </h2>
            {state.memberships.map((m) => {
              const u = state.users.find((x) => x.id === m.userId);
              const c = state.clubs.find((x) => x.id === m.clubId);
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 border border-[#101116]/12 bg-white px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#101116]">
                      {u?.name ?? m.userId} → <span className="text-[#922E32]">{c?.name}</span>
                    </p>
                    <p className="text-[#6B7280]">{m.designation}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge value={m.role} />
                    <button
                      type="button"
                      onClick={() => {
                        const res = removeClubMembership(m.id);
                        showToast(res.message);
                      }}
                      aria-label="Remove membership"
                      className="cursor-pointer p-1 text-[#922E32] hover:bg-[#922E32]/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CLUBS REGISTRY */}
      {activeTab === 'clubs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateClub}
            className="space-y-4 border border-[#101116]/12 bg-white p-6 lg:col-span-5 lg:self-start"
          >
            <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
              Register New Campus Club
            </h2>
            <input
              type="text"
              required
              value={newClubName}
              onChange={(e) => setNewClubName(e.target.value)}
              placeholder="Club name (e.g., Aerospace & Rocketry Club)"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newClubCategory}
                onChange={(e) => setNewClubCategory(e.target.value as SocietyCategory)}
                className="border border-[#101116]/20 px-3 py-2 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={newClubIndStatus}
                onChange={(e) => setNewClubIndStatus(e.target.value as InductionOpenStatus)}
                className="border border-[#101116]/20 px-3 py-2 text-xs"
              >
                <option value="OPEN">Induction: OPEN</option>
                <option value="CLOSED">Induction: CLOSED</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={newClubIntro}
              onChange={(e) => setNewClubIntro(e.target.value)}
              placeholder="Short introduction shown on the club directory card..."
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={newClubVenue}
              onChange={(e) => setNewClubVenue(e.target.value)}
              placeholder="SAC room / meeting venue"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <input
              type="email"
              value={newClubEmail}
              onChange={(e) => setNewClubEmail(e.target.value)}
              placeholder="club@nitrkl-demo.ac.in"
              className="w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
            >
              Create Club
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-7">
            <h2 className="text-lg font-semibold text-[#101116]">
              Registered Clubs ({state.clubs.length})
            </h2>
            {state.clubs.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 border border-[#101116]/12 bg-white px-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-[#101116]">{c.name}</p>
                  <p className="text-xs text-[#6B7280]">
                    {c.category} · Induction: {c.inductionStatus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = deleteClub(c.id);
                    showToast(res.message);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 border border-[#922E32]/40 px-3 py-1.5 text-[10px] font-semibold text-[#922E32] uppercase hover:bg-[#922E32] hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Remove</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SAC ADMINISTRATORS */}
      {activeTab === 'sac-admins' && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-[#101116]">SAC &amp; Platform Administrators</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sacAdmins.map((u) => (
              <div key={u.id} className="border border-[#101116]/12 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#101116]">{u.name}</p>
                  <StatusBadge value={u.platformRole} />
                </div>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {u.rollNumber} · {u.email}
                </p>
                <p className="mt-2 text-xs text-[#4B5563]">{u.bio}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PLATFORM SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-xl space-y-4 border border-[#101116]/12 bg-white p-6"
        >
          <h2 className="text-lg font-semibold text-[#101116]">Platform Configuration</h2>
          <div>
            <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
              Institution Name
            </label>
            <input
              type="text"
              value={instName}
              onChange={(e) => setInstName(e.target.value)}
              className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
              Academic Term
            </label>
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.12em] text-[#4B5563] uppercase">
              SAC Contact Email
            </label>
            <input
              type="email"
              value={sacEmail}
              onChange={(e) => setSacEmail(e.target.value)}
              className="mt-1 w-full border border-[#101116]/20 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer bg-[#922E32] px-6 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-[#B83B3B]"
          >
            Save Platform Settings
          </button>
        </form>
      )}

      {/* DEMO DATA RESET */}
      {activeTab === 'reset' && (
        <div className="max-w-xl border border-[#922E32]/40 bg-white p-6">
          <h2 className="text-lg font-semibold text-[#101116]">Reset Live Demo State</h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            Restores all users, 10 clubs, memberships, induction applications, event registrations,
            tasks, meetings, attendance, announcements, and chat logs to their initial NIT Rourkela
            presentation seed state.
          </p>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              showToast('Demo state reset to initial seed data.');
            }}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 bg-[#922E32] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#B83B3B]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset All Demo Data</span>
          </button>
        </div>
      )}
    </DashboardShell>
  );
}
