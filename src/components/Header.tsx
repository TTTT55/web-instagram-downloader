import Link from "next/link";
import { Logo } from "./Logo";
import { NavTabs } from "./NavTabs";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="border-b border-slate-100 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70 dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <div className="flex items-center gap-3">
          <Link href="/tools" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 sm:inline-flex">More tools</Link>
          <a href="#how-to" className="hidden text-sm font-medium text-slate-600 transition hover:text-slate-900 sm:inline-block">How it works</a>
          <ThemeToggle />
        </div>
      </div>
      <NavTabs />
    </header>
  );
}
