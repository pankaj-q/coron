import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { serializePlan, completion } from "@/lib/serialize";
import { rateLimit } from "@/lib/rate-limit";
import { readJsonBody, verifyCsrfOrigin } from "@/lib/security";

type RouteCtx = { params: Promise<{ id: string }> };

const idSchema = z.string().trim().min(1).max(64).regex(/^[a-zA-Z0-9_-]+$/);

const patchSchema = z.object({
  stepId: z.string().trim().min(1).max(64).regex(/^[a-zA-Z0-9_-]+$/),
  done: z.boolean().optional(),
});

export async function GET(_req: NextRequest, ctx: RouteCtx) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(`plan-read:${session.userId}`, 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid plan id" }, { status: 400 });
  }

  const plan = await prisma.plan.findFirst({
    where: { id, userId: session.userId },
    include: { steps: true },
  });
  if (!plan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  return NextResponse.json({ plan: serializePlan(plan) });
}

export async function PATCH(req: NextRequest, ctx: RouteCtx) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid plan id" }, { status: 400 });
  }

  const rl = rateLimit(`plan-update:${session.userId}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many updates. Please slow down." },
      { status: 429 },
    );
  }

  const rawBody = await readJsonBody(req, 4_096);
  if (!rawBody.ok) {
    return NextResponse.json({ error: rawBody.error }, { status: rawBody.status });
  }

  const parsed = patchSchema.safeParse(rawBody.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const plan = await prisma.plan.findFirst({
    where: { id, userId: session.userId },
    include: { steps: true },
  });
  if (!plan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const step = plan.steps.find((s) => s.id === parsed.data.stepId);
  if (!step) {
    return NextResponse.json({ error: "Step not found" }, { status: 404 });
  }

  const done = parsed.data.done ?? !step.done;

  const updated = await prisma.step.update({
    where: { id: step.id },
    data: { done },
  });

  const refreshed = await prisma.plan.findFirst({
    where: { id, userId: session.userId },
    include: { steps: true },
  });

  return NextResponse.json({
    step: { id: updated.id, done: updated.done },
    completion: refreshed ? completion(refreshed) : 0,
  });
}

export async function DELETE(req: NextRequest, ctx: RouteCtx) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(`plan-delete:${session.userId}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  const { id } = await ctx.params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid plan id" }, { status: 400 });
  }

  const deleted = await prisma.plan.deleteMany({
    where: { id, userId: session.userId },
  });
  if (deleted.count === 0) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
