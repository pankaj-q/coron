import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { rateLimit } from "@/lib/rate-limit";
import { readJsonBody, validateAvatarDataUrl, verifyCsrfOrigin } from "@/lib/security";

const schema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  image: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const rl = rateLimit(`profile:${session.userId}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many updates. Try again in a minute." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) },
      },
    );
  }

  const rawBody = await readJsonBody(req, 600_000);
  if (!rawBody.ok) {
    return NextResponse.json({ error: rawBody.error }, { status: rawBody.status });
  }

  const parsed = schema.safeParse(rawBody.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check your details." }, { status: 400 });
  }

  const { name, image } = parsed.data;
  if (name === undefined && image === undefined) {
    return NextResponse.json({ error: "No changes provided." }, { status: 400 });
  }

  let validatedImage: string | null | undefined = undefined;
  if (image !== undefined) {
    if (image === "") {
      validatedImage = null;
    } else {
      const check = validateAvatarDataUrl(image);
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      validatedImage = check.value;
    }
  }

  const user = await prisma.user.update({
    where: { id: session.userId },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(validatedImage !== undefined ? { image: validatedImage } : {}),
    },
    select: { name: true, email: true, image: true },
  });

  return NextResponse.json({
    success: true,
    user: { name: user.name, email: user.email, image: user.image },
  });
}
