import { SignJWT, jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { shouldUseSecureCookie } from "@/lib/security";

export type TokenPayload = {
  userId: string;
  tokenVersion: number;
};

export type SessionUser = {
  userId: string;
  name: string;
  email: string;
  image: string | null;
  tokenVersion: number;
};

export const SESSION_COOKIE = "session";
const SESSION_TTL = 60 * 60 * 24 * 30;

const PLACEHOLDER_SECRETS = new Set([
  "generate-with: openssl rand -base64 32",
  "replace-with-output-of-openssl-rand-base64-32",
  "dev-only-insecure-secret",
]);

function getEncodedSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || PLACEHOLDER_SECRETS.has(secret) || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET is missing or too weak. Set a 32+ character random value in .env (e.g. openssl rand -base64 32).",
    );
  }
  return new TextEncoder().encode(secret);
}

export function assertSessionConfig(): void {
  getEncodedSecret();
}

export async function encrypt(payload: TokenPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL}s`)
    .sign(getEncodedSecret());
}

export async function decrypt(token?: string): Promise<TokenPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getEncodedSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.userId !== "string" ||
      !payload.userId ||
      typeof payload.tokenVersion !== "number" ||
      !Number.isInteger(payload.tokenVersion)
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      tokenVersion: payload.tokenVersion,
    };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(req: NextRequest, maxAge = SESSION_TTL) {
  return {
    httpOnly: true,
    secure: shouldUseSecureCookie(req),
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
