import { NextResponse } from "next/server";
import { requireRole } from "@/src/lib/auth";
import { getDemoStore } from "@/src/lib/dummy-data";

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

// GET /api/users — list all users (FR-04)
export async function GET() {
  try {
    await requireRole(["ADMIN"]);

    const users = getDemoStore().users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      departmentId: u.departmentId,
      clubId: u.clubId,
      createdAt: u.createdAt,
    }));

    return NextResponse.json({ users });
  } catch (err: unknown) {
    const status = getHttpStatus(err);
    if (status === 403 || status === 401) {
      const msg = err instanceof Error ? err.message : "Unauthorized";
      return NextResponse.json({ error: msg }, { status });
    }
    const message =
      err instanceof Error ? err.message : "Failed to fetch users";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
