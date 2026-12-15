import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export function Navbar({ isSignedIn = false }: { isSignedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#f4f3ee]/[0.08] bg-[#0a0a0c]/85 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <Logo />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#workflow"
            className="link-underline text-sm font-medium text-[#9b9992] transition-colors hover:text-[#f4f3ee]"
          >
            Workflow
          </a>
          <a
            href="#features"
            className="link-underline text-sm font-medium text-[#9b9992] transition-colors hover:text-[#f4f3ee]"
          >
            Capabilities
          </a>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {isSignedIn ? (
            <Link
              href="/dashboard"
              data-sound="action"
              className="rounded-lg bg-[#d4a853] px-4 py-2 text-sm font-semibold text-[#0a0a0c] transition-colors hover:bg-[#e2ba6b]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#9b9992] transition-colors hover:text-[#f4f3ee]"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                data-sound="action"
                className="rounded-lg bg-[#d4a853] px-4 py-2 text-sm font-semibold text-[#0a0a0c] transition-colors hover:bg-[#e2ba6b]"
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
