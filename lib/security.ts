import type { NextRequest } from "next/server";

const ALLOWED_AVATAR_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_AVATAR_CHARS = 500_000;
const MAX_AVATAR_BYTES = 375_000;

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const candidate = (forwarded?.split(",")[0] ?? realIp ?? "unknown").trim();
  return candidate.slice(0, 64) || "unknown";
}

export function isLocalRequest(req: NextRequest): boolean {
  const rawHost = req.headers.get("x-forwarded-host") || req.headers.get("host") || req.nextUrl.host;
  const host = rawHost.split(",")[0].trim().split(":")[0].toLowerCase();
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

export function shouldUseSecureCookie(req: NextRequest): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  if (isLocalRequest(req)) return false;
  return true;
}

export function verifyCsrfOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const hostHeader = req.headers.get("x-forwarded-host") || req.headers.get("host");

  if (origin) {
    if (!hostHeader) return false;
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const expectedHost = hostHeader.split(",")[0].trim().toLowerCase();
      return originHost === expectedHost;
    } catch {
      return false;
    }
  }

  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite === "cross-site") {
    return false;
  }

  return true;
}

export async function readJsonBody(
  req: NextRequest,
  maxBytes = 16_384,
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  const contentLength = req.headers.get("content-length");
  if (contentLength) {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return { ok: false, status: 413, error: "Request body is too large." };
    }
  }

  try {
    const text = await req.text();
    if (Buffer.byteLength(text, "utf8") > maxBytes) {
      return { ok: false, status: 413, error: "Request body is too large." };
    }
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON payload." };
  }
}

export function safeRedirectPath(target: string | null | undefined, fallback = "/dashboard"): string {
  if (!target) return fallback;
  const trimmed = target.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return fallback;
  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

function hasMagicBytes(mime: string, bytes: Buffer): boolean {
  if (mime === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mime === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export function validateAvatarDataUrl(
  dataUrl: string,
): { ok: true; value: string } | { ok: false; error: string } {
  if (dataUrl.length > MAX_AVATAR_CHARS) {
    return { ok: false, error: "Image is too large. Try a smaller photo." };
  }

  const match = dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return { ok: false, error: "Invalid image format. Use JPG, PNG, or WebP." };
  }

  const [, mime, base64] = match;
  if (!ALLOWED_AVATAR_MIMES.has(mime)) {
    return { ok: false, error: "Only JPG, PNG, and WebP images are allowed." };
  }

  const bytes = Buffer.from(base64, "base64");
  if (bytes.length === 0 || bytes.length > MAX_AVATAR_BYTES) {
    return { ok: false, error: "Image is too large. Try a smaller photo." };
  }

  if (bytes.toString("base64") !== base64) {
    return { ok: false, error: "Malformed image encoding." };
  }

  if (!hasMagicBytes(mime, bytes)) {
    return { ok: false, error: "Image file content does not match its format." };
  }

  return { ok: true, value: dataUrl };
}

export function classifyServerError(err: unknown, fallback: string): string {
  const message = err instanceof Error ? err.message : String(err ?? "");
  const code = (err as { code?: string })?.code ?? "";

  if (message.includes("AUTH_SECRET")) {
    return "Server configuration error: AUTH_SECRET is missing or under 32 characters.";
  }
  if (message.includes("DATABASE_URL")) {
    return "Server configuration error: DATABASE_URL is not configured.";
  }
  if (code === "P2021" || /relation .* does not exist/i.test(message)) {
    return "Database tables are not initialized. Run prisma migrate deploy against your database.";
  }
  if (
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT" ||
    code === "P1001" ||
    /password authentication failed|ssl|certificate|timeout/i.test(message)
  ) {
    return "Could not connect to PostgreSQL. Verify DATABASE_URL and SSL settings.";
  }

  return fallback;
}
