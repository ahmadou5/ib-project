import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/src/lib/auth";
import { getDemoStore } from "@/src/lib/dummy-data";

const noticeUpdateSchema = z.object({
  title: z.string().min(2).optional(),
  body: z.string().min(5).optional(),
  category: z.enum(["TIMETABLE", "EXAM_SCHEDULE", "CLUB_EVENT"]).optional(),
  startDate: z.string().datetime().optional(),
  expiryDate: z.string().datetime().optional(),
  archived: z.boolean().optional(),
  departmentId: z.coerce.number().optional().nullable(),
  clubId: z.coerce.number().optional().nullable(),
});

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

// GET /api/notices/[id] — notice detail (FR-10)
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const notice = getDemoStore().notices.find((n) => n.id === Number(id));

    if (!notice) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    return NextResponse.json({ notice });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch notice";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PUT /api/notices/[id] — edit notice (FR-06)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const data = noticeUpdateSchema.parse(body);

    const { id } = await params;
    const store = getDemoStore();
    const existing = store.notices.find((n) => n.id === Number(id));
    if (!existing) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    const isOwner = existing.publisher.id === session.id;
    const isAdmin = session.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden: not your notice" },
        { status: 403 }
      );
    }

    if (data.title !== undefined) existing.title = data.title.trim();
    if (data.body !== undefined) existing.body = data.body.trim();
    if (data.category !== undefined) existing.category = data.category;
    if (data.startDate !== undefined) {
      existing.startDate = new Date(data.startDate).toISOString();
    }
    if (data.expiryDate !== undefined) {
      existing.expiryDate = new Date(data.expiryDate).toISOString();
    }
    if (data.archived !== undefined) existing.archived = data.archived;
    if (data.departmentId !== undefined) {
      const dept = data.departmentId
        ? store.departments.find((d) => d.id === data.departmentId) ?? null
        : null;
      existing.department = dept
        ? { id: dept.id, name: dept.name, code: dept.code }
        : null;
    }
    if (data.clubId !== undefined) {
      const club = data.clubId
        ? store.clubs.find((c) => c.id === data.clubId) ?? null
        : null;
      existing.club = club ? { id: club.id, name: club.name } : null;
    }

    return NextResponse.json({
      notice: existing,
      message: "Notice updated successfully",
    });
  } catch (err: unknown) {
    const status = getHttpStatus(err);
    if (status === 403 || status === 401) {
      const msg = err instanceof Error ? err.message : "Unauthorized";
      return NextResponse.json({ error: msg }, { status });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: err.issues },
        { status: 400 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Failed to update notice";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/notices/[id] — archive notice (FR-06)
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    const existing = getDemoStore().notices.find((n) => n.id === Number(id));
    if (!existing) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    const isOwner = existing.publisher.id === session.id;
    const isAdmin = session.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "Forbidden: not your notice" },
        { status: 403 }
      );
    }

    existing.archived = true;

    return NextResponse.json({ message: "Notice archived successfully" });
  } catch (err: unknown) {
    const status = getHttpStatus(err);
    if (status === 403 || status === 401) {
      const msg = err instanceof Error ? err.message : "Unauthorized";
      return NextResponse.json({ error: msg }, { status });
    }
    const message =
      err instanceof Error ? err.message : "Failed to archive notice";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
