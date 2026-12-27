export type UserRole = "ADMIN" | "DEPARTMENT_PUBLISHER" | "CLUB_OFFICER" | "VIEWER";

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  departmentId: number | null;
  clubId: number | null;
}

export type NoticeCategory = "TIMETABLE" | "EXAM_SCHEDULE" | "CLUB_EVENT";

export interface Notice {
  id: number;
  title: string;
  body: string;
  category: NoticeCategory;
  startDate: string;
  expiryDate: string;
  archived: boolean;
  publisher: { id: number; name: string; email: string };
  department: { id: number; name: string; code: string } | null;
  club: { id: number; name: string } | null;
  createdAt: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  createdAt: string;
}

export interface Club {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface PaginatedNotices {
  notices: Notice[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const CATEGORY_LABEL: Record<NoticeCategory, string> = {
  TIMETABLE: "Timetable",
  EXAM_SCHEDULE: "Exam Schedule",
  CLUB_EVENT: "Club Event",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin",
  DEPARTMENT_PUBLISHER: "Dept Publisher",
  CLUB_OFFICER: "Club Officer",
  VIEWER: "Viewer",
};
