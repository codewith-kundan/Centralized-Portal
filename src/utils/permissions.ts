import type {
  Club,
  ClubMembership,
  ClubRole,
  PlatformEvent,
  User,
} from '../types/platform';

export function getUserMemberships(
  userId: string,
  memberships: ClubMembership[]
): ClubMembership[] {
  return memberships.filter((m) => m.userId === userId && m.status === 'active');
}

export function getUserClubRole(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): ClubRole | null {
  if (!user) return null;
  const record = memberships.find(
    (m) => m.userId === user.id && m.clubId === clubId && m.status === 'active'
  );
  return record ? record.role : null;
}

export function canAccessClubWorkspace(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): boolean {
  if (!user) return false;
  if (user.platformRole === 'super_admin') return true;
  return getUserClubRole(user, clubId, memberships) !== null;
}

export function canManageClub(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): boolean {
  if (!user) return false;
  if (user.platformRole === 'super_admin') return true;
  const role = getUserClubRole(user, clubId, memberships);
  return role === 'eb' || role === 'president';
}

export function canManageClubAsPresident(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): boolean {
  if (!user) return false;
  if (user.platformRole === 'super_admin') return true;
  return getUserClubRole(user, clubId, memberships) === 'president';
}

export function getManagedClubIds(
  user: User | null,
  memberships: ClubMembership[],
  allClubs: Club[]
): string[] {
  if (!user) return [];
  if (user.platformRole === 'super_admin') return allClubs.map((c) => c.id);
  return memberships
    .filter(
      (m) =>
        m.userId === user.id &&
        m.status === 'active' &&
        (m.role === 'eb' || m.role === 'president')
    )
    .map((m) => m.clubId);
}

export function getPresidentClubIds(
  user: User | null,
  memberships: ClubMembership[],
  allClubs: Club[]
): string[] {
  if (!user) return [];
  if (user.platformRole === 'super_admin') return allClubs.map((c) => c.id);
  return memberships
    .filter((m) => m.userId === user.id && m.status === 'active' && m.role === 'president')
    .map((m) => m.clubId);
}

export function canManageEvent(
  user: User | null,
  event: PlatformEvent,
  memberships: ClubMembership[]
): boolean {
  return canManageClub(user, event.clubId, memberships);
}

export function canAccessSAC(user: User | null): boolean {
  if (!user) return false;
  return user.platformRole === 'sac_admin' || user.platformRole === 'super_admin';
}

export function canAccessSuperAdmin(user: User | null): boolean {
  if (!user) return false;
  return user.platformRole === 'super_admin';
}

export function getDefaultDashboardRoute(
  user: User,
  memberships: ClubMembership[]
): string {
  if (user.platformRole === 'super_admin') return '/dashboard/super-admin';
  if (user.platformRole === 'sac_admin') return '/dashboard/sac';

  const active = getUserMemberships(user.id, memberships);
  const pres = active.find((m) => m.role === 'president');
  if (pres) return `/dashboard/president/${pres.clubId}`;
  const eb = active.find((m) => m.role === 'eb');
  if (eb) return `/dashboard/eb/${eb.clubId}`;
  return '/dashboard/student';
}

export function getEventLifecycle(
  event: PlatformEvent
): 'Upcoming' | 'Ongoing' | 'Completed' {
  if (event.lifecycleOverride) return event.lifecycleOverride;
  const today = new Date().toISOString().slice(0, 10);
  if (event.date < today) return 'Completed';
  if (event.date === today) return 'Ongoing';
  return 'Upcoming';
}

export function formatIsoDate(iso: string): string {
  const parsed = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeAgo(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  const diffMs = Date.now() - parsed.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatIsoDate(iso);
}
