import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BackgroundFX } from "@/components/ui/BackgroundFX";
import { AuthForm } from "@/components/auth/AuthForm";
import { getSession } from "@/lib/dal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <>
      <BackgroundFX />
      <Suspense fallback={null}>
        <AuthForm mode="signup" />
      </Suspense>
    </>
  );
}
