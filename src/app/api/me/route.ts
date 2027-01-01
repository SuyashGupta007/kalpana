import { NextResponse } from "next/server";
import { getSessionFromCookies, getActiveProfileId } from "@/lib/auth";
import {
  findUserByEmail,
  findUserById,
  getPersistenceMode,
  sanitizeUser,
} from "@/lib/db/store";

export async function GET() {
  try {
    const session = await getSessionFromCookies();
    const activeProfileId = await getActiveProfileId();

    if (session) {
      const user = await findUserById(session.userId);
      if (user) {
        return NextResponse.json({
          authenticated: true,
          user: sanitizeUser(user),
          activeProfileId: activeProfileId || user.profiles[0]?.id || null,
          persistence: getPersistenceMode(),
        });
      }
    }

    // Provide public demo account preview flag so the UI can cleanly offer
    // either full sign-in or one-click "Try Kalpana's Space"
    const demoExists = Boolean(await findUserByEmail("kalpana@kalpanaflix.app"));
    return NextResponse.json({
      authenticated: false,
      user: null,
      activeProfileId: null,
      demoAvailable: demoExists,
      persistence: getPersistenceMode(),
    });
  } catch (err) {
    console.error("/api/me error:", err);
    return NextResponse.json(
      { authenticated: false, user: null, activeProfileId: null },
      { status: 200 }
    );
  }
}
