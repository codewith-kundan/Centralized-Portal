export type ClubEmblemKind =
  | 'robotics'
  | 'computing'
  | 'classical-music'
  | 'dance'
  | 'literary'
  | 'sports'
  | 'entrepreneurship'
  | 'outreach'
  | 'photography'
  | 'astronomy'
  | 'dramatics'
  | 'design';

export type SocietyCategory =
  | 'Technical'
  | 'Cultural'
  | 'Literary'
  | 'Sports'
  | 'Entrepreneurship'
  | 'Social Outreach'
  | 'Arts and Photography'
  | 'Other Societies';

export const SOCIETY_CATEGORIES: readonly SocietyCategory[] = [
  'Technical',
  'Cultural',
  'Literary',
  'Sports',
  'Entrepreneurship',
  'Social Outreach',
  'Arts and Photography',
  'Other Societies',
];

export type PlatformRole = 'student' | 'sac_admin' | 'super_admin';
export type ClubRole = 'member' | 'eb' | 'president';
export type InductionOpenStatus = 'OPEN' | 'CLOSED';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Selected'
  | 'Rejected';

export type EventRegistrationStatus =
  | 'Registered'
  | 'Under Review'
  | 'Confirmed'
  | 'Waitlisted'
  | 'Cancelled';

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type AttendanceStatus = 'Present' | 'Absent' | 'Excused';

export interface NotificationPrefs {
  tasks: boolean;
  meetings: boolean;
  inductions: boolean;
  events: boolean;
  announcements: boolean;
}

export interface User {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  department: string;
  year: string;
  avatarInitials: string;
  bio: string;
  platformRole: PlatformRole;
  demoAccountLabel?: string;
  demoAccountDescription?: string;
  notificationPrefs: NotificationPrefs;
}

export interface Club {
  id: string;
  slug: string;
  name: string;
  monogram: string;
  emblem: ClubEmblemKind;
  category: SocietyCategory;
  shortIntro: string;
  fullDescription: string;
  banner: string;
  activities: string[];
  achievements: string[];
  notableEvents: string[];
  instagramUrl: string;
  websiteUrl: string;
  meetingVenue: string;
  contactEmail: string;
  inductionStatus: InductionOpenStatus;
  isVisible: boolean;
  sacApproved: boolean;
  foundedYear: string;
}

export interface ClubMembership {
  id: string;
  userId: string;
  clubId: string;
  role: ClubRole;
  designation: string;
  status: 'active' | 'inactive';
  joinedAt: string;
}

export interface InductionCampaign {
  id: string;
  clubId: string;
  title: string;
  banner: string;
  intro: string;
  eligibility: string;
  openingDate: string;
  deadline: string;
  customQuestions: string[];
}

export interface InductionApplication {
  id: string;
  inductionId: string;
  clubId: string;
  userId: string;
  applicantName: string;
  rollNumber: string;
  email: string;
  department: string;
  year: string;
  whyJoin: string;
  skills: string;
  experience: string;
  customAnswers: Record<string, string>;
  status: ApplicationStatus;
  membershipConfirmed: boolean;
  remarks: string;
  submittedAt: string;
  updatedAt: string;
}

export interface PlatformEvent {
  id: string;
  clubId: string;
  title: string;
  category: SocietyCategory;
  poster: string;
  shortDescription: string;
  fullDescription: string;
  date: string; // YYYY-MM-DD
  time: string;
  venue: string;
  registrationDeadline: string; // YYYY-MM-DD
  registrationOpen: boolean;
  requirements: string;
  schedule: string[];
  lifecycleOverride?: 'Upcoming' | 'Ongoing' | 'Completed';
}

export interface EventRegistration {
  id: string;
  eventId: string;
  clubId: string;
  userId: string;
  studentName: string;
  rollNumber: string;
  email: string;
  department: string;
  year: string;
  note: string;
  status: EventRegistrationStatus;
  remarks: string;
  registeredAt: string;
  updatedAt: string;
}

export interface ClubTask {
  id: string;
  clubId: string;
  title: string;
  description: string;
  assignedToUserId: string;
  assignedByUserId: string;
  assignedAt: string;
  deadline: string;
  priority: TaskPriority;
  status: TaskStatus;
}

export interface ClubMeeting {
  id: string;
  clubId: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  createdByUserId: string;
}

export interface AttendanceRecord {
  id: string;
  meetingId: string;
  clubId: string;
  userId: string;
  status: AttendanceStatus;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  clubId: string | 'sac';
  title: string;
  content: string;
  category: 'College' | 'Club' | 'Notice';
  audience: 'Public' | 'Members';
  publishedAt: string;
  authorName: string;
}

export interface Achievement {
  id: string;
  clubId: string;
  title: string;
  description: string;
  category: 'Competition Win' | 'Award' | 'Workshop' | 'Milestone' | 'Cultural';
  date: string;
  image: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  clubId?: string;
  eventId?: string;
  targetRoute: string;
}

export interface ChatMessage {
  id: string;
  clubId: string;
  userId: string;
  senderName: string;
  senderRole: string;
  content: string;
  timestamp: string;
}

export interface PlatformSettings {
  institutionName: string;
  academicTerm: string;
  sacEmail: string;
  allowPublicBrowsing: boolean;
  requireSacClubApproval: boolean;
}

export interface PlatformState {
  currentUserId: string | null;
  users: User[];
  clubs: Club[];
  memberships: ClubMembership[];
  inductions: InductionCampaign[];
  applications: InductionApplication[];
  events: PlatformEvent[];
  eventRegistrations: EventRegistration[];
  tasks: ClubTask[];
  meetings: ClubMeeting[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
  achievements: Achievement[];
  notifications: NotificationItem[];
  chatMessages: ChatMessage[];
  platformSettings: PlatformSettings;
}
