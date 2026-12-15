import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSessionConfig, encrypt, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { classifyServerError, getClientIp, readJsonBody, verifyCsrfOrigin } from "@/lib/security";

const schema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(72),
});

// Valid bcrypt hash used when a user does not exist to keep response timing uniform.
const DUMMY_PASSWORD_HASH = "$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const ipLimit = rateLimit(`login:ip:${ip}`, 20, 60_000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((ipLimit.resetAt - Date.now()) / 1000)),
        },
      },
    );
  }

  const rawBody = await readJsonBody(req, 4_096);
  if (!rawBody.ok) {
    return NextResponse.json({ error: rawBody.error }, { status: rawBody.status });
  }

  const parsed = schema.safeParse(rawBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 },
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const emailLimit = rateLimit(`login:email:${normalizedEmail}`, 8, 5 * 60_000);
  if (!emailLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts for this email. Please wait a few minutes." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((emailLimit.resetAt - Date.now()) / 1000)),
        },
      },
    );
  }

  try {
    assertSessionConfig();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, passwordHash: true, tokenVersion: true },
    });

    const passwordValid = await bcrypt.compare(
      parsed.data.password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    if (!user || !passwordValid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = await encrypt({
      userId: user.id,
      tokenVersion: user.tokenVersion,
    });

    const res = NextResponse.json({ success: true });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(req));
    return res;
  } catch (err) {
    console.error("[login] error:", err);
    return NextResponse.json(
      { error: classifyServerError(err, "Could not sign in right now. Check server configuration.") },
      { status: 500 },
    );
  }
}
