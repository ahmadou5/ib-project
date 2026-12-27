import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  hashPassword,
  signToken,
  getSessionCookieOptions,
} from "@/src/lib/auth";
import { findDummyUserByEmail, getDemoStore } from "@/src/lib/dummy-data";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["ADMIN", "DEPARTMENT_PUBLISHER", "CLUB_OFFICER", "VIEWER"]),
  departmentId: z.coerce.number().optional().nullable(),
  clubId: z.coerce.number().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const existingUser = findDummyUserByEmail(data.email);
    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);
    const store = getDemoStore();

    const user = {
      id: store.nextUserId++,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      departmentId: data.departmentId ?? null,
      clubId: data.clubId ?? null,
      createdAt: new Date().toISOString(),
      passwordHash,
    };
    store.users.unshift(user);

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    const cookieStore = await cookies();
    cookieStore.set("session-token", token, getSessionCookieOptions());

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        message: "Registration successful",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: err.issues },
        { status: 400 }
      );
    }
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
