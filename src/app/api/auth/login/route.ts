import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { findUserByEmail, sanitizeUser } from "@/lib/db/store";
import { SESSION_COOKIE_NAME, ACTIVE_PROFILE_COOKIE, signSession } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().min(3),
  password: z.string().min(1),
  remember: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(parsed.data.email);
    if (!user) {
      return NextResponse.json(
        { error: "Sorry, we can't find an account with this email address. Try kalpana@kalpanaflix.app or create a new account." },
        { status: 401 }
      );
    }

    const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!match) {
      return NextResponse.json(
        { error: "Incorrect password. Please try again or reset your password." },
        { status: 401 }
      );
    }

    const token = signSession({ userId: user.id, email: user.email });
    const res = NextResponse.json({ user: sanitizeUser(user) });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: parsed.data.remember === false ? undefined : 60 * 60 * 24 * 30,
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
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Something went wrong while signing in." },
      { status: 500 }
    );
  }
}
