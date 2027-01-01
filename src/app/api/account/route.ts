import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getSessionFromCookies, SESSION_COOKIE_NAME, ACTIVE_PROFILE_COOKIE } from "@/lib/auth";
import { deleteUserById, sanitizeUser, updateUser } from "@/lib/db/store";
import { getPlanById } from "@/lib/plans";

const patchSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().max(24).optional(),
  name: z.string().min(1).max(50).optional(),
  planId: z.enum(["mobile", "basic", "standard", "premium"]).optional(),
  paymentLast4: z.string().length(4).optional(),
  paymentBrand: z.string().min(2).max(20).optional(),
  membershipStatus: z.enum(["active", "paused", "cancelled"]).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).optional(),
  audioPreferences: z.any().optional(),
});

export async function PATCH(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid account update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let passwordError = false;

    const updated = await updateUser(session.userId, (curr) => {
      if (d.newPassword) {
        if (!d.currentPassword || !bcrypt.compareSync(d.currentPassword, curr.passwordHash)) {
          passwordError = true;
          return curr;
        }
        curr.passwordHash = bcrypt.hashSync(d.newPassword, 10);
      }
      if (d.email) curr.email = d.email.trim().toLowerCase();
      if (d.phone !== undefined) curr.phone = d.phone.trim();
      if (d.name) curr.name = d.name.trim();
      if (d.paymentLast4) curr.paymentLast4 = d.paymentLast4;
      if (d.paymentBrand) curr.paymentBrand = d.paymentBrand;
      if (d.membershipStatus) curr.membershipStatus = d.membershipStatus;
      if (d.audioPreferences) curr.audioPreferences = d.audioPreferences;
      if (d.planId && d.planId !== curr.planId) {
        const plan = getPlanById(d.planId);
        curr.planId = plan.id;
        curr.membershipStatus = "active";
        curr.billingHistory.unshift({
          id: `bill-${Date.now()}`,
          date: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
          description: `Plan changed to KALPANAFLIX ${plan.name}`,
          amountInr: plan.monthlyPriceInr,
          status: "Paid",
        });
      }
      return curr;
    });

    if (passwordError) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }
    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({ user: sanitizeUser(updated) });
  } catch (err) {
    console.error("/api/account PATCH error:", err);
    return NextResponse.json({ error: "Could not save account changes." }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }
  await deleteUserById(session.userId);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  res.cookies.set(ACTIVE_PROFILE_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
