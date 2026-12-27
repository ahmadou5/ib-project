import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  verifyPassword,
  signToken,
  getSessionCookieOptions,
} from "@/src/lib/auth";
import { DUMMY_PASSWORD, findDummyUserByEmail } from "@/src/lib/dummy-data";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = loginSchema.parse(body);

    const user = findDummyUserByEmail(data.email);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isValid = user.passwordHash
      ? await verifyPassword(data.password, user.passwordHash)
      : data.password === DUMMY_PASSWORD;

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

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
        message: "Login successful",
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: err.issues },
        { status: 400 }
      );
    }
    const message = err instanceof Error ? err.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
