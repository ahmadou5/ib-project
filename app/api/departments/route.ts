import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/src/lib/auth";
import { getDemoStore } from "@/src/lib/dummy-data";

const deptSchema = z.object({
  name: z.string().min(2, "Department name must be at least 2 characters"),
  code: z.string().min(2, "Department code must be at least 2 characters"),
});

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === "number") return status;
  }
  return undefined;
}

// GET /api/departments — public read-only list of departments (FR-09, FR-11)
export async function GET() {
  const departments = [...getDemoStore().departments].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  return NextResponse.json({ departments });
}

// POST /api/departments — create department (FR-11)
export async function POST(req: Request) {
  try {
    await requireRole(["ADMIN"]);

    const body = await req.json();
    const data = deptSchema.parse(body);
    const code = data.code.trim().toUpperCase();

    const store = getDemoStore();
    if (store.departments.some((d) => d.code.toUpperCase() === code)) {
      return NextResponse.json(
        { error: `Department code ${code} already exists` },
        { status: 409 }
      );
    }

    const department = {
      id: store.nextDeptId++,
      name: data.name.trim(),
      code,
      createdAt: new Date().toISOString(),
    };
    store.departments.push(department);

    return NextResponse.json(
      { department, message: "Department created successfully" },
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
      err instanceof Error ? err.message : "Failed to create department";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
