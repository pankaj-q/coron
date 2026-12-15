import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { verifyCsrfOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const session = await getSession().catch(() => null);
  if (session) {
    await prisma.user
      .updateMany({
        where: { id: session.userId },
        data: { tokenVersion: { increment: 1 } },
      })
      .catch(() => null);
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(req, 0));
  return res;
}
