import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { FeedbackButton } from "@/components/ui/FeedbackButton";

export function Navbar({ isSignedIn = false }: { isSignedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-xl transition-colors">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <Logo />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#workflow"
            className="link-underline text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Workflow
          </a>
          <a
            href="#features"
            className="link-underline text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Capabilities
          </a>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <FeedbackButton />
          <ThemeToggle />
          {isSignedIn ? (
            <Link
              href="/dashboard"
              data-sound="action"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                data-sound="action"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
