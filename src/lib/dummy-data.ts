import type {
  Club,
  Department,
  Notice,
  NoticeCategory,
  SessionUser,
  UserRole,
} from "@/src/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const BASE_TS = new Date("2026-11-24T08:00:00.000Z").getTime();

const isoOffset = (days: number) =>
  new Date(BASE_TS + days * DAY_MS).toISOString();

export const DUMMY_PASSWORD = "password123";

export interface DummyUserRow {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  departmentId: number | null;
  clubId: number | null;
  createdAt: string;
  /** Optional bcrypt hash for users created via /api/auth/register; seeded users accept DUMMY_PASSWORD */
  passwordHash?: string;
}

export const DUMMY_DEPARTMENTS: Department[] = [
  { id: 1, name: "Computer Science", code: "CSC", createdAt: isoOffset(-120) },
  { id: 2, name: "Mathematics", code: "MTH", createdAt: isoOffset(-120) },
  { id: 3, name: "Physics", code: "PHY", createdAt: isoOffset(-95) },
  {
    id: 4,
    name: "Software Engineering",
    code: "SEN",
    createdAt: isoOffset(-80),
  },
  { id: 5, name: "Biochemistry", code: "BCH", createdAt: isoOffset(-65) },
];

export const DUMMY_CLUBS: Club[] = [
  {
    id: 1,
    name: "Tech Hub",
    description: "Student technology, open-source, and innovation community",
    createdAt: isoOffset(-110),
  },
  {
    id: 2,
    name: "Literary Society",
    description: "Campus reading, creative writing, and debate society",
    createdAt: isoOffset(-90),
  },
  {
    id: 3,
    name: "Robotics & AI Club",
    description:
      "Applied machine learning, embedded systems, and robotics workshops",
    createdAt: isoOffset(-60),
  },
  {
    id: 4,
    name: "Student Press Union",
    description: "Official campus journalism and student editorial board",
    createdAt: isoOffset(-45),
  },
];

export const DUMMY_USERS: DummyUserRow[] = [
  {
    id: 1,
    name: "System Administrator",
    email: "admin@nwukano.edu.ng",
    role: "ADMIN",
    departmentId: null,
    clubId: null,
    createdAt: isoOffset(-120),
  },
  {
    id: 2,
    name: "Dr. Sadiq Abubakar",
    email: "hod.csc@nwukano.edu.ng",
    role: "DEPARTMENT_PUBLISHER",
    departmentId: 1,
    clubId: null,
    createdAt: isoOffset(-90),
  },
  {
    id: 3,
    name: "Amina Yusuf",
    email: "president.techhub@nwukano.edu.ng",
    role: "CLUB_OFFICER",
    departmentId: 1,
    clubId: 1,
    createdAt: isoOffset(-55),
  },
  {
    id: 4,
    name: "Dr. Zainab Lawal",
    email: "hod.mth@nwukano.edu.ng",
    role: "DEPARTMENT_PUBLISHER",
    departmentId: 2,
    clubId: null,
    createdAt: isoOffset(-40),
  },
  {
    id: 5,
    name: "Ibrahim Musa",
    email: "student1@nwukano.edu.ng",
    role: "VIEWER",
    departmentId: 4,
    clubId: null,
    createdAt: isoOffset(-15),
  },
];

export const DUMMY_CURRENT_USER: SessionUser = {
  id: 1,
  name: "System Administrator",
  email: "admin@nwukano.edu.ng",
  role: "ADMIN",
  departmentId: null,
  clubId: null,
};

export const DUMMY_NOTICES: Notice[] = [
  {
    id: 1,
    title: "Second Semester Lecture Timetable Released",
    body: "The finalized second semester lecture timetable for 100L–400L Computer Science students is now active.\n\nPlease verify your practical lab allocations in Software Lab 2 and Hardware Lab B before lectures resume on Monday at 08:00. Any course clash should be reported to the Level Coordinator before Wednesday afternoon.",
    category: "TIMETABLE",
    startDate: isoOffset(-1),
    expiryDate: isoOffset(28),
    archived: false,
    publisher: {
      id: 2,
      name: "Dr. Sadiq Abubakar",
      email: "hod.csc@nwukano.edu.ng",
    },
    department: { id: 1, name: "Computer Science", code: "CSC" },
    club: null,
    createdAt: isoOffset(-1),
  },
  {
    id: 2,
    title: "Mid-Semester Examination Schedule — Faculty Hall A & B",
    body: "Mid-semester examinations commence Monday at 08:30 prompt across Faculty Hall A and B.\n\nAll candidates must arrive 30 minutes prior to the scheduled paper with valid university ID cards and signed examination clearance slips. Electronic devices are strictly prohibited inside examination halls.",
    category: "EXAM_SCHEDULE",
    startDate: isoOffset(-2),
    expiryDate: isoOffset(4),
    archived: false,
    publisher: {
      id: 2,
      name: "Dr. Sadiq Abubakar",
      email: "hod.csc@nwukano.edu.ng",
    },
    department: { id: 1, name: "Computer Science", code: "CSC" },
    club: null,
    createdAt: isoOffset(-2),
  },
  {
    id: 3,
    title: "Tech Hub Annual Campus Hackathon 2026",
    body: "Join student builders across all faculties for 24 hours of rapid prototyping at the Innovation Auditorium.\n\nTracks include Campus Services, EdTech, and Civic Tools. Prizes worth N100,000 plus direct mentorship from engineering alumni are up for grabs. Register teams of 2–4 students before Friday at 18:00.",
    category: "CLUB_EVENT",
    startDate: isoOffset(-3),
    expiryDate: isoOffset(19),
    archived: false,
    publisher: {
      id: 3,
      name: "Amina Yusuf",
      email: "president.techhub@nwukano.edu.ng",
    },
    department: null,
    club: { id: 1, name: "Tech Hub" },
    createdAt: isoOffset(-3),
  },
  {
    id: 4,
    title: "MTH 204 Linear Algebra Tutorial Venues Updated",
    body: "All Friday afternoon MTH 204 tutorial groups have been reassigned from Lecture Theatre 1 to New Science Block Rooms 201 and 202 effective this week.\n\nAttendance sheets will be collected at the start of each session.",
    category: "TIMETABLE",
    startDate: isoOffset(-4),
    expiryDate: isoOffset(15),
    archived: false,
    publisher: {
      id: 4,
      name: "Dr. Zainab Lawal",
      email: "hod.mth@nwukano.edu.ng",
    },
    department: { id: 2, name: "Mathematics", code: "MTH" },
    club: null,
    createdAt: isoOffset(-4),
  },
  {
    id: 5,
    title: "SEN 302 Software Architecture Practical Defense Dates",
    body: "Group project defenses for SEN 302 will take place next Thursday and Friday from 09:00 to 15:00 in the Software Engineering Studio.\n\nEach team must upload its final architecture slide deck and repository link 24 hours before its assigned slot.",
    category: "EXAM_SCHEDULE",
    startDate: isoOffset(-5),
    expiryDate: isoOffset(11),
    archived: false,
    publisher: {
      id: 1,
      name: "System Administrator",
      email: "admin@nwukano.edu.ng",
    },
    department: { id: 4, name: "Software Engineering", code: "SEN" },
    club: null,
    createdAt: isoOffset(-5),
  },
  {
    id: 6,
    title: "Literary Society Inter-Faculty Debate & Book Exchange",
    body: "The Literary Society invites all students and staff to the semester inter-faculty debate at the Senate Chamber Annex this Saturday at 14:00.\n\nBring gently used academic or fiction books for the open book-swap table immediately after the closing remarks.",
    category: "CLUB_EVENT",
    startDate: isoOffset(-6),
    expiryDate: isoOffset(22),
    archived: false,
    publisher: {
      id: 3,
      name: "Amina Yusuf",
      email: "president.techhub@nwukano.edu.ng",
    },
    department: null,
    club: { id: 2, name: "Literary Society" },
    createdAt: isoOffset(-6),
  },
];

interface DemoStore {
  users: DummyUserRow[];
  departments: Department[];
  clubs: Club[];
  notices: Notice[];
  nextUserId: number;
  nextDeptId: number;
  nextClubId: number;
  nextNoticeId: number;
}

const globalForDemo = globalThis as unknown as {
  __campusDemoStore?: DemoStore;
};

export function getDemoStore(): DemoStore {
  if (!globalForDemo.__campusDemoStore) {
    globalForDemo.__campusDemoStore = {
      users: DUMMY_USERS.map((u) => ({ ...u })),
      departments: DUMMY_DEPARTMENTS.map((d) => ({ ...d })),
      clubs: DUMMY_CLUBS.map((c) => ({ ...c })),
      notices: DUMMY_NOTICES.map((n) => ({
        ...n,
        publisher: { ...n.publisher },
        department: n.department ? { ...n.department } : null,
        club: n.club ? { ...n.club } : null,
      })),
      nextUserId: DUMMY_USERS.length + 1,
      nextDeptId: DUMMY_DEPARTMENTS.length + 1,
      nextClubId: DUMMY_CLUBS.length + 1,
      nextNoticeId: DUMMY_NOTICES.length + 1,
    };
  }
  return globalForDemo.__campusDemoStore;
}

export function findDummyUserByEmail(email: string): DummyUserRow | undefined {
  const normalized = email.trim().toLowerCase();
  return getDemoStore().users.find((u) => u.email.toLowerCase() === normalized);
}

export function findDummyUserById(id: number): DummyUserRow | undefined {
  return getDemoStore().users.find((u) => u.id === id);
}

export function filterDummyNotices(opts: {
  search?: string;
  department?: string | number;
  category?: NoticeCategory;
  limit?: number;
  source?: Notice[];
}): Notice[] {
  const nowMs = Date.now();
  let list = [...(opts.source ?? getDemoStore().notices)].filter(
    (n) => !n.archived && new Date(n.expiryDate).getTime() > nowMs
  );

  if (opts.category) {
    list = list.filter((n) => n.category === opts.category);
  }
  if (opts.department !== undefined && opts.department !== "") {
    const deptNum = Number(opts.department);
    if (!Number.isNaN(deptNum)) {
      list = list.filter((n) => n.department?.id === deptNum);
    }
  }
  if (opts.search?.trim()) {
    const q = opts.search.trim().toLowerCase();
    list = list.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        n.department?.code.toLowerCase().includes(q) ||
        n.department?.name.toLowerCase().includes(q) ||
        n.club?.name.toLowerCase().includes(q)
    );
  }

  list.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (opts.limit && opts.limit > 0) {
    list = list.slice(0, opts.limit);
  }
  return list;
}
