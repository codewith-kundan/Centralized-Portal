import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createInitialPlatformState } from '../data/seedData';
import type {
  Achievement,
  ApplicationStatus,
  AttendanceStatus,
  Club,
  ClubRole,
  EventRegistrationStatus,
  InductionOpenStatus,
  NotificationPrefs,
  PlatformEvent,
  PlatformRole,
  PlatformSettings,
  PlatformState,
  TaskPriority,
  TaskStatus,
  User,
} from '../types/platform';
import {
  canAccessClubWorkspace,
  canAccessSAC,
  canAccessSuperAdmin,
  canManageClub,
  canManageClubAsPresident,
} from '../utils/permissions';

const STORAGE_KEY = 'campus_connect_nitr_state_v1';

export interface ActionResult {
  ok: boolean;
  message: string;
}

interface PlatformContextValue {
  state: PlatformState;
  currentUser: User | null;
  loginByEmailOrRoll: (identifier: string) => ActionResult & { user?: User };
  loginAsDemoUser: (userId: string) => ActionResult & { user?: User };
  logout: () => void;
  resetDemoData: () => void;

  // Student & Public Workflows
  submitInductionApplication: (payload: {
    inductionId: string;
    whyJoin: string;
    skills: string;
    experience: string;
    customAnswers: Record<string, string>;
  }) => ActionResult;
  registerForEvent: (payload: { eventId: string; note: string }) => ActionResult;
  updateOwnTaskStatus: (taskId: string, status: TaskStatus) => ActionResult;
  sendChatMessage: (clubId: string, content: string) => ActionResult;
  updateOwnProfile: (payload: {
    name?: string;
    department?: string;
    year?: string;
    bio?: string;
    notificationPrefs?: NotificationPrefs;
  }) => ActionResult;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;

  // Club EB & President Actions (Strictly Club-Scoped!)
  updateApplicationStatus: (
    applicationId: string,
    status: ApplicationStatus,
    remarks: string
  ) => ActionResult;
  confirmApplicantMembership: (applicationId: string, designation?: string) => ActionResult;
  updateEventRegistrationStatus: (
    registrationId: string,
    status: EventRegistrationStatus,
    remarks: string
  ) => ActionResult;
  createTask: (payload: {
    clubId: string;
    title: string;
    description: string;
    assignedToUserId: string;
    deadline: string;
    priority: TaskPriority;
  }) => ActionResult;
  updateTaskAdmin: (
    taskId: string,
    updates: Partial<{ status: TaskStatus; priority: TaskPriority; deadline: string }>
  ) => ActionResult;
  scheduleMeeting: (payload: {
    clubId: string;
    title: string;
    date: string;
    time: string;
    venue: string;
    description: string;
  }) => ActionResult;
  markAttendance: (
    meetingId: string,
    clubId: string,
    userId: string,
    status: AttendanceStatus
  ) => ActionResult;
  createAnnouncement: (payload: {
    clubId: string | 'sac';
    title: string;
    content: string;
    category: 'College' | 'Club' | 'Notice';
    audience: 'Public' | 'Members';
  }) => ActionResult;
  updateAnnouncement: (
    announcementId: string,
    payload: { title: string; content: string; audience: 'Public' | 'Members' }
  ) => ActionResult;
  deleteAnnouncement: (announcementId: string) => ActionResult;
  createEvent: (payload: Omit<PlatformEvent, 'id'>) => ActionResult;
  updateEvent: (eventId: string, updates: Partial<PlatformEvent>) => ActionResult;
  publishAchievement: (payload: Omit<Achievement, 'id'>) => ActionResult;
  updateClubProfile: (clubId: string, updates: Partial<Club>) => ActionResult;
  toggleClubInductionStatus: (clubId: string, status: InductionOpenStatus) => ActionResult;

  // Club President Scoped Role Management
  updateClubMemberRole: (
    clubId: string,
    membershipId: string,
    role: ClubRole,
    designation: string
  ) => ActionResult;

  // SAC Administrator Actions
  updateClubSacGovernance: (
    clubId: string,
    updates: { isVisible?: boolean; sacApproved?: boolean }
  ) => ActionResult;

  // Super Administrator Actions
  updateUserPlatformRole: (userId: string, role: PlatformRole) => ActionResult;
  assignUserClubMembership: (
    userId: string,
    clubId: string,
    role: ClubRole,
    designation: string
  ) => ActionResult;
  removeClubMembership: (membershipId: string) => ActionResult;
  createClub: (payload: {
    name: string;
    category: Club['category'];
    shortIntro: string;
    meetingVenue: string;
    contactEmail: string;
    inductionStatus: InductionOpenStatus;
  }) => ActionResult;
  deleteClub: (clubId: string) => ActionResult;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => ActionResult;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadInitialState(): PlatformState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialPlatformState();
    const parsed = JSON.parse(raw) as PlatformState;
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.clubs)) {
      return createInitialPlatformState();
    }
    return parsed;
  } catch {
    return createInitialPlatformState();
  }
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PlatformState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in private browsing
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const loginByEmailOrRoll = useCallback(
    (identifier: string): ActionResult & { user?: User } => {
      const normalized = identifier.trim().toLowerCase();
      if (!normalized) {
        return { ok: false, message: 'Enter your institute email or roll number.' };
      }
      const match = state.users.find(
        (u) =>
          u.email.toLowerCase() === normalized ||
          u.rollNumber.toLowerCase() === normalized
      );
      if (!match) {
        return {
          ok: false,
          message:
            'No demo account matches that email or roll number. Use the Demo Access panel to fill a verified account.',
        };
      }
      setState((prev) => ({ ...prev, currentUserId: match.id }));
      return { ok: true, message: `Signed in as ${match.name}.`, user: match };
    },
    [state.users]
  );

  const loginAsDemoUser = useCallback(
    (userId: string): ActionResult & { user?: User } => {
      const match = state.users.find((u) => u.id === userId);
      if (!match) return { ok: false, message: 'Demo account not found.' };
      setState((prev) => ({ ...prev, currentUserId: match.id }));
      return { ok: true, message: `Signed in as ${match.name}.`, user: match };
    },
    [state.users]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialPlatformState();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(fresh);
  }, []);

  const submitInductionApplication = useCallback(
    (payload: {
      inductionId: string;
      whyJoin: string;
      skills: string;
      experience: string;
      customAnswers: Record<string, string>;
    }): ActionResult => {
      if (!currentUser) return { ok: false, message: 'Please sign in before applying.' };

      const induction = state.inductions.find((i) => i.id === payload.inductionId);
      if (!induction) return { ok: false, message: 'Induction campaign not found.' };

      const club = state.clubs.find((c) => c.id === induction.clubId);
      if (!club) return { ok: false, message: 'Associated club not found.' };
      if (club.inductionStatus !== 'OPEN') {
        return { ok: false, message: `Inductions for ${club.name} are currently CLOSED.` };
      }

      const alreadyMember = state.memberships.some(
        (m) => m.userId === currentUser.id && m.clubId === club.id && m.status === 'active'
      );
      if (alreadyMember) {
        return { ok: false, message: `You are already an active member of ${club.name}.` };
      }

      const duplicate = state.applications.some(
        (a) => a.userId === currentUser.id && a.inductionId === induction.id
      );
      if (duplicate) {
        return {
          ok: false,
          message: `You have already submitted an application to ${club.name}.`,
        };
      }

      const now = new Date().toISOString();
      const newAppId = uid('app');
      const clubAdminIds = state.memberships
        .filter((m) => m.clubId === club.id && m.status === 'active' && (m.role === 'eb' || m.role === 'president'))
        .map((m) => m.userId);

      setState((prev) => ({
        ...prev,
        applications: [
          {
            id: newAppId,
            inductionId: induction.id,
            clubId: club.id,
            userId: currentUser.id,
            applicantName: currentUser.name,
            rollNumber: currentUser.rollNumber,
            email: currentUser.email,
            department: currentUser.department,
            year: currentUser.year,
            whyJoin: payload.whyJoin.trim(),
            skills: payload.skills.trim(),
            experience: payload.experience.trim(),
            customAnswers: payload.customAnswers,
            status: 'Submitted',
            membershipConfirmed: false,
            remarks: '',
            submittedAt: now,
            updatedAt: now,
          },
          ...prev.applications,
        ],
        notifications: [
          {
            id: uid('not'),
            userId: currentUser.id,
            title: `Application Submitted — ${club.name}`,
            description: `Your induction application for ${club.name} has been recorded and sent to the club EB.`,
            timestamp: now,
            read: false,
            clubId: club.id,
            targetRoute: '/dashboard/student?tab=applications',
          },
          ...clubAdminIds.map((adminId) => ({
            id: uid('not'),
            userId: adminId,
            title: `New Induction Applicant — ${club.name}`,
            description: `${currentUser.name} (${currentUser.rollNumber}) applied to ${club.name}.`,
            timestamp: now,
            read: false,
            clubId: club.id,
            targetRoute: `/dashboard/eb/${club.id}?tab=applications`,
          })),
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: `Application submitted to ${club.name}.` };
    },
    [currentUser, state.inductions, state.clubs, state.memberships, state.applications]
  );

  const registerForEvent = useCallback(
    (payload: { eventId: string; note: string }): ActionResult => {
      if (!currentUser) return { ok: false, message: 'Please sign in to register for events.' };

      const event = state.events.find((e) => e.id === payload.eventId);
      if (!event) return { ok: false, message: 'Event not found.' };
      if (!event.registrationOpen || event.lifecycleOverride === 'Completed') {
        return { ok: false, message: 'Registrations for this event are currently closed.' };
      }

      const duplicate = state.eventRegistrations.some(
        (r) =>
          r.eventId === event.id &&
          r.userId === currentUser.id &&
          r.status !== 'Cancelled'
      );
      if (duplicate) {
        return { ok: false, message: `You are already registered for ${event.title}.` };
      }

      const club = state.clubs.find((c) => c.id === event.clubId);
      const now = new Date().toISOString();
      const adminIds = state.memberships
        .filter((m) => m.clubId === event.clubId && m.status === 'active' && (m.role === 'eb' || m.role === 'president'))
        .map((m) => m.userId);

      setState((prev) => ({
        ...prev,
        eventRegistrations: [
          {
            id: uid('reg'),
            eventId: event.id,
            clubId: event.clubId,
            userId: currentUser.id,
            studentName: currentUser.name,
            rollNumber: currentUser.rollNumber,
            email: currentUser.email,
            department: currentUser.department,
            year: currentUser.year,
            note: payload.note.trim(),
            status: 'Registered',
            remarks: '',
            registeredAt: now,
            updatedAt: now,
          },
          ...prev.eventRegistrations,
        ],
        notifications: [
          {
            id: uid('not'),
            userId: currentUser.id,
            title: `Registered — ${event.title}`,
            description: `Your registration for ${event.title} (${club?.name ?? 'Campus Club'}) is recorded.`,
            timestamp: now,
            read: false,
            clubId: event.clubId,
            eventId: event.id,
            targetRoute: '/dashboard/student?tab=registrations',
          },
          ...adminIds.map((adminId) => ({
            id: uid('not'),
            userId: adminId,
            title: `New Event Registration — ${event.title}`,
            description: `${currentUser.name} (${currentUser.rollNumber}) registered for ${event.title}.`,
            timestamp: now,
            read: false,
            clubId: event.clubId,
            eventId: event.id,
            targetRoute: `/dashboard/eb/${event.clubId}?tab=registrations`,
          })),
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: `Successfully registered for ${event.title}.` };
    },
    [currentUser, state.events, state.eventRegistrations, state.clubs, state.memberships]
  );

  const updateOwnTaskStatus = useCallback(
    (taskId: string, status: TaskStatus): ActionResult => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return { ok: false, message: 'Task not found.' };

      const isAssignee = task.assignedToUserId === currentUser.id;
      const isClubAdmin = canManageClub(currentUser, task.clubId, state.memberships);
      if (!isAssignee && !isClubAdmin) {
        return { ok: false, message: 'You are not authorized to update this task.' };
      }

      const club = state.clubs.find((c) => c.id === task.clubId);
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        notifications:
          isAssignee && task.assignedByUserId !== currentUser.id
            ? [
                {
                  id: uid('not'),
                  userId: task.assignedByUserId,
                  title: `Task Updated (${status}) — ${club?.name ?? 'Club'}`,
                  description: `${currentUser.name} updated "${task.title}" to ${status}.`,
                  timestamp: now,
                  read: false,
                  clubId: task.clubId,
                  targetRoute: `/dashboard/eb/${task.clubId}?tab=tasks`,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
      }));

      return { ok: true, message: `Task marked as ${status}.` };
    },
    [currentUser, state.tasks, state.memberships, state.clubs]
  );

  const sendChatMessage = useCallback(
    (clubId: string, content: string): ActionResult => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      if (!canAccessClubWorkspace(currentUser, clubId, state.memberships)) {
        return { ok: false, message: 'Only club members can post in club chat.' };
      }
      const trimmed = content.trim();
      if (!trimmed) return { ok: false, message: 'Message cannot be empty.' };

      const mem = state.memberships.find(
        (m) => m.userId === currentUser.id && m.clubId === clubId && m.status === 'active'
      );

      setState((prev) => ({
        ...prev,
        chatMessages: [
          ...prev.chatMessages,
          {
            id: uid('chat'),
            clubId,
            userId: currentUser.id,
            senderName: currentUser.name,
            senderRole: mem?.designation ?? 'Platform Admin',
            content: trimmed,
            timestamp: new Date().toISOString(),
          },
        ],
      }));
      return { ok: true, message: 'Message sent.' };
    },
    [currentUser, state.memberships]
  );

  const updateOwnProfile = useCallback(
    (payload: {
      name?: string;
      department?: string;
      year?: string;
      bio?: string;
      notificationPrefs?: NotificationPrefs;
    }): ActionResult => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                name: payload.name ?? u.name,
                department: payload.department ?? u.department,
                year: payload.year ?? u.year,
                bio: payload.bio ?? u.bio,
                notificationPrefs: payload.notificationPrefs ?? u.notificationPrefs,
              }
            : u
        ),
      }));
      return { ok: true, message: 'Profile preferences saved.' };
    },
    [currentUser]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, read: true } : n
      ),
    }));
  }, [currentUser]);

  // --- CLUB EB & PRESIDENT ACTIONS (STRICTLY CLUB-SCOPED) ---

  const updateApplicationStatus = useCallback(
    (applicationId: string, status: ApplicationStatus, remarks: string): ActionResult => {
      const app = state.applications.find((a) => a.id === applicationId);
      if (!app) return { ok: false, message: 'Application not found.' };
      if (!canManageClub(currentUser, app.clubId, state.memberships)) {
        return {
          ok: false,
          message: 'Permission denied: only authorized administrators of this club can edit application statuses.',
        };
      }

      const club = state.clubs.find((c) => c.id === app.clubId);
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === applicationId
            ? { ...a, status, remarks: remarks.trim(), updatedAt: now }
            : a
        ),
        notifications: [
          {
            id: uid('not'),
            userId: app.userId,
            title: `Application ${status} — ${club?.name ?? 'Club'}`,
            description: remarks.trim()
              ? `Status updated to ${status}. Remarks: "${remarks.trim()}"`
              : `Your induction application status for ${club?.name ?? 'the club'} is now ${status}.`,
            timestamp: now,
            read: false,
            clubId: app.clubId,
            targetRoute: '/dashboard/student?tab=applications',
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: `Application updated to ${status}.` };
    },
    [currentUser, state.applications, state.memberships, state.clubs]
  );

  const confirmApplicantMembership = useCallback(
    (applicationId: string, designation = 'Core Member'): ActionResult => {
      const app = state.applications.find((a) => a.id === applicationId);
      if (!app) return { ok: false, message: 'Application not found.' };
      if (!canManageClub(currentUser, app.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied for this club.' };
      }
      if (app.status !== 'Selected') {
        return {
          ok: false,
          message: 'Mark the applicant as Selected before confirming club membership.',
        };
      }

      const club = state.clubs.find((c) => c.id === app.clubId);
      const now = new Date().toISOString();
      const existingMem = state.memberships.find(
        (m) => m.userId === app.userId && m.clubId === app.clubId
      );

      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === applicationId
            ? { ...a, membershipConfirmed: true, updatedAt: now }
            : a
        ),
        memberships: existingMem
          ? prev.memberships.map((m) =>
              m.id === existingMem.id
                ? { ...m, status: 'active', designation: designation.trim() || 'Core Member' }
                : m
            )
          : [
              ...prev.memberships,
              {
                id: uid('mem'),
                userId: app.userId,
                clubId: app.clubId,
                role: 'member',
                designation: designation.trim() || 'Core Member',
                status: 'active',
                joinedAt: now.slice(0, 10),
              },
            ],
        notifications: [
          {
            id: uid('not'),
            userId: app.userId,
            title: `Membership Confirmed — Welcome to ${club?.name ?? 'the Club'}!`,
            description: `You now have access to the ${club?.name ?? 'club'} member workspace under My Clubs.`,
            timestamp: now,
            read: false,
            clubId: app.clubId,
            targetRoute: `/workspace/${app.clubId}`,
          },
          ...prev.notifications,
        ],
      }));

      return {
        ok: true,
        message: `${app.applicantName} is now a confirmed member of ${club?.name ?? 'the club'}.`,
      };
    },
    [currentUser, state.applications, state.memberships, state.clubs]
  );

  const updateEventRegistrationStatus = useCallback(
    (
      registrationId: string,
      status: EventRegistrationStatus,
      remarks: string
    ): ActionResult => {
      const reg = state.eventRegistrations.find((r) => r.id === registrationId);
      if (!reg) return { ok: false, message: 'Registration record not found.' };
      if (!canManageClub(currentUser, reg.clubId, state.memberships)) {
        return {
          ok: false,
          message: 'Permission denied: only the organizing club can manage registrations for this event.',
        };
      }

      const event = state.events.find((e) => e.id === reg.eventId);
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        eventRegistrations: prev.eventRegistrations.map((r) =>
          r.id === registrationId
            ? { ...r, status, remarks: remarks.trim(), updatedAt: now }
            : r
        ),
        notifications: [
          {
            id: uid('not'),
            userId: reg.userId,
            title: `Registration ${status} — ${event?.title ?? 'Campus Event'}`,
            description: remarks.trim()
              ? `Status changed to ${status}. Note: "${remarks.trim()}"`
              : `Your registration status for ${event?.title ?? 'the event'} is now ${status}.`,
            timestamp: now,
            read: false,
            clubId: reg.clubId,
            eventId: reg.eventId,
            targetRoute: '/dashboard/student?tab=registrations',
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: `Registration updated to ${status}.` };
    },
    [currentUser, state.eventRegistrations, state.memberships, state.events]
  );

  const createTask = useCallback(
    (payload: {
      clubId: string;
      title: string;
      description: string;
      assignedToUserId: string;
      deadline: string;
      priority: TaskPriority;
    }): ActionResult => {
      if (!currentUser || !canManageClub(currentUser, payload.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied for creating tasks in this club.' };
      }
      const club = state.clubs.find((c) => c.id === payload.clubId);
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        tasks: [
          {
            id: uid('task'),
            clubId: payload.clubId,
            title: payload.title.trim(),
            description: payload.description.trim(),
            assignedToUserId: payload.assignedToUserId,
            assignedByUserId: currentUser.id,
            assignedAt: now.slice(0, 10),
            deadline: payload.deadline,
            priority: payload.priority,
            status: 'Pending',
          },
          ...prev.tasks,
        ],
        notifications: [
          {
            id: uid('not'),
            userId: payload.assignedToUserId,
            title: `New Task Assigned — ${club?.name ?? 'Club'}`,
            description: `${currentUser.name} assigned "${payload.title.trim()}" (Due ${payload.deadline}).`,
            timestamp: now,
            read: false,
            clubId: payload.clubId,
            targetRoute: `/workspace/${payload.clubId}?tab=tasks`,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: 'Task created and member notified.' };
    },
    [currentUser, state.memberships, state.clubs]
  );

  const updateTaskAdmin = useCallback(
    (
      taskId: string,
      updates: Partial<{ status: TaskStatus; priority: TaskPriority; deadline: string }>
    ): ActionResult => {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return { ok: false, message: 'Task not found.' };
      if (!canManageClub(currentUser, task.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied.' };
      }

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
      }));
      return { ok: true, message: 'Task updated.' };
    },
    [currentUser, state.tasks, state.memberships]
  );

  const scheduleMeeting = useCallback(
    (payload: {
      clubId: string;
      title: string;
      date: string;
      time: string;
      venue: string;
      description: string;
    }): ActionResult => {
      if (!currentUser || !canManageClub(currentUser, payload.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied.' };
      }
      const club = state.clubs.find((c) => c.id === payload.clubId);
      const memberIds = state.memberships
        .filter((m) => m.clubId === payload.clubId && m.status === 'active')
        .map((m) => m.userId);
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        meetings: [
          {
            id: uid('mtg'),
            clubId: payload.clubId,
            title: payload.title.trim(),
            date: payload.date,
            time: payload.time.trim(),
            venue: payload.venue.trim(),
            description: payload.description.trim(),
            createdByUserId: currentUser.id,
          },
          ...prev.meetings,
        ],
        notifications: [
          ...memberIds.map((memberId) => ({
            id: uid('not'),
            userId: memberId,
            title: `Meeting Scheduled — ${club?.name ?? 'Club'}`,
            description: `"${payload.title.trim()}" on ${payload.date} at ${payload.time} (${payload.venue}).`,
            timestamp: now,
            read: false,
            clubId: payload.clubId,
            targetRoute: `/workspace/${payload.clubId}?tab=meetings`,
          })),
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: `Meeting scheduled and ${memberIds.length} members notified.` };
    },
    [currentUser, state.memberships, state.clubs]
  );

  const markAttendance = useCallback(
    (
      meetingId: string,
      clubId: string,
      userId: string,
      status: AttendanceStatus
    ): ActionResult => {
      if (!canManageClub(currentUser, clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied.' };
      }
      const meeting = state.meetings.find((m) => m.id === meetingId);
      const club = state.clubs.find((c) => c.id === clubId);
      const now = new Date().toISOString();
      const existing = state.attendance.find(
        (a) => a.meetingId === meetingId && a.userId === userId
      );

      setState((prev) => ({
        ...prev,
        attendance: existing
          ? prev.attendance.map((a) =>
              a.id === existing.id ? { ...a, status, updatedAt: now } : a
            )
          : [
              ...prev.attendance,
              {
                id: uid('att'),
                meetingId,
                clubId,
                userId,
                status,
                updatedAt: now,
              },
            ],
        notifications: [
          {
            id: uid('not'),
            userId,
            title: `Attendance Updated (${status}) — ${club?.name ?? 'Club'}`,
            description: `Marked ${status} for "${meeting?.title ?? 'Club Meeting'}".`,
            timestamp: now,
            read: false,
            clubId,
            targetRoute: `/workspace/${clubId}?tab=attendance`,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: `Attendance recorded as ${status}.` };
    },
    [currentUser, state.memberships, state.meetings, state.clubs, state.attendance]
  );

  const createAnnouncement = useCallback(
    (payload: {
      clubId: string | 'sac';
      title: string;
      content: string;
      category: 'College' | 'Club' | 'Notice';
      audience: 'Public' | 'Members';
    }): ActionResult => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      if (payload.clubId === 'sac') {
        if (!canAccessSAC(currentUser)) {
          return { ok: false, message: 'Only SAC or Super Administrators can publish SAC-wide notices.' };
        }
      } else if (!canManageClub(currentUser, payload.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied for this club.' };
      }

      const now = new Date().toISOString();
      const club =
        payload.clubId === 'sac'
          ? null
          : state.clubs.find((c) => c.id === payload.clubId);

      const recipientIds =
        payload.clubId === 'sac'
          ? state.users.filter((u) => u.id !== currentUser.id).map((u) => u.id)
          : state.memberships
              .filter(
                (m) =>
                  m.clubId === payload.clubId &&
                  m.status === 'active' &&
                  m.userId !== currentUser.id
              )
              .map((m) => m.userId);

      setState((prev) => ({
        ...prev,
        announcements: [
          {
            id: uid('ann'),
            clubId: payload.clubId,
            title: payload.title.trim(),
            content: payload.content.trim(),
            category: payload.category,
            audience: payload.audience,
            publishedAt: now,
            authorName:
              payload.clubId === 'sac'
                ? `${currentUser.name} (SAC)`
                : `${currentUser.name} (${club?.name ?? 'Club'})`,
          },
          ...prev.announcements,
        ],
        notifications: [
          ...recipientIds.map((uidTarget) => ({
            id: uid('not'),
            userId: uidTarget,
            title:
              payload.clubId === 'sac'
                ? `SAC Announcement: ${payload.title.trim()}`
                : `Announcement — ${club?.name ?? 'Club'}`,
            description: payload.title.trim(),
            timestamp: now,
            read: false,
            clubId: payload.clubId === 'sac' ? undefined : payload.clubId,
            targetRoute:
              payload.clubId === 'sac'
                ? '/announcements'
                : `/workspace/${payload.clubId}?tab=announcements`,
          })),
          ...prev.notifications,
        ],
      }));

      return { ok: true, message: 'Announcement published.' };
    },
    [currentUser, state.memberships, state.clubs, state.users]
  );

  const updateAnnouncement = useCallback(
    (
      announcementId: string,
      payload: { title: string; content: string; audience: 'Public' | 'Members' }
    ): ActionResult => {
      const target = state.announcements.find((a) => a.id === announcementId);
      if (!target) return { ok: false, message: 'Announcement not found.' };
      const allowed =
        target.clubId === 'sac'
          ? canAccessSAC(currentUser)
          : canManageClub(currentUser, target.clubId, state.memberships);
      if (!allowed) return { ok: false, message: 'Permission denied.' };

      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) =>
          a.id === announcementId
            ? {
                ...a,
                title: payload.title.trim(),
                content: payload.content.trim(),
                audience: payload.audience,
              }
            : a
        ),
      }));
      return { ok: true, message: 'Announcement updated.' };
    },
    [currentUser, state.announcements, state.memberships]
  );

  const deleteAnnouncement = useCallback(
    (announcementId: string): ActionResult => {
      const target = state.announcements.find((a) => a.id === announcementId);
      if (!target) return { ok: false, message: 'Announcement not found.' };
      const allowed =
        target.clubId === 'sac'
          ? canAccessSAC(currentUser)
          : canManageClub(currentUser, target.clubId, state.memberships);
      if (!allowed) return { ok: false, message: 'Permission denied.' };

      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== announcementId),
      }));
      return { ok: true, message: 'Announcement deleted.' };
    },
    [currentUser, state.announcements, state.memberships]
  );

  const createEvent = useCallback(
    (payload: Omit<PlatformEvent, 'id'>): ActionResult => {
      if (!canManageClub(currentUser, payload.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied for creating events in this club.' };
      }
      const newEvent: PlatformEvent = { ...payload, id: uid('evt') };
      setState((prev) => ({ ...prev, events: [newEvent, ...prev.events] }));
      return { ok: true, message: `Event "${payload.title}" published.` };
    },
    [currentUser, state.memberships]
  );

  const updateEvent = useCallback(
    (eventId: string, updates: Partial<PlatformEvent>): ActionResult => {
      const target = state.events.find((e) => e.id === eventId);
      if (!target) return { ok: false, message: 'Event not found.' };
      if (!canManageClub(currentUser, target.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied.' };
      }
      const now = new Date().toISOString();
      const registeredUserIds = state.eventRegistrations
        .filter((r) => r.eventId === eventId && r.status !== 'Cancelled')
        .map((r) => r.userId);

      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, ...updates } : e)),
        notifications: [
          ...registeredUserIds.map((uId) => ({
            id: uid('not'),
            userId: uId,
            title: `Event Updated — ${updates.title ?? target.title}`,
            description: 'Schedule, venue, or registration details were updated by the organizing club.',
            timestamp: now,
            read: false,
            clubId: target.clubId,
            eventId,
            targetRoute: '/dashboard/student?tab=registrations',
          })),
          ...prev.notifications,
        ],
      }));
      return { ok: true, message: 'Event updated.' };
    },
    [currentUser, state.events, state.memberships, state.eventRegistrations]
  );

  const publishAchievement = useCallback(
    (payload: Omit<Achievement, 'id'>): ActionResult => {
      if (!canManageClub(currentUser, payload.clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied.' };
      }
      const club = state.clubs.find((c) => c.id === payload.clubId);
      const now = new Date().toISOString();
      const memberIds = state.memberships
        .filter((m) => m.clubId === payload.clubId && m.status === 'active')
        .map((m) => m.userId);

      setState((prev) => ({
        ...prev,
        achievements: [{ ...payload, id: uid('ach') }, ...prev.achievements],
        clubs: prev.clubs.map((c) =>
          c.id === payload.clubId
            ? { ...c, achievements: [payload.title, ...c.achievements] }
            : c
        ),
        notifications: [
          ...memberIds.map((uId) => ({
            id: uid('not'),
            userId: uId,
            title: `New Achievement — ${club?.name ?? 'Club'}`,
            description: payload.title,
            timestamp: now,
            read: false,
            clubId: payload.clubId,
            targetRoute: '/announcements',
          })),
          ...prev.notifications,
        ],
      }));
      return { ok: true, message: 'Achievement published to campus highlights.' };
    },
    [currentUser, state.memberships, state.clubs]
  );

  const updateClubProfile = useCallback(
    (clubId: string, updates: Partial<Club>): ActionResult => {
      if (!canManageClub(currentUser, clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied for editing this club profile.' };
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) => (c.id === clubId ? { ...c, ...updates } : c)),
      }));
      return { ok: true, message: 'Club profile saved.' };
    },
    [currentUser, state.memberships]
  );

  const toggleClubInductionStatus = useCallback(
    (clubId: string, status: InductionOpenStatus): ActionResult => {
      if (!canManageClub(currentUser, clubId, state.memberships)) {
        return { ok: false, message: 'Permission denied for toggling induction status.' };
      }
      const club = state.clubs.find((c) => c.id === clubId);
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) =>
          c.id === clubId ? { ...c, inductionStatus: status } : c
        ),
      }));
      return {
        ok: true,
        message: `${club?.name ?? 'Club'} inductions are now ${status}. Existing applications are preserved.`,
      };
    },
    [currentUser, state.memberships, state.clubs]
  );

  const updateClubMemberRole = useCallback(
    (
      clubId: string,
      membershipId: string,
      role: ClubRole,
      designation: string
    ): ActionResult => {
      if (!canManageClubAsPresident(currentUser, clubId, state.memberships)) {
        return {
          ok: false,
          message: 'Only the Club President or Super Administrator can modify EB permissions.',
        };
      }
      setState((prev) => ({
        ...prev,
        memberships: prev.memberships.map((m) =>
          m.id === membershipId && m.clubId === clubId
            ? { ...m, role, designation: designation.trim() || m.designation }
            : m
        ),
      }));
      return { ok: true, message: 'Member club role updated.' };
    },
    [currentUser, state.memberships]
  );

  const updateClubSacGovernance = useCallback(
    (
      clubId: string,
      updates: { isVisible?: boolean; sacApproved?: boolean }
    ): ActionResult => {
      if (!canAccessSAC(currentUser)) {
        return { ok: false, message: 'SAC Administrator permission required.' };
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) => (c.id === clubId ? { ...c, ...updates } : c)),
      }));
      return { ok: true, message: 'SAC governance setting updated.' };
    },
    [currentUser]
  );

  const updateUserPlatformRole = useCallback(
    (userId: string, role: PlatformRole): ActionResult => {
      if (!canAccessSuperAdmin(currentUser)) {
        return { ok: false, message: 'Super Administrator permission required.' };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, platformRole: role } : u)),
      }));
      return { ok: true, message: `Platform role updated to ${role}.` };
    },
    [currentUser]
  );

  const assignUserClubMembership = useCallback(
    (
      userId: string,
      clubId: string,
      role: ClubRole,
      designation: string
    ): ActionResult => {
      if (!canAccessSuperAdmin(currentUser)) {
        return { ok: false, message: 'Super Administrator permission required.' };
      }
      const existing = state.memberships.find(
        (m) => m.userId === userId && m.clubId === clubId
      );
      const now = new Date().toISOString().slice(0, 10);
      setState((prev) => ({
        ...prev,
        memberships: existing
          ? prev.memberships.map((m) =>
              m.id === existing.id
                ? { ...m, role, designation, status: 'active' }
                : m
            )
          : [
              ...prev.memberships,
              {
                id: uid('mem'),
                userId,
                clubId,
                role,
                designation: designation || 'Core Member',
                status: 'active',
                joinedAt: now,
              },
            ],
      }));
      return { ok: true, message: 'Club membership saved.' };
    },
    [currentUser, state.memberships]
  );

  const removeClubMembership = useCallback(
    (membershipId: string): ActionResult => {
      if (!canAccessSuperAdmin(currentUser)) {
        return { ok: false, message: 'Super Administrator permission required.' };
      }
      setState((prev) => ({
        ...prev,
        memberships: prev.memberships.filter((m) => m.id !== membershipId),
      }));
      return { ok: true, message: 'Membership removed.' };
    },
    [currentUser]
  );

  const createClub = useCallback(
    (payload: {
      name: string;
      category: Club['category'];
      shortIntro: string;
      meetingVenue: string;
      contactEmail: string;
      inductionStatus: InductionOpenStatus;
    }): ActionResult => {
      if (!canAccessSuperAdmin(currentUser)) {
        return { ok: false, message: 'Super Administrator permission required.' };
      }
      const slug = payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const id = `club-${slug}-${Date.now().toString(36).slice(-3)}`;
      const words = payload.name.trim().split(/\s+/);
      const monogram = words
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? 'C')
        .join('');

      const newClub: Club = {
        id,
        slug,
        name: payload.name.trim(),
        monogram,
        emblem: 'computing',
        category: payload.category,
        shortIntro: payload.shortIntro.trim(),
        fullDescription: payload.shortIntro.trim(),
        banner: createInitialPlatformState().clubs[0].banner,
        activities: ['Weekly Club Sessions', 'Student Workshops'],
        achievements: ['Newly Chartered Campus Connect Club'],
        notableEvents: ['Inaugural Orientation Session'],
        instagramUrl: 'https://instagram.com/campusconnect_nitr_demo',
        websiteUrl: `https://campusconnect.example.edu/clubs/${slug}`,
        meetingVenue: payload.meetingVenue.trim() || 'Student Activity Centre',
        contactEmail: payload.contactEmail.trim() || `${slug}@nitrkl-demo.ac.in`,
        inductionStatus: payload.inductionStatus,
        isVisible: true,
        sacApproved: true,
        foundedYear: String(new Date().getFullYear()),
      };

      const today = new Date().toISOString().slice(0, 10);
      const twoWeeks = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

      setState((prev) => ({
        ...prev,
        clubs: [...prev.clubs, newClub],
        inductions: [
          ...prev.inductions,
          {
            id: uid('ind'),
            clubId: id,
            title: `${newClub.name} Induction Cycle`,
            banner: newClub.banner,
            intro: newClub.shortIntro,
            eligibility: 'Open to All Undergraduate Students',
            openingDate: today,
            deadline: twoWeeks,
            customQuestions: ['Why would you like to join this club?'],
          },
        ],
      }));
      return { ok: true, message: `${newClub.name} created and registered on Campus Connect.` };
    },
    [currentUser]
  );

  const deleteClub = useCallback(
    (clubId: string): ActionResult => {
      if (!canAccessSuperAdmin(currentUser)) {
        return { ok: false, message: 'Super Administrator permission required.' };
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.filter((c) => c.id !== clubId),
        memberships: prev.memberships.filter((m) => m.clubId !== clubId),
        inductions: prev.inductions.filter((i) => i.clubId !== clubId),
      }));
      return { ok: true, message: 'Club removed from registry.' };
    },
    [currentUser]
  );

  const updatePlatformSettings = useCallback(
    (updates: Partial<PlatformSettings>): ActionResult => {
      if (!canAccessSuperAdmin(currentUser)) {
        return { ok: false, message: 'Super Administrator permission required.' };
      }
      setState((prev) => ({
        ...prev,
        platformSettings: { ...prev.platformSettings, ...updates },
      }));
      return { ok: true, message: 'Platform settings saved.' };
    },
    [currentUser]
  );

  const value = useMemo<PlatformContextValue>(
    () => ({
      state,
      currentUser,
      loginByEmailOrRoll,
      loginAsDemoUser,
      logout,
      resetDemoData,
      submitInductionApplication,
      registerForEvent,
      updateOwnTaskStatus,
      sendChatMessage,
      updateOwnProfile,
      markNotificationRead,
      markAllNotificationsRead,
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
      updateClubMemberRole,
      updateClubSacGovernance,
      updateUserPlatformRole,
      assignUserClubMembership,
      removeClubMembership,
      createClub,
      deleteClub,
      updatePlatformSettings,
    }),
    [
      state,
      currentUser,
      loginByEmailOrRoll,
      loginAsDemoUser,
      logout,
      resetDemoData,
      submitInductionApplication,
      registerForEvent,
      updateOwnTaskStatus,
      sendChatMessage,
      updateOwnProfile,
      markNotificationRead,
      markAllNotificationsRead,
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
      updateClubMemberRole,
      updateClubSacGovernance,
      updateUserPlatformRole,
      assignUserClubMembership,
      removeClubMembership,
      createClub,
      deleteClub,
      updatePlatformSettings,
    ]
  );

  return (
    <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within a PlatformProvider');
  return ctx;
}
