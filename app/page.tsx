import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { ValueRow } from "@/components/landing/ValueRow";
import { Features } from "@/components/landing/Features";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { BackgroundFX } from "@/components/ui/BackgroundFX";
import { getSession } from "@/lib/dal";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getSession().catch(() => null);

  return (
    <div className="relative min-h-screen text-foreground">
      <BackgroundFX />
      <div className="relative z-10">
        <Navbar isSignedIn={Boolean(session)} />
        <main>
          <Hero />
          <ValueRow />
          <Features />
          <LandingFooter />
        </main>
      </div>
    </div>
  );
}
