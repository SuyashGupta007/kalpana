import { NextResponse } from "next/server";
import { z } from "zod";
import { createUser, findUserByEmail, sanitizeUser } from "@/lib/db/store";
import { SESSION_COOKIE_NAME, ACTIVE_PROFILE_COOKIE, signSession } from "@/lib/auth";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters."),
  name: z.string().min(1).max(40).optional(),
  phone: z.string().optional(),
  planId: z.enum(["mobile", "basic", "standard", "premium"]).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details." },
        { status: 400 }
      );
    }

    const existing = await findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const user = await createUser(parsed.data);
    const token = signSession({ userId: user.id, email: user.email });
    const res = NextResponse.json({ user: sanitizeUser(user) }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    if (user.profiles[0]) {
      res.cookies.set(ACTIVE_PROFILE_COOKIE, user.profiles[0].id, {
        httpOnly: false,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return res;
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Could not create account. Please try again." },
      { status: 500 }
    );
  }
}
