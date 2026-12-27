import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/src/lib/auth";
import { getDemoStore } from "@/src/lib/dummy-data";

const clubSchema = z.object({
  name: z.string().min(2, "Club name must be at least 2 characters"),
  description: z.string().optional(),
});

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

// GET /api/clubs — public read-only list of clubs (FR-11)
export async function GET() {
  const clubs = [...getDemoStore().clubs].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  return NextResponse.json({ clubs });
}

// POST /api/clubs — create club (FR-11)
export async function POST(req: Request) {
  try {
    await requireRole(["ADMIN"]);

    const body = await req.json();
    const data = clubSchema.parse(body);

    const store = getDemoStore();
    const club = {
      id: store.nextClubId++,
      name: data.name.trim(),
      description: data.description?.trim() || null,
      createdAt: new Date().toISOString(),
    };
    store.clubs.push(club);

    return NextResponse.json(
      { club, message: "Club created successfully" },
      { status: 201 }
    );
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
      err instanceof Error ? err.message : "Failed to create club";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
