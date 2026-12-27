import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/src/lib/auth";
import { filterDummyNotices, getDemoStore } from "@/src/lib/dummy-data";

const noticeSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  body: z.string().min(5, "Body must be at least 5 characters"),
  category: z.enum(["TIMETABLE", "EXAM_SCHEDULE", "CLUB_EVENT"]),
  startDate: z.string().datetime(),
  expiryDate: z.string().datetime(),
  departmentId: z.coerce.number().optional().nullable(),
  clubId: z.coerce.number().optional().nullable(),
});

const noticeQuerySchema = z.object({
  search: z.string().optional(),
  department: z.coerce.number().optional(),
  category: z.enum(["TIMETABLE", "EXAM_SCHEDULE", "CLUB_EVENT"]).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

// GET /api/notices — list active notices with search/filter (FR-07, FR-09)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const data = noticeQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      department: searchParams.get("department") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      page: searchParams.get("page") ?? "1",
      limit: searchParams.get("limit") ?? "20",
    });

    const filtered = filterDummyNotices({
      search: data.search,
      department: data.department,
      category: data.category,
    });

    const total = filtered.length;
    const start = (data.page - 1) * data.limit;
    const notices = filtered.slice(start, start + data.limit);

    return NextResponse.json({
      notices,
      pagination: {
        page: data.page,
        limit: data.limit,
        total,
        pages: Math.ceil(total / data.limit),
      },
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: err.issues },
        { status: 400 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Failed to fetch notices";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/notices — create a notice (FR-05)
export async function POST(req: Request) {
  try {
    const session = await requireRole([
      "ADMIN",
      "DEPARTMENT_PUBLISHER",
      "CLUB_OFFICER",
    ]);
    const body = await req.json();
    const data = noticeSchema.parse(body);

    if (new Date(data.expiryDate) <= new Date(data.startDate)) {
      return NextResponse.json(
        { error: "Expiry date must be after start date" },
        { status: 400 }
      );
    }

    const store = getDemoStore();
    const dept = data.departmentId
      ? store.departments.find((d) => d.id === data.departmentId) ?? null
      : null;
    const club = data.clubId
      ? store.clubs.find((c) => c.id === data.clubId) ?? null
      : null;

    const notice = {
      id: store.nextNoticeId++,
      title: data.title.trim(),
      body: data.body.trim(),
      category: data.category,
      startDate: new Date(data.startDate).toISOString(),
      expiryDate: new Date(data.expiryDate).toISOString(),
      archived: false,
      publisher: {
        id: session.id,
        name: session.name,
        email: session.email,
      },
      department: dept
        ? { id: dept.id, name: dept.name, code: dept.code }
        : null,
      club: club ? { id: club.id, name: club.name } : null,
      createdAt: new Date().toISOString(),
    };

    store.notices.unshift(notice);

    return NextResponse.json(
      { notice, message: "Notice created successfully" },
      { status: 201 }
    );
  } catch (err: unknown) {
    const status = getHttpStatus(err);
    if (status === 403) {
      return NextResponse.json(
        { error: "Forbidden: insufficient role" },
        { status: 403 }
      );
    }
    if (status === 401) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: err.issues },
        { status: 400 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Failed to create notice";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
