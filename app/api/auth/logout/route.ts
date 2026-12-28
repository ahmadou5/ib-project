import { NextResponse } from "next/server";

const CLEAR_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 0,
  expires: new Date(0),
  path: "/",
};

export async function POST() {
  const response = NextResponse.json(
    { message: "Logged out successfully" },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    }
  );
  response.cookies.set("session-token", "", CLEAR_COOKIE_OPTIONS);
  return response;
}

export async function GET(req: Request) {
  const response = NextResponse.redirect(new URL("/login", req.url), {
    status: 303,
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
  response.cookies.set("session-token", "", CLEAR_COOKIE_OPTIONS);
  return response;
}
