import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { findUserByEmail, updateUser } from "@/lib/db/store";

const resetSchema = z.object({
  step: z.enum(["request", "reset"]),
  email: z.string().email(),
  code: z.string().optional(),
  newPassword: z.string().min(6).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid reset details." },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(parsed.data.email);
    if (!user) {
      return NextResponse.json(
        { error: "No KALPANAFLIX account found for that email address." },
        { status: 404 }
      );
    }

    if (parsed.data.step === "request") {
      // Demo verification code is always clearly surfaced in UI response
      return NextResponse.json({
        ok: true,
        message: "Verification code sent! Use demo code 040127 to reset your password.",
        demoCode: "040127",
      });
    }

    if (parsed.data.code !== "040127") {
      return NextResponse.json(
        { error: "Invalid verification code. Please enter 040127." },
        { status: 400 }
      );
    }
    if (!parsed.data.newPassword || parsed.data.newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    await updateUser(user.id, (curr) => ({
      ...curr,
      passwordHash: bcrypt.hashSync(parsed.data.newPassword!, 10),
    }));

    return NextResponse.json({
      ok: true,
      message: "Your password has been updated. You can now sign in.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Unable to process password reset." },
      { status: 500 }
    );
  }
}
