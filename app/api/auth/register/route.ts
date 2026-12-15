import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertSessionConfig, encrypt, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { classifyServerError, getClientIp, readJsonBody, verifyCsrfOrigin } from "@/lib/security";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60),
  email: z.string().trim().email("Please enter a valid email.").max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters.")
    .refine((val) => val.trim().length >= 8, "Password cannot be only spaces."),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const ipLimit = rateLimit(`register:ip:${ip}`, 10, 60_000);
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
      { error: "Please check your details.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const emailLimit = rateLimit(`register:email:${normalizedEmail}`, 5, 60_000);
  if (!emailLimit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts for this email. Please wait a minute." },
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

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email: normalizedEmail, passwordHash },
      select: { id: true, tokenVersion: true },
    });

    const token = await encrypt({
      userId: user.id,
      tokenVersion: user.tokenVersion,
    });

    const res = NextResponse.json({ success: true }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(req));
    return res;
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }
    console.error("[register] error:", err);
    return NextResponse.json(
      { error: classifyServerError(err, "Could not create account right now. Check server configuration.") },
      { status: 500 },
    );
  }
}
